// まだ載っていない「新しくできたカフェ」「話題のカフェ」の候補を集める。
// 掲載中の店の見回り（scripts/check-listings.mjs）とは別。こちらは未掲載の店を見つけるだけで、データには何も書かない。
// 候補は人が公式サイトで確かめてから src/data/listings.ts に足す。
//
// 読む情報源（どれも robots.txt で許可され、規約で自動取得を禁じていないもの）:
//   - PR TIMES の RSS（新着200件）と、キーワード検索の結果ページ（週1回）
//   - 雑誌サイトの RSS（Hanako）。タイトルとリンクだけを手がかりにし、本文は写さない
//   - スターバックスの店舗サイトマップ（前回にない店番号＝新店）
//   - OpenStreetMap（Overpass API、ODbL）。最近地図に足されたカフェと、犬OKのタグが付いたカフェ
// 読まないもの：Googleマップ・Googleニュース（robots.txt で禁止）、食べログ・ホットペッパー・ぐるなび・Retty、
//   Instagram・X・TikTok（規約でスクレイピングを禁止。使うなら公式APIで、kohhの確認を取ってから）
//
// 使い方:
//   node scripts/find-cafe-leads.mjs            # RSS だけ見て、新しい候補を状態ファイルにためる（4時間ごと）
//   node scripts/find-cafe-leads.mjs --weekly   # RSS＋検索＋スタバ＋OSM を見て、ためた候補を out/cafe-leads.md にまとめる
//   node scripts/find-cafe-leads.mjs --weekly --since=2026-12-01   # まとめに入れる期間の始まり
// 状態は LEADS_STATE（既定 .leads-state/）に置く。GitHub Actions ではキャッシュで次の回に引き継ぐ。
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2);
const weekly = args.includes("--weekly");
const sinceArg = args.find((a) => a.startsWith("--since="))?.slice(8);
const UA = "thirdplace-cafe-leads/1.0 (+https://github.com/apexforce-labs/thirdplace)";
const STATE_DIR = process.env.LEADS_STATE ?? ".leads-state";
const STATE = join(STATE_DIR, "leads.json");
const SB_BASE = "data/leads/starbucks-ids.json";
const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); // 日本時間の日付

// ---- 掲載中の店・駅（TS を一時フォルダに書き出して読む） ----
const dir = mkdtempSync(join(tmpdir(), "leads-"));
try {
  execFileSync("npx", ["tsc", "src/data/listings.ts", "src/data/stations.ts", "--outDir", dir, "--module", "commonjs", "--target", "es2020", "--skipLibCheck"], { stdio: "ignore" });
} catch { /* @/lib/types が解決できない警告は無視（出力はされる） */ }
const require = createRequire(import.meta.url);
const { listings } = require(join(dir, "listings.js"));
const { stations } = require(join(dir, "stations.js"));

