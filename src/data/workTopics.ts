import type { Listing } from "@/data/listings";
import { listingsByStation } from "@/data/listings";
import { hasPower, isBigChain, opensLate } from "@/lib/workSeo";

/**
 * 作業カフェの「絞り込みページ」（/work/[station]/[topic]/）。
 * 検索で細かく探される言葉（「横浜西口 電源」「新宿 電源 カフェ 夜」など）ごとに、駅ページの店を絞って出す。
 * 出口の分け方は、各店の公式情報の住所・アクセスを見て手で振り分けたもの。
 */
export type WorkTopic = {
  station: string;
  slug: string;
  label: string; // チップや見出しに出す短い名前「西口」「電源×夜」
  title: (stationName: string, n: number) => string;
  h1: (stationName: string) => string;
  lead: string;
  ids?: string[]; // 出口で分けるときの店
  test?: (l: Listing) => boolean; // 条件で分けるとき
};

const area = (station: string, slug: string, label: string, ids: string[], lead: string): WorkTopic => ({
  station, slug, label, ids, lead,
  title: (s, n) => `${s}駅${label}の作業・勉強カフェ${n}選｜電源・Wi-Fiを公式情報で確認`,
  h1: (s) => `${s}駅${label}で作業・勉強できるカフェ`,
});

