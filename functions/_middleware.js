import { CANONICAL_HOST, REDIRECT_HOSTS, PATH_REDIRECTS } from "./_redirect-rules.js";

/**
 * すべてのページの前に動く処理（Cloudflare Pages Functions）。
 * 1. 旧ドメイン・www・本番の pages.dev は thirdplace-japan.com の同じURLへ 301
 * 2. まとめた記事のURLは駅ページへ 301
 * 3. プレビュー（<hash>.<project>.pages.dev）は検索エンジンに載せない
 * /_next/ や画像は public/_routes.json でここを通さない（無料枠の節約）。
 */
export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  const host = url.hostname.toLowerCase();
  const labels = host.split(".");
  const isPagesDev = host.endsWith(".pages.dev");
  const isProdPagesDev = isPagesDev && labels.length === 3; // <project>.pages.dev
  const isPreview = isPagesDev && labels.length > 3; // <hash or branch>.<project>.pages.dev

  if (REDIRECT_HOSTS.has(host) || isProdPagesDev) {
    return Response.redirect(`https://${CANONICAL_HOST}${url.pathname}${url.search}`, 301);
  }

  for (const [from, to] of Object.entries(PATH_REDIRECTS)) {
    if (url.pathname === from || url.pathname.startsWith(from + "/")) {
      return new Response(null, { status: 301, headers: { Location: to } });
    }
  }

  const res = await next();
  const out = new Response(res.body, res);
  // Netlify と同じく HTTPS を固定（_routes.json で除外したファイルには public/_headers で付ける）
  out.headers.set("Strict-Transport-Security", "max-age=31536000");
  if (isPreview) out.headers.set("X-Robots-Tag", "noindex");
  return out;
}
