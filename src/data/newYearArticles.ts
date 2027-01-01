import { stationBySlug } from "./stations";
import type { Article } from "@/lib/types";
import { listingById, listings } from "./listings";
import { holidayFor, holidayHours, type HolidayHours } from "./holidayHours";
import { RENOIR_DATES, renoirNewYear } from "./renoirNewYear";
import { SB_NY_CHECKED, sbNewYear } from "./starbucksNewYear";
import { KOMEDA_LISTING_IDS, KOMEDA_NY_CHECKED, komedaNewYear } from "./komedaNewYear";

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

const NY_DATES = ["2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"];
/** 元日のカフェの記事で、日付を選んで探す一覧の行（元日も開く店 → 年末年始の時間が出ている店 → 休みの店） */
export function newYearHubRows() {
  return [...newYearGroups.open, ...newYearGroups.dated, ...newYearGroups.closed].map((id) => {
    const h = workHol.find((x) => x.id === id)!;
    const l = listingById(id)!;
    const v = NY_DATES.map((d) => {
      const x = h.days?.find((y) => y.date === d);
      if (x) return x.hours;
      if (d === "2027-01-01" && h.newYearsDay === "closed") return null;
      if (d === "2027-01-01" && h.newYearsDay === "open") return "営業";
      return undefined;
    });
    return { id, name: l.name, station: stationBySlug(l.station)?.name ?? "", href: `/place/${id}/`, summary: h.summary, v };
  });
}
export const newYearHubChecked = () => md(latest(workHol));