export const workTopics: WorkTopic[] = [
  {
    station: "shinjuku", slug: "power-night", label: "電源×夜", test: (l) => hasPower(l) && opensLate(l),
    title: (s, n) => `${s}で夜遅くまで電源が使えるカフェ${n}選｜22時以降も営業・作業向け`,
    h1: (s) => `${s}駅で夜遅くまで電源が使えるカフェ`,
    lead: "電源があると公式に書かれていて、22時以降まで開いている店だけを集めました。",
  },
  {
    station: "shibuya", slug: "power-night", label: "電源×夜", test: (l) => hasPower(l) && opensLate(l),
    title: (s, n) => `${s}で夜遅くまで電源が使えるカフェ${n}選｜22時以降も営業・作業向け`,
    h1: (s) => `${s}駅で夜遅くまで電源が使えるカフェ`,
    lead: "電源があると公式に書かれていて、22時以降まで開いている店だけを集めました。",
  },
  {
    station: "ikebukuro", slug: "power-night", label: "電源×夜", test: (l) => hasPower(l) && opensLate(l),
    title: (s, n) => `${s}で夜遅くまで電源が使えるカフェ${n}選｜22時以降も営業・作業向け`,
    h1: (s) => `${s}駅で夜遅くまで電源が使えるカフェ`,
    lead: "電源があると公式に書かれていて、22時以降まで開いている店だけを集めました。",
  },
  {
    station: "tokyo", slug: "power-night", label: "電源×夜", test: (l) => hasPower(l) && opensLate(l),
    title: (s, n) => `${s}で夜遅くまで電源が使えるカフェ${n}選｜22時以降も営業・作業向け`,
    h1: (s) => `${s}駅で夜遅くまで電源が使えるカフェ`,
    lead: "電源があると公式に書かれていて、22時以降まで開いている店だけを集めました。",
  },
  {
    station: "akihabara", slug: "power-night", label: "電源×夜", test: (l) => hasPower(l) && opensLate(l),
    title: (s, n) => `${s}で夜遅くまで電源が使えるカフェ${n}選｜22時以降も営業・作業向け`,
    h1: (s) => `${s}駅で夜遅くまで電源が使えるカフェ`,
    lead: "電源があると公式に書かれていて、22時以降まで開いている店だけを集めました。",
  },
  {
    station: "kichijoji", slug: "power-night", label: "電源×夜", test: (l) => hasPower(l) && opensLate(l),
    title: (s, n) => `${s}で夜遅くまで電源が使えるカフェ${n}選｜22時以降も営業・作業向け`,
    h1: (s) => `${s}駅で夜遅くまで電源が使えるカフェ`,
    lead: "電源があると公式に書かれていて、22時以降まで開いている店だけを集めました。",
  },
  area("shinjuku", "west-exit", "西口", [
    "renoir-shinjuku-halc-yoko", "tullys-shinjuku-center-bldg", "saint-marc-shinjuku-nishiguchi-ekimae", "veloce-nishi-shinjuku",
    "tajimaya-coffee-honten", "renoir-shinjuku-nishiguchi-ekimae", "cafe-la-voie-kadoya-hotel-shinjuku",
  ], "西新宿・都庁側。オフィス街の中の店が多い。"),
  area("shinjuku", "south-exit", "南口・新南口", [
    "blue-bottle-shinjuku", "starbucks-shinjuku-southern-terrace", "saint-marc-shinjuku-shin-minamiguchi", "pronto-shinjuku-mines-tower",
    "caffice-shinjuku", "edinburgh-shinjuku", "renoir-shinjuku-nishiguchi-ekimae",
  ], "甲州街道とバスタ新宿の周り。代々木・新宿三丁目側にも歩ける。"),
  area("shinjuku", "east-exit", "東口・新宿三丁目", [
    "excelsior-shinjuku-3chome", "saint-marc-lumine-est-shinjuku", "brooklyn-parlor-shinjuku", "pronto-shinjuku-higashiguchi",
    "coffee-seibu-honten-shinjuku", "attic-room-shinjuku", "coto-cafe-shinjuku", "edinburgh-shinjuku",
    "veloce-seibu-shinjuku-brick-st", "the-station-cafe-bar-shinjuku-prince", "crospot-cafe-bar-shinjuku",
  ], "東口から新宿三丁目・歌舞伎町まで。夜遅くまで開く店が多い。"),
  {
    station: "yokohama", slug: "power", label: "電源あり", test: hasPower,
    title: (s, n) => `${s}駅の電源（コンセント）があるカフェ${n}選｜作業・勉強向け`,
    h1: (s) => `${s}駅で電源（コンセント）が使えるカフェ`,
    lead: "電源やコンセントがあると公式に書かれている店だけを集めました。",
  },
  area("yokohama", "west-exit", "西口", [
    "renoir-yokohama-nishiguchi-kitasaiwai", "doutor-yokohama-joinus", "doutor-yokohama-minamisaiwai", "excelsior-yokohama-ekinia",
    "pronto-isetan-yokohama", "perch-yokohama", "roku-cafe-yokohama", "veloce-yokohama-nishiguchi", "uni-coffee-yokohama-joinus",
    "ueshima-yokohama-kitasaiwai", "oslo-coffee-yokohama-joinus", "starbucks-yokohama-nishiguchi",
  ], "ジョイナス・高島屋と北幸・南幸のオフィス街。平沼橋側まで歩ける。"),
  area("yokohama", "east-exit", "東口", [
    "doutor-yokohama-higashiguchi", "pronto-yokohama-keikyu-ex-inn", "coffee-bar-blue-mountain-sogo-yokohama", "cafe-de-tkp-yokohama",
    "247-coffee-roaster-yokohama",
  ], "そごう・ルミネとポートサイド側。きた東口から金港町のオフィス街へ。"),
  {
    station: "ebisu", slug: "power", label: "電源あり", test: hasPower,
    title: (s, n) => `${s}駅の電源（コンセント）があるカフェ${n}選｜作業・勉強向け`,
    h1: (s) => `${s}駅で電源（コンセント）が使えるカフェ`,
    lead: "電源やコンセントがあると公式に書かれている店だけを集めました。",
  },
  area("ebisu", "west-exit", "西口", [
    "starbucks-atre-ebisu-2f", "starbucks-ebisu-union-bldg", "saint-marc-ebisu-ekimae", "loger-cafe-ebisu", "timeout-cafe-ebisu",
    "koso-cafe-biorise-ebisu", "cafe-mid-stamp-ebisu", "cafe-accueil-ebisu", "doutor-ebisu-ekimae", "blue-bottle-ebisu",
    "pile-cafe-ebisu",
  ], "駒沢通りと恵比寿南・恵比寿西。代官山側にも歩ける。"),
  area("ebisu", "east-exit", "東口・ガーデンプレイス", [
    "starbucks-ebisu-garden-place-tower", "pronto-ebisu-higashiguchi", "miyakoshiya-ebisu-gardenplace",
    "cafe-de-crie-grand-ebisu-garden-place", "espresso-d-works-ebisu", "starbucks-ebisu-first-square",
    "verve-coffee-ebisu-garden-place", "and-cafe-yebisu-garden-cinema", "tullys-ebisu-subaru-bldg",
  ], "動く歩道でガーデンプレイスへ。オフィスの多い恵比寿1〜4丁目。"),
];

/** その絞り込みに当てはまる店（個人店を先に）。3店に満たない絞り込みはページを作らない */
export function topicItems(t: WorkTopic): Listing[] {
  const all = listingsByStation(t.station, "work");
  const items = t.ids ? all.filter((l) => t.ids!.includes(l.id)) : all.filter((l) => t.test!(l));
  return items.sort((a, b) => Number(isBigChain(a)) - Number(isBigChain(b)));
}
export const readyTopics = () => workTopics.filter((t) => topicItems(t).length >= 3);
export const topicsForStation = (station: string) => readyTopics().filter((t) => t.station === station);
export const topicBySlug = (station: string, slug: string) => readyTopics().find((t) => t.station === station && t.slug === slug);
