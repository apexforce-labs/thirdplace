import type { MetadataRoute } from "next";
import { articles } from "@/data/articles";
import { listingById, listings, stationSlugsFor } from "@/data/listings";
import { readyPurposes } from "@/lib/purposes";
import { readyScenes } from "@/lib/scenes";
import { readyTopics } from "@/data/workTopics";
import { dogRuns } from "@/data/dogruns";
import { PET_SHOP_STATIONS, petShopPath } from "@/data/petShops";
import { articleModified, latestChecked } from "@/lib/aiSummary";

export const dynamic = "force-static";
const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://thirdplace-japan.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${BASE}/` },
    { url: `${BASE}/about/` },
    { url: `${BASE}/terms/` },
    { url: `${BASE}/data/tokyo-cafes/`, lastModified: latestChecked(listings) || undefined },
    { url: `${BASE}/privacy/` },
    { url: `${BASE}/contact/` },
    { url: `${BASE}/for-shops/` },
    { url: `${BASE}/ad-policy/` },
    { url: `${BASE}/operator/` },
    { url: `${BASE}/disclaimer/` },
    ...readyPurposes.map((p) => ({ url: `${BASE}/${p.slug}/` })),
    { url: `${BASE}/dogrun/` },
    { url: `${BASE}/dogrun/indoor/`, lastModified: "2027-01-02" },
    ...dogRuns.map((r) => ({ url: `${BASE}/dogrun/${r.id}/` })),
    { url: `${BASE}/dog-goods/` },
    { url: `${BASE}/dog-mall/`, lastModified: "2027-01-02" },
    ...PET_SHOP_STATIONS.map((s) => ({ url: `${BASE}${petShopPath(s)}`, lastModified: "2027-01-01" })),
    ...readyScenes().map((sc) => ({ url: `${BASE}/scene/${sc.slug}/` })),
    ...readyPurposes.flatMap((p) => stationSlugsFor(p.slug).map((s) => ({ url: `${BASE}/${p.slug}/${s}/`, lastModified: latestChecked(listings.filter((l) => l.station === s && l.purposes.includes(p.slug))) || undefined }))),
    ...readyTopics().map((t) => ({ url: `${BASE}/work/${t.station}/${t.slug}/` })),
    ...listings.map((l) => ({ url: `${BASE}/place/${l.id}/`, lastModified: l.checkedAt })),
    ...articles.map((a) => ({ url: `${BASE}/articles/${a.slug}/`, lastModified: articleModified(a, [...new Set(a.body.flatMap((b) => b.listings ?? []))].map(listingById).filter((l) => l !== undefined)) })),
  ];
}
