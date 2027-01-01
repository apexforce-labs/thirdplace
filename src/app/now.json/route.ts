import { listings, stationSlugsFor, listingsByStation } from "@/data/listings";
import { stationBySlug } from "@/data/stations";
import { encodeWeek, listingWeek } from "@/lib/hours";
import { encodeHoliday } from "@/data/holidayHours";

// トップの「よく使う駅」と、保存したお店の営業時間の変化を見るときに読むデータ。ビルド時に作る静的ファイル
export const dynamic = "force-static";

export type NowItem = { id: string; name: string; week: string; hol?: string };
export type NowData = {
  built: string;
  stations: Record<"work" | "dog", Record<string, { name: string; items: NowItem[] }>>;
  /** 店ごとの営業時間の文（保存した時点との違いを見る） */
  hours: Record<string, string>;
};

const item = (l: (typeof listings)[number]): NowItem => ({ id: l.id, name: l.name, week: encodeWeek(listingWeek(l)), hol: encodeHoliday(l.id) });

export function GET() {
  const stations = {} as NowData["stations"];
  for (const p of ["work", "dog"] as const) {
    stations[p] = {};
    for (const slug of stationSlugsFor(p)) {
      stations[p][slug] = { name: stationBySlug(slug)?.name ?? slug, items: listingsByStation(slug, p).map(item) };
    }
  }
  const data: NowData = { built: new Date().toISOString().slice(0, 10), stations, hours: Object.fromEntries(listings.map((l) => [l.id, l.hours])) };
  return Response.json(data);
}
