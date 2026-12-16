import Link from "next/link";
import { listings, type Listing } from "@/data/listings";
import { stationBySlug } from "@/data/stations";
import { listingsByStation, stationSlugsFor } from "@/data/listings";
import { DogWhereBadge } from "@/components/DogWhere";
import { hasPower, hasWifi } from "@/lib/workSeo";
import { encodeWeek, listingWeek } from "@/lib/hours";
import { encodeHoliday } from "@/data/holidayHours";

/** 2点間の距離（m） */
const meters = (a: Pick<Listing, "lat" | "lng">, b: Pick<Listing, "lat" | "lng">) => {
  const R = 6371000, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
const distText = (m: number) => (m < 1000 ? `約${Math.max(50, Math.round(m / 50) * 50)}m` : `約${(m / 1000).toFixed(1)}km`);

const isDogPlace = (l: Listing) => !!l.dog && l.purposes.includes("dog");
const isWorkPlace = (l: Listing) => l.purposes.includes("work");

function nearest(from: Listing, pool: Listing[], n: number, maxM: number) {
  return pool
    .filter((x) => x.id !== from.id)
    .map((x) => ({ l: x, m: meters(from, x) }))
    .filter((x) => x.m <= maxM)
    .sort((a, b) => a.m - b.m)
    .slice(0, n);
}

function MiniCard({ l, m, mode }: { l: Listing; m: number; mode: "work" | "dog" }) {
  return (
    <li data-week={encodeWeek(listingWeek(l)) || undefined} data-hol={encodeHoliday(l.id)}>
      <Link href={`/place/${l.id}/`} className="near-card">
        <span className="near-dist">{distText(m)}</span>
        <b className="near-name">{l.name}</b>
        <span className="near-meta">
          {mode === "dog" && l.dog ? (
            <DogWhereBadge where={l.dog.where} size="sm" />
          ) : (
            <>
              <span className={`near-tag${hasPower(l) ? " on" : ""}`}>電源{hasPower(l) ? "あり" : "記載なし"}</span>
              <span className={`near-tag${hasWifi(l) ? " on" : ""}`}>Wi-Fi{hasWifi(l) ? "あり" : "記載なし"}</span>
            </>
          )}
        </span>
        <span className="open-pill" />
      </Link>
    </li>
  );
}

/**
 * お店ページの「近くのお店」。同じ目的の近い店を距離順に並べ、同じ駅のもう一つの目的（作業⇄犬連れ）にも1タップで移れるようにする。
 * 距離は直線。徒歩の時間は道で変わるので書かない。
 */
export function NearbyPlaces({ l }: { l: Listing }) {
  const work = isWorkPlace(l);
  const mode: "work" | "dog" = work ? "work" : "dog";
  const same = nearest(l, listings.filter(work ? isWorkPlace : isDogPlace), 4, 1500);
  const st = stationBySlug(l.station)!;
  // もう一つの目的：作業カフェのページなら犬と入れる店、犬連れのページなら作業できるカフェ
  const otherPool = work
    ? listings.filter((x) => isDogPlace(x) && x.dog!.where !== "ask")
    : listings.filter(isWorkPlace);
  const other = nearest(l, otherPool, 2, 1200);
  const otherCount = stationSlugsFor(work ? "dog" : "work").includes(st.slug) ? listingsByStation(st.slug, work ? "dog" : "work").length : 0;
  const hasAll = stationSlugsFor(mode).includes(st.slug);
  if (same.length === 0 && other.length === 0) return null;
  return (
    <section className="nearby" aria-labelledby="near-h">
      <h2 id="near-h">{work ? "近くの作業できるカフェ" : "近くの犬と行けるお店"}</h2>
      {same.length > 0 && (
        <ul className="near-list">
          {same.map((x) => <MiniCard key={x.l.id} l={x.l} m={x.m} mode={mode} />)}
        </ul>
      )}
      {hasAll && <Link className="near-all" href={`/${mode}/${st.slug}/`}>{st.name}駅の{work ? "作業カフェ" : "犬と行けるお店"}をすべて見る</Link>}
      {other.length > 0 && (
        <div className="near-other">
          <h3>{work ? "犬と一緒なら" : "作業・勉強するなら"}</h3>
          <ul className="near-list">
            {other.map((x) => <MiniCard key={x.l.id} l={x.l} m={x.m} mode={work ? "dog" : "work"} />)}
          </ul>
          {otherCount > 0 && (
            <Link className="near-all" href={`/${work ? "dog" : "work"}/${st.slug}/`}>{st.name}駅で{work ? "犬と入れるお店" : "作業できるカフェ"}（{otherCount}店）</Link>
          )}
        </div>
      )}
      <p className="near-note">距離は直線です。営業中かどうかは公式の営業時間からの目安です。</p>
    </section>
  );
}
