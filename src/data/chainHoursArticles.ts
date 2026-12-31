import type { Article } from "@/lib/types";
import { SB_WARD_SLUG, sbWards } from "./newYearArticles";
import { SB_HOURS_CHECKED, sbHours } from "./starbucksHours";
import { KOMEDA_HOURS_CHECKED, komedaHours } from "./komedaHours";
import { KOMEDA_LISTING_IDS } from "./komedaNewYear";

/**
 * チェーンのいつもの営業時間の記事（年末年始の記事を、三が日のあとに同じURLで切り替える）。
 * 時間は公式の店舗検索に出ているものだけ。推測で埋めない。
 */

const md = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8))}`;
const openH = (v?: string) => (v ? Number(v.split("–")[0].split(":")[0]) + Number(v.split("–")[0].split(":")[1]) / 60 : 99);
const closeH = (v?: string) => {
  if (!v) return -1;
  const c = v.split("–")[1];
  const late = c.startsWith("翌");
  const [h, m] = c.replace("翌", "").split(":").map(Number);
  return (late ? h + 24 : h) + m / 60;
};
const DAYS = [{ label: "月〜木", long: "月〜木" }, { label: "金", long: "金曜" }, { label: "土", long: "土曜" }, { label: "日", long: "日曜" }, { label: "祝", long: "祝日" }];
export const SB_HOURS_DAYS = DAYS;

const wk = (r: (typeof sbHours)[number]) => r.h[0];
const early = sbHours.filter((r) => openH(wk(r)) < 7);
const earliest = [...sbHours].filter((r) => wk(r)).sort((a, b) => openH(wk(a)) - openH(wk(b)));
const late22 = sbHours.filter((r) => closeH(wk(r)) >= 22);
const late23 = sbHours.filter((r) => closeH(wk(r)) >= 23);
const at7 = sbHours.filter((r) => openH(wk(r)) <= 7);
const noSun = sbHours.filter((r) => !r.h[3]);
const lastStores = [...sbHours].filter((r) => wk(r)).sort((a, b) => closeH(wk(b)) - closeH(wk(a)));
const names = (xs: typeof sbHours, n = 3) => xs.slice(0, n).map((r) => r.name).join("・");
const pref = (p: string) => sbHours.filter((r) => r.pref === p).length;

const wardRows = (w: string) => sbHours.filter((r) => r.ward === w);
const wardHref = (w: string) => `/articles/starbucks-new-year-${SB_WARD_SLUG[w]}/`;

export const starbucksHoursArticle: Article = {
  slug: "starbucks-new-year-hours",
  title: `スタバの営業時間｜朝何時から・夜何時まで？東京・神奈川・埼玉・千葉の${sbHours.length}店を曜日別に一覧`,
  lead: `スターバックスの営業時間は、店ごとに違います。公式の店舗検索に出ている曜日ごとの時間を、東京都・神奈川県・埼玉県・千葉県の${sbHours.length}店ぶん書き写して、店名・駅名・区から探せるようにしました。朝7時前から開く店、22時以降まで開く店にも絞れます。`,
  purpose: "work",
  publishedAt: "2026-12-21",
  updatedAt: "2027-01-04",
  readMin: 2,
  answer: `${md(SB_HOURS_CHECKED)}時点のスターバックス公式の店舗検索で、1都3県の${sbHours.length}店のうち、平日（月〜木）に7時までに開くのは${at7.length}店（7時前は${early.length}店、いちばん早いのは${earliest[0].h[0]?.split("–")[0]}開店の${earliest[0].name}など）。22時以降まで開くのは${late22.length}店、23時以降まで開くのは${late23.length}店です。駅ビルやオフィスビルの中の店は、時間が短めで日曜休みの店もあります。`,
  conclusion: "朝早くから・夜遅くまで作業するなら、この4店",
  picks: [
    { label: "平日は朝6:30から", id: "starbucks-shin-tamachi-bldg", why: "新田町ビル店（田町）。月〜金は6:30–22:00、土日祝は8:00–20:00（公式の店舗検索）" },
    { label: "新宿で毎日22:30まで", id: "starbucks-shinjuku-southern-terrace", why: "新宿サザンテラス店。毎日7:00–22:30" },
    { label: "横浜駅で毎日22:30まで", id: "starbucks-yokohama-nishiguchi", why: "横浜西口店。毎日7:00–22:30" },
    { label: "恵比寿で毎日22:30まで", id: "starbucks-ebisu-union-bldg", why: "恵比寿ユニオンビル店。毎日7:00–22:30" },
  ],
  body: [
    { hoursFinder: { chain: "sb", wardHref: Object.fromEntries(sbWards.map((w) => [w, wardHref(w)])) } },
    { h: "作業や勉強に使うなら、こちらも", navCards: [
      { href: "/articles/starbucks-wifi-power/", title: "スタバの電源とWi-Fi", sub: "電源とWi-Fiの扱い（店ごとに違う）" },
      { href: "/articles/komeda-new-year-hours/", title: "コメダの営業時間", sub: "電源のある店も、店ごとの時間で探す" },
      { href: "/articles/early-morning-work-cafe-tokyo/", title: "朝7時前から開く作業カフェ", sub: "電源・Wi-Fi・席数つき" },
      { href: "/articles/late-night-work-cafe-tokyo/", title: "22時以降も開く作業カフェ", sub: "電源・Wi-Fi・席数つき" },
    ] },
    { h: "スタバの営業時間で知っておくこと", icon: "info", points: [
      `平日（月〜木）に7時までに開くのは${at7.length}店。7時前に開くのは${early.length}店（${names(earliest)}など）`,
      `夜は22時以降まで開くのが${late22.length}店、23時以降まで開くのが${late23.length}店（いちばん遅いのは${names(lastStores, 2)}など）`,
      `駅ビル・オフィスビル・百貨店の中の店は、建物に合わせて時間が短め。日曜の時間が公式に出ていない店（日曜休みの店が多い）は${noSun.length}店`,
      "年末年始・お盆などは臨時の時間になることがある。公式の店舗ページの上に「臨時営業時間のお知らせ」が出るので、店名から公式ページを見るのが確実",
    ] },
    { h: "区・市ごとのページ", links: [...sbWards].sort((x, y) => wardRows(y).length - wardRows(x).length).map((w) => ({ href: wardHref(w), label: `${w}のスタバの営業時間（${wardRows(w).length}店）` })) },
    { p: `出典：スターバックス公式の店舗検索（store.starbucks.co.jp）、${md(SB_HOURS_CHECKED)}に確認。東京${pref("東京都")}店・神奈川${pref("神奈川県")}店・埼玉${pref("埼玉県")}店・千葉${pref("千葉県")}店。営業時間は変わることがあります。お出かけ前に公式の店舗ページで確認してください。` },
  ],
  faq: [
    { q: "スタバは朝何時から開いている？", a: `店によって違います。${md(SB_HOURS_CHECKED)}時点の公式の店舗検索では、1都3県の${sbHours.length}店のうち、平日に7時までに開くのは${at7.length}店。7時前に開くのは${early.length}店で、いちばん早いのは${earliest[0].name}の${earliest[0].h[0]?.split("–")[0]}です。` },
    { q: "スタバは夜何時まで開いている？", a: `平日（月〜木）に22時以降まで開くのは${sbHours.length}店のうち${late22.length}店、23時以降まで開くのは${late23.length}店です（公式の店舗検索）。駅ビルや商業施設の中の店は、20〜21時に閉まる店が多めです。` },
    { q: "スタバは土日・祝日も同じ時間？", a: `同じ店も多いですが、オフィスビルの中の店は土日祝の開店が遅く、閉店が早い店があります（例：品川インターシティ店は平日7:00–21:00、土日祝8:00–20:00）。日曜の時間が公式に出ていない店は${noSun.length}店です。` },
    { q: "スタバの営業時間はどこで確認できる？", a: "スターバックス公式の店舗検索です。店ごとのページに曜日ごとの時間が出ていて、年末年始などで変わるときは「臨時営業時間のお知らせ」が出ます。" },
  ],
};

export const sbHoursWardArticles: Article[] = sbWards.map((w) => {
  const rows = wardRows(w);
  const e = rows.filter((r) => openH(wk(r)) <= 7);
  const l = rows.filter((r) => closeH(wk(r)) >= 22);
  const others = sbWards.filter((x) => x !== w);
  return {
    slug: `starbucks-new-year-${SB_WARD_SLUG[w]}`,
    title: `${w}のスタバの営業時間｜朝何時から・夜何時まで？${rows.length}店を曜日別に一覧`,
    lead: `${w}のスターバックス${rows.length}店の、曜日ごとの営業時間です。スターバックス公式の店舗検索に出ている時間をそのまま書き写しました。`,
    purpose: "work",
    publishedAt: "2026-12-30",
    updatedAt: "2027-01-04",
    readMin: 2,
    answer: `${md(SB_HOURS_CHECKED)}時点の公式の店舗検索で、${w}のスタバ${rows.length}店のうち、平日に7時までに開くのは${e.length}店${e.length ? `（${names(e)}${e.length > 3 ? "など" : ""}）` : ""}、22時以降まで開くのは${l.length}店${l.length ? `（${names(l)}${l.length > 3 ? "など" : ""}）` : ""}。`,
    body: [
      { hoursFinder: { chain: "sb", ward: w } },
      { h: "作業や勉強に使うなら、こちらも", navCards: [
        { href: "/articles/starbucks-new-year-hours/", title: "スタバの営業時間（1都3県）", sub: `${sbHours.length}店を店名・駅名で探す` },
        { href: "/articles/starbucks-wifi-power/", title: "スタバの電源とWi-Fi", sub: "電源とWi-Fiの扱い（店ごとに違う）" },
        { href: "/articles/komeda-new-year-hours/", title: "コメダの営業時間", sub: "電源のある店も探せる" },
        { href: "/articles/early-morning-work-cafe-tokyo/", title: "朝7時前から開く作業カフェ", sub: "電源・Wi-Fi・席数つき" },
      ] },
      { h: "ほかの区・市のスタバ", links: others.sort((x, y) => wardRows(y).length - wardRows(x).length).map((x) => ({ href: wardHref(x), label: `${x}のスタバの営業時間` })) },
      { p: `出典：スターバックス公式の店舗検索、${md(SB_HOURS_CHECKED)}に確認。営業時間は変わることがあります。お出かけ前に公式の店舗ページで確認してください。` },
    ],
    faq: [
      { q: `${w}で朝早くから開いているスタバは？`, a: e.length ? `平日は${e.slice(0, 5).map((r) => `${r.name}（${r.h[0]}）`).join("、")}${e.length > 5 ? `など${e.length}店` : ""}が7時までに開きます（公式の店舗検索）。` : `${w}のスタバは、平日はどの店も7時より後に開きます（公式の店舗検索）。` },
      { q: `${w}で夜遅くまで開いているスタバは？`, a: l.length ? `平日は${l.slice(0, 5).map((r) => `${r.name}（${r.h[0]}）`).join("、")}${l.length > 5 ? `など${l.length}店` : ""}が22時以降まで開いています（公式の店舗検索）。` : `${w}のスタバは、平日に22時以降まで開く店はありません（公式の店舗検索）。` },
    ],
  };
});

// ── コメダ珈琲店のいつもの営業時間（年末年始の記事を、三が日のあとに同じURLで切り替える） ──

const kd = (r: (typeof komedaHours)[number]) => r.h[0];
const kEarly = komedaHours.filter((r) => openH(kd(r)) < 7);
const kAt7 = komedaHours.filter((r) => openH(kd(r)) <= 7);
const k23 = komedaHours.filter((r) => closeH(kd(r)) >= 23);
const k22 = komedaHours.filter((r) => closeH(kd(r)) >= 22);
const kPower = komedaHours.filter((r) => r.power);
const kWifi = komedaHours.filter((r) => r.wifi);
const kNote = komedaHours.filter((r) => r.note);
const kEarliest = [...komedaHours].sort((a, b) => openH(kd(a)) - openH(kd(b)));
const kPref = (p: string) => komedaHours.filter((r) => r.pref === p).length;
export const KOMEDA_HOURS_DAYS = [{ label: "毎日", long: "毎日" }];

export const komedaHoursArticle: Article = {
  slug: "komeda-new-year-hours",
  title: `コメダの営業時間｜朝何時から・夜何時まで？東京・神奈川・埼玉・千葉の${komedaHours.length}店を一覧（電源・Wi-Fiつき）`,
  lead: `コメダ珈琲店の営業時間は、店ごとに違います。公式の店舗ページに出ている営業時間・電源・Wi-Fiを、東京都・神奈川県・埼玉県・千葉県の${komedaHours.length}店ぶん書き写して、店名・駅名・区から探せるようにしました。朝7時前から開く店、電源のある店にも絞れます。`,
  purpose: "work",
  publishedAt: "2026-12-31",
  updatedAt: "2027-01-04",
  readMin: 2,
  answer: `${md(KOMEDA_HOURS_CHECKED)}時点のコメダ公式の店舗ページで、1都3県の${komedaHours.length}店のうち${kAt7.length}店が朝7時までに開き（7時前は${kEarly.length}店）、${k23.length}店が23時以降まで開いています。電源ありは${kPower.length}店、Wi-Fiありは${kWifi.length}店です。`,
  conclusion: "電源つきで朝から夜まで作業するなら、この4店",
  picks: [
    { label: "新宿で7時から23時まで", id: "komeda-shinjuku-bunka-quint", why: "新宿文化クイントビル店。公式の店舗ページで7:00–23:00、電源・Wi-Fiあり" },
    { label: "池袋で7時から23時まで", id: "komeda-minami-ikebukuro-green-odori", why: "南池袋グリーン大通り店。7:00–23:00、電源・Wi-Fiあり" },
    { label: "高円寺で7時から23時まで", id: "komeda-koenji-kitaguchi", why: "高円寺北口店。7:00–23:00、電源・Wi-Fiあり" },
    { label: "吉祥寺で7時から23時まで", id: "komeda-kichijoji-nishiguchi", why: "吉祥寺西口店。7:00–23:00、電源・Wi-Fiあり" },
  ],
  body: [
    { hoursFinder: { chain: "komeda" } },
    { h: "作業や勉強に使うなら、こちらも", navCards: [
      { href: "/articles/komeda-wifi-power/", title: "コメダの電源とWi-Fi", sub: "コンセントのある店・席・勉強のQ&A" },
      { href: "/articles/starbucks-new-year-hours/", title: "スタバの営業時間", sub: `1都3県${sbHours.length}店を曜日別に` },
      { href: "/articles/early-morning-work-cafe-tokyo/", title: "朝7時前から開く作業カフェ", sub: "電源・Wi-Fi・席数つき" },
      { href: "/articles/late-night-work-cafe-tokyo/", title: "22時以降も開く作業カフェ", sub: "電源・Wi-Fi・席数つき" },
    ] },
    { h: "コメダの営業時間で知っておくこと", icon: "info", points: [
      `朝は7:00開店の店がほとんど（${komedaHours.filter((r) => kd(r)?.startsWith("7:00")).length}店）。7時前に開くのは${kEarly.length}店で、いちばん早いのは${kEarliest[0].h[0]?.split("–")[0]}開店の${kEarliest.filter((r) => openH(kd(r)) === openH(kd(kEarliest[0]))).slice(0, 3).map((r) => r.name).join("・")}など`,
      `夜は23:00閉店の店が多く、22時以降まで開くのは${k22.length}店`,
      `${kNote.length}店は、公式の店舗ページに「営業時間の変更」のお知らせや定休日が出ている（一覧の店名の下に小さく載せた）`,
      "年末年始などは臨時の時間になることがある。店名から公式の店舗ページを見るのが確実",
    ] },
    { h: `このサイトに載せているコメダ${Object.keys(KOMEDA_LISTING_IDS).length}店（席数・電源・Wi-Fiつき）`, listings: Object.keys(KOMEDA_LISTING_IDS) },
    { p: `出典：コメダ珈琲店 公式の店舗ページ、${md(KOMEDA_HOURS_CHECKED)}に確認。東京${kPref("東京都")}店・神奈川${kPref("神奈川県")}店・埼玉${kPref("埼玉県")}店・千葉${kPref("千葉県")}店。営業時間は変わることがあります。お出かけ前に公式の店舗ページで確認してください。` },
  ],
  faq: [
    { q: "コメダは朝何時から開いている？", a: `多くの店が7:00開店です。${md(KOMEDA_HOURS_CHECKED)}時点の公式の店舗ページで、1都3県の${komedaHours.length}店のうち${kAt7.length}店が7時までに開き、7時前に開くのは${kEarly.length}店です。` },
    { q: "コメダは夜何時まで開いている？", a: `23:00閉店の店が多く、23時以降まで開くのは${k23.length}店、22時以降まで開くのは${k22.length}店です（公式の店舗ページ）。` },
    { q: "コメダは電源やWi-Fiが使える？", a: `公式の店舗ページで、1都3県の${komedaHours.length}店のうち電源ありは${kPower.length}店、Wi-Fiありは${kWifi.length}店です。どの席にコンセントがあるかは公式には書かれていません。` },
    { q: "コメダの営業時間はどこで確認できる？", a: "コメダ珈琲店の公式の店舗ページです。時間が変わるときは、ページに「営業時間の変更」や「年末年始 営業時間のお知らせ」が出ます。" },
  ],
};
