// IndexNow で、サイトマップの全URLを Bing などの検索エンジンにまとめて知らせる。
// ChatGPT の検索や Copilot は Bing の索引を使うので、更新が AI の回答に早く載りやすくなる。
// 使い方: node scripts/indexnow.mjs （main への反映後に GitHub Actions から自動で動く）
const SITE = process.env.SITE_URL || "https://thirdplace-japan.com";
const KEY = "4db41f19f8904d33217574501d9a52c1"; // public/<KEY>.txt と同じ値（IndexNow の決まりで公開してよい）

const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
if (urls.length === 0) throw new Error("サイトマップにURLがない");

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls.slice(0, 10000) }),
});
console.log(`IndexNow: ${urls.length}件を送信 → ${res.status}`);
if (res.status >= 400) process.exit(1);
