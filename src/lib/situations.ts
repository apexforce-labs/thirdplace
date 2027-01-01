import { articles } from "@/data/articles";
import { shopCount } from "@/lib/clusters";
import type { Article } from "@/lib/types";

/*
  状況の棚：来た人の「いま」の状況（いつ行く・どう過ごす・だれのため／うちの子・天気・なにをしに）で記事を束ねる。
  ・トップでは、目的ごとに棚を1段ずつ横に並べる
  ・棚に入っている記事の下には「ほかの条件でも探す」を出し、別の棚の記事へ運ぶ
  新しい状況の記事は、slug をどれかの棚に足すだけでよい（まだない記事は表示されない）
*/

export type Side = "work" | "dog";
export type ShelfItem = { slug: string; label: string };
export type Shelf = { key: string; side: Side; q: string; axis: string; items: ShelfItem[] };

export const SHELVES: Shelf[] = [
  {
    key: "when", side: "work", q: "いつ行く？", axis: "時間",
    items: [
      { slug: "early-morning-work-cafe-tokyo", label: "朝7時前" },
      { slug: "late-night-work-cafe-tokyo", label: "22時以降" },
    ],
  },
  {
    key: "how", side: "work", q: "どう過ごす？", axis: "過ごし方",
    items: [
      { slug: "long-stay-work-cafe-tokyo", label: "時間制限なし" },
      { slug: "non-smoking-work-cafe-tokyo", label: "全席禁煙" },
      { slug: "shibuya-quiet-work-cafe", label: "静か（渋谷）" },
      { slug: "chain-cafe-wifi-power", label: "チェーンの電源" },
    ],
  },
  {
    key: "who", side: "work", q: "なんのため？", axis: "目的",
    items: [
      { slug: "study-cafe-tokyo", label: "勉強" },
      { slug: "exam-study-cafe-by-station", label: "受験前の自習" },
      { slug: "kyotsu-test-venue-cafe-tokyo", label: "受験生を待つ親" },
      { slug: "free-study-space-exam-tokyo", label: "無料の自習室" },
    ],
  },
  {
    key: "size", side: "dog", q: "うちの子は？", axis: "大きさ・席",
    items: [
      { slug: "large-dog-cafe-tokyo", label: "大型犬" },
      { slug: "medium-dog-cafe-tokyo", label: "中型犬" },
      { slug: "dog-inside-cafe-tokyo", label: "店内OK" },
      { slug: "dog-terrace-cafe-tokyo", label: "テラス席" },
    ],
  },
  {
    key: "weather", side: "dog", q: "今日の天気・時間は？", axis: "天気・時間",
    items: [
      { slug: "rainy-day-dog-cafe-tokyo", label: "雨の日" },
      { slug: "morning-dog-cafe-tokyo", label: "朝から" },
      { slug: "night-dog-cafe-tokyo", label: "夜まで" },
    ],
  },
  {
    key: "do", side: "dog", q: "なにをしに？", axis: "したいこと",
    items: [
      { slug: "dog-lunch-tokyo", label: "ランチ" },
      { slug: "dog-menu-cafe-tokyo", label: "犬ごはん" },
      { slug: "dog-cafe-wifi-tokyo", label: "作業" },
      { slug: "dog-run-cafe-tokyo", label: "ドッグラン" },
      { slug: "dog-cafe-parking-tokyo", label: "車で" },
    ],
  },
];

export type ShelfCard = ShelfItem & { n: number; isNew: boolean; article: Article };

const NEW_DAYS = 14;

/** 棚の記事を表示用に（記事がまだないものは除く）。公開から2週間は NEW を付ける */
export function shelfCards(s: Shelf, now = new Date()): ShelfCard[] {
  return s.items.flatMap((i) => {
    const a = articles.find((x) => x.slug === i.slug);
    if (!a) return [];
    const age = (now.getTime() - new Date(a.publishedAt).getTime()) / 86400000;
    return [{ ...i, n: shopCount(a), isNew: age >= 0 && age < NEW_DAYS, article: a }];
  });
}

