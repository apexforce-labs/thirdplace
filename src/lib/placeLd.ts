import type { Listing } from "@/data/listings";
import { SITE_URL } from "@/lib/site";
import { listingWeek } from "@/lib/hours";
import { placeAnswer } from "@/lib/aiSummary";

/**
 * お店の構造化データ（schema.org の CafeOrCoffeeShop / LocalBusiness）。
 * お店ページと、駅ページ・記事の一覧（ItemList）の両方で同じ中身を出して、
 * 検索エンジンや AI が一覧のページだけでも各店の電源・Wi-Fi・営業時間・犬連れのルールを読めるようにする。
 * 公式情報で確かめたことだけを入れる（「記載なし」「紹介記事のみ」は入れない）。
 */

const DAY_URI = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((d) => `https://schema.org/${d}`);
const hhmm = (min: number) => {
  const m = min % (24 * 60);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

/** 営業時間を曜日ごとの openingHoursSpecification に。言い切れない書き方の店は出さない */
export function openingHoursLd(l: Listing) {
  const week = listingWeek(l);
  if (!week) return undefined;
  // 同じ時間帯の曜日をまとめる
  const byRange = new Map<string, { opens: string; closes: string; days: string[] }>();
  week.forEach((ranges, d) => {
    for (const [s, e] of ranges) {
      const opens = hhmm(s);
      const closes = e >= 24 * 60 && e % (24 * 60) === 0 ? "23:59" : hhmm(e);
      const key = `${opens}-${closes}`;
      const g = byRange.get(key) ?? { opens, closes, days: [] };
      g.days.push(DAY_URI[d]);
      byRange.set(key, g);
    }
  });
  if (byRange.size === 0) return undefined;
  return [...byRange.values()].map((g) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: g.days, opens: g.opens, closes: g.closes }));
}

const fact = (l: Listing, label: string) => l.facts.find((f) => f.label === label)?.value;
const stated = (v: string | undefined) => !!v && !/記載なし|紹介記事/.test(v);

function amenities(l: Listing) {
  const out: { "@type": string; name: string; value: boolean }[] = [];
  const feat = (name: string, value = true) => out.push({ "@type": "LocationFeatureSpecification", name, value });
  if (stated(fact(l, "Wi-Fi"))) feat("Wi-Fi");
  if (stated(fact(l, "電源"))) feat("電源（コンセント）");
  if (l.dog) {
    if (l.dog.where === "inside") feat("犬連れ：店内OK");
    if (l.dog.where === "terrace") feat("犬連れ：テラス席のみ");
    if (l.dog.menu) feat("犬用メニュー");
    if (l.dog.parking === "own") feat("駐車場");
    if (l.dog.parking === "none") feat("駐車場", false);
  }
  return out;
}

/** お店1件の構造化データ（@context なし。呼ぶ側で付ける） */
export function placeLd(l: Listing, { withDescription = true } = {}) {
  const url = `${SITE_URL}/place/${l.id}/`;
  const feats = amenities(l);
  const hours = openingHoursLd(l);
  const own = l.sources.filter((x) => x.official && !/tabelog\.com/.test(x.url)).map((x) => x.url);
  return {
    "@type": l.kind === "cafe" ? "CafeOrCoffeeShop" : "LocalBusiness",
    "@id": `${url}#place`,
    name: l.name,
    url,
    ...(withDescription ? { description: placeAnswer(l) } : {}),
    address: { "@type": "PostalAddress", streetAddress: l.address, addressCountry: "JP" },
    geo: { "@type": "GeoCoordinates", latitude: l.lat, longitude: l.lng },
    ...(hours ? { openingHoursSpecification: hours } : {}),
    ...(feats.length ? { amenityFeature: feats } : {}),
    ...(l.dog && l.dog.where !== "ask" ? { petsAllowed: true } : {}),
    ...(own.length ? { sameAs: own } : {}),
  };
}

/** 一覧ページの ItemList。各項目に店の中身まで入れる（ページが重くならないよう、中身まで入れるのは先頭 FULL 件まで） */
const FULL = 40;
export function placeItemListLd(name: string, items: Listing[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((l, i) =>
      i < FULL
        ? { "@type": "ListItem", position: i + 1, item: placeLd(l, { withDescription: false }) }
        : { "@type": "ListItem", position: i + 1, url: `${SITE_URL}/place/${l.id}/`, name: l.name },
    ),
  };
}
