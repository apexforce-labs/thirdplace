/**
 * 年末年始の営業（2026→2027）。お店の公式ページ・お店が載せている予約サイトの情報で確認できたものだけ。
 * 推測で書かない。「例年は〜」も書かない。確認した日（checkedAt）と出典（src）を必ず残す。
 *
 * - days：日ごとの営業。hours が null の日は休み。書かれていない日は「分からない」（通常どおりとはみなさない）
 * - rule：日付ではなく、お店がいつも書いている決まり（「元日休み」「年末年始は休み」など）
 *
 * 新しく公式に出たら、ここに1件足す（scripts/check-holiday-hours.mjs で公式ページを見て回れる）。
 */
export type HolidayDay = { date: string; hours: string | null };
export type HolidayHours = {
  id: string;
  /** ひと目で分かる短い文（カード・表に出す） */
  summary: string;
  days?: HolidayDay[];
  /** 日付が書かれていない決まり（元日休み、年末年始休み など） */
  rule?: string;
  /** 元日（1/1）に開いているか。公式に書かれていなければ unknown */
  newYearsDay: "open" | "closed" | "unknown";
  src: { label: string; url: string };
  checkedAt: string;
};

/** 年末年始として扱う期間（この期間は「いま営業中」を通常の時間だけで言い切らない） */
export const SEASON = { from: "2026-12-28", to: "2027-01-05", label: "2026→2027" } as const;
/** この日を過ぎたら年末年始の表示を消す */
export const SHOW_UNTIL = "2027-01-10";

const d = (date: string, hours: string | null): HolidayDay => ({ date, hours });
const range = (from: string, to: string, hours: string | null): HolidayDay[] => {
  const out: HolidayDay[] = [];
  for (let t = new Date(`${from}T00:00:00Z`); t <= new Date(`${to}T00:00:00Z`); t = new Date(t.getTime() + 86400000)) {
    out.push(d(t.toISOString().slice(0, 10), hours));
  }
  return out;
};

import { RENOIR_DATES, RENOIR_SRC, renoirNewYear } from "./renoirNewYear";
import { KOMEDA_LISTING_IDS, KOMEDA_NY_CHECKED, KOMEDA_NY_SRC, komedaNewYear } from "./komedaNewYear";

/** このサイトに載せているルノアール系の店と、公式の年末年始営業日程表の行 */
const RENOIR_IDS: [string, string, string][] = [
  ["renoir-shibuya-miyashita-park", "喫茶室ルノアール", "渋谷宮下公園店"],
  ["renoir-shibuya-centergai", "喫茶室ルノアール", "渋谷センター街店"],
  ["renoir-ikebukuro-seibu-mae", "喫茶室ルノアール", "池袋西武前店"],
  ["renoir-ikebukuro-kitaguchi", "喫茶室ルノアール", "池袋北口駅前店"],
  ["renoir-tokyo-yaesu-1chome", "喫茶室ルノアール", "東京駅八重洲1丁目店"],
  ["renoir-tokyo-yaesu-sakura", "喫茶室ルノアール", "東京駅八重洲さくら通り店"],
  ["renoir-shinagawa-takanawaguchi", "喫茶室ルノアール", "品川高輪口店"],
  ["renoir-shinagawa-konanguchi", "喫茶室ルノアール", "品川港南口店"],
  ["renoir-tamachi-mitaguchi", "喫茶室ルノアール", "田町三田口駅前店"],
  ["renoir-akihabara-showadoriguchi", "喫茶室ルノアール", "秋葉原昭和通り口店"],
  ["renoir-akihabara-denkigaiguchi", "喫茶室ルノアール", "秋葉原電気街口店"],
  ["renoir-kichijoji-minamiguchi-ekimae", "喫茶室ルノアール", "吉祥寺南口駅前店"],
  ["renoir-kichijoji-kitaguchi", "喫茶室ルノアール", "吉祥寺北口店"],
  ["renoir-yokohama-nishiguchi-kitasaiwai", "喫茶室ルノアール", "横浜西口北幸店"],
  ["renoir-shinjuku-halc-yoko", "喫茶室ルノアール", "新宿ハルク横店"],
  ["renoir-shinjuku-nishiguchi-ekimae", "喫茶室ルノアール", "新宿西口駅前店"],
  ["renoir-takadanobaba-ekimae", "喫茶室ルノアール", "高田馬場駅前店"],
  ["renoir-takadanobaba-2chome", "喫茶室ルノアール", "高田馬場2丁目店"],
  ["nyc-takadanobaba-1chome", "NEW YORKER'S Cafe", "高田馬場1丁目店"],
  ["nyc-surugadai-4chome", "NEW YORKER'S Cafe", "駿河台4丁目店"],
];

