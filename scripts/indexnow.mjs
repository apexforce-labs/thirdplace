// IndexNow で、最近更新したページだけを Bing などの検索エンジンに知らせる。
// ChatGPT の検索や Copilot は Bing の索引を使うので、更新が AI の回答に早く載りやすくなる。
// 変わっていないページまで毎回送ると、送信そのものが軽く扱われやすいので、
// サイトマップの lastmod が直近 DAYS 日以内のURL（＋トップ）だけを送る。
// 使い方: node scripts/indexnow.mjs （main への反映後に GitHub Actions から自動で動く）
//   全URLを送りたいとき: INDEXNOW_ALL=1 node scripts/indexnow.mjs
//   URLを指定するとき:   node scripts/indexnow.mjs https://thirdplace-japan.com/articles/xxx/ ...
const SITE = process.env.SITE_URL || "https://thirdplace-japan.com";
const KEY = "4db41f19f8904d33217574501d9a52c1"; // public/<KEY>.txt と同じ値（IndexNow の決まりで公開してよい）
const DAYS = Number(process.env.INDEXNOW_DAYS || 3);

const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
  loc: m[1].match(/<loc>([^<]+)<\/loc>/)?.[1].trim(),
  lastmod: m[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1].trim(),
})).filter((e) => e.loc);
if (entries.length === 0) throw new Error("サイトマップにURLがない");

const since = new Date(Date.now() - DAYS * 86400000).toISOString().slice(0, 10);
const args = process.argv.slice(2).filter((a) => a.startsWith(SITE));
const urls = args.length
  ? args
  : process.env.INDEXNOW_ALL
    ? entries.map((e) => e.loc)
    : [`${SITE}/`, ...entries.filter((e) => e.lastmod && e.lastmod.slice(0, 10) >= since).map((e) => e.loc)];
const list = [...new Set(urls)].slice(0, 10000);

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: list }),
});
console.log(`IndexNow: ${list.length}件を送信（サイトマップ ${entries.length}件のうち ${since} 以降の更新分）→ ${res.status}`);
list.forEach((u) => console.log("  " + u));
if (res.status >= 400) process.exit(1);
