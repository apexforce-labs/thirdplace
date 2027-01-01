import type { Listing } from "@/data/listings";

/**
 * 一覧や店舗ページの「ひと目でわかる」欄に出す、電源・Wi-Fi・時間制限・たばこの状態。
 * facts の文章から読み取る。読み取れないときは「記載なし（unknown）」にして、推測では埋めない。
 */
export type Level = "yes" | "some" | "no" | "unknown";
export type KeyItem = { key: "power" | "wifi" | "limit" | "smoke"; label: string; level: Level; short: string; detail?: string };

const fact = (l: Listing, ...labels: string[]) => {
  for (const label of labels) {
    const f = l.facts.find((x) => x.label === label);
    if (f) return f.value;
  }
  return undefined;
};
const allFacts = (l: Listing) => l.facts.map((f) => f.value).join("／");

/** カッコの前の本文が「記載なし」なら、あるかどうかは分からない（カッコ内は補足なので見ない） */
const core = (v: string) => v.split(/[（(]/)[0];
const vague = (v: string) => /記載なし/.test(core(v)) || core(v).trim() === "";

export function powerInfo(l: Listing): KeyItem {
  const v = fact(l, "電源");
  const base = { key: "power" as const, label: "電源", detail: v };
  if (!v || vague(v)) return { ...base, level: "unknown", short: "記載なし" };
  const c = core(v);
  if (/なし|使用不可|禁止/.test(c)) return { ...base, level: "no", short: "なし" };
  if (/一部|カウンター/.test(c) && !/全て|全席/.test(c)) return { ...base, level: "some", short: "一部の席" };
  if (/全て|全席/.test(c)) return { ...base, level: "yes", short: "全席" };
  return { ...base, level: "yes", short: "あり" };
}

export function wifiInfo(l: Listing): KeyItem {
  const v = fact(l, "Wi-Fi");
  const base = { key: "wifi" as const, label: "Wi-Fi", detail: v };
  if (!v || vague(v)) return { ...base, level: "unknown", short: "記載なし" };
  if (/Wi-?Fiなし|^なし/.test(core(v))) return { ...base, level: "no", short: "なし" };
  if (/^docomo|^au|キャリア/.test(v)) return { ...base, level: "some", short: "キャリアのみ" };
  return { ...base, level: "yes", short: "無料" };
}

/** 時間制限。「時間制限」の項目があればそれを、なければ facts 全体から読み取る */
export function limitInfo(l: Listing): KeyItem {
  const own = fact(l, "時間制限");
  const text = own ?? allFacts(l);
  const base = { key: "limit" as const, label: "時間制限" };
  if (/時間制限なし|時間無制限|制限なし/.test(text)) return { ...base, level: "yes", short: "なし", detail: own ?? pick(text, /[^／]*制限なし[^／]*|[^／]*時間無制限[^／]*/) };
  const m = text.match(/(混雑時[^／。]*?)?(\d+(?:\.\d+)?)\s*時間(制|まで)/);
  if (m && !/Wi-?Fi/.test(pick(text, new RegExp(`[^／]*${m[0]}[^／]*`)) ?? "")) {
    return { ...base, level: "some", short: m[1] ? `混雑時${m[2]}時間` : `${m[2]}時間`, detail: own ?? pick(text, new RegExp(`[^／]*${m[0]}[^／]*`)) };
  }
  if (own) return { ...base, level: "some", short: own.length <= 8 ? own : "条件あり", detail: own };
  return { ...base, level: "unknown", short: "記載なし" };
}

export function smokeInfo(l: Listing): KeyItem | null {
  // 「たばこ」がない店は「禁煙・喫煙」、それもなければ席数の書き方（「全53席が禁煙」「禁煙72席・加熱式たばこ専用29席」）から読む
  const seats = fact(l, "席数") ?? "";
  const fromSeats = /全\s*\d+\s*席が禁煙|全席禁煙/.test(seats) ? (/ブース|喫煙室/.test(seats) ? "全席禁煙（喫煙ブースは別）" : "全席禁煙")
    : /禁煙\d+席.*(たばこ|喫煙)/.test(seats) || /分煙/.test(seats) ? "分煙" : undefined;
  const v = fact(l, "たばこ", "禁煙・喫煙") ?? fromSeats;
  if (!v) return null;
  const base = { key: "smoke" as const, label: "たばこ", detail: v };
  if (/全席喫煙/.test(v)) return { ...base, level: "no", short: "喫煙可" };
  if (/テラス[^。]*喫煙可/.test(v)) return { ...base, level: "yes", short: "店内禁煙" };
  if (/全席禁煙|全面禁煙|店内禁煙|^禁煙|喫煙スペースなし/.test(v)) return { ...base, level: "yes", short: /ブース|喫煙室|専用室/.test(v) ? "席は禁煙" : "全席禁煙" };
  if (/喫煙席あり/.test(v)) return { ...base, level: "no", short: "喫煙席あり" };
  if (/分煙/.test(v)) return { ...base, level: "some", short: "分煙" };
  // 席が禁煙と喫煙（加熱式たばこ）に分かれている店は、喫煙ブースの有無より「分煙」が大事
  if (fromSeats === "分煙") return { ...base, level: "some", short: "分煙" };
  return { ...base, level: "some", short: "喫煙室あり" };
}

const pick = (text: string, re: RegExp) => text.match(re)?.[0];

export const workKeyInfo = (l: Listing): KeyItem[] => [powerInfo(l), wifiInfo(l), limitInfo(l)];

/** チェーン以外のお店か。データの indie で明示したものだけ */
export const isIndie = (l: Pick<Listing, "indie">) => l.indie === true;
