/**
 * お店ごとの「みんなの報告」の集計を返す（GET /api/visits?place=<id>）。
 * 集計は functions/api/form.js が報告のたびに KV の agg/<place> に書く。
 * ひとこと（comment）や個人を特定する情報は含まない。
 */
const EMPTY = { n: 0, last: null, totals: {}, bands: {}, recent: [] };

export async function onRequestGet({ request, env }) {
  const place = new URL(request.url).searchParams.get("place") ?? "";
  if (!/^[a-z0-9][a-z0-9-]{0,79}$/.test(place)) return new Response("bad place", { status: 400 });
  const agg = env.FORMS ? ((await env.FORMS.get(`agg/${place}`, "json")) ?? EMPTY) : EMPTY;
  return new Response(JSON.stringify(agg), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=60" },
  });
}
