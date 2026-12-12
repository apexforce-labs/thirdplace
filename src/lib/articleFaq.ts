import type { Article } from "@/lib/types";
import type { Listing } from "@/data/listings";
import { stationBySlug } from "@/data/stations";

/**
 * 記事の「よくある質問」。掲載店の公式情報（listings.ts）から機械的に作るので、
 * 書かれていないこと（静かさ・混み具合など）は答えに入れない。
 * 検索やAIアシスタントで多い「〜はどこ？」「何時から？」「駅から何分？」の形に合わせる。
 */
export type Faq = { q: string; a: string };

const fact = (l: Listing, label: string) => l.facts.find((f) => f.label === label)?.value;
const officialYes = (v?: string) => !!v && !/記載なし|紹介記事/.test(v);
const toMin = (t: string) => {
  const next = t.startsWith("翌");
  const [h, m] = t.replace("翌", "").split(":").map(Number);
  return (next ? 24 * 60 : 0) + h * 60 + m;
};
const ranges = (l: Listing) => [...l.hours.matchAll(/(\d{1,2}:\d{2})\s*[–-]\s*(翌?\d{1,2}:\d{2})/g)].map((m) => {
  const s = toMin(m[1]);
  let e = toMin(m[2]);
  if (e <= s) e += 24 * 60;
  return { s, e, open: m[1], close: m[2] };
});
const seatsOf = (l: Listing) => {
  const v = fact(l, "席数") ?? fact(l, "席");
  if (!v) return undefined;
  const all = v.match(/全\s*(\d+)\s*席/);
  if (all) return Number(all[1]);
  const parts = [...v.matchAll(/(\d+)\s*席/g)].map((m) => Number(m[1]));
  return parts.length ? parts.reduce((a, b) => a + b, 0) : undefined;
};
const st = (l: Listing) => stationBySlug(l.station)?.name ?? "";
const names = (ls: Listing[], max = 6) =>
  ls.slice(0, max).map((l) => `${l.name}（${st(l)}）`).join("、") + (ls.length > max ? ` ほか${ls.length - max}店` : "");

export function buildFaq(a: Article, shops: Listing[]): Faq[] {
  const out: Faq[] = [...(a.faq ?? [])];
  if (shops.length === 0) return out;
  const single = new Set(shops.map((l) => l.station)).size === 1;
  const where = single ? `${st(shops[0])}駅の近く` : "この記事で紹介しているお店";

  if ((a.purpose ?? "work") === "dog") {
    const inside = shops.filter((l) => l.dog?.where === "inside");
    if (inside.length) out.push({ q: `${where}で、犬と一緒に店内に入れるのは？`, a: `お店の情報で店内OKと書かれているのは、${names(inside)}です。犬の大きさや席の条件は店ごとに違うので、各店のページで確認してください。` });
    const big = shops.filter((l) => l.dog && /大型犬/.test(l.dog.whereNote) && !/不可/.test(l.dog.whereNote));
    const bigWhere = (l: Listing) => (/大型犬[^。]*テラス/.test(l.dog!.whereNote) || l.dog!.where === "terrace" ? "テラス" : "店内");
    if (big.length) out.push({ q: "大型犬でも入れるお店は？", a: `大型犬もOKと書かれているのは、${big.slice(0, 8).map((l) => `${l.name}（${st(l)}・${bigWhere(l)}）`).join("、")}${big.length > 8 ? ` ほか${big.length - 8}店` : ""}です。` });
    const menu = shops.filter((l) => l.dog?.menu);
    if (menu.length) out.push({ q: "犬用のメニューがあるお店は？", a: `犬用のごはんやおやつがあると書かれているのは、${names(menu)}です。` });
    const park = shops.filter((l) => l.dog?.parking === "own");
    if (park.length) out.push({ q: "車で行ける（駐車場がある）お店は？", a: `お店の駐車場があると書かれているのは、${names(park)}です。` });
    return out;
  }

  const both = shops.filter((l) => officialYes(fact(l, "電源")) && officialYes(fact(l, "Wi-Fi")));
  if (both.length) out.push({ q: `${where}で、電源とWi-Fiの両方が使えるカフェは？`, a: `公式の店舗情報に電源とWi-Fiの両方が書かれているのは、${names(both)}です。電源の席の場所は店で確認してください。` });
  const withR = shops.filter((l) => ranges(l).length);
  const early = [...withR].sort((x, y) => Math.min(...ranges(x).map((r) => r.s)) - Math.min(...ranges(y).map((r) => r.s))).slice(0, 3);
  if (early.length) out.push({ q: "朝早くから開いているのは？", a: early.map((l) => { const r = ranges(l).sort((p, q) => p.s - q.s)[0]; return `${l.name}（${st(l)}）は${r.open}から`; }).join("、") + "です（曜日によって変わる店があります）。" });
  const late = [...withR].sort((x, y) => Math.max(...ranges(y).map((r) => r.e)) - Math.max(...ranges(x).map((r) => r.e))).slice(0, 3);
  if (late.length) out.push({ q: "夜おそくまで開いているのは？", a: late.map((l) => { const r = ranges(l).sort((p, q) => q.e - p.e)[0]; return `${l.name}（${st(l)}）は${r.close}まで`; }).join("、") + "です（曜日によって変わる店があります）。" });
  const near = shops.filter((l) => /徒歩\s*[1-3１-３]\s*分|改札|駅構内|駅直結|駅ナカ/.test(l.access)).slice(0, 4);
  if (near.length) out.push({ q: "駅から近いのはどこ？（駅から徒歩何分？）", a: near.map((l) => `${l.name}：${l.access}`).join("。") + "。" });
  const seated = shops.filter((l) => seatsOf(l)).sort((x, y) => seatsOf(y)! - seatsOf(x)!).slice(0, 3);
  if (seated.length >= 2) out.push({ q: "席が多くて座りやすいのは？", a: seated.map((l) => `${l.name}（${st(l)}）${seatsOf(l)}席`).join("、") + "です。席が多い店ほど、混む時間でも座れる見込みが高くなります。" });
  return out;
}