const norm = (s) => s.normalize("NFKC").toLowerCase().replace(/[\s・･\-‐ー－—'’"“”「」『』【】()（）]/g, "");
// 「スターバックス コーヒー 渋谷店」→ 店名の固有部分。チェーン名だけでは一致にしない
const listedNames = listings.map((l) => norm(l.name)).filter((n) => n.length >= 4);
const isListed = (text) => { const t = norm(text); return listedNames.some((n) => t.includes(n)); };

// ---- 地域と内容の判定 ----
const WARDS = "千代田 中央区 港区 新宿 文京 台東 墨田 江東 品川 目黒 大田区 世田谷 渋谷 中野 杉並 豊島 北区 荒川 板橋 練馬 足立 葛飾 江戸川 八王子 立川 武蔵野 三鷹 府中 調布 町田 小金井 小平 日野 国分寺 国立 狛江 多摩 稲城 西東京 吉祥寺 銀座 丸の内 日本橋 有楽町 六本木 麻布 青山 原宿 赤坂 浅草 上野 神田 神保町 秋葉原 お台場 汐留 虎ノ門 大手町 八重洲 蔵前 清澄白河 中目黒 代官山 恵比寿 下北沢 三軒茶屋 自由が丘 二子玉川 高円寺 荻窪 池袋 新橋 浜松町 田町 五反田 大崎 横浜 みなとみらい 川崎 武蔵小杉".split(" ");
const AREA = new RegExp(`(東京|都内|${[...new Set([...WARDS, ...stations.map((s) => s.name)])].sort((a, b) => b.length - a.length).join("|")})`);
const CAFE = /(カフェ|喫茶|珈琲|コーヒー|coffee|cafe|café|ティールーム|ティーサロン|ロースタリー|ロースター)/i;
const OPEN = /(オープン|open|開業|出店|新店|開店|誕生|上陸|移転|リニューアル)/i;
const DOG = /(犬|ドッグ|わんこ|わんちゃん|ペット同伴|ペットと|ペット可|dog)/i;
const WORK = /(電源|コンセント|wi-?fi|作業|ワーク|pc|勉強|コワーキング|充電)/i;
const NOISE = /(ポップアップ|pop ?up|期間限定|1日限定|一日限定|日間限定|求人|採用|セミナー|ウェビナー|通販|オンラインショップ|ギフト|発売|新メニュー|新作|フェア|閉店|キッチンカー|自販機|フランチャイズ|人気商品|販売|イベント|ツアー|体験|ワークショップ|周年|fc加盟|オーナー募集)/i;
// 東京・横浜以外の地名（タイトルにあって東京の地名がなければ外す）
const OTHER_PREF = /(北海道|札幌|青森|岩手|仙台|宮城|秋田|山形|福島|茨城|栃木|群馬|埼玉|大宮|千葉|舞浜|新潟|富山|金沢|石川|福井|山梨|長野|軽井沢|岐阜|静岡|浜松|愛知|名古屋|三重|滋賀|京都|大阪|梅田|心斎橋|兵庫|神戸|奈良|和歌山|鳥取|島根|岡山|広島|山口|徳島|香川|愛媛|高知|福岡|博多|天神|佐賀|長崎|熊本|大分|宮崎|鹿児島|沖縄|那覇|鎌倉|箱根|湘南|藤沢|台湾|韓国|ソウル|上海|香港|シンガポール|ハワイ|ワイキキ|ニューヨーク|パリ|ロンドン)/;
const POPULAR = /(人気|話題|行列|注目|ランキング|まとめ|選[！!。」]?|best|おすすめ)/i;

// ---- 取得（robots.txt を守り、同じサイトには3秒あける） ----
const robotsCache = new Map();
const lastHit = new Map();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function allowed(url) {
  const u = new URL(url);
  if (!robotsCache.has(u.host)) {
    const rules = [];
    try {
      const res = await fetch(`${u.protocol}//${u.host}/robots.txt`, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(15000) });
      if (res.ok) {
        let applies = false;
        for (const raw of (await res.text()).split(/\r?\n/)) {
          const line = raw.replace(/#.*/, "").trim();
          const [k, ...rest] = line.split(":");
          const v = rest.join(":").trim();
          if (/^user-agent$/i.test(k)) applies = v === "*" || /thirdplace/i.test(v);
          else if (applies && /^disallow$/i.test(k) && v) rules.push(v);
          else if (applies && /^allow$/i.test(k) && v) rules.push("!" + v);
        }
      }
    } catch { /* robots.txt が読めないときは制限なしとみなす */ }
    robotsCache.set(u.host, rules);
  }
  const path = u.pathname + u.search;
  const hit = (r) => { const p = r.replace(/^!/, "").replace(/\$$/, ""); return p.includes("*") ? new RegExp("^" + p.split("*").map((x) => x.replace(/[.?+^()[\]{}|\\]/g, "\\$&")).join(".*")).test(path) : path.startsWith(p); };
  // いちばん長く一致した規則に従う（Allow は先頭に ! を付けている）
  const m = robotsCache.get(u.host).filter(hit).sort((a, b) => b.replace(/^!/, "").length - a.replace(/^!/, "").length)[0];
  return !m || m.startsWith("!");
}
async function get(url, { timeout = 30000 } = {}) {
  if (!(await allowed(url))) { console.warn(`robots.txt で断られた: ${url}`); return null; }
  const host = new URL(url).host;
  const wait = (lastHit.get(host) ?? 0) + 3000 - Date.now();
  if (wait > 0) await sleep(wait);
  lastHit.set(host, Date.now());
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "ja" }, signal: AbortSignal.timeout(timeout), redirect: "follow" });
    if (!res.ok) { console.warn(`${res.status}: ${url}`); return null; }
    return await res.text();
  } catch (e) { console.warn(`読めない: ${url} (${e.message})`); return null; }
}
const unent = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, " ");
const text = (html) => unent(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");
const tag = (xml, name) => { const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`)); return m ? unent(m[1].replace(/<!\[CDATA\[|\]\]>/g, "")).trim() : ""; };

// ---- 状態 ----
const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, "utf8")) : { leads: {}, seen: {} };
const add = (lead) => {
  if (state.leads[lead.url]) return false;
  state.leads[lead.url] = { found: today, ...lead };
  return true;
};

// 1件のプレスリリースや記事を判定する（本文は必要なときだけ1回読む）
async function judge({ url, title, desc = "", date, source, readBody = false }) {
  url = url.replace("://prtimes.com/", "://prtimes.jp/");
  if (state.leads[url] || state.seen[url]) return;
  const head = `${title} ${desc}`;
  if (!CAFE.test(head)) return;
  const dog = DOG.test(head);
  const opening = OPEN.test(head);
  const popular = POPULAR.test(title);
  if (!opening && !dog && !popular) return;
  if (NOISE.test(title)) { state.seen[url] = today; return; }
  let body = "";
  let area = head.match(AREA)?.[0];
  if ((!area || readBody) && /prtimes\.(jp|com)/.test(url)) {
    const html = await get(url);
    if (html) {
      // 会社の本社・所在地の書き方（「本社：東京都港区」）は店の場所ではないので消してから探す
      body = text(html.replace(/[\s\S]*?<article/i, "<article").replace(/<\/article>[\s\S]*/i, ""))
        .replace(/(本社|本部|本店所在地)\s*[：:]\s*[^、）)\s]+/g, " ");
      if (!OTHER_PREF.test(title)) area ??= body.match(/(東京都|神奈川県(横浜|川崎)市)[^\s、。）)「」『』にのでへ]{0,12}/)?.[0];
      date ??= html.match(/"datePublished":"([\d-]+)/)?.[1];
    }
  }
  state.seen[url] = today;
  if (!area || (OTHER_PREF.test(title) && !AREA.test(title))) return;
  const all = `${head} ${body}`;
  add({
    url, title, date: date?.slice(0, 10) ?? today, source, area,
    kind: DOG.test(all) ? "dog" : opening ? "new" : "popular",
    work: WORK.test(all), listed: isListed(title),
    names: [...title.matchAll(/[「『]([^」』]{2,40})[」』]/g)].map((m) => m[1]),
  });
}

// ---- 1. PR TIMES の RSS（新着200件＝半日ほど。4時間ごとに見る） ----
async function prtimesRss() {
  const xml = await get("https://prtimes.jp/index.rdf");
  if (!xml) return;
  for (const it of xml.match(/<item [\s\S]*?<\/item>/g) ?? []) {
    await judge({ url: tag(it, "link"), title: tag(it, "title"), desc: tag(it, "description"), date: tag(it, "dc:date"), source: `PR TIMES（${tag(it, "dc:corp")}）` });
  }
}
// ---- 2. 雑誌サイトの RSS ----
const FEEDS = [
  { name: "Hanako", url: "https://hanako.tokyo/feed/" },
  // ELLE はこのツールの名前で読むと 403 で断られるので読まない
];
async function magazineRss() {
  for (const f of FEEDS) {
    const xml = await get(f.url);
    if (!xml) continue;
    for (const it of xml.match(/<item>[\s\S]*?<\/item>/g) ?? []) {
      await judge({ url: tag(it, "link"), title: tag(it, "title"), desc: tag(it, "description").slice(0, 300), date: new Date(tag(it, "pubDate") || Date.now()).toISOString(), source: f.name });
    }
  }
}
// ---- 3. PR TIMES のキーワード検索（RSS で取りこぼした分。週1回） ----
const QUERIES = ["カフェ オープン 東京", "カフェ 新店 東京", "喫茶 オープン 東京", "コーヒー 新店舗 東京", "ドッグカフェ", "愛犬 カフェ オープン", "犬同伴 カフェ"];
async function prtimesSearch() {
  for (const q of QUERIES) {
    const html = await get(`https://prtimes.jp/main/action.php?run=html&page=searchkey&search_word=${encodeURIComponent(q)}`);
    if (!html) continue;
    for (const m of html.matchAll(/href="(\/main\/html\/rd\/p\/[0-9.]+\.html)"[\s\S]{0,400}?<h3[^>]*>([^<]+)<\/h3>/g)) {
      await judge({ url: `https://prtimes.jp${m[1]}`, title: unent(m[2]), source: `PR TIMES 検索「${q}」`, readBody: true });
    }
  }
}
// ---- 4. スターバックスの新店（店舗サイトマップの店番号を前回と比べる） ----
async function starbucks() {
  const xml = await get("https://store.starbucks.co.jp/sitemap.xml");
  if (!xml) return;
  const ids = [...new Set([...xml.matchAll(/detail-(\d+)/g)].map((m) => Number(m[1])))].sort((a, b) => a - b);
  if (!existsSync(SB_BASE)) { mkdirSync("data/leads", { recursive: true }); writeFileSync(SB_BASE, JSON.stringify({ checkedAt: today, ids }) + "\n"); return; }
  const base = new Set(JSON.parse(readFileSync(SB_BASE, "utf8")).ids);
  const known = new Set(state.starbucks ?? []);
  for (const id of ids.filter((i) => !base.has(i) && !known.has(i))) {
    known.add(id);
    const url = `https://store.starbucks.co.jp/detail-${id}/`;
    const html = await get(url);
    if (!html) continue;
    const region = html.match(/"addressRegion":\s*"([^"]+)"/)?.[1] ?? "";
    const city = html.match(/"addressLocality":\s*"([^"]+)"/)?.[1] ?? "";
    if (!(region === "東京都" || /^(横浜|川崎)/.test(city))) continue;
    const name = text(html.match(/<title>([^<|｜]+)/)?.[1] ?? `店番号${id}`).trim();
    add({ url, title: name, date: today, source: "スターバックス公式（新しい店番号）", area: `${region}${city}`, kind: "new", work: true, listed: isListed(name), names: [name] });
  }
  state.starbucks = [...known];
}
// ---- 5. OpenStreetMap（最近足されたカフェ／犬OKのカフェ） ----
const OVERPASS = [process.env.OVERPASS_URL, "https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"].filter(Boolean);
const BBOX = "35.45,139.15,35.82,139.92"; // 掲載駅の範囲（八王子〜葛西、横浜〜竹ノ塚）
async function overpass(q) {
  // 混んでいると 503/504 を返すので、少し待って3回まで試す
  for (let i = 0; i < 3; i++) for (const ep of OVERPASS) {
    if (i) await sleep(30000);
    try {
      const res = await fetch(ep, { method: "POST", headers: { "User-Agent": UA }, body: new URLSearchParams({ data: q }), signal: AbortSignal.timeout(180000) });
      if (res.ok) return (await res.json()).elements;
      console.warn(`Overpass ${res.status}: ${ep}`);
    } catch (e) { console.warn(`Overpass 読めない: ${ep} (${e.message})`); }
  }
  return [];
}
const dist = (a, b, c, d) => Math.hypot((a - c) * 111000, (b - d) * 91000);
const nearListed = (lat, lng) => listings.some((l) => dist(lat, lng, l.lat, l.lng) < 60);
async function osm() {
  const since = new Date(Date.now() - 45 * 864e5).toISOString().slice(0, 19) + "Z";
  const els = await overpass(`[out:json][timeout:170];(nwr["amenity"="cafe"](newer:"${since}")(${BBOX});nwr["amenity"="cafe"]["dog"~"yes|leashed|outside"](${BBOX}););out meta center;`);
  for (const e of els) {
    const t = e.tags ?? {};
    if (!t.name) continue;
    const lat = e.lat ?? e.center?.lat, lng = e.lon ?? e.center?.lon;
    const isNew = e.version === 1 && e.timestamp >= since;
    const dogOk = /yes|leashed|outside/.test(t.dog ?? "");
    if (!isNew && !dogOk) continue;
    if (nearListed(lat, lng)) continue;
    const url = `https://www.openstreetmap.org/${e.type}/${e.id}`;
    const near = stations.map((s) => [s, dist(lat, lng, s.lat, s.lng)]).sort((a, b) => a[1] - b[1])[0];
    add({
      url, title: t.name + (t.branch ? ` ${t.branch}` : ""), date: e.timestamp.slice(0, 10),
      source: isNew ? "OpenStreetMap（最近地図に追加）" : `OpenStreetMap（dog=${t.dog}）`,
      area: near && near[1] < 1500 ? `${near[0].name}駅から約${Math.round(near[1] / 80)}分` : t["addr:city"] ?? "掲載駅から1.5km超",
      kind: dogOk ? "dog" : "new", work: /yes|wlan/.test(t.internet_access ?? "") || t.socket != null,
      listed: isListed(t.name), names: [t.name], official: t.website ?? t["contact:website"] ?? "",
    });
  }
}