export function newYearAnswer(): string {
  const g = newYearGroups;
  const total = g.open.length + g.dated.length + g.closed.length;
  return `${md(latest(workHol))}時点で、年末年始の営業を公式に確認できた作業向けの掲載店は${total}店。元日（1/1）も開くと出ているのは${g.open.length}店で、ルノアール（${g.open.filter((id) => /^(renoir|nyc)-/.test(id)).length}店）やフレッシュネスバーガー 中目黒駅前店など。元日は休みの店は${g.dated.length + g.closed.length}店です。チェーンでは、${md(SB_NY_CHECKED)}時点でスタバは東京・横浜・埼玉など${sbNewYear.length}店のうち${sbNewYear.filter((r) => r.v[2]).length}店、ルノアールは全${renoirNewYear.length}店のうち${renoirNewYear.filter((r) => r.v[4]).length}店（12/16確認）、コメダは1都3県の${komedaNewYear.length}店のうち${komedaNewYear.filter((r) => r.v[2]).length}店（${md(KOMEDA_NY_CHECKED)}確認）が元旦も営業します（公式の店舗検索・店舗ページ・案内PDF）。`;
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
const renoirOpen = renoirNewYear.filter((r) => r.v[4]);
const renoirClosed = renoirNewYear.filter((r) => !r.v[4]);
/** 元日休みの店が、年明けに開く日 */
const reopen = (r: (typeof renoirNewYear)[number]) => {
  const i = r.v.findIndex((v, j) => j > 4 && v);
  return i < 0 ? "1/6以降" : md(RENOIR_DATES[i]);
};

const RENOIR_IDS = ["renoir-shinjuku-nishiguchi-ekimae", "renoir-shinjuku-halc-yoko", "renoir-shibuya-centergai", "renoir-shibuya-miyashita-park", "renoir-ikebukuro-seibu-mae", "renoir-ikebukuro-kitaguchi", "renoir-tokyo-yaesu-1chome", "renoir-tokyo-yaesu-sakura", "renoir-akihabara-showadoriguchi", "renoir-akihabara-denkigaiguchi", "renoir-kichijoji-minamiguchi-ekimae", "renoir-kichijoji-kitaguchi", "nyc-takadanobaba-1chome", "renoir-takadanobaba-ekimae", "renoir-takadanobaba-2chome", "nyc-surugadai-4chome", "renoir-shinagawa-takanawaguchi", "renoir-shinagawa-konanguchi", "renoir-tamachi-mitaguchi", "renoir-yokohama-nishiguchi-kitasaiwai"];
const everyDay = renoirNewYear.filter((r) => r.v.every((v) => v));

const renoirLink = (r: (typeof renoirNewYear)[number]) => RENOIR_IDS.find((id) => listingById(id)?.name.endsWith(` ${r.name}`));
const renoirSummary = (r: (typeof renoirNewYear)[number]) => {
  const eve = `12/30は${r.v[2] ?? "休み"}`;
  if (r.v.every((v) => v)) return `12/28〜1/5 休みなし。${eve}`;
  if (r.v[4]) return `元日も営業。${eve}`;
  return `元日休み・${reopen(r)}から営業。${eve}`;
};
/** ルノアールの記事で、日付を選んで探す一覧の行（12/31〜1/3） */
const renoirRows = renoirNewYear.map((r) => {
  const id = renoirLink(r);
  return { id: `${r.brand}-${r.name}`, name: `${BRAND_SHORT[r.brand] ?? `${r.brand} `}${r.name}`, station: "", href: id ? `/place/${id}/` : "", summary: renoirSummary(r), v: [3, 4, 5, 6].map((i) => r.v[i]) };
});

export const renoirNewYearArticle: Article = {
  slug: "renoir-new-year-hours",
  title: `ルノアールの年末年始・元旦の営業時間（2026→2027）｜元旦も開く${renoirOpen.length}店と全${renoirNewYear.length}店の日別一覧`,
  lead: `喫茶室ルノアール・Cafeルノアール・ニューヨーカーズ・カフェ・ミヤマ珈琲などの年末年始（12/28〜1/5）の営業を、銀座ルノアールが12/11に出した公式の営業日程から書き写しました。元日（1/1）に開く店と休む店を分けて、12/30〜1/3の時間を一覧にしています。`,
  purpose: "work",
  publishedAt: "2026-12-16",
  updatedAt: "2026-12-30",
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
      h: `店名・駅名・日付で探す（全${renoirNewYear.length}店）`,
      nyHub: {
        rows: renoirRows,
        checked: "12/16",
        placeholder: "店名・駅名で探す（例：新宿、池袋）",
        note: "出典は銀座ルノアール公式の年末年始営業日程（PDF・12/11発表、12/16確認）。このサイトに載せている20店は、店名を押すと電源・Wi-Fi・席数へ",
      },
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
const sbEve = sbNewYear.filter((r) => r.v[1]);
const sbEveClose = (r: (typeof sbNewYear)[number]) => Number((r.v[1] ?? "").split("\u2013")[1]?.split(":")[0] ?? 0);
const sbEveBy = (h: string) => sbEve.filter((r) => sbEveClose(r) === Number(h)).length;
const sbEveEarly = sbEve.filter((r) => sbEveClose(r) < 17).length;
const sbCell = (v: string | null | undefined) => (v === undefined ? "—" : v === null ? "休" : v.replace(/:00/g, ""));
// 区・市ごとのページ（店が多い区だけ）。スタバの記事の各区の表から飛べるようにする
export const SB_WARD_SLUG: Record<string, string> = {
  新宿区: "shinjuku", 渋谷区: "shibuya", 豊島区: "toshima", 千代田区: "chiyoda", 中央区: "chuo", 港区: "minato", 品川区: "shinagawa", 目黒区: "meguro", 台東区: "taito",
  文京区: "bunkyo", 墨田区: "sumida", 江東区: "koto", 大田区: "ota", 世田谷区: "setagaya", 中野区: "nakano", 杉並区: "suginami", 北区: "kita", 荒川区: "arakawa",
  板橋区: "itabashi", 練馬区: "nerima", 足立区: "adachi", 葛飾区: "katsushika", 江戸川区: "edogawa", 武蔵野市: "musashino", 三鷹市: "mitaka", 立川市: "tachikawa",
  町田市: "machida", 八王子市: "hachioji", 調布市: "chofu", 府中市: "fuchu", 横浜市西区: "yokohama-nishi", 横浜市中区: "yokohama-naka", 横浜市港北区: "yokohama-kohoku",
  川崎市川崎区: "kawasaki", 川崎市中原区: "kawasaki-nakahara", さいたま市大宮区: "omiya", さいたま市浦和区: "urawa", 千葉市中央区: "chiba", 船橋市: "funabashi",
};
const SB_WARD_MIN = 8;
const sbWardRows = (w: string) => sbNewYear.filter((r) => r.ward === w).sort((a, b) => (a.v[2] ? 0 : 1) - (b.v[2] ? 0 : 1));
export const sbWards = [...new Set(sbNewYear.map((r) => r.ward))].filter((w) => SB_WARD_SLUG[w] && sbWardRows(w).length >= SB_WARD_MIN);
const sbWardHref = (w: string) => `/articles/starbucks-new-year-${SB_WARD_SLUG[w]}/`;
const sbTable = (rows: typeof sbNewYear) => ({ cols: ["店名", "12/31", "1/1", "1/2", "1/3"], rows: rows.map((r) => [r.name, ...r.v.slice(1).map(sbCell)]) });

/** スタバの記事を見たあとに知りたいこと（元日に作業できるほかの店・電源）へのカード。区のページでは、その区の駅で絞った一覧へ */
const SB_WARD_Q: Record<string, string> = { 新宿区: "新宿", 渋谷区: "渋谷", 豊島区: "池袋", 千代田区: "秋葉原", 港区: "品川", 品川区: "五反田", 目黒区: "中目黒", 武蔵野市: "吉祥寺", 横浜市西区: "横浜" };
const hit = (q: string, s: string) => s.normalize("NFKC").includes(q);
function sbNextCards(w?: string) {
  const hub = newYearHubRows();
  const hubOpen = hub.filter((r) => r.v[1]);
  const rnOpen = renoirNewYear.filter((r) => r.v[4]);
  const q = w ? SB_WARD_Q[w] : undefined;
  const qHub = q ? hubOpen.filter((r) => hit(q, r.name + r.station)) : [];
  const qRn = q ? rnOpen.filter((r) => hit(q, r.name)) : [];
  const cards: { href: string; title: string; sub: string }[] = [];
  if (q && qHub.length) cards.push({ href: `/articles/new-year-cafe-hours-tokyo/?q=${encodeURIComponent(q)}#finder`, title: `${q}で元日も開く作業カフェ`, sub: `席数・電源・Wi-Fiを載せた${qHub.length}店（スタバ以外も）` });
  if (q && qRn.length) cards.push({ href: `/articles/renoir-new-year-hours/?q=${encodeURIComponent(q)}#finder`, title: `${q}の元旦のルノアール`, sub: `元旦も開く${qRn.length}店の時間` });
  cards.push({ href: "/articles/new-year-cafe-hours-tokyo/", title: "元日も開く作業カフェ", sub: `席数・電源・Wi-Fiを載せた${hubOpen.length}店を日付で探す` });
  if (!qRn.length) cards.push({ href: "/articles/renoir-new-year-hours/", title: "元旦のルノアール", sub: `全${renoirNewYear.length}店のうち${rnOpen.length}店が元旦も営業` });
  cards.push({ href: "/articles/komeda-new-year-hours/", title: "元旦のコメダ", sub: `${komedaNewYear.length}店のうち${komedaNewYear.filter((r) => r.v[2]).length}店が元日も営業` });
  cards.push({ href: "/articles/starbucks-wifi-power/", title: "スタバの電源とWi-Fi", sub: "電源とWi-Fiの扱い（店ごとに違う）" });
  cards.push({ href: "/articles/winter-break-study-cafe-tokyo/", title: "年末年始の勉強場所", sub: "図書館の休館日と、年明けに開く日" });
  return cards.slice(0, 4);
}

export const starbucksNewYearArticle: Article = {
  slug: "starbucks-new-year-hours",
  title: `スタバの年末年始・大晦日・元旦の営業時間（2026→2027）｜東京・横浜・埼玉など${sbNewYear.length}店を日付別に一覧`,
  lead: `スターバックスの年末年始は、店ごとに時間が違います。公式の店舗検索に出ている「臨時営業時間」「臨時休業」を、東京23区・多摩・横浜・川崎・さいたま・千葉の${sbNewYear.length}店で書き写して、12/31〜1/3の時間を区・市ごとに一覧にしました。`,
  purpose: "work",
  publishedAt: "2026-12-21",
  readMin: 3,
  answer: `${md(SB_NY_CHECKED)}時点のスターバックス公式の店舗検索で、東京・横浜・埼玉などの${sbNewYear.length}店のうち、元日（1/1）も開くのは${sbAllOpen.length}店、元日休みは${sbAllClosed.length}店。同じ駅でも店で違い、駅ビルやオフィスビルの中の店は休みが多めです。`,
  updatedAt: "2026-12-31",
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
    { sbFinder: { wardHref: Object.fromEntries(sbWards.map((w) => [w, sbWardHref(w)])) } },
    { h: "元日に作業するなら、こちらも", navCards: sbNextCards() },
    { h: "区・市ごとのページ", links: [...sbWards].sort((x, y) => sbWardRows(y).length - sbWardRows(x).length).map((w) => ({ href: sbWardHref(w), label: `${w}のスタバ（元日も開く${sbWardRows(w).filter((r) => r.v[2]).length}店／${sbWardRows(w).length}店）` })) },
    { h: "あわせて見る", links: [
      { href: "/articles/new-year-cafe-hours-tokyo/", label: "年末年始・元日に開いているカフェ（ほかのチェーンも）" },
      { href: "/articles/renoir-new-year-hours/", label: "ルノアールの年末年始（元日も開く58店）" },
      { href: "/articles/starbucks-wifi-power/", label: "スタバのWi-Fiとコンセント" },
    ] },
    { p: "営業時間は、お店の都合で変わることがあります。お出かけ前に、スターバックスの公式の店舗ページで最新の案内を確認してください。" },
  ],
  faq: [
    { q: "スタバは元日（1/1）も開いている？", a: `店によります。${md(SB_NY_CHECKED)}時点で、東京・横浜・埼玉などの${sbNewYear.length}店のうち${sbAllOpen.length}店が元日も営業、${sbAllClosed.length}店が元日休みと公式の店舗検索に出ています。区・市ごとの一覧で確かめてください。` },
    { q: "スタバは年末いつまで営業？大晦日（12/31）は何時まで？", a: `大晦日も開く店が多く、閉店は店によって違います。${md(SB_NY_CHECKED)}時点の公式の店舗検索で、12/31の臨時営業時間が出ている${sbEve.length}店のうち、${sbEveBy("17")}店が17時台まで、${sbEveBy("18")}店が18時台、${sbEveBy("19")}店が19時台、${sbEve.length - sbEveBy("17") - sbEveBy("18") - sbEveBy("19") - sbEveEarly}店が20時以降まで。12/31を休む店は${sbNewYear.filter((r) => r.v[1] === null).length}店です。` },
    { q: "スタバは正月・三が日（1/1〜1/3）も開いている？", a: `元日は${sbAllOpen.length}店が営業、${sbAllClosed.length}店が休み（${sbNewYear.length}店のうち）。1/2は${sbNewYear.filter((r) => r.v[3]).length}店、1/3は${sbNewYear.filter((r) => r.v[4]).length}店に臨時営業時間が出ていて、元日だけ休んで1/2から開く店も多いです（${md(SB_NY_CHECKED)}時点の公式の店舗検索）。` },
    { q: "スタバの年末年始の営業時間はどこで確認できる？", a: "公式の店舗ページです。年末年始に時間が変わる店は、ページの上に「臨時営業時間のお知らせ」「臨時休業のお知らせ」が日付つきで出ます。" },
  ],
};

// ── 区・市ごとのスタバの年末年始 ──
export const sbWardArticles: Article[] = sbWards.map((w) => {
  const rows = sbWardRows(w);
  const open = rows.filter((r) => r.v[2]);
  const closed = rows.filter((r) => r.v[2] === null);
  const late = open.filter((r) => /–2[1-3]:/.test(r.v[2] ?? ""));
  const others = sbWards.filter((x) => x !== w);
  return {
    slug: `starbucks-new-year-${SB_WARD_SLUG[w]}`,
    title: `${w}のスタバ 年末年始・元旦の営業時間（2026→2027）｜元日も開く${open.length}店・休む${closed.length}店`,
    lead: `${w}のスターバックス${rows.length}店の、12/31〜1/3の営業時間です。スターバックス公式の店舗検索に出ている「臨時営業時間」「臨時休業」をそのまま書き写しました。`,
    purpose: "work",
    publishedAt: "2026-12-30",
    updatedAt: "2026-12-31",
    readMin: 2,
    answer: `${md(SB_NY_CHECKED)}時点の公式の店舗検索で、${w}のスタバ${rows.length}店のうち元日（1/1）も開くのは${open.length}店（${open.slice(0, 4).map((r) => r.name).join("・")}${open.length > 4 ? "など" : ""}）、元日休みは${closed.length}店。${late.length ? `元日に21時以降まで開くのは${late.map((r) => r.name).slice(0, 3).join("・")}${late.length > 3 ? "など" : ""}。` : ""}`,
    body: [
      { sbFinder: { ward: w } },
      { h: "元日に作業するなら、こちらも", navCards: sbNextCards(w) },
      { h: "行く前に", icon: "info", points: ["同じ区でも店で違う。駅ビル・百貨店・オフィスビルの中の店は、元日休みや短い時間が多い", "公式の店舗ページの上に「臨時営業時間のお知らせ」「臨時休業のお知らせ」が日付つきで出る。出かける直前にそこを見るのが確実"] },
      { h: "ほかの区・市のスタバ", links: [{ href: "/articles/starbucks-new-year-hours/", label: `スタバの年末年始（東京・横浜・埼玉など${sbNewYear.length}店をまとめて見る）` }, ...others.sort((x, y) => sbWardRows(y).length - sbWardRows(x).length).map((x) => ({ href: sbWardHref(x), label: `${x}のスタバ` }))] },
      { h: "あわせて見る", links: [...(w === "渋谷区" ? [{ href: "/work/shibuya/", label: "渋谷の作業カフェ一覧（電源・Wi-Fi・閉店時刻で比較）" }] : w === "新宿区" ? [{ href: "/work/shinjuku/", label: "新宿の作業カフェ一覧（電源・Wi-Fi・閉店時刻で比較）" }] : []), { href: "/articles/new-year-cafe-hours-tokyo/", label: "年末年始・元日に開いているカフェ（ほかのチェーンも）" }, { href: "/articles/renoir-new-year-hours/", label: "ルノアールの年末年始（元旦も開く58店）" }] },
      { p: "営業時間は、お店の都合で変わることがあります。お出かけ前に、スターバックスの公式の店舗ページで最新の案内を確認してください。" },
    ],
    faq: [
      { q: `${w}で元日（1/1）に開いているスタバは？`, a: open.length ? `${open.map((r) => `${r.name}（${r.v[2]}）`).slice(0, 6).join("、")}${open.length > 6 ? `など${open.length}店` : ""}です（${md(SB_NY_CHECKED)}時点の公式の店舗検索）。` : `${md(SB_NY_CHECKED)}時点では、公式に元日の営業が出ている店はありません。` },
      { q: `${w}のスタバは大晦日（12/31）何時まで？`, a: `店によって違います。${rows.filter((r) => r.v[1]).slice(0, 4).map((r) => `${r.name}は${r.v[1]}`).join("、")}です（公式の臨時営業時間のお知らせ）。` },
    ],
  };
});

// ── コメダ珈琲店の年末年始（公式の店舗ページの「年末年始 営業時間のお知らせ」、1都3県の全店） ──
const kmOpen = komedaNewYear.filter((r) => r.v[2]);
const kmClosed = komedaNewYear.filter((r) => r.v[2] === null);
const kmLate = kmOpen.filter((r) => /–(2[1-9]|[0-6]):/.test(r.v[2] ?? ""));
const kmEve = komedaNewYear.filter((r) => r.v[1]);
const kmEveBy = (h: number) => kmEve.filter((r) => Number((r.v[1] ?? "").split("–")[1]?.split(":")[0]) <= h && Number((r.v[1] ?? "").split("–")[1]?.split(":")[0]) >= 9).length;
const kmPref = (p: string) => komedaNewYear.filter((r) => r.pref === p);
const kmListed = Object.keys(KOMEDA_LISTING_IDS);
export const komedaNewYearArticle: Article = {
  slug: "komeda-new-year-hours",
  title: `コメダの年末年始・大晦日・元旦の営業時間（2026→2027）｜東京・神奈川・埼玉・千葉の${komedaNewYear.length}店を日付別に一覧`,
  lead: `コメダ珈琲店の年末年始は、店ごとに時間が違います。公式の店舗ページに出ている「年末年始 営業時間のお知らせ」を、東京都・神奈川県・埼玉県・千葉県の${komedaNewYear.length}店ぶん書き写して、12/31〜1/3の時間を店名・駅名・日付で探せるようにしました。`,
  purpose: "work",
  publishedAt: "2026-12-31",
  updatedAt: "2026-12-31",
  readMin: 2,
  answer: `${md(KOMEDA_NY_CHECKED)}時点のコメダ公式の店舗ページで、東京・神奈川・埼玉・千葉の${komedaNewYear.length}店のうち、元日（1/1）も開くのは${kmOpen.length}店、元日休みは${kmClosed.length}店。大晦日は18時ごろまでの店が多く、元日は9:00開店の店もあります。`,
  conclusion: "元日に作業するなら、この4店",
  picks: [
    { label: "新宿で元日も23時まで", id: "komeda-shinjuku-bunka-quint", why: "新宿文化クイントビル店。12/30〜1/3は毎日7:00–23:00（公式の年末年始 営業時間のお知らせ）。電源・Wi-Fiあり" },
    { label: "池袋で毎日いつもどおり", id: "komeda-minami-ikebukuro-green-odori", why: "南池袋グリーン大通り店。12/30〜1/3は毎日7:00–23:00。電源・Wi-Fiあり" },
    { label: "高円寺で元日も朝7時から", id: "komeda-koenji-kitaguchi", why: "高円寺北口店。12/30〜1/3は毎日7:00–23:00。電源・Wi-Fiあり" },
    { label: "新宿三丁目で元日22時まで", id: "komeda-shinjuku-3chome", why: "新宿三丁目店。12/31〜1/2は7:00–22:00、1/3は7:00–23:00。電源・Wi-Fiあり" },
  ],
  body: [
    { komedaFinder: true },
    { h: "元日に作業するなら、こちらも", navCards: [
      { href: "/articles/new-year-cafe-hours-tokyo/", title: "元日も開く作業カフェ", sub: "席数・電源・Wi-Fiを載せた店を日付で探す" },
      { href: "/articles/starbucks-new-year-hours/", title: "元旦のスタバ", sub: `${sbNewYear.length}店のうち${sbNewYear.filter((r) => r.v[2]).length}店が元日も営業` },
      { href: "/articles/renoir-new-year-hours/", title: "元旦のルノアール", sub: `全${renoirNewYear.length}店のうち${renoirNewYear.filter((r) => r.v[4]).length}店が元旦も営業` },
      { href: "/articles/winter-break-study-cafe-tokyo/", title: "年末年始の勉強場所", sub: "図書館の休館日と、年明けに開く日" },
    ] },
    { h: "コメダの年末年始で知っておくこと", icon: "info", points: [
      `元日も開くのは${kmOpen.length}店、元日休みは${kmClosed.length}店（東京${kmPref("東京都").length}店・神奈川${kmPref("神奈川県").length}店・埼玉${kmPref("埼玉県").length}店・千葉${kmPref("千葉県").length}店のうち）`,
      `元日に開く店でも、多くは閉店を早めている。元日に21時以降まで開くのは${kmLate.length}店`,
      "同じ駅でも店で違う。新宿は、新宿文化クイントビル店が12/30〜1/3も毎日7:00–23:00の一方、新宿ファーストウエスト店は12/31〜1/3が休み",
      "公式の店舗ページの「年末年始 営業時間のお知らせ」には「都合により変更となる場合がございます」とある。出かける直前に店名から公式ページを見るのが確実",
    ] },
    { h: `このサイトに載せているコメダ${kmListed.length}店（電源・Wi-Fi・席数つき）`, listings: kmListed },
    { h: "あわせて見る", links: [
      { href: "/articles/komeda-wifi-power/", label: "コメダのWi-Fiと電源" },
      { href: "/articles/new-year-cafe-hours-tokyo/", label: "年末年始・元日に開いているカフェ（ほかのチェーンも）" },
      { href: "/articles/starbucks-new-year-hours/", label: "スタバの年末年始（区・市ごとの一覧）" },
    ] },
    { p: "営業時間は、お店の都合で変わることがあります。お出かけ前に、コメダ珈琲店の公式の店舗ページで最新の案内を確認してください。" },
  ],
  faq: [
    { q: "コメダは元日（1/1）も開いている？", a: `開いている店が多いです。${md(KOMEDA_NY_CHECKED)}時点の公式の店舗ページで、東京・神奈川・埼玉・千葉の${komedaNewYear.length}店のうち${kmOpen.length}店が元日も営業、${kmClosed.length}店が元日休みです。` },
    { q: "コメダは大晦日（12/31）何時まで？", a: `店によって違います。大晦日も開く${kmEve.length}店のうち、${kmEveBy(18)}店が18時台までに閉まります（公式の店舗ページ、${md(KOMEDA_NY_CHECKED)}時点）。12/31を休む店は${komedaNewYear.filter((r) => r.v[1] === null).length}店です。` },
    { q: "コメダの正月・三が日（1/1〜1/3）の営業は？", a: `元日は${kmOpen.length}店、1/2は${komedaNewYear.filter((r) => r.v[3]).length}店、1/3は${komedaNewYear.filter((r) => r.v[4]).length}店が営業します（${komedaNewYear.length}店のうち、公式の店舗ページ）。1/2から通常に近い時間に戻す店が多いです。` },
    { q: "コメダの年末年始の営業時間はどこで確認できる？", a: "公式の店舗ページです。年末年始の時間が決まっている店は、ページに「年末年始 営業時間のお知らせ」として12/30〜1/3の時間が出ています。" },
  ],
};
