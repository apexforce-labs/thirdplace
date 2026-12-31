import { listings, type Listing } from "@/data/listings";
import { stations } from "@/data/stations";
import { hasPower, opensEarly, closesLate } from "@/lib/scenes";

/**
 * トップの「◯◯で◯◯したい。」で使う目的と、駅×目的ごとのおすすめ店。
 * どれも掲載データ（公式情報）から機械的に決める。
 */
export type TopPurpose = { key: string; label: string; verb: string; icon: "plug" | "book" | "sun" | "moon" | "dog" | "terrace"; dog: boolean; test: (l: Listing) => boolean; all: (st: string) => string };

const isWork = (l: Listing) => l.purposes.includes("work");
const isDog = (l: Listing) => l.purposes.includes("dog") && !!l.dog;

export const TOP_PURPOSES: TopPurpose[] = [
  { key: "work", label: "作業・勉強", verb: "作業・勉強", icon: "book", dog: false, test: isWork, all: (s) => `/work/${s}/` },
  { key: "power", label: "電源で集中", verb: "電源のある席で集中", icon: "plug", dog: false, test: (l) => isWork(l) && hasPower(l), all: (s) => `/work/${s}/` },
  { key: "morning", label: "朝活", verb: "朝活", icon: "sun", dog: false, test: (l) => isWork(l) && opensEarly(l), all: (s) => `/work/${s}/` },
  { key: "night", label: "夜も作業", verb: "夜まで作業", icon: "moon", dog: false, test: (l) => isWork(l) && closesLate(l), all: (s) => `/work/${s}/` },
  { key: "dog", label: "犬連れ", verb: "犬と過ごし", icon: "dog", dog: true, test: isDog, all: (s) => `/dog/${s}/` },
  { key: "terrace", label: "犬とテラス", verb: "犬とテラスで過ごし", icon: "terrace", dog: true, test: (l) => isDog(l) && l.dog!.where === "terrace", all: (s) => `/dog/${s}/` },
];

/** カードに出す要約。電源・Wi-Fi は公式に「あり」と書かれたときだけ「あり」 */
export type PickShop = { id: string; name: string; st: string; line: string; power: boolean; wifi: boolean; seats: string; close: string; where?: string; menu?: boolean; parking?: string };

const fact = (l: Listing, k: string) => l.facts.find((f) => f.label === k)?.value ?? "";
const yes = (v: string) => !!v && !/記載なし|なし|紹介記事/.test(v);

export function pickShop(l: Listing): PickShop {
  const st = stations.find((s) => s.slug === l.station)!;
  const seats = (fact(l, "席数") || fact(l, "席")).match(/(\d+)\s*席/)?.[1];
  const closes = [...l.hours.matchAll(/[–～~\-]\s*(\d{1,2}:\d{2})/g)].map((m) => m[1]);
  const p: PickShop = { id: l.id, name: l.name, st: st.name, line: st.lineColor, power: hasPower(l), wifi: yes(fact(l, "Wi-Fi")), seats: seats ? `${seats}席` : "—", close: closes.at(-1) ?? "—" };
  if (l.dog) Object.assign(p, { where: { inside: "店内OK", terrace: "テラス", ask: "要確認" }[l.dog.where], menu: l.dog.menu, parking: l.dog.parking === "own" ? "あり" : l.dog.parking === "none" ? "なし" : "—" });
  return p;
}

/** 電源・Wi-Fi・席数が分かる店を先に。同じチェーンが続かないように */
function rank(items: Listing[], dog = false) {
  // 犬は「店内OK・犬メニューあり」がはっきりしている店を先に（要確認の店はあと）
  const score = dog
    ? (l: Listing) => ({ inside: 4, terrace: 2, ask: 0 }[l.dog?.where ?? "ask"] ?? 0) + (l.dog?.menu ? 2 : 0) + (fact(l, "席数") ? 1 : 0)
    : (l: Listing) => (hasPower(l) ? 2 : 0) + (yes(fact(l, "Wi-Fi")) ? 1 : 0) + (fact(l, "席数") ? 1 : 0);
  const sorted = [...items].sort((a, b) => score(b) - score(a));
  const out: Listing[] = []; const brands = new Set<string>();
  for (const strict of [true, false]) for (const l of sorted) {
    if (out.length >= 3 || out.includes(l)) continue;
    const b = l.name.split(/[\s　]/)[0];
    if (strict && brands.has(b)) continue;
    out.push(l); brands.add(b);
  }
  return out;
}

export function picksFor(station: string, key: string) {
  const p = TOP_PURPOSES.find((x) => x.key === key)!;
  const items = listings.filter((l) => l.station === station && p.test(l));
  return { n: items.length, shops: rank(items, p.dog).map(pickShop) };
}

/** 駅の選択肢：どれかの目的に店がある駅だけ */
export const topStations = () => stations.filter((s) => listings.some((l) => l.station === s.slug && TOP_PURPOSES.some((p) => p.test(l)))).map((s) => ({ slug: s.slug, name: s.name }));

/** 全部の組み合わせ（/top-picks.json）。キーは「駅|目的」。店がない組み合わせは入れない */
export function allPicks() {
  const out: Record<string, { n: number; shops: PickShop[] }> = {};
  for (const s of topStations()) for (const p of TOP_PURPOSES) { const r = picksFor(s.slug, p.key); if (r.n) out[`${s.slug}|${p.key}`] = r; }
  return out;
}
