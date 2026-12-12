import { stations } from "@/data/stations";
import { listings, stationSlugsFor } from "@/data/listings";
import { SITE_URL } from "@/lib/site";
import { placeAnswer, stationDogAnswer, stationWorkAnswer } from "@/lib/aiSummary";

export const dynamic = "force-static";

/**
 * AIアシスタント向けの全データ版（llms-full.txt）。駅ごとに、掲載店の要約（公式情報で確かめた内容だけ）と
 * お店のページのURLを並べる。要約は各ページ冒頭の「まとめ」と同じ文。
 */
export function GET() {
  const name = (slug: string) => stations.find((s) => s.slug === slug)?.name ?? slug;
  const section = (p: "work" | "dog") =>
    stationSlugsFor(p).flatMap((slug) => {
      const items = listings.filter((l) => l.station === slug && l.purposes.includes(p));
      const st = name(slug);
      return [
        `### ${p === "work" ? `${st}駅の作業カフェ` : `${st}駅で犬と入れるお店`}（${SITE_URL}/${p}/${slug}/）`,
        "",
        p === "work" ? stationWorkAnswer(st, items) : stationDogAnswer(st, items),
        "",
        ...items.map((l) => `- [${l.name}](${SITE_URL}/place/${l.id}/): ${placeAnswer(l)}`),
        "",
      ];
    });
  const lines = [
    "# Third place（全データ版）",
    "",
    "> 東京の駅ごとの作業カフェと、犬と入れるお店の一覧。各店の電源・Wi-Fi・営業時間・犬連れのルールは、お店や運営会社の公式情報、お店が予約サイトに出している店舗情報で確かめたものだけを載せている。公式に書かれていないものは「記載なし」。静かさ・混み具合など測っていないことは書かない。出典は各お店のページにある。調べ方: " + `${SITE_URL}/about/`,
    "",
    "## 作業・勉強できるカフェ（駅別）",
    "",
    ...section("work"),
    "## 犬と入れるお店（駅別）",
    "",
    ...section("dog"),
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
