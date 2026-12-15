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
  visit: ["place", "power", "crowd", "dog", "when", "weekday", "hour"],
};
const MAX_LEN = 5000;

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
  const key = `${form}/${entry.at}-${crypto.randomUUID().slice(0, 8)}`;
  await env.FORMS.put(key, JSON.stringify(entry, null, 2));
  return new Response("ok");
}
