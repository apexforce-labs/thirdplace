/**
 * 営業時間の文（listings.ts の hours）を読む共通の処理。
 * お店ごとに「7:00–22:00」「11:00～22:00」「月〜金」「月～金」と書き方がまちまちなので、
 * ダッシュや波線の種類をここでまとめて扱う。
 */

/** 時刻と時刻のあいだに入る記号（–・-・〜・～・~） */
export const DASH = "[–\\-〜～~]";
const RANGE = new RegExp(`(\\d{1,2}):(\\d{2})\\s*${DASH}\\s*(翌)?(\\d{1,2}):(\\d{2})`, "g");

export type Range = [number, number]; // 開店・閉店（0時からの分。翌日にまたがるときは 1440 を超える）
/** 曜日ごと（0=日〜6=土）の営業時間。読めなかったら null */
export type Week = Range[][];

const toRange = (m: RegExpMatchArray): Range => {
  const s = Number(m[1]) * 60 + Number(m[2]);
  let e = (m[3] ? 24 * 60 : 0) + Number(m[4]) * 60 + Number(m[5]);
  if (e <= s) e += 24 * 60;
  return [s, e];
};

/** 文に出てくる時間帯をすべて（曜日は見ない） */
export const allRanges = (hours: string): Range[] => [...hours.matchAll(RANGE)].map(toRange);

/** 文に出てくる一番遅い閉店時刻（時）。24時間営業は 24。読み取れなければ null */
export function latestHour(hours: string): number | null {
  if (/24時間/.test(hours)) return 24;
  const r = allRanges(hours);
  return r.length ? Math.max(...r.map(([, e]) => Math.floor(e / 60))) : null;
}

const DAYS = "日月火水木金土";
const dayIdx = (c: string) => DAYS.indexOf(c);
const span = (a: string, b: string) => {
  const out: number[] = [];
  for (let i = dayIdx(a); ; i = (i + 1) % 7) { out.push(i); if (i === dayIdx(b) || out.length > 7) break; }
  return out;
};

// 「毎日」「平日」「月〜金」「土日祝」「月、水～金」「金・土・祝前日」などの曜日のかたまり
const DAY1 = `[月火水木金土日](?:${DASH}[月火水木金土日])?(?:曜日?)?`;
const DAYTOK = `(?:祝前日|祝日|祝|休日|${DAY1})`;
const DAYSPEC = `(?:毎日|平日|${DAYTOK}(?:[・、,\\s]*${DAYTOK})*)`;
const TOKEN = new RegExp(`(${DAYSPEC})\\s*[:：]?|(\\d{1,2}):(\\d{2})\\s*${DASH}\\s*(翌)?(\\d{1,2}):(\\d{2})`, "g");

function daysOf(spec: string): number[] {
  if (spec === "毎日") return [0, 1, 2, 3, 4, 5, 6];
  const out = new Set<number>();
  if (spec.includes("平日")) [1, 2, 3, 4, 5].forEach((d) => out.add(d));
  const s = spec.replace(/祝前日|祝日|祝|休日|平日|曜日?/g, "");
  for (const m of s.matchAll(new RegExp(`([月火水木金土日])(?:${DASH}([月火水木金土日]))?`, "g"))) {
    (m[2] ? span(m[1], m[2]) : [dayIdx(m[1])]).forEach((d) => out.add(d));
  }
  return [...out];
}

/** 「水曜定休」「土日祝休み」「定休日：月、火」など、決まった休みの曜日 */
function closedDays(hours: string): Set<number> {
  const out = new Set<number>();
  const fixed = hours.match(/定休日[：:]\s*([月火水木金土日、・]+)/);
  if (fixed) for (const c of fixed[1]) if (dayIdx(c) >= 0) out.add(dayIdx(c));
  for (const m of hours.matchAll(/(?<![翌第\d])([月火水木金土日祝曜日・、]+)(?:定休|休み|休む|休業)/g)) {
    for (const c of m[1].replace(/祝前日|祝日|祝|曜日?/g, "")) if (dayIdx(c) >= 0) out.add(dayIdx(c));
  }
  return out;
}

