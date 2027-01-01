import { listings, type Listing } from "@/data/listings";
import { stationBySlug } from "@/data/stations";
import { hasPower, hasWifi, isBigChain, opensLate } from "@/lib/workSeo";
import { bigDogOk } from "@/lib/dogSeo";
import { latestChecked, checkedMonth } from "@/lib/aiSummary";

/**
 * 掲載店の公式情報から数えた「東京のカフェの実態」。/data/tokyo-cafes/ と CSV で使う。
 * 公式に書かれていない項目は「なし」ではなく「記載なし」として数えない（workSeo と同じ基準）。
 */
export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

const work = listings.filter((l) => l.purposes.includes("work"));
const dog = listings.filter((l) => l.dog);
const count = (xs: Listing[], f: (l: Listing) => boolean) => xs.filter(f).length;
const both = (l: Listing) => hasPower(l) && hasWifi(l);

export function cafeStats() {
  const chain = work.filter(isBigChain);
  const indie = work.filter((l) => !isBigChain(l));
  const bySt = new Map<string, Listing[]>();
  for (const l of work) bySt.set(l.station, [...(bySt.get(l.station) ?? []), l]);
  const stationRows = [...bySt.entries()]
    .map(([slug, xs]) => ({ slug, name: stationBySlug(slug)?.name ?? slug, n: xs.length, power: count(xs, hasPower), wifi: count(xs, hasWifi), both: count(xs, both), late: count(xs, opensLate) }))
    .sort((a, b) => b.both - a.both || b.n - a.n);
  const dogBySt = new Map<string, Listing[]>();
  for (const l of dog) dogBySt.set(l.station, [...(dogBySt.get(l.station) ?? []), l]);
  const dogRows = [...dogBySt.entries()]
    .map(([slug, xs]) => ({ slug, name: stationBySlug(slug)?.name ?? slug, n: xs.length, inside: count(xs, (l) => l.dog!.where === "inside"), terrace: count(xs, (l) => l.dog!.where === "terrace"), big: count(xs, bigDogOk) }))
    .sort((a, b) => b.inside - a.inside || b.n - a.n);
  const checked = latestChecked(listings);
  return {
    total: listings.length,
    checked,
    month: checkedMonth(checked),
    work: { n: work.length, power: count(work, hasPower), wifi: count(work, hasWifi), both: count(work, both), late: count(work, opensLate) },
    chain: { n: chain.length, power: count(chain, hasPower), wifi: count(chain, hasWifi) },
    indie: { n: indie.length, power: count(indie, hasPower), wifi: count(indie, hasWifi) },
    dog: {
      n: dog.length,
      inside: count(dog, (l) => l.dog!.where === "inside"),
      terrace: count(dog, (l) => l.dog!.where === "terrace"),
      ask: count(dog, (l) => l.dog!.where === "ask"),
      big: count(dog, bigDogOk),
      menu: count(dog, (l) => l.dog!.menu),
      parking: count(dog, (l) => l.dog!.parking === "own"),
    },
    stationRows,
    dogRows,
  };
}
