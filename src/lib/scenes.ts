import { listings, type Listing } from "@/data/listings";
import type { PurposeSlug } from "@/lib/types";

/**
 * トップと /scene/◯◯/ で使う「シーン」。どれも掲載データ（公式情報）から機械的に決める。
 * 推測で当てはめない：電源は公式に「あり」と書かれた店だけ、時間は営業時間の表記から読む。
 */

const fact = (l: Listing, label: string) => l.facts.find((f) => f.label === label)?.value ?? "";

/** 電源が「あり」と書かれているか（「記載なし」「紹介記事のみ」は含めない） */
export const hasPower = (l: Listing) => {
  const v = fact(l, "電源") || fact(l, "Wi-Fi・電源");
  return !!v && !v.includes("記載なし") && /あり|完備|OK|使える|無料|充電/.test(v);
};

/** 営業時間の表記から「開店」と「閉店」の時刻（分）を全部取り出す */
const spans = (hours: string) =>
  [...hours.matchAll(/(\d{1,2}):(\d{2})\s*[–～~\-]\s*(\d{1,2}):(\d{2})/g)].map((m) => {
    const open = +m[1] * 60 + +m[2];
    let close = +m[3] * 60 + +m[4];
    if (close <= open) close += 24 * 60; // 深夜0時をまたぐ
    return { open, close };
  });
export const opensEarly = (l: Listing) => spans(l.hours).some((s) => s.open <= 7 * 60 + 30);
export const closesLate = (l: Listing) => spans(l.hours).some((s) => s.close >= 22 * 60);
const opensBy = (l: Listing, min: number) => spans(l.hours).some((s) => s.open <= min);
const closesAfter = (l: Listing, min: number) => spans(l.hours).some((s) => s.close >= min);

/** トップの大きな分類。シーン（小分類）はこのどれかに入る */
export type SceneGroup = "work" | "dog" | "morning" | "night";
export const GROUPS: { key: SceneGroup; label: string; title: string; icon: Scene["icon"]; hub?: string }[] = [
  { key: "work", label: "カフェ作業", title: "カフェで作業したい", icon: "plug", hub: "/work/" },
  { key: "dog", label: "犬連れ", title: "犬と出かけたい", icon: "house", hub: "/dog/" },
  { key: "morning", label: "朝活", title: "朝のうちに", icon: "sun" },
  { key: "night", label: "夜ディナー", title: "夜ごはん・夜の時間に", icon: "moon" },
];

export type Scene = {
  slug: string;
  group: SceneGroup;
  purpose: PurposeSlug;
  label: string; // アイコンの下の短い言葉
  title: string; // 行の見出し
  lead: string; // 行の補足
  h1: string; // シーンページの見出し
  description: string;
  icon: "plug" | "sun" | "moon" | "house" | "terrace" | "bone" | "car" | "dish";
  test: (l: Listing) => boolean;
};