/**
 * 営業時間の文を曜日ごとの時間帯に直す。言い切れない書き方（日によって変わる・予約制・
 * 「または」・カッコの中に別の時間帯がある など）は null を返し、「いま営業中」には数えない。
 * 祝日は見分けない（祝日の営業は店舗で確認、と画面に書く）。
 */
export function parseWeek(hours: string): Week | null {
  if (/24時間/.test(hours)) {
    return /休み|休業|点検/.test(hours.replace(/（[^）]*）/g, "")) ? null : Array.from({ length: 7 }, () => [[0, 24 * 60] as Range]);
  }
  if (/日によって|予約制|予約がない日|Instagram|貸切|公式ページで確認|または|早朝|受付終了|無人|閉店時間が違う|カフェタイム|上映|変わる日|変わることがあります|ほかの時間|コラボ/.test(hours)) return null;
  if (/昼は|夜は/.test(hours.replace(/（[^）]*）/g, ""))) return null;
  // カッコの中：L.O.・ランチ・夜の営業などの補足は外す。別の時間帯が書いてあるときは読まない
  let body = hours;
  for (const m of hours.matchAll(/[（(]([^）)]*)[）)]/g)) {
    const note = /L\.O\.|ランチ|夜の営業|夜は|朝食|モーニング|注文/.test(m[1]);
    if (new RegExp(`\\d:\\d{2}\\s*${DASH}`).test(m[1]) && !note) return null;
    // 「土は8:00から」のように開店が遅くなる日がある書き方は読まない（「金土は22:30まで」は短めに見るだけなので読む）
    if (/\d(?::\d{2}|時)から/.test(m[1]) && !note) return null;
    body = body.replace(m[0], " ");
  }
  body = body.replace(/定休日[：:][^。／]*/g, " ").replace(/L\.O\.[^、／。]*/g, " ");

  const week: Week = Array.from({ length: 7 }, () => []);
  let current: number[] | null = null;
  let sawDays = false;
  let lastWasRange = true;
  for (const m of body.matchAll(TOKEN)) {
    if (m[1]) {
      const ds = daysOf(m[1]);
      if (ds.length === 0) continue;
      current = lastWasRange || !current ? ds : [...new Set([...current, ...ds])];
      sawDays = true;
      lastWasRange = false;
    } else {
      const r = toRange([m[0], m[2], m[3], m[4], m[5], m[6]] as unknown as RegExpMatchArray);
      for (const d of current ?? [0, 1, 2, 3, 4, 5, 6]) week[d].push(r);
      lastWasRange = true;
    }
  }
  if (week.every((d) => d.length === 0)) return null;
  if (!sawDays) { const first = week.find((d) => d.length) ?? []; for (let d = 0; d < 7; d++) if (!week[d].length) week[d] = [...first]; }
  for (const d of closedDays(hours)) week[d] = [];
  return week;
}

/** 日本時間の曜日（0=日）と、0時からの分 */
export function jstNow(date = new Date()) {
  const j = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  return { day: j.getUTCDay(), min: j.getUTCHours() * 60 + j.getUTCMinutes(), month: j.getUTCMonth() + 1, date: j.getUTCDate(), ymd: j.toISOString().slice(0, 10) };
}

/**
 * 年末年始の営業（data-hol="2026-12-31=600-1200;2027-01-01=x"）から、今日の分を読む。
 * 今日の分が公式に出ていれば { open: 閉店時刻 or null }、出ていなければ undefined（通常の時間では言い切らない）
 */