// ---- 実行 ----
await prtimesRss();
await magazineRss();
if (weekly) {
  await prtimesSearch();
  await starbucks();
  await osm();
}
// 30日より前に見たURLは忘れる（状態ファイルを大きくしない）
const cut = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
for (const [u, d] of Object.entries(state.seen)) if (d < cut && !state.leads[u]) delete state.seen[u];
for (const [u, l] of Object.entries(state.leads)) if (l.found < new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10)) { delete state.leads[u]; state.seen[u] = l.found; }
mkdirSync(STATE_DIR, { recursive: true });
writeFileSync(STATE, JSON.stringify(state, null, 1) + "\n");

// ---- まとめ（--weekly のとき） ----
if (weekly) {
  const since = sinceArg ?? state.reportedAt ?? "0000";
  const fresh = Object.values(state.leads).filter((l) => l.found >= since && !l.listed);
  // 同じ店名が複数の情報源に出ていたら「話題」とみなす
  const mentions = new Map();
  for (const l of Object.values(state.leads)) for (const n of l.names ?? []) { const k = norm(n); if (k.length >= 3) mentions.set(k, new Set([...(mentions.get(k) ?? []), l.source.replace(/（.*|「.*/, "")])); }
  const buzz = (l) => Math.max(0, ...(l.names ?? []).map((n) => mentions.get(norm(n))?.size ?? 0));
  const esc = (s) => String(s).replace(/\|/g, "／").replace(/\n/g, " ");
  const row = (l) => `| ${l.date} | [${esc(l.title)}](${l.url}) | ${esc(l.area)} | ${[l.work ? "作業の記述あり" : "", buzz(l) >= 2 ? `${buzz(l)}媒体` : ""].filter(Boolean).join("・") || "—"} | ${esc(l.source)} |`;
  const table = (list) => list.length ? ["| 日付 | 候補 | 場所 | メモ | 出どころ |", "|---|---|---|---|---|", ...list.sort((a, b) => buzz(b) - buzz(a) || b.date.localeCompare(a.date)).map(row)].join("\n") : "（今回はなし）";
  const groups = [
    ["犬と行けそうなカフェ", fresh.filter((l) => l.kind === "dog")],
    ["新しくできたカフェ（作業向きの記述あり）", fresh.filter((l) => l.kind === "new" && l.work)],
    ["新しくできたカフェ", fresh.filter((l) => l.kind === "new" && !l.work)],
    ["話題・まとめ記事に出たカフェ", fresh.filter((l) => l.kind === "popular")],
  ];
  const md = [
    `# 新店・話題のカフェ候補（${since === "0000" ? "初回" : since + "〜"}${today}）`,
    "",
    `まだ載っていない店の候補 ${fresh.length} 件。どれも未確認なので、公式サイトで電源・Wi-Fi・犬の同伴・営業時間を確かめてから載せる。`,
    "",
    ...groups.flatMap(([h, list]) => [`## ${h}（${list.length}）`, "", table(list), ""]),
    "---",
    "情報源：PR TIMES（RSS・検索）、Hanako の RSS、スターバックス店舗サイトマップ、OpenStreetMap（© OpenStreetMap contributors）。",
  ].join("\n");
  mkdirSync("out", { recursive: true });
  writeFileSync("out/cafe-leads.md", md + "\n");
  writeFileSync("out/cafe-leads.json", JSON.stringify(fresh, null, 1) + "\n");
  if (!sinceArg) { state.reportedAt = today; writeFileSync(STATE, JSON.stringify(state, null, 1) + "\n"); }
  console.log(`候補 ${fresh.length} 件 → out/cafe-leads.md`);
} else {
  console.log(`ためている候補 ${Object.keys(state.leads).length} 件`);
}
