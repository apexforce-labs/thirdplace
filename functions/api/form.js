/**
 * フォームの受け口（Netlify Forms の代わり）。
 * src/components/SubmitForm.tsx から application/x-www-form-urlencoded で POST される。
 * 受け取った内容は KV（バインディング名 FORMS）に保存する。
 * 中身は Cloudflare のダッシュボード「Workers KV」→ 該当の名前空間で見られる。
 */
const FORMS = {
  "submit-spot": ["shop", "station", "checks", "power", "memo", "email"],
  contact: ["name", "email", "message"],
  shop: ["shop", "page", "name", "role", "email", "interests", "message"],
  // 行った報告（お店ページ）。個人情報は受け取らない
  // comment は運営が確認してから載せる（集計には入れない）
  // 絞り込みが0件のときの「この条件で探していることを残す」（src/components/ZeroWant.tsx）。個人情報は受け取らない
  demand: ["finder", "page", "conds", "summary"],
  visit: ["place", "power", "crowd", "dog", "open", "outlet", "stay", "dogsize", "when", "weekday", "hour", "comment", "src"],
};
const MAX_LEN = 5000;
const COMMENT_MAX = 80;

/** 行った報告の選択肢。これ以外の値は集計しない（VisitReport.tsx と合わせる） */
const VISIT_CHOICES = {
  power: ["空いてた", "少しだけ", "空いてなかった", "使わなかった"],
  crowd: ["すいてた", "ふつう", "混んでた"],
  dog: ["店内", "テラス", "入れない"],
  // 地図・公式を開いた人への「開いてましたか？」（src/components/VisitAsk.tsx）
  open: ["開いてた", "閉まってた"],
  // 情報の確認（電源のある席があったか）と、来た客の様子（滞在時間・犬の大きさ）。VisitAsk.tsx・VisitReport.tsx と合わせる
  outlet: ["あった", "見つからなかった"],
  stay: ["1時間まで", "1〜3時間", "3時間より長く"],
  dogsize: ["小型", "中型", "大型"],
};
const RECENT_MAX = 12;

/** 曜日（0=日）と時刻から「平日・昼」のような時間帯の名前を作る */
function band(weekday, hour) {
  const w = Number(weekday), h = Number(hour);
  if (!Number.isInteger(w) || w < 0 || w > 6 || !Number.isInteger(h) || h < 0 || h > 23) return null;
  const day = w === 0 || w === 6 ? "休日" : "平日";
  const t = h < 11 ? "朝" : h < 14 ? "昼" : h < 18 ? "午後" : "夜";
  return `${day}・${t}`;
}

async function ipKey(request, place) {
  const ip = request.headers.get("CF-Connecting-IP") ?? "";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${ip}|${place}`));
  return [...new Uint8Array(buf)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * お店ごとの集計（KV のキー agg/<place>）を更新する。
 * 同じ人（IP）・同じお店の報告は 30 分に 1 回だけ数える。
 */
async function addToAggregate(env, request, entry) {
  const place = String(entry.place ?? "");
  if (!/^[a-z0-9][a-z0-9-]{0,79}$/.test(place)) return null;
  const rl = `rl/${await ipKey(request, place)}`;
  if (await env.FORMS.get(rl)) return null;
  await env.FORMS.put(rl, "1", { expirationTtl: 1800 });

  const key = `agg/${place}`;
  const agg = (await env.FORMS.get(key, "json")) ?? { n: 0, last: null, totals: {}, bands: {}, recent: [] };
  const fresh = entry.when === "いまいる" || entry.when === "今日";
  const b = fresh ? band(entry.weekday, entry.hour) : null;
  const item = { at: entry.at, when: entry.when === "もっと前" ? "もっと前" : "今日", band: b };
  let counted = false;
  for (const [q, choices] of Object.entries(VISIT_CHOICES)) {
    const v = entry[q];
    if (typeof v !== "string" || !choices.includes(v)) continue;
    counted = true;
    item[q] = v;
    agg.totals[q] ??= {};
    agg.totals[q][v] = (agg.totals[q][v] ?? 0) + 1;
    if (b) {
      agg.bands[b] ??= {};
      agg.bands[b][q] ??= {};
      agg.bands[b][q][v] = (agg.bands[b][q][v] ?? 0) + 1;
    }
  }
  if (!counted) return null;
  agg.n += 1;
  agg.last = entry.at;
  agg.recent = [item, ...agg.recent].slice(0, RECENT_MAX);
  await env.FORMS.put(key, JSON.stringify(agg));
  return agg;
}

export async function onRequestPost({ request, env }) {
  let data;
  try {
    data = await request.formData();
  } catch {
    return new Response("bad request", { status: 400 });
  }
  const form = String(data.get("form-name") ?? "");
  const fields = FORMS[form];
  if (!fields) return new Response("unknown form", { status: 400 });

  // ボット対策：隠し欄に何か入っていたら、受け付けたふりをして捨てる
  if (String(data.get("bot-field") ?? "") !== "") return new Response("ok");

  const entry = { form, at: new Date().toISOString() };
  for (const f of fields) {
    const v = data.getAll(f).map((x) => String(x).slice(0, MAX_LEN));
    if (v.length) entry[f] = v.length === 1 ? v[0] : v;
  }

  if (!env.FORMS) {
    console.error("KV binding FORMS is not set", JSON.stringify(entry));
    return new Response("not configured", { status: 503 });
  }
  if (typeof entry.comment === "string") entry.comment = entry.comment.slice(0, COMMENT_MAX);
  const key = `${form}/${entry.at}-${crypto.randomUUID().slice(0, 8)}`;
  await env.FORMS.put(key, JSON.stringify(entry, null, 2));
  if (form === "visit") {
    let agg = null;
    try {
      agg = await addToAggregate(env, request, entry);
    } catch (e) {
      console.error("visit aggregate failed", String(e));
    }
    // 答えた人にその場で集計を見せる（VisitAsk）。30分以内の重ねての報告など、数えなかったときは totals を返さない
    return new Response(JSON.stringify({ ok: true, totals: agg?.totals ?? null }), { headers: { "Content-Type": "application/json; charset=utf-8" } });
  }
  return new Response("ok");
}
