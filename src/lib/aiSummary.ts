import type { Listing } from "@/data/listings";
import { stationBySlug } from "@/data/stations";
import { articles } from "@/data/articles";
import { DOG_WHERE } from "@/lib/dog";
import { hasPower, hasWifi, isBigChain, opensLate, workStats } from "@/lib/workSeo";
import { bigDogOk, dogStats } from "@/lib/dogSeo";

/**
 * AIアシスタントや検索の要約に引用されやすいよう、ページの冒頭に置く「結論の一文」を作る。
 * 掲載データ（公式情報で確かめた facts / dog）だけから機械的に組み立て、
 * 測っていないこと（静かさ・混み具合など）は入れない。
 */
const shortName = (l: Listing) => l.name.replace(/（.*?）/g, "");
const fmtDate = (d: string) => d.replaceAll("-", ".");

/** 掲載店の中で一番新しい確認日 */
export const latestChecked = (items: Listing[]) => items.map((l) => l.checkedAt).sort().at(-1) ?? "";

const factValue = (l: Listing, label: string) => l.facts.find((f) => f.label === label)?.value ?? "";

/** 駅ページ（作業）の結論 */
export function stationWorkAnswer(stationName: string, items: Listing[]) {
  const s = workStats(items);
  const both = items.filter((l) => hasPower(l) && hasWifi(l));
  const picks = [...both.filter((l) => !isBigChain(l)), ...both.filter(isBigChain)].slice(0, 3).map(shortName);
  const late = items.filter(opensLate).slice(0, 2).map(shortName);
  return [
    `${stationName}駅の近くで作業・勉強に使えるカフェは${s.n}店を掲載しています。`,
    both.length ? `そのうち公式情報に電源とWi-Fiの両方が書かれているのは${s.both}店で、${picks.join("、")}${both.length > picks.length ? "など" : ""}です。` : "",
    late.length ? `22時以降まで開いているのは${s.late}店（${late.join("、")}${s.late > late.length ? "など" : ""}）。` : "",
  ].join("");
}

/** 駅ページ（犬と行く）の結論 */
export function stationDogAnswer(stationName: string, items: Listing[]) {
  const s = dogStats(items);
  const inside = items.filter((l) => l.dog?.where === "inside").slice(0, 3).map(shortName);
  const parts = [s.inside ? `店内OK${s.inside}店` : "", s.terrace ? `テラス席のみ${s.terrace}店` : "", s.n - s.inside - s.terrace > 0 ? `要確認${s.n - s.inside - s.terrace}店` : ""].filter(Boolean);
  return [
    `${stationName}駅の近くで犬連れOKのお店は${s.n}店を掲載しています（${parts.join("・")}）。`,
    inside.length ? `犬と一緒に店内に入れるのは${inside.join("、")}${s.inside > inside.length ? "など" : ""}です。` : "",
    ((xs) => (xs.length ? `${xs.join("、")}です。` : ""))(
      [s.big ? `大型犬もOKと書かれているのは${s.big}店` : "", s.menu ? `犬用メニューがあるのは${s.menu}店` : ""].filter(Boolean),
    ),
  ].join("");
}

/** お店のページの結論 */
export function placeAnswer(l: Listing) {
  const st = stationBySlug(l.station)?.name ?? "";
  const head = `${l.name}は${st}駅の近く（${l.access}）の${l.kind === "cafe" ? "カフェ" : "お店"}です。`;
  const parts: string[] = [];
  if (l.purposes.includes("work")) {
    const p = factValue(l, "電源"); const w = factValue(l, "Wi-Fi"); const seats = factValue(l, "席数");
    const state = (yes: boolean, v: string) => (yes ? "あり" : !v ? "未確認" : /記載なし/.test(v) ? "記載なし" : "なし");
    parts.push(`公式情報では、電源は${state(hasPower(l), p)}、Wi-Fiは${state(hasWifi(l), w)}${seats ? `、席数は${seats}` : ""}。`);
  }
  if (l.dog) {
    parts.push(`犬連れは${DOG_WHERE[l.dog.where]}${l.dog.whereNote ? `（${l.dog.whereNote.replace(/。$/, "")}）` : ""}${bigDogOk(l) ? "、大型犬の記載あり" : ""}。犬用メニューは${l.dog.menu ? "あり" : "記載なし"}。`);
  }
  parts.push(`営業時間は${l.hours}。`);
  return head + parts.join("") + `（${fmtDate(l.checkedAt)}に公開情報を確認）`;
}

/** そのお店を紹介している記事 */
export const articlesWith = (id: string) => articles.filter((a) => a.body.some((b) => b.listings?.includes(id)));

export { fmtDate };

/** "2026-12-03" → "2026年12月"（title に入れる確認年月） */
export const checkedMonth = (d: string) => (d ? `${d.slice(0, 4)}年${Number(d.slice(5, 7))}月` : "");

/** 記事の更新日：手で書いた更新日と、載せている店の公式情報を確かめた日の新しい方 */
export const articleModified = (a: { publishedAt: string; updatedAt?: string }, shops: Listing[]) =>
  [a.updatedAt ?? a.publishedAt, latestChecked(shops)].filter(Boolean).sort().at(-1)!;