/** 日ごとの営業から短い一文を作る（12/31・1/1・1/2〜1/3 を中心に） */
export function summarize(days: HolidayDay[]): string {
  const at = (date: string) => days.find((x) => x.date === date);
  const fmt = (x?: HolidayDay) => (!x ? "?" : x.hours ?? "休み");
  const hours = new Set(days.map((x) => x.hours));
  if (hours.size === 1 && !hours.has(null)) return `年末年始も毎日 ${days[0].hours}`;
  const nye = at("2026-12-31"), nyd = at("2027-01-01"), d2 = at("2027-01-02"), d3 = at("2027-01-03");
  const md = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8))}`;
  // 元日をふくむ休みが2日以上続くときは「12/31〜1/3は休み。1/4から…」の形にする
  const i = days.findIndex((x) => x.date === "2027-01-01");
  if (i >= 0 && !days[i].hours) {
    let a = i, b = i;
    while (a > 0 && !days[a - 1].hours && days[a - 1].date >= "2026-12-28") a--;
    while (b < days.length - 1 && !days[b + 1].hours) b++;
    if (b > a) {
      const back = days[b + 1];
      const pre = nye?.hours && a > 0 && days[a - 1].date === "2026-12-31" ? `12/31は${nye.hours}、` : "";
      const span = b - a === 1 ? `${md(days[a].date)}・${md(days[b].date)}` : `${md(days[a].date)}〜${md(days[b].date)}`;
      return `${pre}${span}は休み${back ? `。${md(back.date)}から${back.hours}` : ""}`;
    }
  }
  const head = nyd?.hours ? `元日も営業（${nyd.hours}）` : "元日は休み";
  const rest = [`12/31は${fmt(nye)}`, d2 && d3 && d2.hours === d3.hours ? `1/2・1/3は${fmt(d2)}` : `1/2は${fmt(d2)}、1/3は${fmt(d3)}`];
  return `${head}。${rest.join("、")}`;
}

const renoirEntries: HolidayHours[] = RENOIR_IDS.flatMap(([id, brand, name]) => {
  const row = renoirNewYear.find((r) => r.brand === brand && r.name === name);
  if (!row) return [];
  const days = RENOIR_DATES.map((date, i) => ({ date, hours: row.v[i] }));
  return [{ id, summary: summarize(days), days, newYearsDay: row.v[4] ? "open" : "closed", src: { label: RENOIR_SRC.label, url: RENOIR_SRC.url }, checkedAt: "2026-12-16" } satisfies HolidayHours];
});

const KOMEDA_DATES = ["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"];
const komedaEntries: HolidayHours[] = Object.entries(KOMEDA_LISTING_IDS).flatMap(([id, shop]) => {
  const row = komedaNewYear.find((r) => r.id === shop);
  if (!row) return [];
  const days = KOMEDA_DATES.map((date, i) => ({ date, hours: row.v[i] ?? null }));
  return [{ id, summary: summarize(days), days, newYearsDay: row.v[2] ? "open" : "closed", src: { label: KOMEDA_NY_SRC.label, url: `https://www.komeda.co.jp/shop/detail.html?id=${shop}` }, checkedAt: KOMEDA_NY_CHECKED } satisfies HolidayHours];
});

