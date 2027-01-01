// 301 転送のルール（Netlify の netlify.toml [[redirects]] から移したもの）。
// Cloudflare Pages では Functions を通るリクエストに public/_redirects が効かないため、ここで処理する。

export const CANONICAL_HOST = "thirdplace-japan.com";

// 旧ドメイン・www からは、新ドメインの同じページへ（2026-12-08）
export const REDIRECT_HOSTS = new Set([
  "www.thirdplace-japan.com",
  "thirdplace.apexforce.co",
]);

// 駅ページと内容が重なる記事は駅ページにまとめる（2026-11-29, 2026-12-09）
// キーのパスそのもの、またはその下のパスを、値へ 301 で送る
export const PATH_REDIRECTS = {
  "/articles/shibuya-power-wifi-cafe": "/work/shibuya/",
  "/articles/shinjuku-power-wifi-cafe": "/work/shinjuku/",
  "/articles/yokohama-power-wifi-cafe": "/work/yokohama/",
  "/articles/ebisu-power-wifi-cafe": "/work/ebisu/",
  // 「渋谷 作業カフェ」「新宿 作業カフェ」で駅ページ1本に評価を集める検証（2027-01-01 kohh OK）。勉強3選・電源のコツは駅ページへ
  "/articles/shibuya-study-work-cafe": "/work/shibuya/",
  "/articles/shinjuku-study-work-cafe": "/work/shinjuku/",
  "/articles/shibuya-power-cafe-guide": "/work/shibuya/",
  // 霞空喫茶もあは公式サイトで「ペットの入店はご遠慮」と分かったので掲載から外した（2026-12-30）。江古田駅の犬ページもなくなる
  "/place/kakukissa-moa-ekoda": "/dog/",
  "/dog/ekoda": "/dog/",
};
