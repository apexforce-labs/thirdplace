// 年末年始の営業（src/data/holidayHours.ts）を足すための見回り。
// 掲載店の出典ページを開いて、「年末年始」「12月31日」「1/1」「臨時休業」などの近くの文を書き出す。
// ページの中身を自動でデータにはしない（人が読んで、確かなものだけ holidayHours.ts に足す）。
//
// 使い方:
//   node scripts/check-holiday-hours.mjs            # まだ holidayHours.ts に無い店だけ
//   node scripts/check-holiday-hours.mjs --all      # 足した店も見直す
//   node scripts/check-holiday-hours.mjs --render   # JavaScript で中身を出すページ（スタバ・ドトールなど）も読む
//                                                     （Playwright が必要: npm i --no-save playwright）
// 結果は out/holiday-check.md に書く。
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

const all = process.argv.includes("--all");
const render = process.argv.includes("--render");

// TS のデータを一時フォルダに書き出して読む（型の import は消える）
const dir = mkdtempSync(join(tmpdir(), "holiday-"));
try {
  execFileSync("npx", ["tsc", "src/data/listings.ts", "src/data/holidayHours.ts", "--outDir", dir, "--module", "commonjs", "--target", "es2020", "--skipLibCheck"], { stdio: "ignore" });
} catch { /* @/lib/types が解決できない警告は無視（出力はされる） */ }
const require = createRequire(import.meta.url);
const { listings } = require(join(dir, "listings.js"));
const { holidayHours } = require(join(dir, "holidayHours.js"));
const done = new Set(holidayHours.map((h) => h.id));

const KW = /(年末年始|年末|年始|12月3[01]日|12\/3[01]|1月[1-5]日|1\/[1-5][（(]|元日|元旦|大晦日|臨時休業|臨時営業)/g;
const clean = (html) => html
  .replace(/<!--[\s\S]*?-->/g, " ") // コメントの中（公開前の表など）は読まない
  .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ")
  .replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");
// 予約サイトのメニューに出る「忘年会・新年会特集」などは店の案内ではないので外す
const noise = /忘年会・新年会|年末年始のイベントにぴったり|おせち|年末年始の準備|出荷|1970年1月1日|予告なく臨時休業/;

let browser;
if (render) {
  const { chromium } = await import("playwright");
  browser = await chromium.launch();
}
async function textOf(url) {
  if (browser) {
    // 重いページでブラウザが落ちたら、起動しなおして続ける
    if (!browser.isConnected()) browser = await (await import("playwright")).chromium.launch();
    let page;
    try { page = await browser.newPage({ locale: "ja-JP" }); } catch {
      browser = await (await import("playwright")).chromium.launch();
      page = await browser.newPage({ locale: "ja-JP" });
    }
    try {
      await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
      return (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, " ");
    } catch { return ""; } finally { await page.close().catch(() => {}); }
  }
  try {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (thirdplace holiday check)" }, signal: AbortSignal.timeout(20000) });
    return clean(await res.text());
  } catch { return ""; }
}

const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7);
const targets = listings.filter((l) => (all || !done.has(l.id)) && (!only || new RegExp(only).test(l.id)));
const out = [`# 年末年始の見回り（${new Date().toISOString().slice(0, 10)}）`, "", `対象 ${targets.length}店。見つかった文を読んで、確かなものだけ src/data/holidayHours.ts に足す。年の書かれていない「12/31〜1/2休み」は去年の案内のこともあるので、年や曜日で確かめる。`, ""];
let hits = 0;
for (const l of targets) {
  const found = [];
  for (const s of l.sources) {
    const t = await textOf(s.url);
    const seen = new Set();
    for (const m of t.matchAll(KW)) {
      const snip = t.slice(Math.max(0, m.index - 50), m.index + 140).trim();
      const key = snip.slice(40, 90);
      if (noise.test(snip) || seen.has(key)) continue;
      seen.add(key);
      found.push(`- ${snip}\n  （${s.label} ${s.url}）`);
      if (seen.size >= 3) break;
    }
  }
  if (found.length) {
    hits += 1;
    out.push(`## ${l.name}（${l.id}）${done.has(l.id) ? " ※登録済み" : ""}`, ...found, "");
  }
}
await browser?.close().catch(() => {});
mkdirSync("out", { recursive: true });
writeFileSync("out/holiday-check.md", out.join("\n"));
console.log(`${targets.length}店を見て、${hits}店で年末年始らしい記載あり → out/holiday-check.md`);
