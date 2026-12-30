import type { Article } from "@/lib/types";
import { listingById, listings } from "./listings";
import { holidayFor, holidayHours, type HolidayHours } from "./holidayHours";
import { RENOIR_DATES, RENOIR_SRC, renoirNewYear } from "./renoirNewYear";
import { SB_NY_CHECKED, sbNewYear } from "./starbucksNewYear";

/**
 * 年末年始の記事で、店の振り分けと数を holidayHours から数えて作る。
 * 公式に確認できた分だけを使う（推測で埋めない）。
 */

const md = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8))}`;
const latest = (xs: HolidayHours[]) => xs.map((h) => h.checkedAt).sort().at(-1) ?? "";

/** カフェ作業・勉強の掲載店のうち、年末年始の情報がある店 */
const workHol = holidayHours.filter((h) => listingById(h.id)?.purposes.includes("work"));
const hasOpenDay = (h: HolidayHours) => !!h.days?.some((x) => x.hours);

export const newYearGroups = {
  open: workHol.filter((h) => h.newYearsDay === "open").map((h) => h.id),
  dated: workHol.filter((h) => h.newYearsDay !== "open" && hasOpenDay(h)).map((h) => h.id),
  closed: workHol.filter((h) => h.newYearsDay !== "open" && !hasOpenDay(h)).map((h) => h.id),
};

export function newYearAnswer(): string {
  const g = newYearGroups;
  const total = g.open.length + g.dated.length + g.closed.length;
  return `${md(latest(workHol))}時点で、年末年始の営業を公式に確認できた作業向けの掲載店は${total}店。元日（1/1）も開くと出ているのは${g.open.length}店で、ルノアール（${g.open.filter((id) => /^(renoir|nyc)-/.test(id)).length}店）やフレッシュネスバーガー 中目黒駅前店など。元日は休みの店は${g.dated.length + g.closed.length}店です。`;
}

// ── ルノアールの年末年始（公式PDFを書き写した全店の表） ──

const BRAND_SHORT: Record<string, string> = {
  "喫茶室ルノアール": "",
  "Cafeルノアール": "Cafeルノアール ",
  "Cafe Renoir": "Cafe Renoir ",
  "NEW YORKER'S Cafe": "ニューヨーカーズ・カフェ ",
  "ミヤマ珈琲": "ミヤマ珈琲 ",
  "Aline café et sucreries": "Aline ",
};
/** "8:00–22:00" → "8–22"（分が0でないときは残す） */
const compact = (v: string | null) => (v ? v.replace(/:00/g, "") : "休");
const COLS = ["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"];
const colIdx = COLS.map((d) => (RENOIR_DATES as readonly string[]).indexOf(d));
const rowOf = (r: (typeof renoirNewYear)[number]) => [`${BRAND_SHORT[r.brand] ?? `${r.brand} `}${r.name}`, ...colIdx.map((i) => compact(r.v[i]))];
const renoirOpen = renoirNewYear.filter((r) => r.v[4]);
const renoirClosed = renoirNewYear.filter((r) => !r.v[4]);
/** 元日休みの店が、年明けに開く日 */
const reopen = (r: (typeof renoirNewYear)[number]) => {
  const i = r.v.findIndex((v, j) => j > 4 && v);
  return i < 0 ? "1/6以降" : md(RENOIR_DATES[i]);
};

const RENOIR_IDS = ["renoir-shinjuku-nishiguchi-ekimae", "renoir-shinjuku-halc-yoko", "renoir-shibuya-centergai", "renoir-shibuya-miyashita-park", "renoir-ikebukuro-seibu-mae", "renoir-ikebukuro-kitaguchi", "renoir-tokyo-yaesu-1chome", "renoir-tokyo-yaesu-sakura", "renoir-akihabara-showadoriguchi", "renoir-akihabara-denkigaiguchi", "renoir-kichijoji-minamiguchi-ekimae", "renoir-kichijoji-kitaguchi", "nyc-takadanobaba-1chome", "renoir-takadanobaba-ekimae", "renoir-takadanobaba-2chome", "nyc-surugadai-4chome", "renoir-shinagawa-takanawaguchi", "renoir-shinagawa-konanguchi", "renoir-tamachi-mitaguchi", "renoir-yokohama-nishiguchi-kitasaiwai"];
const everyDay = renoirNewYear.filter((r) => r.v.every((v) => v));

export const renoirNewYearArticle: Article = {
  slug: "renoir-new-year-hours",
  title: `ルノアールの年末年始・元旦の営業時間（2026→2027）｜元旦も開く${renoirOpen.length}店と全${renoirNewYear.length}店の日別一覧`,
  lead: `喫茶室ルノアール・Cafeルノアール・ニューヨーカーズ・カフェ・ミヤマ珈琲などの年末年始（12/28〜1/5）の営業を、銀座ルノアールが12/11に出した公式の営業日程から書き写しました。元日（1/1）に開く店と休む店を分けて、12/30〜1/3の時間を一覧にしています。`,
  purpose: "work",
  publishedAt: "2026-12-16",
  readMin: 3,
  answer: `銀座ルノアールの公式発表（2026年12月11日）では、全${renoirNewYear.length}店のうち${renoirOpen.length}店が元日（1/1）も営業します。12/28〜1/5に1日も休まない店は${everyDay.length}店（池袋西武前店・秋葉原昭和通り口店・吉祥寺南口駅前店など）。元日に休む店も、ほとんどが1/2〜1/4に開きます。`,
  conclusion: "元日に作業するなら、この5店",
  picks: [
    { label: "新宿で元日に", id: "renoir-shinjuku-nishiguchi-ekimae", why: "新宿西口駅前。元日は8:00–22:00、1/2・1/3も8:00–22:00（公式の年末年始営業日程）" },
    { label: "池袋で毎日同じ時間", id: "renoir-ikebukuro-seibu-mae", why: "池袋西武前。12/28〜1/5は毎日8:00–22:00で休みなし" },
    { label: "東京駅で元日の朝8時から", id: "renoir-tokyo-yaesu-1chome", why: "八重洲1丁目。元日は8:00–20:00、1/3は8:00–21:00" },
    { label: "吉祥寺で毎日22時まで", id: "renoir-kichijoji-minamiguchi-ekimae", why: "吉祥寺南口駅前。12/28〜1/5は毎日8:00–22:00" },
    { label: "横浜駅で元日に", id: "renoir-yokohama-nishiguchi-kitasaiwai", why: "横浜西口北幸。元日は8:00–21:00、禁煙席70席・電源サービスあり" },
  ],
  body: [
    { h: "ルノアールの年末年始で知っておくこと", icon: "info", points: [
      `元日も開くのは${renoirOpen.length}店、元日休みは${renoirClosed.length}店（貸会議室・ベーカリーなどカフェ以外は除く）`,
      "同じ駅でも店で違う。たとえば高田馬場は、ニューヨーカーズ・カフェ 高田馬場1丁目店が元日も9:00–18:00で開く一方、高田馬場2丁目店は12/30〜1/4が休み",
      "元日に開く店も、多くは時間を短くしている（例：新宿3丁目T&Tビル店は元日だけ12:00開店）",
      "電源とWi-Fiは店によって違う。下の「このサイトに載せている20店」は、電源・Wi-Fi・席数を店ごとに確かめた店",
    ] },
    { h: "このサイトに載せている20店（電源・Wi-Fi・席数つき）", listings: RENOIR_IDS },
    {
      h: `元日（1/1）も開く${renoirOpen.length}店`,
      p: "公式の営業日程（PDF）の順。時間は「8–22」＝8:00〜22:00。",
      table: { cols: ["店名", "12/30", "12/31", "1/1", "1/2", "1/3"], rows: renoirOpen.map(rowOf) },
    },
    {
      h: `元日は休みの${renoirClosed.length}店`,
      p: "いちばん右は、元日のあとで最初に開く日。",
      table: { cols: ["店名", "12/30", "12/31", "1/1", "1/2", "1/3", "再開"], rows: renoirClosed.map((r) => [...rowOf(r), reopen(r)]), note: `出典：${RENOIR_SRC.label}（2026年12月11日発表、2026年12月16日に確認）。12/28・12/29・1/4・1/5の時間も公式PDFに出ています。` },
    },
    { h: "あわせて見る", links: [
      { href: "/articles/new-year-cafe-hours-tokyo/", label: "年末年始・元日に開いているカフェ（ほかのチェーンも）" },
      { href: "/articles/renoir-wifi-power/", label: "喫茶室ルノアールのWi-Fiと電源" },
      { href: "/articles/winter-break-study-cafe-tokyo/", label: "冬休み・年末年始の勉強場所（カフェ12選）" },
    ] },
    { p: "営業時間は、お店の都合で変わることがあります。お出かけ前に、銀座ルノアールの公式の案内で最新の情報を確認してください。" },
  ],
  faq: [
    { q: "ルノアールは元日（1/1）も開いている？", a: `開いている店があります。銀座ルノアールの公式発表では、全${renoirNewYear.length}店のうち${renoirOpen.length}店が元日も営業します。新宿西口駅前店・池袋西武前店・東京駅八重洲1丁目店・秋葉原電気街口店・吉祥寺南口駅前店・横浜西口北幸店などです。` },
    { q: "ルノアールの年末年始の休みはいつ？", a: "店によって違います。元日だけ休む店、12/31〜1/3を休む店、12/30〜1/4を休む店があります。元日に休む店は、1/2〜1/4に開く店がほとんどです（1/5再開は2店）。" },
    { q: "大晦日（12/31）のルノアールは何時まで？", a: `店によって17:00〜22:00ごろに閉まり、12/31を休む店も${renoirNewYear.filter((r) => !r.v[3]).length}店あります。新宿西口駅前店は8:00–21:00、東京駅八重洲1丁目店は9:00–19:00です（公式の年末年始営業日程）。` },
  ],
};

// ── スターバックスの年末年始（掲載店の公式店舗ページの「臨時営業／臨時休業のお知らせ」） ──

const SB_DATES = ["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"];
const sbAll = listings.filter((l) => l.id.startsWith("starbucks-"));
const sbHol = sbAll.map((l) => ({ l, h: holidayFor(l.id) })).filter((x): x is { l: (typeof sbAll)[number]; h: HolidayHours } => !!x.h);
const sbNone = sbAll.filter((l) => !holidayFor(l.id));
const sbName = (n: string) => n.replace(/^スターバックス\s*(コーヒー)?\s*/, "");
const cell = (h: HolidayHours, date: string) => {
  const x = h.days?.find((y) => y.date === date);
  return !x ? "—" : x.hours ? x.hours.replace(/:00/g, "") : "休";
};
const sbOpen = sbHol.filter((x) => x.h.newYearsDay === "open");
const sbClosed = sbHol.filter((x) => x.h.newYearsDay === "closed");
const sbChecked = md(latest(sbHol.map((x) => x.h)));

// 公式の店舗検索から書き写した、主な駅の周りの店（元日の案内が出ている店）
const sbAreas = [...new Set(sbNewYear.map((r) => r.area))];
const sbAllOpen = sbNewYear.filter((r) => r.v[2]);
const sbAllClosed = sbNewYear.filter((r) => r.v[2] === null);
const sbCell = (v: string | null | undefined) => (v === undefined ? "—" : v === null ? "休" : v.replace(/:00/g, ""));
const sbAreaBlocks = sbAreas.map((area) => {
  const rows = sbNewYear.filter((r) => r.area === area).sort((a, b) => (a.v[2] ? 0 : 1) - (b.v[2] ? 0 : 1));
  const open = rows.filter((r) => r.v[2]).length;
  return { h: `${area}：元日も開く${open}店／休む${rows.length - open}店`, table: { cols: ["店名", "12/31", "1/1", "1/2", "1/3"], rows: rows.map((r) => [r.name, ...r.v.slice(1).map(sbCell)]) } };
});

export const starbucksNewYearArticle: Article = {
  slug: "starbucks-new-year-hours",
  title: `スタバの年末年始・大晦日・元旦の営業時間（2026→2027）｜東京・横浜など${sbNewYear.length}店を日付別に一覧`,
  lead: `スターバックスの年末年始は、店ごとに時間が違います。公式の店舗検索に出ている「臨時営業時間」「臨時休業」を、新宿・渋谷・池袋・東京駅・品川・横浜など主な駅の周りの${sbNewYear.length}店で書き写して、12/30〜1/3の時間を駅ごとに一覧にしました。`,
  purpose: "work",
  publishedAt: "2026-12-21",
  readMin: 3,
  answer: `${md(SB_NY_CHECKED)}時点のスターバックス公式の店舗検索で、主な駅の周りの${sbNewYear.length}店のうち、元日（1/1）も開くのは${sbAllOpen.length}店、元日休みは${sbAllClosed.length}店。同じ駅でも店で違い、駅ビルやオフィスビルの中の店は休みが多めです。`,
  updatedAt: "2026-12-26",
  conclusion: "元日に作業するなら、この4店",
  picks: [
    { label: "新宿で元日に", id: "starbucks-shinjuku-southern-terrace", why: "新宿サザンテラス。元日は8:00–20:00、1/2・1/3は8:00–21:00（公式の臨時営業時間のお知らせ）" },
    { label: "朝7時から夜22時まで", id: "starbucks-kagurazakashita", why: "飯田橋・神楽坂下。12/31〜1/3は毎日7:00–22:00" },
    { label: "横浜駅で元日に", id: "starbucks-yokohama-nishiguchi", why: "横浜西口。12/31・1/1は7:00–22:00" },
    { label: "恵比寿で元日に", id: "starbucks-ebisu-union-bldg", why: "恵比寿ユニオンビル。12/31〜1/3は9:00–21:00（恵比寿のほかの3店は元日休みか12/29〜1/3休み）" },
  ],
  body: [
    { h: "スタバの年末年始で知っておくこと", icon: "info", points: [
      "同じ駅でも店で違う。恵比寿は、ユニオンビル店が元日も開く一方、ガーデンプレイスタワー1F店・アトレ恵比寿店は元日休み、ファーストスクエア店は12/29〜1/3が休み",
      "オフィスビルや駅ビルの中の店は、休みが長めか時間が短め（例：品川インターシティ店は1/1〜1/3が休み）",
      "公式の店舗ページの上に「臨時営業時間のお知らせ」「臨時休業のお知らせ」が日付つきで出る。行く前にそこを見るのが確実",
      `${sbNone.length}店（${sbNone.map((l) => sbName(l.name)).join("・")}）は、${sbChecked}時点で年末年始の案内が出ていなかった`,
    ] },
    { h: `このサイトに載せているスタバ${sbAll.length}店（Wi-Fi・席数つき）`, listings: [...sbHol.map((x) => x.l.id), ...sbNone.map((l) => l.id)] },
    { h: "駅ごとの一覧の見かた", icon: "clock", points: ["「8–21」＝8:00〜21:00。「休」は臨時休業", "「—」は公式に臨時の案内がない日（いつもの時間の可能性が高いが、確かめていない）", "それぞれの駅で、元日も開く店を上に並べた", `出典：スターバックス 公式の店舗検索（各店の臨時営業時間・臨時休業）。${md(SB_NY_CHECKED)}に確認`] },
    ...sbAreaBlocks,
    { h: "あわせて見る", links: [
      { href: "/articles/new-year-cafe-hours-tokyo/", label: "年末年始・元日に開いているカフェ（ほかのチェーンも）" },
      { href: "/articles/renoir-new-year-hours/", label: "ルノアールの年末年始（元日も開く58店）" },
      { href: "/articles/starbucks-wifi-power/", label: "スタバのWi-Fiとコンセント" },
    ] },
    { p: "営業時間は、お店の都合で変わることがあります。お出かけ前に、スターバックスの公式の店舗ページで最新の案内を確認してください。" },
  ],
  faq: [
    { q: "スタバは元日（1/1）も開いている？", a: `店によります。${md(SB_NY_CHECKED)}時点で、主な駅の周りの${sbNewYear.length}店のうち${sbAllOpen.length}店が元日も営業、${sbAllClosed.length}店が元日休みと公式の店舗検索に出ています。駅ごとの一覧で確かめてください。` },
    { q: "スタバの大晦日（12/31）は何時まで？", a: "店によって18:00〜22:00ごろ。神楽坂下店・横浜西口店・中目黒山手通り店は22:00まで、品川インターシティ店は18:00まで、中目黒 蔦屋書店は18:00までです（公式の臨時営業時間のお知らせ）。" },
    { q: "スタバの年末年始の営業時間はどこで確認できる？", a: "公式の店舗ページです。年末年始に時間が変わる店は、ページの上に「臨時営業時間のお知らせ」「臨時休業のお知らせ」が日付つきで出ます。" },
  ],
};
