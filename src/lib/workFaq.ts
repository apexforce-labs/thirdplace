import type { Listing } from "@/data/listings";
import { hasPower, hasWifi, isBigChain } from "@/lib/workSeo";

/**
 * 駅ページ（作業・勉強）の「よくある質問」。掲載店の公式情報だけから機械的に作る。
 * 静かさ・混み具合など公式にないことは答えに入れない。FAQPage の JSON-LD にも使う。
 */
export type Faq = { q: string; a: string };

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
const names = (ls: Listing[], max = 6) =>
  ls.slice(0, max).map((l) => l.name).join("、") + (ls.length > max ? ` ほか${ls.length - max}店` : "");

export function stationWorkFaq(stationName: string, items: Listing[]): Faq[] {
  const out: Faq[] = [];
  if (items.length === 0) return out;
  const chainish = (l: Listing) => isBigChain(l) || /ベックス|JAPAN RAIL CAFE/.test(l.name);
  const both = items.filter((l) => hasPower(l) && hasWifi(l));
  const bothIndie = [...both.filter((l) => !chainish(l)), ...both.filter((l) => chainish(l))];
  if (both.length) out.push({ q: `${stationName}駅で電源とWi-Fiの両方が使えるカフェは？`, a: `公式の店舗情報に電源とWi-Fiの両方が書かれているのは、${names(bothIndie)}です（${both.length}店）。電源の席の場所は店で確認してください。` });
  const indie = items.filter((l) => !chainish(l) && hasPower(l));
  if (indie.length) out.push({ q: `${stationName}駅でチェーン以外の電源カフェはある？`, a: `個人店や小さなチェーンで電源があると公式に書かれているのは、${names(indie)}です。` });
  const withR = items.filter((l) => ranges(l).length);
  const early = [...withR].sort((x, y) => Math.min(...ranges(x).map((r) => r.s)) - Math.min(...ranges(y).map((r) => r.s))).slice(0, 3);
  if (early.length) out.push({ q: `${stationName}駅で朝早くから開いているカフェは？`, a: early.map((l) => `${l.name}は${ranges(l).sort((p, q) => p.s - q.s)[0].open}から`).join("、") + "です（曜日によって変わる店があります）。" });
  const late = [...withR].sort((x, y) => Math.max(...ranges(y).map((r) => r.e)) - Math.max(...ranges(x).map((r) => r.e))).slice(0, 3);
  if (late.length) out.push({ q: `${stationName}駅で夜おそくまで開いているカフェは？`, a: late.map((l) => `${l.name}は${ranges(l).sort((p, q) => q.e - p.e)[0].close}まで`).join("、") + "です（曜日によって変わる店があります）。" });
  const nearRe = new RegExp(`${stationName}[^、。（]*?(徒歩\\s*[1-3１-３]\\s*分|改札|構内|直結|駅ビル|駅前)`);
  const near = items.filter((l) => nearRe.test(l.access)).slice(0, 4);
  if (near.length) out.push({ q: `${stationName}駅から近いカフェは？`, a: near.map((l) => `${l.name}：${l.access}`).join("。") + "。" });
  const seated = items.filter((l) => seatsOf(l)).sort((x, y) => seatsOf(y)! - seatsOf(x)!).slice(0, 3);
  if (seated.length >= 2) out.push({ q: `${stationName}駅で席が多いカフェは？`, a: seated.map((l) => `${l.name} ${seatsOf(l)}席`).join("、") + "です。" });
  return out;
}
