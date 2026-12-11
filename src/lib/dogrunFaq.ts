import { distKm, dogRuns, type DogRun } from "@/data/dogruns";
import { listings, stationSlugsFor } from "@/data/listings";
import { stations } from "@/data/stations";
import type { Faq } from "@/lib/workFaq";

/**
 * ドッグランのページの「よくある質問」と、近くの犬OKのお店。
 * 答えは dogruns.ts（東京都公園協会の利用規約・早見表）と listings.ts の dog 情報だけから作る。
 * 料金・混み具合など、出典で確かめていないことは書かない。FAQPage の JSON-LD にも使う。
 */

/** ドッグランから近い犬連れOKのお店（直線 maxKm 以内） */
export const dogCafesNear = (r: DogRun, maxKm = 3) =>
  listings
    .filter((l) => l.dog && l.purposes.includes("dog"))
    .map((l) => ({ l, km: distKm(r, l) }))
    .filter((x) => x.km <= maxKm)
    .sort((a, b) => a.km - b.km);

/** ドッグランから近い「犬と行く」の駅ページ（直線 maxKm 以内） */
export const dogStationsNear = (r: DogRun, maxKm = 6) => {
  const slugs = stationSlugsFor("dog");
  return stations
    .filter((s) => slugs.includes(s.slug))
    .map((s) => ({ s, km: distKm(r, s) }))
    .filter((x) => x.km <= maxKm)
    .sort((a, b) => a.km - b.km);
};

export function dogRunFaq(r: DogRun): Faq[] {
  const out: Faq[] = [
    {
      q: `${r.park}のドッグランは事前の登録が必要？`,
      a: r.registration.required
        ? "必要です。都立12公園は共通の利用登録制で、各公園のページからWEBで申請します（窓口では不可）。その年度の狂犬病予防注射済票（プレート）が要り、1頭ごとに登録します。登録証の発行まで1週間〜10日ほどかかり、入口の暗証番号も知らされます。1回の登録で12公園どこでも使えます。"
        : `いりません。${r.registration.how}。`,
    },
    { q: `${r.park}のドッグランは、小型犬と大型犬で分かれている？`, a: `分かれています。${r.areas}です。体重の区分は公園ごとに違うので、ほかの都立公園と同じとは限りません。` },
    { q: `${r.park}のドッグランには、1人で何頭まで連れて入れる？`, a: `${r.perPerson}です（利用規約）。` },
    { q: `${r.park}のドッグランの利用時間は？`, a: `${r.hours}です。` },
    { q: `${r.park}に駐車場はある？`, a: `公園の駐車場は「${r.parking}」と案内されています。` },
    { q: `${r.park}のドッグランへの行き方は？`, a: `${r.access}。住所は${r.address}です。` },
    { q: "ドッグランに入れない犬は？", a: "ヒート中のメス、噛み癖のある犬、病気や外部寄生虫のある犬は入れません。生後4か月未満の犬は登録できません（都立12公園共通の利用規約）。" },
  ];
  const cafes = dogCafesNear(r);
  if (cafes.length) {
    out.push({
      q: `${r.park}の近くに、犬と入れるカフェはある？`,
      a: `ドッグランから直線3km以内で犬連れOKと書かれているのは、${cafes.slice(0, 5).map(({ l, km }) => `${l.name}（約${km.toFixed(1)}km・${l.dog!.where === "inside" ? "店内OK" : l.dog!.where === "terrace" ? "テラスのみ" : "要確認"}）`).join("、")}${cafes.length > 5 ? ` ほか${cafes.length - 5}店` : ""}です。`,
    });
  }
  return out;
}

/** /dogrun/（東京の都立公園ドッグランまとめ）の「よくある質問」 */
export function dogRunHubFaq(): Faq[] {
  const multi = dogRuns.filter((r) => /[3-9]頭|制御できる/.test(r.perPerson));
  const three = dogRuns.filter((r) => r.zones.length >= 3);
  return [
    { q: "東京の都立公園でドッグランがあるのはどこ？", a: `${dogRuns.map((r) => r.park).join("、")}の${dogRuns.length}か所です。23区の西・北・東と多摩に分かれています。` },
    { q: "都立公園のドッグランを使うには、どう登録する？", a: "各公園のページからWEBで申請します（窓口では受け付けていません）。その年度の狂犬病予防注射済票（プレート）が必要で、1頭ごとに登録します。登録証は1週間〜10日ほどで届き、入口の暗証番号も知らされます。" },
    { q: "1回の登録で、ほかの都立公園のドッグランも使える？", a: `使えます。都立12公園は共通の利用登録制で、登録すれば${dogRuns.length}か所どこでも使えます。有効期限は翌年度の6月30日までです。` },
    { q: "小型犬専用のエリアはある？", a: `${dogRuns.length}か所とも小型犬のエリアがあります。小型犬とする体重は公園ごとに違い、たとえば${dogRuns.slice(0, 4).map((r) => `${r.park}は${r.zones[0].rule}`).join("、")}です。${three.length ? `${three.map((r) => r.park).join("・")}は3つのエリアに分かれています。` : ""}` },
    { q: "大型犬が使えるドッグランは？", a: `${dogRuns.length}か所とも中・大型犬のエリアがあります（蘆花恒春園はフリーエリアで、火・木は中・大型犬優先）。` },
    ...(multi.length ? [{ q: "1人で3頭以上連れて入れるドッグランは？", a: `${multi.map((r) => `${r.park}（${r.perPerson}）`).join("、")}です。ほかは1人2頭まで（神代植物公園は1頭、小山内裏公園の大型犬は1頭まで）です。` }] : []),
    { q: "車で行ける、駐車場のあるドッグランは？", a: `${dogRuns.length}か所とも公園に駐車場があります（多くは有料）。駒沢オリンピック公園・舎人公園・城北中央公園・桜ヶ丘公園などは、混むので公共交通機関で、と案内しています。` },
  ];
}
