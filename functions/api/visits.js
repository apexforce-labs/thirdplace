/**
 * お店ごとの「みんなの報告」の集計を返す。
 * - GET /api/visits?place=<id>            1店の集計（お店ページ）
 * - GET /api/visits?places=<id>,<id>,...  複数店の件数だけ（記事の店カード。最大40店。2分キャッシュ）
 * 集計は functions/api/form.js が報告のたびに KV の agg/<place> に書く。
 * ひとこと（comment）や個人を特定する情報は含まない。
 */
const EMPTY = { n: 0, last: null, totals: {}, bands: {}, recent: [] };
const ID = /^[a-z0-9][a-z0-9-]{0,79}$/;

export async function onRequestGet({ request, env, waitUntil }) {
  const url = new URL(request.url);
  const many = url.searchParams.get("places");
  if (many !== null) {
    const ids = [...new Set(many.split(",").filter((x) => ID.test(x)))].slice(0, 40).sort();
    const cacheKey = new Request(`${url.origin}/api/visits?places=${ids.join(",")}`);
    const cache = typeof caches !== "undefined" ? caches.default : null;
    const hit = cache && (await cache.match(cacheKey));
    if (hit) return hit;
    const out = {};
    if (env.FORMS) {
      const aggs = await Promise.all(ids.map((id) => env.FORMS.get(`agg/${id}`, "json")));
      ids.forEach((id, i) => { const a = aggs[i]; if (a && a.n > 0) out[id] = { n: a.n, last: a.last, totals: a.totals ?? {} }; });
    }
    const res = new Response(JSON.stringify(out), {
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=120" },
    });
    if (cache) waitUntil?.(cache.put(cacheKey, res.clone()));
    return res;
  }
  const place = url.searchParams.get("place") ?? "";
  if (!ID.test(place)) return new Response("bad place", { status: 400 });
  const agg = env.FORMS ? ((await env.FORMS.get(`agg/${place}`, "json")) ?? EMPTY) : EMPTY;
  return new Response(JSON.stringify(agg), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=60" },
  });
}