export function holidayToday(hol: string | undefined, now = jstNow()): { until: string | null; dayOff: boolean; hours?: string } | undefined {
  if (!hol) return undefined;
  const hit = hol.split(";").find((x) => x.startsWith(`${now.ymd}=`));
  if (!hit) return undefined;
  const v = hit.split("=")[1];
  if (v === "x") return { until: null, dayOff: true };
  const [s, e] = v.split("-").map(Number);
  const fmt = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
  return { until: now.min >= s && now.min < e ? fmt(e) : null, dayOff: false, hours: `${fmt(s)}–${fmt(e)}` };
}

/** 年末年始（12/28〜1/5）か。この期間は通常の営業時間だけで「営業中」と言い切らない */
export const inNewYearSeason = (now = jstNow()) => (now.month === 12 && now.date >= 28) || (now.month === 1 && now.date <= 5);

/** いま開いているか。開いていれば閉店時刻（「22:00」）を返す。閉まっていれば null */
export function openUntil(week: Week, now = jstNow()): string | null {
  const fmt = (e: number) => { const m = e % (24 * 60); return `${e >= 24 * 60 ? "翌" : ""}${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`; };
  const today = week[now.day].find(([s, e]) => now.min >= s && now.min < e);
  if (today) return fmt(today[1]);
  const prev = week[(now.day + 6) % 7].find(([, e]) => e > 24 * 60 && now.min + 24 * 60 < e);
  return prev ? fmt(prev[1] - 24 * 60) : null;
}

/** HTMLの属性に入れる短い形（「420-1380,1400-1500|…」を日〜土の7つ） */
export const encodeWeek = (w: Week | null) => (w ? w.map((d) => d.map(([s, e]) => `${s}-${e}`).join(",")).join("|") : "");
export const decodeWeek = (s: string): Week | null =>
  s ? s.split("|").map((d) => (d ? d.split(",").map((r) => r.split("-").map(Number) as Range) : [])) : null;

/** 閉まっているとき、次に開く時刻（「今日 11:00」「明日 7:00」「金曜 11:30」）。7日先まで見つからなければ null */
export function nextOpen(week: Week, now = jstNow()): string | null {
  return nextOpenAt(week, now)?.label ?? null;
}
/** nextOpen と同じ。並べ替え用に、今から何分後かも返す */
export function nextOpenAt(week: Week, now = jstNow()): { label: string; at: number } | null {
  const hm = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  for (let k = 0; k < 7; k++) {
    const d = (now.day + k) % 7;
    const s = week[d].map(([a]) => a).filter((a) => k > 0 || a > now.min).sort((a, b) => a - b)[0];
    if (s !== undefined) return { label: `${k === 0 ? "今日" : k === 1 ? "明日" : `${DAYS[d]}曜`} ${hm(s)}`, at: k * 1440 + s - now.min };
  }
  return null;
}
export const dayName = (d: number) => DAYS[d];

/** 「定休日」の項目（「月曜日」「火曜日・水曜日」「月曜日・第2・第4日曜日」）から、毎週休む曜日 */
export function weeklyClosed(note: string): number[] {
  const s = note
    .replace(/[（(][^）)]*[）)]/g, "")
    .replace(/\d+月\d+日|年末年始|祝前日|祝日|祝/g, "")
    .replace(/第\d(?:[・、]第\d)*\s*[月火水木金土日]/g, "")
    .replace(/曜日?/g, "");
  const out = new Set<number>();
  for (const m of s.matchAll(new RegExp(`([月火水木金土日])(?:${DASH}([月火水木金土日]))?`, "g"))) (m[2] ? span(m[1], m[2]) : [dayIdx(m[1])]).forEach((d) => out.add(d));
  return [...out];
}

/** お店の営業時間（hours と、facts の「定休日」）を曜日ごとに。読めなければ null */
export function listingWeek(l: { hours: string; facts: { label: string; value: string }[] }): Week | null {
  const w = parseWeek(l.hours);
  if (!w) return null;
  const closed = l.facts.find((f) => f.label === "定休日")?.value;
  if (closed) for (const d of weeklyClosed(closed)) w[d] = [];
  return w;
}
