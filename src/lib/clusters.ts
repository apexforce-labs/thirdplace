import { articles } from "@/data/articles";
import { stationBySlug } from "@/data/stations";
import type { Article, ArticleIcon } from "@/lib/types";

/*
  トピッククラスター：テーマごとに「まとめ記事（ピラー）」を1本置き、
  条件別・区別・駅別の記事（子記事）をグループに分けて束ねる。
  ・ピラーはすべての子記事へリンクする
  ・子記事は、パンくずとページ下の「同じテーマの記事」でピラーと兄弟記事へリンクする
  新しい犬の記事は、slug をどれかのグループに足す。駅の記事（station あり）は「駅・エリア」に自動で入る
*/

export type ClusterGroup = {
  key: string;
  label: string;
  icon: ArticleIcon;
  /** グループの記事（ピラーに並べる順）。short はカードに出す短い名前 */
  items: { slug: string; short: string }[];
};

export type Cluster = {
  key: string;
  /** まとめ記事の slug */
  pillar: string;
  /** パンくずや見出しで使う短い名前 */
  name: string;
  /** パンくずで、まとめ記事の一つ上に置くページ */
  hub: { href: string; label: string };
  groups: ClusterGroup[];
};

const DOG_GROUPS: ClusterGroup[] = [
  {
    key: "size", label: "犬の大きさ・席で選ぶ", icon: "dog",
    items: [
      { slug: "large-dog-cafe-tokyo", short: "大型犬と店内に入れる" },
      { slug: "medium-dog-cafe-tokyo", short: "中型犬OK" },
      { slug: "dog-inside-cafe-tokyo", short: "店内OK（大きさ別）" },
      { slug: "large-dog-terrace-cafe-tokyo", short: "大型犬とテラス席" },
      { slug: "dog-terrace-cafe-tokyo", short: "テラス席OK" },
      { slug: "indoor-dog-cafe-tokyo", short: "店内だけで過ごす" },
    ],
  },
  {
    key: "time", label: "天気・時間で選ぶ", icon: "clock",
    items: [
      { slug: "rainy-day-dog-cafe-tokyo", short: "雨の日" },
      { slug: "station-dog-cafe-rainy-day-tokyo", short: "雨の日・駅から近い" },
      { slug: "morning-dog-cafe-tokyo", short: "朝9時までに開く" },
      { slug: "night-dog-cafe-tokyo", short: "22時以降も開いている" },
    ],
  },
  {
    key: "access", label: "行き方で選ぶ", icon: "info",
    items: [
      { slug: "dog-cafe-parking-tokyo", short: "駐車場あり" },
      { slug: "parking-dog-terrace-cafe-tokyo", short: "駐車場あり・テラス" },
      { slug: "station-dog-terrace-cafe-tokyo", short: "駅から徒歩2分以内・テラス" },
    ],
  },
  {
    key: "stay", label: "過ごし方で選ぶ", icon: "food",
    items: [
      { slug: "dog-menu-cafe-tokyo", short: "犬用メニューあり" },
      { slug: "dog-run-cafe-tokyo", short: "ドッグラン付き" },
      { slug: "dog-cafe-wifi-tokyo", short: "Wi-Fiあり・作業できる" },
      { slug: "dog-hatsumode-cafe-tokyo", short: "犬と初詣のあとに" },
    ],
  },
  {
    key: "ward", label: "区で選ぶ", icon: "terrace",
    items: [
      { slug: "shibuya-ward-dog-friendly-cafe", short: "渋谷区" },
      { slug: "meguro-dog-friendly-cafe", short: "目黒区" },
      { slug: "setagaya-dog-friendly-cafe", short: "世田谷区" },
      { slug: "koto-dog-friendly-cafe", short: "江東区" },
      { slug: "adachi-dog-friendly-cafe", short: "足立区" },
    ],
  },
];

function buildDogCluster(): Cluster {
  const listed = new Set(DOG_GROUPS.flatMap((g) => g.items.map((i) => i.slug)));
  // 駅の記事は「駅・エリア」に自動で入れる（駅名の読みの順）
  const stationItems = articles
    .filter((a) => a.purpose === "dog" && a.station && !listed.has(a.slug))
    .map((a) => ({ a, st: stationBySlug(a.station!) }))
    .sort((x, y) => (x.st?.kana ?? "").localeCompare(y.st?.kana ?? "", "ja"))
    .map(({ a, st }) => ({ slug: a.slug, short: st?.name ?? a.slug }));
  return {
    key: "dog",
    pillar: "dog-cafe-tokyo",
    name: "東京のドッグカフェ",
    hub: { href: "/dog/", label: "犬と行く" },
    groups: [...DOG_GROUPS, { key: "station", label: "駅・エリアで選ぶ", icon: "terrace", items: stationItems }],
  };
}

export const DOG_CLUSTER = buildDogCluster();
const CLUSTERS = [DOG_CLUSTER];

/** 記事が入っているクラスターと、そのグループ（ピラー自身なら group なし） */
export function clusterOf(slug: string): { cluster: Cluster; group?: ClusterGroup } | undefined {
  for (const cluster of CLUSTERS) {
    if (cluster.pillar === slug) return { cluster };
    const group = cluster.groups.find((g) => g.items.some((i) => i.slug === slug));
    if (group) return { cluster, group };
  }
  return undefined;
}

/** カードに出す店の数：タイトルの「◯選」。ない記事（雨の日の入口など）は出さない */
export function shopCount(a: Article): number {
  const m = a.title.match(/(\d+)選/);
  return m ? Number(m[1]) : 0;
}

export type ClusterCard = { slug: string; short: string; title: string; n: number };

/** グループの記事を、表示用のカードにする（記事がないものは除く） */
export function groupCards(g: ClusterGroup): ClusterCard[] {
  return g.items.flatMap((i) => {
    const a = articles.find((x) => x.slug === i.slug);
    return a ? [{ slug: a.slug, short: i.short, title: a.title, n: shopCount(a) }] : [];
  });
}

/** クラスターの記事数（ピラーを含む） */
export const clusterSize = (c: Cluster) => 1 + c.groups.reduce((s, g) => s + groupCards(g).length, 0);
