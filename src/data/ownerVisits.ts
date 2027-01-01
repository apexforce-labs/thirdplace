/**
 * 運営（kohh）が実際に行ったときの記録。本当に行った分だけを書く（無い店には何も出ない）。
 * 記事の店カード・お店ページの「行った記録」に出る（src/components/OwnerVisit.tsx）。
 *
 * 送ってもらうもの（スマホで1分以内）：
 *   1. 写真1枚（席か店内。人の顔が写っていないもの）
 *   2. 店名
 *   3. 混み具合：すいてた／ふつう／混んでた
 *   4. 作業の店なら「電源の席に座れた／空いてなかった」、犬の店なら「店内／テラス／入れない」
 *   5. ひとこと1行（任意。例：窓側カウンターの足元にコンセント）
 * 日時は写真の撮影日時（なければ送った日時）を使う。写真は public/visits/<place>-<yyyymmdd>.jpg に置く（長辺1200px）。
 */
export type OwnerVisit = {
  place: string;
  /** 行った日（YYYY-MM-DD） */
  date: string;
  /** 行った時刻（0〜23時） */
  hour: number;
  crowd?: "すいてた" | "ふつう" | "混んでた";
  power?: "座れた" | "空いてなかった";
  dog?: "店内" | "テラス" | "入れない";
  note?: string;
  /** public からのパス（例：/visits/xxx-20270103.jpg） */
  photo?: string;
};

export const ownerVisits: OwnerVisit[] = [];

/** お店ごとの、いちばん新しい記録 */
export const ownerVisitOf = (place: string): OwnerVisit | undefined =>
  ownerVisits.filter((v) => v.place === place).sort((a, b) => (a.date < b.date ? 1 : -1))[0];
