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
