import { dennysStores } from "./dennysStores";
import { macLarge, skylarkCounter, skylarkLate, type FamiresStoreRow } from "./famiresStores";

export type FamiresFilter = "power" | "solo" | "big" | "late";
/** n 店名 / a 区・市 / h 平日の営業時間 / o 曜日で違う時間 / w 行き方 / t 特徴 / f 条件 / k 検索用（駅の文） / u 公式ページ */
export type FamiresFindRow = { n: string; a: string; h: string; o?: string; w?: string; t: string[]; f: FamiresFilter[]; k?: string; u: string };

const min = (t: string) => Number(t.split(":")[0]) * 60 + Number(t.split(":")[1]);
const show = (t: string) => {
  const [h, m] = t.split(":");
  return Number(h) > 24 ? `翌${Number(h) - 24}:${m}` : `${h}:${m}`;
};
const range = (r: string[]) => `${show(r[0])}〜${show(r[1])}`;
/** 路線名を外す（「西武新宿線」で新宿の店として出さないため） */
const noLine = (s: string) => s.replace(/[^\s、。「」『』・（）()]*線/g, " ");

const dennys: FamiresFindRow[] = dennysStores.map((s) => {
  const g = new Map<string, string[]>();
  for (const [d, r] of [["金", s.fri ?? s.wd], ["土", s.sat], ["日", s.sun]] as [string, string[]][]) if (r.join() !== s.wd.join()) g.set(range(r), [...(g.get(range(r)) ?? []), d]);
  const other = [...g].map(([r, ds]) => `${ds.join("・")} ${r}`).join("／");
  const tags = s.tags ?? [];
  const f: FamiresFilter[] = ["power"];
  if (tags.some((t) => t.includes("カウンター席"))) f.push("solo");
  if (tags.some((t) => /客席1\d\d席/.test(t))) f.push("big");
  if (min(s.wd[1]) >= 26 * 60) f.push("late");
  const st = noLine(s.access).match(/「?(?:JR|東武|西武|京王|ニューシャトル|相模鉄道)?([^\s、。「」『』・（）()]+?駅)」?[^、。]*?(徒歩約?\s?\d+分|徒歩すぐ|すぐ|目の前|直結)/);
  return { n: `デニーズ ${s.name}`, a: s.area, h: range(s.wd), o: [other, s.note].filter(Boolean).join("。") || undefined, w: st ? `${st[1]} ${st[2]}` : undefined, t: ["電源あり", ...tags.filter((t) => t !== "カウンター席に電源")].concat(tags.includes("カウンター席に電源") ? ["カウンター席に電源"] : []), f, k: noLine(s.access) + s.ward, u: `https://shop.dennys.jp/map/${s.id}` };
});
const rest = (rows: FamiresStoreRow[], t: string[], f: FamiresFilter[], pre = ""): FamiresFindRow[] =>
  rows.map(([n, a, h, u]) => ({ n: pre + n, a, h, t, f: !f.includes("late") && /翌[3-9]:/.test(h) ? [...f, "late" as const] : f, u }));

export const famiresFind: FamiresFindRow[] = [
  ...dennys,
  ...rest(skylarkCounter, ["カウンター席あり", "電源は店で確認"], ["solo"]),
  ...rest(skylarkLate, ["電源は店で確認"], ["late"]),
  ...rest(macLarge, ["100席以上", "電源は店で確認"], ["big", "late"], "マクドナルド "),
];
