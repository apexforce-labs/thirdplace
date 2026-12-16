import type { Listing } from "@/data/listings";
import { stationBySlug } from "@/data/stations";
import { allRanges, latestHour } from "@/lib/hours";
import { bigDogOk } from "@/lib/dogSeo";
import { hasWifi } from "@/lib/workSeo";

/**
 * 犬と行くのまとめページで「駅・犬の大きさ・席・あるとうれしいもの」を選んで絞り込むための、1店ぶんの短いデータ。
 * どれもお店が出している情報（dog・hours・access・facts）から機械的に読むだけで、書かれていないことは埋めない。
 */
export type DogItem = {
  id: string;
  name: string;
  station: string;
  stationName: string;
  where: "inside" | "terrace" | "ask";
  whereNote: string;
  menu: boolean;
  parking: "own" | "none" | "unknown";
  /** お店が書いている犬の大きさの上限。3＝大型犬まで、2＝中型犬まで、1＝小型犬まで、null＝記載なし */
  size: 1 | 2 | 3 | null;
  /** 大型犬は店内に入れず、テラスだけと書かれている */
  bigTerraceOnly: boolean;
  walk: number | null;
  hours: string;
  /** 22時以降まで開いている日がある */
  late: boolean;
  /** 朝9時までに開く日がある */
  morning: boolean;
  wifi: boolean;
};

/** 犬の大きさの上限を whereNote から読む。「大型犬まで」「大型犬は不可」のような書き方に合わせる */
export function dogSize(l: Listing): DogItem["size"] {
  if (!l.dog) return null;
  if (bigDogOk(l)) return 3;
  const n = l.dog.whereNote;
  if (/中型犬/.test(n)) return 2;
  if (/小型犬/.test(n)) return 1;
  return null;
}

/** 「徒歩約3分」「徒歩13分」などから一番短い徒歩分。書かれていなければ null */
export function walkMin(access: string): number | null {
  const m = [...access.matchAll(/徒歩\s*約?\s*(\d{1,2})\s*分/g)].map((x) => Number(x[1]));
  return m.length ? Math.min(...m) : null;
}

export function dogItems(items: Listing[]): DogItem[] {
  return items
    .filter((l): l is Listing & { dog: NonNullable<Listing["dog"]> } => !!l.dog && l.purposes.includes("dog"))
    .map((l) => {
      const ranges = allRanges(l.hours);
      return {
        id: l.id,
        name: l.name,
        station: l.station,
        stationName: stationBySlug(l.station)?.name ?? "",
        where: l.dog.where,
        whereNote: l.dog.whereNote,
        menu: l.dog.menu,
        parking: l.dog.parking,
        size: dogSize(l),
        bigTerraceOnly: bigDogOk(l) && (l.dog.where === "terrace" || /大型犬[^。]*テラス/.test(l.dog.whereNote)),
        walk: walkMin(l.access),
        hours: l.hours,
        late: (latestHour(l.hours) ?? 0) >= 22,
        morning: ranges.some(([s]) => s <= 9 * 60),
        wifi: hasWifi(l),
      };
    });
}
