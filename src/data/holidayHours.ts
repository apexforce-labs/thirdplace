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

const FRESHNESS = "フレッシュネスバーガー 公式 店舗ページ（年末年始営業時間）";
const SBUX = "スターバックス 公式 店舗ページ（臨時営業のお知らせ）";

export const holidayHours: HolidayHours[] = [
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
    days: range("2026-12-29", "2027-01-03", null),
    newYearsDay: "closed",
    src: { label: SBUX, url: "https://store.starbucks.co.jp/detail-1269/" },
    checkedAt: "2026-12-16",
  },
  {
    id: "starbucks-ebisu-union-bldg",
    summary: "12/30は7:00–22:00（ほかの日の案内は12/16時点で公式になし）",
    days: [d("2026-12-30", "7:00–22:00")],
    newYearsDay: "unknown",
    src: { label: SBUX, url: "https://store.starbucks.co.jp/detail-125/" },
    checkedAt: "2026-12-16",
  },
  {
    id: "starbucks-gotanda-tokyu-square",
    summary: "12/30は7:00–22:00（ほかの日の案内は12/16時点で公式になし）",
    days: [d("2026-12-30", "7:00–22:00")],
    newYearsDay: "unknown",
    src: { label: SBUX, url: "https://store.starbucks.co.jp/detail-808/" },
    checkedAt: "2026-12-16",
  },
  {
    id: "starbucks-nishigotanda",
    summary: "12/30は7:00–20:00（ほかの日の案内は12/16時点で公式になし）",
    days: [d("2026-12-30", "7:00–20:00")],
    newYearsDay: "unknown",
    src: { label: SBUX, url: "https://store.starbucks.co.jp/detail-24/" },
    checkedAt: "2026-12-16",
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