export const shelvesOf = (side: Side) => SHELVES.filter((s) => s.side === side && shelfCards(s).length > 0);

/* いまの時期の状況：日付で入れ替わる枠。期間外は出さない */
type Season = { from: string; to: string; tag: string; title: string; items: ShelfItem[] };
const SEASONS: Season[] = [
  {
    from: "12-26", to: "01-03", tag: "年末年始", title: "元日に開いているカフェと、休みの日の勉強場所",
    items: [
      { slug: "new-year-cafe-hours-tokyo", label: "元日に開く店" },
      { slug: "starbucks-new-year-hours", label: "スタバの営業" },
      { slug: "winter-break-study-cafe-tokyo", label: "休み中の勉強場所" },
      { slug: "dog-hatsumode-cafe-tokyo", label: "犬と初詣" },
    ],
  },
  {
    from: "01-04", to: "01-18", tag: "1月の状況", title: "共通テスト（1/17・18）の前と当日",
    items: [
      { slug: "kyotsu-test-venue-cafe-tokyo", label: "会場の近くで待つ" },
      { slug: "exam-study-cafe-by-station", label: "前日まで自習" },
      { slug: "free-study-space-exam-tokyo", label: "無料の自習室" },
    ],
  },
  {
    from: "01-19", to: "02-28", tag: "受験シーズン", title: "私大・国公立の試験の前に自習する",
    items: [
      { slug: "exam-study-cafe-by-station", label: "駅ごとの自習カフェ" },
      { slug: "free-study-space-exam-tokyo", label: "無料の自習室" },
      { slug: "long-stay-work-cafe-tokyo", label: "時間制限なし" },
    ],
  },
];

/** 東京の日付で、いまの時期の枠を返す（年をまたぐ期間にも対応） */
export function currentSeason(now = new Date()): (Season & { cards: ShelfItem[] }) | undefined {
  const md = new Date(now.getTime() + 9 * 3600000).toISOString().slice(5, 10);
  const hit = SEASONS.find((s) => (s.from <= s.to ? md >= s.from && md <= s.to : md >= s.from || md <= s.to));
  if (!hit) return undefined;
  const cards = hit.items.filter((i) => articles.some((a) => a.slug === i.slug));
  return cards.length ? { ...hit, cards } : undefined;
}

/** 記事の下の「ほかの条件でも探す」：別の棚から先に1本ずつ、足りなければ同じ棚から。最大5行 */
export function nextSituations(slug: string, max = 5): { axis: string; card: ShelfCard }[] | undefined {
  const home = SHELVES.find((s) => s.items.some((i) => i.slug === slug));
  if (!home) return undefined;
  const same = shelfCards(home).filter((c) => c.slug !== slug);
  const others = SHELVES.filter((s) => s.side === home.side && s.key !== home.key).map((s) => ({ s, cards: shelfCards(s) }));
  const out: { axis: string; card: ShelfCard }[] = [];
  // 同じ棚の2本（いまの状況に一番近い）→ ほかの棚から順に1本ずつ → 残り
  for (const c of same.slice(0, 2)) out.push({ axis: home.axis, card: c });
  for (let round = 0; out.length < max && round < 5; round++) {
    for (const o of others) {
      const c = o.cards[round];
      if (c && out.length < max) out.push({ axis: o.s.axis, card: c });
    }
  }
  for (const c of same.slice(2)) if (out.length < max) out.push({ axis: home.axis, card: c });
  return out;
}

export const sideOf = (slug: string): Side | undefined => SHELVES.find((s) => s.items.some((i) => i.slug === slug))?.side;

/** 棚に入っている記事なら「大きさ・席で選ぶ：大型犬」のような今の条件を返す */
export function shelfLabel(slug: string): string | undefined {
  for (const s of SHELVES) {
    const i = s.items.find((x) => x.slug === slug);
    if (i) return `${i.label}（${s.q.replace("？", "")}）`;
  }
  return undefined;
}
