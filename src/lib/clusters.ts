import { articles } from "@/data/articles";
import { stationBySlug } from "@/data/stations";
import { sbNewYear } from "@/data/starbucksNewYear";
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
  /** false：パンくずだけ束ねて、まとめの地図・ページ下の案内は出さない（記事側に専用の案内カードがあるとき） */
  nav?: boolean;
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
      { slug: "dog-lunch-tokyo", short: "ランチできる" },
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

/* 作業・勉強カフェのクラスター。ピラーは「東京で勉強できるカフェ」。年末年始の記事は別に束ねるので入れない */
const WORK_GROUPS: ClusterGroup[] = [
  {
    key: "time", label: "時間・条件で選ぶ", icon: "clock",
    items: [
      { slug: "early-morning-work-cafe-tokyo", short: "朝7時前に開く" },
      { slug: "late-night-work-cafe-tokyo", short: "夜23時まで開いている" },
      { slug: "non-smoking-work-cafe-tokyo", short: "全席禁煙" },
      { slug: "shibuya-quiet-work-cafe", short: "渋谷で静かに作業" },
    ],
  },
  {
    key: "chain", label: "チェーンの電源・Wi-Fiで選ぶ", icon: "power",
    items: [{ slug: "chain-cafe-wifi-power", short: "チェーン11社をくらべる" }],
  },
  {
    key: "study", label: "受験・勉強に使う", icon: "seat",
    items: [
      { slug: "exam-study-cafe-by-station", short: "共通テスト前の自習" },
      { slug: "kyotsu-test-venue-cafe-tokyo", short: "会場の近くで待つ" },
      { slug: "free-study-space-exam-tokyo", short: "無料の自習スペース" },
      { slug: "winter-break-study-cafe-tokyo", short: "年末年始の勉強場所" },
      { slug: "famires-study-power-wifi", short: "ファミレスを比べる" },
      { slug: "mcdonalds-study", short: "マックで勉強" },
      { slug: "cafe-study-how-long", short: "カフェで何時間まで？" },
    ],
  },
  {
    key: "tips", label: "使い方のコツ", icon: "info",
    items: [
      { slug: "web-meeting-cafe-manners", short: "カフェからWeb会議" },
    ],
  },
];

function buildWorkCluster(): Cluster {
  const listed = new Set(WORK_GROUPS.flatMap((g) => g.items.map((i) => i.slug)));
  const pillar = "study-cafe-tokyo";
  const stationItems = articles
    .filter((a) => (a.purpose ?? "work") === "work" && a.station && a.slug !== pillar && !listed.has(a.slug))
    .map((a) => ({ a, st: stationBySlug(a.station!) }))
    .sort((x, y) => (x.st?.kana ?? "").localeCompare(y.st?.kana ?? "", "ja"))
    .map(({ a, st }) => ({ slug: a.slug, short: st?.name ?? a.slug }));
  return {
    key: "work",
    pillar,
    name: "東京の作業・勉強カフェ",
    hub: { href: "/work/", label: "カフェ作業" },
    groups: [{ key: "station", label: "駅で選ぶ", icon: "terrace", items: stationItems }, ...WORK_GROUPS],
  };
}

export const WORK_CLUSTER = buildWorkCluster();

/* チェーン別の電源・Wi-Fi。ピラーは「カフェチェーンのWi-Fi・電源比較」 */
export const CHAIN_CLUSTER: Cluster = {
  key: "chain",
  pillar: "chain-cafe-wifi-power",
  name: "チェーンの電源・Wi-Fi",
  hub: { href: "/work/", label: "カフェ作業" },
  groups: [
    {
      key: "brand", label: "チェーンで選ぶ", icon: "power",
      items: [
        { slug: "komeda-wifi-power", short: "コメダ" },
        { slug: "renoir-wifi-power", short: "ルノアール" },
        { slug: "excelsior-wifi-power", short: "エクセルシオール" },
        { slug: "veloce-wifi-power", short: "ベローチェ" },
        { slug: "saint-marc-wifi-power", short: "サンマルク" },
        { slug: "ueshima-wifi-power", short: "上島珈琲店" },
        { slug: "tullys-wifi-power", short: "タリーズ" },
        { slug: "doutor-wifi-power", short: "ドトール" },
        { slug: "starbucks-wifi-power", short: "スタバ" },
        { slug: "pronto-wifi-power", short: "プロント" },
      ],
    },
    {
      key: "area", label: "駅で選ぶ（コメダ）", icon: "terrace",
      items: [
        { slug: "komeda-power-shinjuku-shibuya", short: "新宿・渋谷・下北沢" },
        { slug: "komeda-power-ikebukuro-kichijoji", short: "池袋・吉祥寺・秋葉原" },
      ],
    },
  ],
};

/** 区・市のスタバのページ：スタバの記事と同じく、東京23区→多摩→神奈川→埼玉→千葉の順、その中は店の多い順 */
function sbWardItems() {
  const region = (w: string) =>
    TOKYO_23.includes(w) ? 0 : /^(横浜市|川崎市|相模原市)/.test(w) ? 2 : /^さいたま市/.test(w) ? 3 : /^(千葉市|船橋市)/.test(w) ? 4 : 1;
  const count = (w: string) => sbNewYear.filter((r) => r.ward === w).length;
  return articles
    .filter((a) => /^starbucks-new-year-(?!hours$)/.test(a.slug))
    .map((a) => ({ slug: a.slug, short: a.title.split("のスタバ")[0] }))
    .sort((x, y) => region(x.short) - region(y.short) || count(y.short) - count(x.short));
}
const TOKYO_23 = ["千代田区", "中央区", "港区", "新宿区", "文京区", "台東区", "墨田区", "江東区", "品川区", "目黒区", "大田区", "世田谷区", "渋谷区", "中野区", "杉並区", "豊島区", "北区", "荒川区", "板橋区", "練馬区", "足立区", "葛飾区", "江戸川区"];

/* 年末年始（〜1/3）。記事側に専用の案内カードがあるので、パンくずだけ束ねる */
export const NEW_YEAR_CLUSTER: Cluster = {
  key: "new-year",
  pillar: "new-year-cafe-hours-tokyo",
  name: "年末年始のカフェ",
  hub: { href: "/work/", label: "カフェ作業" },
  nav: false,
  groups: [
    { key: "chain", label: "チェーンで選ぶ", icon: "clock", items: [{ slug: "starbucks-new-year-hours", short: "スタバ" }, { slug: "renoir-new-year-hours", short: "ルノアール" }, { slug: "komeda-power-shinjuku-shibuya", short: "コメダ（新宿・渋谷）" }, { slug: "komeda-power-ikebukuro-kichijoji", short: "コメダ（池袋・吉祥寺）" }] },
    { key: "ward", label: "区・市のスタバ", icon: "terrace", items: sbWardItems() },
    { key: "study", label: "勉強・犬と出かける", icon: "seat", items: [{ slug: "winter-break-study-cafe-tokyo", short: "年末年始の勉強場所" }, { slug: "dog-hatsumode-cafe-tokyo", short: "犬と初詣のあとに" }] },
  ],
};

// 先に見つかったクラスターが、その記事のパンくずになる
const CLUSTERS = [DOG_CLUSTER, CHAIN_CLUSTER, NEW_YEAR_CLUSTER, WORK_CLUSTER];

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
