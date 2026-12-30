import type { Listing } from "@/data/listings";
import { hasPower, hasWifi, isBigChain } from "@/lib/workSeo";

/**
 * 駅ページ（作業・勉強）の「よくある質問」。掲載店の公式情報だけから機械的に作る。
 * 静かさ・混み具合など公式にないことは答えに入れない。FAQPage の JSON-LD にも使う。
 */
export type Faq = {
  q: string;
  /** 答えの全文（FAQPage の JSON-LD に使う） */
  a: string;
  /** 画面では、最初の一文と店の一覧で見せる（rows があるとき） */
  lead?: string;
  rows?: FaqRow[];
};
/** 一覧の1行：店名・その質問の答えになる値（時間・アクセス・席数）・電源 */
export type FaqRow = { id: string; name: string; value?: string; power: boolean };
const row = (l: Listing, value?: string, showPower = true): FaqRow => ({ id: l.id, name: l.name, value, power: showPower && hasPower(l) });

const fact = (l: Listing, label: string) => l.facts.find((f) => f.label === label)?.value;
const toMin = (t: string) => {
  const next = t.startsWith("翌");
  const [h, m] = t.replace("翌", "").split(":").map(Number);
  return (next ? 24 * 60 : 0) + h * 60 + m;
};
const ranges = (l: Listing) =>
  [...l.hours.matchAll(/(\d{1,2}:\d{2})\s*[–〜～~-]\s*(翌?\d{1,2}:\d{2})/g)].map((m) => {
    const s = toMin(m[1]);
    let e = toMin(m[2]);
    if (e <= s) e += 24 * 60;
    return { s, e, open: m[1], close: m[2] };
  });
const seatsOf = (l: Listing) => {
  const v = fact(l, "席数") ?? fact(l, "席");
  if (!v || /記載なし/.test(v)) return undefined;
  const all = v.match(/全\s*(\d+)\s*席/);
  if (all) return Number(all[1]);
  const parts = [...v.replace(/（[^）]*）/g, "").matchAll(/(\d+)\s*席/g)].map((m) => Number(m[1]));
  return parts.length ? parts.reduce((a, b) => a + b, 0) : undefined;
};
/** 一覧用の短い営業時間（最初の時間帯だけ） */
const shortHoursOf = (l: Listing) => {
  const r = ranges(l)[0];
  return r ? `${r.open}–${r.close}${ranges(l).length > 1 ? " ほか" : ""}` : undefined;
};
const names = (ls: Listing[], max = 6) =>
  ls.slice(0, max).map((l) => l.name).join("、") + (ls.length > max ? ` ほか${ls.length - max}店` : "");

