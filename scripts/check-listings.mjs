// 掲載店の基本情報（営業時間・電源・Wi-Fi・席数・犬の同伴・閉店）の見回り。
// お店の「公式ページ」だけを開いて、前回の見回りから変わったところと、掲載データと合わないところを書き出す。
// ページの中身を自動でデータにはしない（人が読んで、確かなものだけ src/data/listings.ts を直す）。
//
// 読まないもの：食べログ・ホットペッパー・ぐるなび・Instagram・Googleマップ（規約で自動取得を禁じている、またはログインが要る）。
// robots.txt で断られているページ、403 で断られたページも読まない（「手で確かめる」に回す）。
//
// 使い方:
//   node scripts/check-listings.mjs                # 全店
//   node scripts/check-listings.mjs --only=komeda  # id が正規表現に合う店だけ
//   node scripts/check-listings.mjs --render       # JavaScript で中身を出すページも読む（Playwright が要る）
//   node scripts/check-listings.mjs --save         # 今回の結果を次回の比較元として data/watch/official-pages.json に保存
//   node scripts/check-listings.mjs --touch        # 出典がすべて公式で、前回から変化なし・掲載とも合う店だけ、checkedAt を今日にする
// 結果は out/listings-check.md と out/listings-check.json に書く。
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2);
const render = args.includes("--render");
const save = args.includes("--save");
const touch = args.includes("--touch");
const only = args.find((a) => a.startsWith("--only="))?.slice(7);
const UA = "thirdplace-info-check/1.0 (+https://github.com/apexforce-labs/thirdplace)";
const SNAP = "data/watch/official-pages.json";
const SKIP_HOST = /(^|\.)(tabelog\.com|hotpepper\.jp|gnavi\.co\.jp|instagram\.com|google\.[a-z.]+|goo\.gl|retty\.me)$/;

// TS のデータを一時フォルダに書き出して読む（型の import は消える）
const dir = mkdtempSync(join(tmpdir(), "listcheck-"));
try {
  execFileSync("npx", ["tsc", "src/data/listings.ts", "--outDir", dir, "--module", "commonjs", "--target", "es2020", "--skipLibCheck"], { stdio: "ignore" });
} catch { /* @/lib/types が解決できない警告は無視（出力はされる） */ }
const require = createRequire(import.meta.url);
const { listings } = require(join(dir, "listings.js"));
const prev = existsSync(SNAP) ? JSON.parse(readFileSync(SNAP, "utf8")) : { pages: {} };

// ---- 取得（robots.txt を守り、同じサイトには3秒あける） ----
const robotsCache = new Map();
const lastHit = new Map();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function allowed(url) {
  const u = new URL(url);
  if (!robotsCache.has(u.host)) {
    let rules = [];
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
        }
      }
    } catch { /* robots.txt が読めないときは制限なしとみなす */ }
    robotsCache.set(u.host, rules);
  }
  const path = u.pathname + u.search;
  return !robotsCache.get(u.host).some((r) => path.startsWith(r.replace(/\*.*$/, "")));
}
async function politeWait(host) {
  const wait = (lastHit.get(host) ?? 0) + 3000 - Date.now();
  if (wait > 0) await sleep(wait);
  lastHit.set(host, Date.now());
}
const clean = (html) => html
  .replace(/<!--[\s\S]*?-->/g, " ")
  .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/gi, " ")
  .replace(/<br\s*\/?>|<\/(p|div|li|tr|dd|dt|h\d)>/gi, "\n")
  .replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#0?39;/g, "'").replace(/&quot;/g, '"')
  .replace(/[ \t\u3000]+/g, " ").replace(/\n\s*/g, "\n");

let browser;
async function loadPlaywright() {
  try { return await import("playwright"); } catch {
    // 全体に入っている Playwright（NODE_PATH）を使う
    return createRequire(join(process.env.NODE_PATH ?? "", "/"))("playwright");
  }
}
async function getPage(url) {
  const host = new URL(url).host;
  if (!(await allowed(url))) return { status: "robots" };
  await politeWait(host);
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "ja" }, redirect: "follow", signal: AbortSignal.timeout(25000) });
    if (res.status === 403 || res.status === 429) return { status: "blocked", code: res.status };
    if (!res.ok) return { status: "error", code: res.status, finalUrl: res.url };
    let text = clean(await res.text());
    // 中身が JavaScript で出るページ（文字がほとんど無い、または営業時間の時刻が1つも無い）
    if (render && (text.replace(/\s/g, "").length < 400 || !/[0-2]?\d[:：][0-5]\d/.test(text))) {
      if (!browser) browser = await (await loadPlaywright()).chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
      const page = await browser.newPage({ locale: "ja-JP", userAgent: UA });
      try {
        await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
        text = (await page.evaluate(() => document.body.innerText)).replace(/[ \t\u3000]+/g, " ").replace(/\n\s*/g, "\n");
      } catch { /* 読めなければ fetch の結果のまま */ } finally { await page.close().catch(() => {}); }
    }
    return { status: "ok", code: res.status, finalUrl: res.url, text };
  } catch (e) {
    return { status: "error", code: String(e?.cause?.code ?? e?.name ?? "fetch") };
  }
}