const FRESHNESS = "フレッシュネスバーガー 公式 店舗ページ（年末年始営業時間）";
const SBUX = "スターバックス 公式 店舗ページ（臨時営業のお知らせ）";

export const holidayHours: HolidayHours[] = [
  ...renoirEntries,
  ...komedaEntries,
  // ── 日にちごとの営業が公式に出ている店 ──
  {
    id: "freshness-nakameguro-ekimae",
    summary: "元日も営業。12/30〜1/2は10:00–20:00",
    days: [...range("2026-12-28", "2026-12-29", "9:00–21:30"), ...range("2026-12-30", "2027-01-02", "10:00–20:00"), ...range("2027-01-03", "2027-01-05", "9:00–21:30")],
    newYearsDay: "open",
    src: { label: FRESHNESS, url: "https://search.freshnessburger.co.jp/detail/3031323/" },
    checkedAt: "2026-12-16",
  },
  {
    id: "freshness-nakameguro",
    summary: "12/31は10:00–20:00、1/1・1/2は休み、1/3から9:00–21:00",
    days: [...range("2026-12-28", "2026-12-30", "9:00–21:00"), d("2026-12-31", "10:00–20:00"), d("2027-01-01", null), d("2027-01-02", null), ...range("2027-01-03", "2027-01-05", "9:00–21:00")],
    newYearsDay: "closed",
    src: { label: FRESHNESS, url: "https://search.freshnessburger.co.jp/detail/3031046/" },
    checkedAt: "2026-12-16",
  },
  {
    id: "flying-scotsman-akihabara",
    summary: "12/31は10:00–18:00、1/1〜1/4は休み、1/5から通常",
    days: [d("2026-12-31", "10:00–18:00"), ...range("2027-01-01", "2027-01-04", null)],
    newYearsDay: "closed",
    src: { label: "フライング・スコッツマン 公式サイト（年末年始の営業時間のご案内）", url: "https://fscotsman.jp" },
    checkedAt: "2026-12-16",
  },
  {
    id: "asa-yoshiyasu-kichijoji",
    summary: "年内は12/27まで、年始は1/4から",
    days: range("2026-12-28", "2027-01-03", null),
    newYearsDay: "closed",
    src: { label: "麻よしやす 公式サイト（年末年始の営業について）", url: "https://r.goope.jp/asa44/" },
    checkedAt: "2026-12-16",
  },
  {
    id: "starbucks-ebisu-first-square",
    summary: "12/29〜1/3は臨時休業",
    days: [...range("2026-12-29", "2027-01-03", null)],
    newYearsDay: "closed",
    src: { label: SBUX, url: "https://store.starbucks.co.jp/detail-1269/" },
    checkedAt: "2026-12-21",
  },
  {
    id: "starbucks-shinjuku-southern-terrace",
    summary: "元日も営業（8:00–20:00）。12/31は7:00–21:00、1/2・1/3は8:00–21:00",
    days: [d("2026-12-31", "7:00–21:00"), d("2027-01-01", "8:00–20:00"), ...range("2027-01-02", "2027-01-03", "8:00–21:00")],
    newYearsDay: "open",
    src: { label: SBUX, url: "https://store.starbucks.co.jp/detail-16/" },
    checkedAt: "2026-12-21",
  },
  {
    id: "starbucks-kagurazakashita",
    summary: "元日も営業。12/31〜1/3は7:00–22:00",
    days: [...range("2026-12-31", "2027-01-03", "7:00–22:00")],
    newYearsDay: "open",
    src: { label: SBUX, url: "https://store.starbucks.co.jp/detail-1083/" },
    checkedAt: "2026-12-21",
  },
  {
    id: "starbucks-yokohama-nishiguchi",
    summary: "元日も営業。12/31・1/1は7:00–22:00（1/2からの案内は公式になし）",
    days: [...range("2026-12-31", "2027-01-01", "7:00–22:00")],
    newYearsDay: "open",
    src: { label: SBUX, url: "https://store.starbucks.co.jp/detail-353/" },
    checkedAt: "2026-12-21",
  },
  {
    id: "starbucks-ebisu-union-bldg",
    summary: "元日も営業。12/30は7:00–22:00、12/31〜1/3は9:00–21:00",
    days: [d("2026-12-30", "7:00–22:00"), ...range("2026-12-31", "2027-01-03", "9:00–21:00")],
    newYearsDay: "open",
    src: { label: SBUX, url: "https://store.starbucks.co.jp/detail-125/" },
    checkedAt: "2026-12-21",
  },
  {
    id: "starbucks-nishigotanda",
    summary: "元日も営業。12/30は7:00–20:00、12/31〜1/3は8:00–20:00",
    days: [d("2026-12-30", "7:00–20:00"), ...range("2026-12-31", "2027-01-03", "8:00–20:00")],
    newYearsDay: "open",
    src: { label: SBUX, url: "https://store.starbucks.co.jp/detail-24/" },
    checkedAt: "2026-12-21",
  },
  {
    id: "starbucks-gotanda-tokyu-square",
    summary: "元日は休み。12/31は8:00–21:00、1/2・1/3は8:00–22:00",
    days: [d("2026-12-30", "7:00–22:00"), d("2026-12-31", "8:00–21:00"), d("2027-01-01", null), ...range("2027-01-02", "2027-01-03", "8:00–22:00")],
    newYearsDay: "closed",
    src: { label: SBUX, url: "https://store.starbucks.co.jp/detail-808/" },
    checkedAt: "2026-12-21",
  },
  {
    id: "starbucks-ochanomizu-sanclair",
    summary: "元日は休み。12/31は8:00–22:00、1/2・1/3は7:00–21:00",
    days: [d("2026-12-31", "8:00–22:00"), d("2027-01-01", null), ...range("2027-01-02", "2027-01-03", "7:00–21:00")],
    newYearsDay: "closed",
    src: { label: SBUX, url: "https://store.starbucks.co.jp/detail-1487/" },
    checkedAt: "2026-12-21",
  },
  {
    id: "starbucks-ebisu-garden-place-tower",
    summary: "元日は休み。12/31〜1/3（元日以外）は8:00–21:00",
    days: [d("2026-12-31", "8:00–21:00"), d("2027-01-01", null), ...range("2027-01-02", "2027-01-03", "8:00–21:00")],
    newYearsDay: "closed",
    src: { label: SBUX, url: "https://store.starbucks.co.jp/detail-946/" },
    checkedAt: "2026-12-21",
  },
  {
    id: "starbucks-atre-ebisu-2f",
    summary: "元日は休み。12/31は8:00–19:00、1/2・1/3は8:00–21:00",
    days: [d("2026-12-31", "8:00–19:00"), d("2027-01-01", null), ...range("2027-01-02", "2027-01-03", "8:00–21:00")],
    newYearsDay: "closed",
    src: { label: SBUX, url: "https://store.starbucks.co.jp/detail-552/" },
    checkedAt: "2026-12-21",
  },
  {
    id: "starbucks-msb-tamachi-2f",
    summary: "元日は休み。12/31・1/2は8:00–19:00、1/3は8:00–21:00",
    days: [d("2026-12-31", "8:00–19:00"), d("2027-01-01", null), d("2027-01-02", "8:00–19:00"), d("2027-01-03", "8:00–21:00")],
    newYearsDay: "closed",
    src: { label: SBUX, url: "https://store.starbucks.co.jp/detail-1653/" },
    checkedAt: "2026-12-21",
  },
  {
    id: "starbucks-nakameguro-tsutaya",
    summary: "12/31は10:00–18:00、1/1・1/2は休み。1/3は10:00–20:00",
    days: [d("2026-12-31", "10:00–18:00"), ...range("2027-01-01", "2027-01-02", null), d("2027-01-03", "10:00–20:00")],
    newYearsDay: "closed",
    src: { label: SBUX, url: "https://store.starbucks.co.jp/detail-2082/" },
    checkedAt: "2026-12-21",
  },
  {
    id: "starbucks-shinagawa-intercity",
    summary: "12/31は7:00–18:00、1/1〜1/3は休み",
    days: [d("2026-12-31", "7:00–18:00"), ...range("2027-01-01", "2027-01-03", null)],
    newYearsDay: "closed",
    src: { label: SBUX, url: "https://store.starbucks.co.jp/detail-25/" },
    checkedAt: "2026-12-21",
  },
  {
    id: "starbucks-nakameguro-yamate-dori",
    summary: "12/31は7:00–22:00（ほかの日の臨時営業の案内は公式になし）",
    days: [d("2026-12-31", "7:00–22:00")],
    newYearsDay: "unknown",
    src: { label: SBUX, url: "https://store.starbucks.co.jp/detail-250/" },
    checkedAt: "2026-12-21",
  },
  // ── いつもの決まりとして公式に書かれている店（日付の発表はまだ） ──
  { id: "aroma-coffee-yaesu", summary: "元日だけ休み（年中無休・1/1を除く）", rule: "年中無休（1/1元旦を除く）", newYearsDay: "closed", src: { label: "アロマ珈琲 公式 八重洲店", url: "https://aromacoffee.co.jp/yaesu.html" }, checkedAt: "2026-12-16" },
  { id: "tajimaya-coffee-honten", summary: "元日は休み（定休日：元旦）", rule: "定休日 元旦", newYearsDay: "closed", src: { label: "但馬屋珈琲店 公式 店舗一覧", url: "https://tajimaya-coffeeten.com/locations" }, checkedAt: "2026-12-16" },
  { id: "freeman-cafe-shibuya", summary: "1/1はビル休館で休み", rule: "定休日 1月1日（メトロプラザ全館休館日）", newYearsDay: "closed", src: { label: "ホットペッパーグルメ 店舗ページ（お店の掲載情報）", url: "https://www.hotpepper.jp/strJ001262731/" }, checkedAt: "2026-12-16" },
  { id: "busoan-machida", summary: "元日は休み", rule: "年末年始：1月1日休業", newYearsDay: "closed", src: { label: "ぐるなび 店舗ページ（お店の掲載情報）", url: "https://r.gnavi.co.jp/c47tjfvt0000/" }, checkedAt: "2026-12-16" },
  { id: "moja-shibuya", summary: "12/31〜1/3は休み", rule: "大晦日31日・元旦1日2日3日はお休み", newYearsDay: "closed", src: { label: "ホットペッパーグルメ 店舗ページ（お店の掲載情報）", url: "https://www.hotpepper.jp/strJ000686145/" }, checkedAt: "2026-12-16" },
  ...([
    ["green-bean-to-bar-nakameguro", "green bean to bar CHOCOLATE 公式（定休日なし・年末年始を除く）", "https://greenchocolate.jp/visit-our-cafe/", "2026-12-16"],
    ["bread-coffee-ikedayama-gotanda", "Bread&Coffee IKEDAYAMA 公式（定休日 年末年始）", "https://bc-ikedayama.com/ikedayama/", "2026-12-16"],
    ["over-coffee-hub-kichijoji", "OVER COFFEE 公式（年末年始を除く毎日営業）", "https://www.overcoffee.jp/coworking-cafe-service-kichijoji", "2026-12-16"],
    ["mijinco-coffee-yushima", "みじんこ 公式（定休日 無・年末年始を除く）", "https://mijinco-coffee.com/", "2026-12-16"],
    ["point-et-ligne-kanda-square", "ポワン エ リーニュ 公式 店舗情報", "https://www.point-et-ligne.com/shopinfo/", "2026-12-12"],
    ["coffee-stand-otten-the-campus", "THE CAMPUS 公式（土日祝・年末年始休み）", "https://the-campus.net/floorguide/coffeestandotten/", "2026-12-12"],
    ["attic-room-shinjuku", "食べログ（お店が出している情報）", "https://tabelog.com/tokyo/A1304/A130401/13181935/", "2026-12-08"],
    ["cafe-accueil-ebisu", "食べログ（お店が出している情報）", "https://tabelog.com/tokyo/A1303/A130302/13127590/", "2026-12-08"],
    ["cafe-eve-kichijoji", "食べログ（お店が出している情報）", "https://tabelog.com/en/tokyo/A1320/A132001/13239168/", "2026-12-09"],
    ["dining-1045-ochanomizu", "食べログ（お店が出している情報）", "https://tabelog.com/tokyo/A1310/A131002/13154502/", "2026-12-09"],
    ["peak-s-peak-cafe-nihonbashi", "食べログ（お店が出している情報）", "https://tabelog.com/tokyo/A1302/A130202/13226923/", "2026-12-09"],
    ["bondi-cafe-hiroo", "ぐるなび 店舗ページ（定休日 年末年始）", "https://r.gnavi.co.jp/f40195pa0000/", "2026-12-16"],
    ["rue-favart-ebisu", "ぐるなび 店舗ページ（定休日 年末年始）", "https://r.gnavi.co.jp/pc7r9zf80000/", "2026-12-16"],
    ["accueil-ebisu", "ぐるなび 店舗ページ（定休日 年末年始）", "https://r.gnavi.co.jp/g384308/", "2026-12-16"],
    ["l-for-you-omotesando", "ぐるなび 店舗ページ（定休日 年末年始）", "https://r.gnavi.co.jp/muyn0npm0000/", "2026-12-16"],
    ["upmarket-pizza-nerima", "ホットペッパーグルメ 店舗ページ（年末年始休暇あり）", "https://www.hotpepper.jp/strJ001197235/", "2026-12-16"],
    ["vansan-kasai", "ホットペッパーグルメ 店舗ページ（年末年始休業あり）", "https://www.hotpepper.jp/strJ001258888/", "2026-12-16"],
  ] as const).map(([id, label, url, checkedAt]): HolidayHours => ({
    id,
    summary: "年末年始は休み（休む日にちは未記載）",
    rule: "年末年始は休業",
    newYearsDay: "closed",
    src: { label, url },
    checkedAt,
  })),
];

