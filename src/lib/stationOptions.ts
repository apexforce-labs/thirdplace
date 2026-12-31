import { listingsByStation, stationSlugsFor } from "@/data/listings";
import { stationBySlug } from "@/data/stations";
import type { StationOpt } from "@/lib/myStation";

/** 「よく使う駅」の選択肢。掲載店の多い駅から並べる */
export function stationOptions(purpose: "work" | "dog"): StationOpt[] {
  return stationSlugsFor(purpose)
    .map((slug) => ({ slug, name: stationBySlug(slug)?.name ?? slug, n: listingsByStation(slug, purpose).length }))
    .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name, "ja"));
}
