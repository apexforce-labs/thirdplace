import type { Listing } from "@/data/listings";
import { stationBySlug } from "@/data/stations";
import type { Faq } from "@/lib/workFaq";

/**
 * 犬と行くページの、検索の言葉（「〇〇 犬 カフェ」「ドッグカフェ」「犬連れ ランチ」）に合わせた
 * 説明文と「よくある質問」。掲載店の dog 情報（お店が出している犬連れのルール）だけから機械的に作り、
 * 書かれていないこと（混み具合・雰囲気など）は答えに入れない。FAQPage の JSON-LD にも使う。
 */
const withDog = (items: Listing[]) => items.filter((l): l is Listing & { dog: NonNullable<Listing["dog"]> } => !!l.dog);
const shortName = (l: Listing) => l.name.replace(/（.*?）/g, "");
const names = (ls: Listing[], max = 6, withStation = false) =>
  ls.slice(0, max).map((l) => (withStation ? `${l.name}（${stationBySlug(l.station)?.name ?? ""}）` : l.name)).join("、") +
  (ls.length > max ? ` ほか${ls.length - max}店` : "");
/** 大型犬もOKと書かれている店（「大型犬不可」は除く） */
export const bigDogOk = (l: Listing) => !!l.dog && /大型犬/.test(l.dog.whereNote) && !/大型犬[^。、]*(不可|NG|お断り)/.test(l.dog.whereNote);
const bigWhere = (l: Listing) => (/大型犬[^。]*テラス/.test(l.dog!.whereNote) || l.dog!.where === "terrace" ? "テラス" : "店内");
/** 昼（12〜13時）に開いている時間帯が営業時間に書かれている店 */
const isLunchy = (l: Listing) =>
  [...l.hours.matchAll(/(\d{1,2}):(\d{2})\s*[–〜～~-]\s*翌?(\d{1,2}):(\d{2})/g)].some((m) => Number(m[1]) <= 12 && (Number(m[3]) >= 14 || Number(m[3]) < Number(m[1])));

export function dogStats(items: Listing[]) {
  const ds = withDog(items);
  return {
    n: ds.length,
    inside: ds.filter((l) => l.dog.where === "inside").length,
    terrace: ds.filter((l) => l.dog.where === "terrace").length,
    menu: ds.filter((l) => l.dog.menu).length,
    parking: ds.filter((l) => l.dog.parking === "own").length,
    big: ds.filter(bigDogOk).length,
  };
}

/**
 * 駅ページの title。「吉祥寺 犬 カフェ」に加え、Search Console で多い「表参道 ペット可」「表参道 ペット可 レストラン」にも合うように、
 * 「ペット可」と「レストラン」を前半に入れる（2026-12 の28日で、駅名＋ペット可の検索は2〜8位なのにクリック0だった）
 */
export const dogStationTitle = (stationName: string, n: number) =>
  `${stationName}のペット可カフェ・レストラン${n >= 3 ? `${n}選` : ""}｜犬と入れる店内・テラス席`;

/** 駅ページの description。件数の内訳と、店内OKの店の名前を入れる */
export function dogStationDescription(stationName: string, items: Listing[]) {
  const s = dogStats(items);
  const inside = withDog(items).filter((l) => l.dog.where === "inside");
  const picks = [...inside.filter((l) => l.dog.menu), ...inside.filter((l) => !l.dog.menu)].slice(0, 3).map(shortName);
  const counts = [s.inside ? `店内OK${s.inside}店` : "", s.terrace ? `テラスのみ${s.terrace}店` : "", s.menu ? `犬用メニューあり${s.menu}店` : "", s.parking ? `駐車場あり${s.parking}店` : ""].filter(Boolean).join("・");
  return `${stationName}駅の近くで犬連れOK（ペット可）のカフェ・レストラン${s.n}店${counts ? `（${counts}）` : ""}。${picks.length ? `${picks.join("、")}など、` : ""}犬と入れる席・大型犬の可否・犬用メニュー・駐車場を、お店が出している情報で確かめてまとめました。`;
}