// ---- 見る項目 ----
const TOPICS = {
  hours: /(営業時間|OPEN|営業日|定休日|ラストオーダー|L\.?O\.?)/i,
  power: /(電源|コンセント|充電)/,
  wifi: /(Wi-?Fi|ワイファイ|無線LAN|FREE ?SPOT)/i,
  seats: /(席数|座席数|[0-9]+ ?席)/,
  dog: /(ペット|犬|わんちゃん|ワンちゃん|ドッグ|DOG)/i,
  smoke: /(禁煙|喫煙)/,
};
const CLOSED = /(閉店いたしました|閉店しました|閉店のお知らせ|営業を終了|営業終了いたしました|閉業|閉鎖いたしました|休業中|長期休業|移転いたしました|移転のお知らせ|リニューアル(のため|工事)|一時休業)/;
const NOISE = /(閉店時間|閉店間際|閉店30分前|閉店後|営業終了時刻|ご来店の際|当日の営業終了)/;

const DATED = /(\d{1,2}月\d{1,2}日|\d{1,2}\/\d{1,2}[（(]|年末年始|お盆)/;
function snippets(text, re, max = 4) {
  const out = [];
  const seen = new Set();
  const lines = text.split("\n").map((x) => x.trim()).filter(Boolean);
  for (let i = 0; i < lines.length; i++) {
    let s = lines[i];
    if (s.length > 400 || !re.test(s) || (re !== CLOSED && DATED.test(s))) continue;
    // 「営業時間」のような見出しだけの行は、次の行（中身）とつなげる
    if (s.length < 16 && lines[i + 1]) s += " " + lines[i + 1] + (lines[i + 1].length < 16 && lines[i + 2] ? " " + lines[i + 2] : "");
    const key = s.slice(0, 120);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(s.slice(0, 200));
    if (out.length >= max) break;
  }
  return out;
}
const hash = (arr) => createHash("sha1").update(arr.join("\n")).digest("hex").slice(0, 12);
const times = (s) => new Set([...s.normalize("NFKC").matchAll(/([0-2]?\d)[:：]([0-5]\d)/g)].map((m) => `${Number(m[1])}:${m[2]}`));

// ---- 見回り ----
const targets = listings.filter((l) => !only || new RegExp(only).test(l.id));
const pages = {}; // url -> 今回の結果（比較元として保存する分）
const report = []; // 店ごとの結果
const fetched = new Map();

for (const l of targets) {
  const urls = l.sources.filter((s) => s.official && !SKIP_HOST.test(new URL(s.url).hostname));
  const r = { id: l.id, name: l.name, station: l.station, purposes: l.purposes, checkedAt: l.checkedAt, kind: "unchanged", items: [] };
  if (!urls.length) {
    r.kind = "manual";
    r.items.push({ type: "no-official", msg: `公式ページが出典に無い（${l.sources.map((s) => new URL(s.url).hostname).join("・")}）。手で確かめるか、公式ページを探して出典に足す` });
    report.push(r);
    continue;
  }
  for (const s of urls) {
    if (!fetched.has(s.url)) fetched.set(s.url, await getPage(s.url));
    const p = fetched.get(s.url);
    const old = prev.pages[s.url];
    if (p.status === "robots" || p.status === "blocked") {
      r.items.push({ type: "cannot-read", url: s.url, msg: p.status === "robots" ? "robots.txt で自動取得を断っているので読まない" : `サイトに断られた（${p.code}）` });
      continue;
    }
    if (p.status === "error" && !/^(404|410)$/.test(String(p.code))) {
      // つながらない・サーバーの不調（5xx）は一時的なことが多いので、閉店の疑いにはしない
      r.items.push({ type: "cannot-read", url: s.url, msg: `今回は読めなかった（${p.code}）。次回も続くなら手で確かめる` });
      continue;
    }
    if (p.status === "error") {
      // 404/410 や、店ページから一覧・トップへ飛ばされたときは閉店や移転のことが多い
      r.items.push({ type: "gone", url: s.url, msg: `ページが開けない（${p.code}）。閉店・移転・URL変更の可能性` });
      continue;
    }
    const moved = new URL(p.finalUrl).pathname.replace(/\/$/, "") === "" && new URL(s.url).pathname.replace(/\/$/, "") !== "";
    if (moved) r.items.push({ type: "gone", url: s.url, msg: `サイトのトップに飛ばされた（${p.finalUrl}）。店のページが消えた可能性` });
    const closed = snippets(p.text, CLOSED, 3).filter((x) => !NOISE.test(x));
    if (closed.length) r.items.push({ type: "closed", url: s.url, msg: "閉店・休業・移転らしい記載", now: closed });
    const cur = {};
    for (const [k, re] of Object.entries(TOPICS)) {
      const sn = snippets(p.text, re);
      cur[k] = { h: hash(sn), sn };
      if (old?.topics?.[k] && old.topics[k].h !== cur[k].h) {
        r.items.push({ type: "changed", topic: k, url: s.url, msg: "前回の見回りから書き方が変わった", before: old.topics[k].sn, now: sn });
      }
    }
    pages[s.url] = { checked: new Date().toISOString().slice(0, 10), topics: cur };
    // 掲載している営業時間の時刻が、公式ページのどこにも無い
    const ours = times(l.hours);
    const theirs = times(p.text);
    const missing = [...ours].filter((t) => !theirs.has(t));
    if (ours.size && theirs.size && missing.length) {
      r.items.push({ type: "hours-mismatch", url: s.url, msg: `掲載の営業時間「${l.hours}」の ${missing.join("・")} が公式ページに見当たらない`, now: cur.hours.sn });
    }
  }
  // 確認日を進めてよい店：出典がすべて公式ページで、どれも読めて、前回の比較元がある
  r.touchable = urls.length === l.sources.length && urls.every((s) => fetched.get(s.url)?.status === "ok" && prev.pages[s.url]);
  const types = new Set(r.items.map((i) => i.type));
  r.kind = types.has("closed") || types.has("gone") ? "alert"
    : types.has("changed") || types.has("hours-mismatch") ? "changed"
    : r.items.length && r.items.every((i) => i.type === "cannot-read") ? "manual"
    : "unchanged";
  report.push(r);
}
await browser?.close().catch(() => {});

// ---- 書き出し ----
const today = new Date().toISOString().slice(0, 10);
const label = { alert: "閉店・移転の疑い", changed: "変わった・合わない", manual: "自動では読めない（手で確かめる）", unchanged: "変化なし" };
const count = (k) => report.filter((r) => r.kind === k).length;
const md = [
  `# 掲載店の見回り（${today}）`,
  "",
  `対象 ${report.length}店（前回の比較元：${prev.saved ?? "なし（今回が初回）"}）。`,
  ...Object.keys(label).map((k) => `- ${label[k]}：${count(k)}店`),
  "",
  "ここに出たのは「公式ページの書き方が変わった」「掲載と合わない」というしるしだけ。公式ページを開いて確かめ、確かなものだけ listings.ts を直す。",
  "",
];
for (const k of ["alert", "changed"]) {
  const rs = report.filter((r) => r.kind === k);
  if (!rs.length) continue;
  md.push(`## ${label[k]}（${rs.length}店）`, "");
  for (const r of rs) {
    md.push(`### ${r.name}（${r.id}・確認日 ${r.checkedAt}）`);
    for (const i of r.items.filter((x) => x.type !== "cannot-read")) {
      md.push(`- **${i.topic ?? i.type}**：${i.msg}  `, `  ${i.url}`);
      if (i.before) md.push(`  - 前回：${i.before.join(" ／ ") || "（記載なし）"}`);
      if (i.now) md.push(`  - 今回：${i.now.join(" ／ ") || "（記載なし）"}`);
    }
    md.push("");
  }
}
const manual = report.filter((r) => r.kind === "manual");
if (manual.length) {
  md.push(`## ${label.manual}（${manual.length}店）`, "", "| 店 | 目的 | 確認日 | 理由 |", "|---|---|---|---|");
  for (const r of manual) md.push(`| ${r.name}（${r.id}） | ${r.purposes.join("・")} | ${r.checkedAt} | ${r.items[0]?.msg ?? ""} |`);
  md.push("");
}
mkdirSync("out", { recursive: true });
writeFileSync("out/listings-check.md", md.join("\n"));
writeFileSync("out/listings-check.json", JSON.stringify({ date: today, report }, null, 1));
if (save) {
  mkdirSync("data/watch", { recursive: true });
  // 今回読めなかったページは前回の比較元を残す
  writeFileSync(SNAP, JSON.stringify({ saved: today, pages: { ...prev.pages, ...pages } }, null, 1) + "\n");
}
if (touch) {
  const ids = new Set(report.filter((r) => r.kind === "unchanged" && r.touchable).map((r) => r.id));
  let n = 0;
  for (const f of ["src/data/listings.ts", "src/data/listings-independent.ts"]) {
    const src = readFileSync(f, "utf8");
    // id: "..." の後ろで最初に出てくる checkedAt を書きかえる
    const next = src.replace(/(id: "([^"]+)"[\s\S]*?checkedAt: ")(\d{4}-\d{2}-\d{2})(")/g, (m, a, id, d, b) => {
      if (!ids.has(id) || d >= today) return m;
      n += 1;
      return a + today + b;
    });
    if (next !== src) writeFileSync(f, next);
  }
  console.log(`確認日を ${today} にした店：${n}`);
}
console.log(`${report.length}店：${Object.keys(label).map((k) => `${label[k]} ${count(k)}`).join("、")} → out/listings-check.md`);
