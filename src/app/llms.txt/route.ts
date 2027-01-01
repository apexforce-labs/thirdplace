import { articles } from "@/data/articles";
import { stations } from "@/data/stations";
import { listings, stationSlugsFor } from "@/data/listings";
import { SITE_URL } from "@/lib/site";
import { dogRuns } from "@/data/dogruns";
import { readyTopics, topicItems } from "@/data/workTopics";
import { readyScenes, sceneShops } from "@/lib/scenes";

export const dynamic = "force-static";

/** AIアシスタント向けのサイト案内（llms.txt）。記事と駅ページの一覧を、内容の短い説明つきで出す */
export function GET() {
  const workStations = stationSlugsFor("work");
  const dogStations = stationSlugsFor("dog");
  const name = (slug: string) => stations.find((s) => s.slug === slug)?.name ?? slug;
  const count = (slug: string, p: "work" | "dog") => listings.filter((l) => l.station === slug && l.purposes.includes(p)).length;
  const lines = [
    "# Third place",
    "",
    "> 東京の駅ごとに、作業・勉強できるカフェ（電源・Wi-Fi・席数・営業時間）と、犬と入れるカフェ（店内OKかテラスのみか・犬用メニュー・駐車場）をまとめたサイト。各店の情報は、お店の公式サイトや、お店が予約サイトに載せている店舗情報で確かめたものだけを、出典つきで載せている。静かさや混み具合など、測っていないことは書かない。",
    "",
    "## 調べ方",
    `- [このサイトについて（調べ方と掲載の基準）](${SITE_URL}/about/): 公式に書かれていない項目は「記載なし」とし、推測で埋めない。各お店のページに確認日と出典がある`,
    `- [東京のカフェの調査データ（電源・Wi-Fi・犬連れの割合、駅別の表）](${SITE_URL}/data/tokyo-cafes/): 掲載店の公式情報から数えた集計。出典リンクを添えれば引用自由（CC BY 4.0）`,
    `- [全データ版](${SITE_URL}/llms-full.txt): 駅ごとの全掲載店の要約（電源・Wi-Fi・営業時間・犬連れのルール）`,
    "",
    "## 作業・勉強できるカフェの記事",
    ...articles.filter((a) => (a.purpose ?? "work") === "work").map((a) => `- [${a.title}](${SITE_URL}/articles/${a.slug}/): ${a.lead}`),
    "",
    "## 犬と行けるカフェの記事",
    ...articles.filter((a) => a.purpose === "dog").map((a) => `- [${a.title}](${SITE_URL}/articles/${a.slug}/): ${a.lead}`),
    "",
    "## 駅ごとの作業カフェ",
    ...workStations.map((s) => `- [${name(s)}駅の作業カフェ](${SITE_URL}/work/${s}/): ${count(s, "work")}店。電源・Wi-Fi・営業時間を公式情報で確認`),
    "",
    "## 条件で絞った作業カフェ（駅×電源・夜・静か など）",
    ...readyTopics().map((t) => `- [${t.h1(name(t.station))}](${SITE_URL}/work/${t.station}/${t.slug}/): ${topicItems(t).length}店`),
    "",
    "## シーンで探す（朝早く・夜遅く・犬と店内 など、駅をまたいだ一覧）",
    ...readyScenes().map((sc) => `- [${sc.h1}](${SITE_URL}/scene/${sc.slug}/): ${sceneShops(sc).length}店。${sc.description}`),
    "",
    "## 駅ごとの犬と入れるお店",
    ...dogStations.map((s) => `- [${name(s)}駅で犬と入れるお店](${SITE_URL}/dog/${s}/): ${count(s, "dog")}店。店内OKかテラスのみかをお店の情報で確認`),
    "",
    "## 東京の都立公園のドッグラン",
    `- [東京の都立公園ドッグラン12か所](${SITE_URL}/dogrun/): 都立12公園共通の利用登録（WEB申請）のしかたと、公園ごとの体重の区分・頭数・駐車場`,
    ...dogRuns.map((r) => `- [${r.park}のドッグラン](${SITE_URL}/dogrun/${r.id}/): ${r.areas}。1人${r.perPerson}。駐車場${r.parking.startsWith("あり") ? "あり" : "は要確認"}。${r.access}`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