/** 駅ページ（犬と行く）の「よくある質問」 */
export function stationDogFaq(stationName: string, items: Listing[]): Faq[] {
  const ds = withDog(items);
  const out: Faq[] = [];
  if (ds.length === 0) return out;
  const inside = ds.filter((l) => l.dog.where === "inside");
  const terrace = ds.filter((l) => l.dog.where === "terrace");
  out.push({
    q: `${stationName}駅の近くで、犬と一緒に店内に入れるカフェは？`,
    a: inside.length
      ? `お店の情報で店内OKと書かれているのは、${names(inside)}です（${inside.length}店）。座れる席や犬の大きさに条件がある店もあるので、各店のページで確認してください。`
      : `いま載せているお店では、店内OKと書かれている店はありません。${terrace.length ? `テラス席なら${names(terrace)}で犬と座れます。` : ""}`,
  });
  if (terrace.length) out.push({ q: `${stationName}駅で、テラス席なら犬と座れるお店は？`, a: `犬と座れるのはテラス席だけ、と書かれているのは${names(terrace)}です。雨や寒い日は座れないことがあります。` });
  const big = ds.filter(bigDogOk);
  if (big.length) out.push({ q: `${stationName}駅で、大型犬と入れるお店は？`, a: `大型犬もOKと書かれているのは、${big.slice(0, 6).map((l) => `${l.name}（${bigWhere(l)}）`).join("、")}${big.length > 6 ? ` ほか${big.length - 6}店` : ""}です。` });
  else out.push({ q: `${stationName}駅で、大型犬と入れるお店は？`, a: "いま載せているお店では、大型犬もOKとはっきり書かれている店はありません。小型犬のみの店もあるので、行く前にお店に確認してください。" });
  const menu = ds.filter((l) => l.dog.menu);
  if (menu.length) out.push({ q: `${stationName}駅で、犬用メニュー（わんこごはん）があるお店は？`, a: `犬用のごはんやおやつがあると書かれているのは、${names(menu)}です。` });
  const lunch = ds.filter(isLunchy);
  if (lunch.length) out.push({ q: `${stationName}駅で、犬連れでランチできるお店は？`, a: `昼の時間に営業していて犬連れOKなのは、${names(lunch, 5)}です。営業日や時間は曜日で変わることがあるので、各店のページで確認してください。` });
  const park = ds.filter((l) => l.dog.parking === "own");
  out.push({
    q: `${stationName}駅で、車で行ける（駐車場がある）犬連れOKのお店は？`,
    a: park.length
      ? `お店の駐車場があると書かれているのは、${names(park)}です。`
      : "いま載せているお店には、お店の駐車場があると書かれている店はありません。各店のページに、近くの駐車場を地図で探すリンクを付けています。",
  });
  return out;
}

/** /dog/（東京全体）の「よくある質問」。駅ごとの件数から作る */
export function hubDogFaq(all: Listing[]): Faq[] {
  const ds = withDog(all);
  if (ds.length === 0) return [];
  const byStation = new Map<string, Listing[]>();
  ds.forEach((l) => byStation.set(l.station, [...(byStation.get(l.station) ?? []), l]));
  const stName = (slug: string) => stationBySlug(slug)?.name ?? slug;
  const top = [...byStation.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 6);
  const s = dogStats(ds);
  const big = ds.filter(bigDogOk);
  const menu = ds.filter((l) => l.dog.menu);
  const park = ds.filter((l) => l.dog.parking === "own");
  const out: Faq[] = [
    { q: "東京で犬と入れるカフェが多いのはどこ？", a: `このサイトで犬連れOKのお店が多いのは、${top.map(([k, v]) => `${stName(k)}（${v.length}店）`).join("、")}です。全体では${byStation.size}駅・${s.n}店を載せています。` },
    { q: "「店内OK」と「テラスのみ」の違いは？", a: `店内OKは、犬と一緒に店内の席に座れるお店（${s.inside}店）。テラスのみは、犬と座れるのが屋外のテラス席だけのお店（${s.terrace}店）です。どちらも、お店の公式サイトやお店が予約サイトに載せている情報で確かめています。` },
  ];
  if (big.length) out.push({ q: "東京で大型犬と入れるカフェは？", a: `大型犬もOKと書かれているのは、${names(big, 8, true)}です。` });
  if (menu.length) out.push({ q: "犬用メニュー（わんこごはん）があるカフェは？", a: `犬用のごはんやおやつがあると書かれているのは${menu.length}店で、たとえば${names(menu, 6, true)}です。` });
  if (park.length) out.push({ q: "車で行ける、駐車場のある犬連れOKのお店は？", a: `お店の駐車場があると書かれているのは${s.parking}店で、${names(park, 8, true)}です。` });
  out.push({ q: "犬とカフェに行くときのマナーは？", a: "多くのお店がリードの着用を条件にしています。席や床に犬を上げてよいか、マナーウェアが要るかはお店ごとに違うので、各店のページの条件と出典を見てから行ってください。" });
  return out;
}
