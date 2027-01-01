import type { Listing } from "@/data/listings";

type Dog = NonNullable<Listing["dog"]>;

/** 犬が入れる場所（一覧・表で使う短い言葉） */
export const DOG_WHERE: Record<Dog["where"], string> = { inside: "店内OK", terrace: "テラスのみ", ask: "要確認" };

export const dogMenuText = (d: Dog) => (d.menu ? "あり" : "記載なし");

export const dogParkingText = (d: Dog) =>
  (d.parking === "own" ? "お店の駐車場あり" : d.parking === "none" ? "お店の駐車場なし" : "お店の駐車場は記載なし") +
  (d.parkingNote ? `（${d.parkingNote}）` : "");

/** 店のまわりの駐車場をGoogleマップで探すリンク（料金・空きは地図側で確認してもらう） */
export const nearbyParkingUrl = (l: Pick<Listing, "lat" | "lng">) =>
  `https://www.google.com/maps/search/${encodeURIComponent("駐車場")}/@${l.lat},${l.lng},17z`;

/** 駅ページで分ける順番と見出し */
export const DOG_GROUPS: { where: Dog["where"]; title: string; lead: string }[] = [
  { where: "inside", title: "犬と店内に入れるお店", lead: "犬と一緒に店内の席に座れるお店。席や犬の大きさに条件がある店は、カードに書いています。" },
  { where: "terrace", title: "テラス席なら犬OKのお店", lead: "犬と座れるのはテラス席だけのお店。雨や寒い日は向きません。" },
  { where: "ask", title: "犬連れの条件を行く前に確認したいお店", lead: "「相談可」とだけ書かれていたり、犬と座れる席が書かれていなかったりするお店。行く前に電話などで確認を。" },
];

/* ---------- 犬の歓迎度（肉球3段階） ----------
 * お店が出している犬連れのルール（dog）だけから機械的に決める。混み具合や雰囲気などは入れない。
 * 3＝店内OKで、大型犬も店内OKか犬用メニューあり／2＝店内OK／1＝テラス席のみ／0＝要確認（マークを出さない）
 */
export type DogWelcome = 0 | 1 | 2 | 3;
type DogRule = Pick<Dog, "where" | "whereNote" | "menu">;
const bigInside = (d: DogRule) =>
  /大型犬/.test(d.whereNote) && !/大型犬[^。、]*(不可|NG|お断り)/.test(d.whereNote) && !/大型犬[^。]*テラス/.test(d.whereNote);
export function dogWelcome(d: DogRule | undefined): DogWelcome {
  if (!d || d.where === "ask") return 0;
  if (d.where === "terrace") return 1;
  return bigInside(d) || d.menu ? 3 : 2;
}
export const DOG_WELCOME_TEXT: Record<Exclude<DogWelcome, 0>, string> = {
  3: "店内OKで、大型犬OKか犬ごはんあり",
  2: "犬と店内に入れる",
  1: "テラス席なら犬OK",
};
/** 凡例（一覧の注意書きと店舗ページで共通） */
export const DOG_WELCOME_LEGEND = "肉球3つ＝店内OKで大型犬OKか犬ごはんあり、2つ＝店内OK、1つ＝テラス席のみ。お店の情報に書かれている犬連れのルールから数えています。";