const byId = new Map(holidayHours.map((h) => [h.id, h]));

/** 表示する期間か（ビルドした日で決める。サイトは main への反映ごとに作り直す） */
export const holidayActive = (today = new Date().toISOString().slice(0, 10)) => today <= SHOW_UNTIL;

export function holidayFor(id: string): HolidayHours | undefined {
  return holidayActive() ? byId.get(id) : undefined;
}

/** 「いま営業中」の判定に使う、日付ごとの営業（"2026-12-31=600-1200;2027-01-01=x"）。分からない日は入れない */
export function encodeHoliday(id: string): string | undefined {
  const h = holidayFor(id);
  if (!h?.days?.length) return undefined;
  const mins = (s: string) => { const [a, b] = s.split(":").map(Number); return a * 60 + b; };
  return h.days.map((x) => {
    if (!x.hours) return `${x.date}=x`;
    const [s, e] = x.hours.split("–");
    return `${x.date}=${mins(s)}-${mins(e)}`;
  }).join(";");
}

/** 同じ時間が続く日をまとめる（「12/30〜1/2 10:00–20:00」）。表示用 */
export function groupDays(days: HolidayDay[]): { label: string; hours: string }[] {
  const md = (s: string) => `${Number(s.slice(5, 7))}/${Number(s.slice(8))}`;
  const out: { from: string; to: string; hours: string | null }[] = [];
  for (const x of days) {
    const last = out[out.length - 1];
    const next = last && new Date(new Date(`${last.to}T00:00:00Z`).getTime() + 86400000).toISOString().slice(0, 10);
    if (last && last.hours === x.hours && next === x.date) last.to = x.date;
    else out.push({ from: x.date, to: x.date, hours: x.hours });
  }
  return out.map((g) => ({ label: g.from === g.to ? md(g.from) : `${md(g.from)}〜${md(g.to)}`, hours: g.hours ?? "休み" }));
}