export const SCENES: Scene[] = [
  {
    slug: "power", group: "work", purpose: "work", label: "電源で集中", icon: "plug",
    title: "電源のある席で集中したい日に", lead: "公式に電源ありと書かれたお店",
    h1: "東京で電源のある作業カフェ", description: "公式サイトに電源（コンセント）ありと書かれている東京の作業カフェを、駅ごとにまとめています。",
    test: hasPower,
  },
  {
    slug: "dog-inside", group: "dog", purpose: "dog", label: "店内OK", icon: "house",
    title: "犬と一緒に店内に入れるお店", lead: "雨や寒い日でも",
    h1: "東京で犬と店内に入れるカフェ・ごはん", description: "犬と一緒に店内の席に座れる東京のカフェ・ごはんのお店を、お店の情報で確かめて駅ごとにまとめています。",
    test: (l) => l.dog?.where === "inside",
  },
  {
    slug: "dog-terrace", group: "dog", purpose: "dog", label: "散歩のあとテラスで", icon: "terrace",
    title: "散歩のあとにテラス席で", lead: "犬とテラス席に座れるお店",
    h1: "東京で犬とテラス席に座れるカフェ", description: "犬とテラス席で過ごせる東京のカフェを、お店の情報で確かめて駅ごとにまとめています。",
    test: (l) => l.dog?.where === "terrace",
  },
  {
    slug: "dog-menu", group: "dog", purpose: "dog", label: "犬ごはん", icon: "bone",
    title: "犬ごはん・おやつがあるお店", lead: "犬用のメニューが書かれているお店",
    h1: "東京で犬ごはん・犬用メニューがあるカフェ", description: "犬用のごはんやおやつのメニューがある東京のカフェを、お店の情報で確かめて駅ごとにまとめています。",
    test: (l) => !!l.dog?.menu,
  },
  {
    slug: "morning", group: "morning", purpose: "work", label: "出勤前に作業", icon: "sun",
    title: "朝7時台から開いている作業カフェ", lead: "出勤前のひと仕事に",
    h1: "東京で朝早くから開いている作業カフェ（朝7時台から）", description: "朝7時30分までに開く東京の作業カフェを、営業時間を公式情報で確かめて駅ごとにまとめています。",
    test: opensEarly,
  },
  {
    slug: "dog-morning", group: "morning", purpose: "dog", label: "犬と朝ごはん", icon: "sun",
    title: "朝の散歩のあとに寄れる、犬連れOKのお店", lead: "朝9時までに開くお店",
    h1: "東京で朝9時までに開く、犬連れOKのカフェ", description: "朝9時までに開き、犬と入れる東京のカフェを、営業時間とお店の情報で確かめて駅ごとにまとめています。",
    test: (l) => opensBy(l, 9 * 60),
  },
  {
    slug: "dog-dinner", group: "night", purpose: "dog", label: "犬と夜ごはん", icon: "dish",
    title: "犬と夜ごはんに行けるお店", lead: "夜21時以降も開いている犬連れOKのお店",
    h1: "東京で犬と夜ごはんに行けるお店（夜21時以降も営業）", description: "夜21時以降も開いていて、犬と入れる東京のカフェ・レストランを、営業時間とお店の情報で確かめて駅ごとにまとめています。",
    test: (l) => closesAfter(l, 21 * 60),
  },
  {
    slug: "night", group: "night", purpose: "work", label: "夜も作業", icon: "moon",
    title: "夜22時以降も開いている作業カフェ", lead: "仕事帰りや夜の作業に",
    h1: "東京で夜22時以降も開いている作業カフェ", description: "夜22時以降まで開いている東京の作業カフェを、営業時間を公式情報で確かめて駅ごとにまとめています。",
    test: closesLate,
  },
];

export const sceneShops = (s: Scene) =>
  listings.filter((l) => l.purposes.includes(s.purpose) && (s.purpose !== "dog" || l.dog) && s.test(l));

/** 3店未満のシーンは出さない */
export const readyScenes = () => SCENES.filter((s) => sceneShops(s).length >= 3);
export const sceneBySlug = (slug: string) => SCENES.find((s) => s.slug === slug);

/** お店のブランド（チェーン名）。名前の最初の語で見分ける */
const brand = (l: Listing) => l.name.split(/[\s　]/)[0];

/**
 * トップの行に並べる店：同じ駅・同じチェーンに偏らないように選ぶ。
 * used を渡すと、ほかの行で出した店はなるべく避ける。
 */
export function spread(items: Listing[], n: number, used = new Set<string>()) {
  const pool = [...items.filter((l) => !used.has(l.id)), ...items.filter((l) => used.has(l.id))];
  const out: Listing[] = [];
  const brands = new Set<string>();
  const sts = new Set<string>();
  for (const strict of [true, false]) {
    for (const l of pool) {
      if (out.length >= n) break;
      if (out.includes(l)) continue;
      if (strict && (brands.has(brand(l)) || sts.has(l.station))) continue;
      out.push(l);
      brands.add(brand(l));
      sts.add(l.station);
    }
  }
  out.forEach((l) => used.add(l.id));
  return out;
}