export function stationWorkFaq(stationName: string, items: Listing[]): Faq[] {
  const out: Faq[] = [];
  if (items.length === 0) return out;
  const chainish = (l: Listing) => isBigChain(l) || /ベックス|JAPAN RAIL CAFE/.test(l.name);
  const both = items.filter((l) => hasPower(l) && hasWifi(l));
  const bothIndie = [...both.filter((l) => !chainish(l)), ...both.filter((l) => chainish(l))];
  if (both.length) out.push({ q: `${stationName}駅で電源とWi-Fiの両方が使えるカフェは？`, a: `公式の店舗情報に電源とWi-Fiの両方が書かれているのは、${names(bothIndie)}です（${both.length}店）。電源の席の場所は店で確認してください。`,
    lead: `公式の店舗情報に電源とWi-Fiの両方が書かれているのは${both.length}店。電源の席の場所は店で確認してください。`, rows: bothIndie.slice(0, 6).map((l) => row(l, shortHoursOf(l), false)) });
  const indie = items.filter((l) => !chainish(l) && hasPower(l));
  if (indie.length) out.push({ q: `${stationName}駅でチェーン以外の電源カフェはある？`, a: `個人店や小さなチェーンで電源があると公式に書かれているのは、${names(indie)}です。`,
    lead: `個人店や小さなチェーンで、電源があると公式に書かれているのは${indie.length}店。`, rows: indie.slice(0, 6).map((l) => row(l, shortHoursOf(l), false)) });
  const withR = items.filter((l) => ranges(l).length);
  const powerTag = (l: Listing) => (hasPower(l) ? "（電源あり）" : "");
  // 作業・勉強に来る人向けなので、電源が公式に書かれている店を先に出す
  const powerFirst = (ls: Listing[]) => [...ls.filter(hasPower), ...ls.filter((l) => !hasPower(l))];
  const firstOpen = (l: Listing) => Math.min(...ranges(l).map((r) => r.s));
  const lastClose = (l: Listing) => Math.max(...ranges(l).map((r) => r.e));
  const earlyAll = [...withR].filter((l) => firstOpen(l) <= 8 * 60).sort((x, y) => firstOpen(x) - firstOpen(y));
  const early = powerFirst(earlyAll).slice(0, 3);
  const earlyPower = earlyAll.some(hasPower);
  if (early.length) out.push({ q: `${stationName}駅で朝早くから開いている${earlyPower ? "電源" : ""}カフェは？`, a: early.map((l) => `${l.name}${powerTag(l)}は${ranges(l).sort((p, q) => p.s - q.s)[0].open}から`).join("、") + "です（曜日によって変わる店があります）。",
    lead: `朝8時までに開く店${earlyPower ? "を、電源ありの店から" : ""}。曜日によって変わる店があります。`, rows: early.map((l) => row(l, `${ranges(l).sort((p, q) => p.s - q.s)[0].open}から`)) });
  const lateAll = [...withR].filter((l) => lastClose(l) >= 21 * 60).sort((x, y) => lastClose(y) - lastClose(x));
  const late = powerFirst(lateAll).slice(0, 3);
  const latePower = lateAll.some(hasPower);
  if (late.length) out.push({ q: `${stationName}駅で夜おそくまで開いている${latePower ? "電源" : ""}カフェは？`, a: late.map((l) => `${l.name}${powerTag(l)}は${ranges(l).sort((p, q) => q.e - p.e)[0].close}まで`).join("、") + "です（曜日によって変わる店があります）。",
    lead: `21時以降も開いている店${latePower ? "を、電源ありの店から" : ""}。曜日によって変わる店があります。`, rows: late.map((l) => row(l, `${ranges(l).sort((p, q) => q.e - p.e)[0].close}まで`)) });
  const inGate = items.filter((l) => /改札内|改札の中|構内|ラチ内/.test(l.access));
  if (inGate.length) out.push({ q: `${stationName}駅の改札内（駅の中）で作業できるカフェは？`, a: inGate.slice(0, 3).map((l) => `${l.name}${powerTag(l)}：${l.access}、${l.hours}`).join("。") + "。改札の中の店は、きっぷか入場券が必要です。",
    lead: "改札の中の店は、きっぷか入場券が必要です。", rows: inGate.slice(0, 3).map((l) => row(l, l.access)) });
  const nearRe = new RegExp(`${stationName}駅[^、。（]*?(徒歩\\s*[1-3１-３]\\s*分|改札|構内|直結|駅ビル|駅前)`);
  const near = powerFirst(items.filter((l) => nearRe.test(l.access))).slice(0, 4);
  if (near.length) out.push({ q: `${stationName}駅から近いカフェは？`, a: near.map((l) => `${l.name}${powerTag(l)}：${l.access}`).join("。") + "。",
    lead: `改札や駅前から歩いてすぐの店${near.some((l) => hasPower(l)) ? "を、電源ありの店から" : ""}。`, rows: near.map((l) => row(l, l.access)) });
  const seated = items.filter((l) => seatsOf(l)).sort((x, y) => seatsOf(y)! - seatsOf(x)!).slice(0, 3);
  if (seated.length >= 2) out.push({ q: `${stationName}駅で席が多いカフェは？`, a: seated.map((l) => `${l.name} ${seatsOf(l)}席`).join("、") + "です。",
    lead: "公式に書かれている席数の多い順。", rows: seated.map((l) => row(l, `${seatsOf(l)}席`)) });
  return out;
}
