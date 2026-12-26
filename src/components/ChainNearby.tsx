import Link from "next/link";
import type { Listing } from "@/data/listings";
import { listingsByStation, stationSlugsFor } from "@/data/listings";
import { stationBySlug } from "@/data/stations";
import { powerInfo } from "@/lib/keyinfo";
import { seatsOf } from "@/components/ArticleParts";

const hasPower = (l: Listing) => ["yes", "some"].includes(powerInfo(l).level);

/**
 * チェーンの記事の店一覧のすぐ下に出す「同じ駅のほかの作業カフェ」。
 * チェーン記事は答えを見てすぐ離れる人が多いので、駅ページと、電源のある別の店へ回れるようにする。
 * 出すのは公式情報で電源の記載がある店だけ。
 */
export function ChainNearby({ chain, shops }: { chain: string; shops: Listing[] }) {
  const workStations = new Set(stationSlugsFor("work"));
  const ids = new Set(shops.map((l) => l.id));
  // チェーンの店が多い駅から並べる
  const count = new Map<string, number>();
  for (const l of shops) if (workStations.has(l.station)) count.set(l.station, (count.get(l.station) ?? 0) + 1);
  const cards = [...count.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([slug]) => {
      const st = stationBySlug(slug);
      const all = listingsByStation(slug, "work");
      const others = all
        .filter((l) => !ids.has(l.id) && hasPower(l) && !l.name.includes(chain))
        .sort((a, b) => (seatsOf(b) ?? 0) - (seatsOf(a) ?? 0));
      return st && others.length > 0 ? { slug, name: st.name, total: all.length, power: all.filter(hasPower).length, others: others.slice(0, 2) } : undefined;
    })
    .filter((c) => c !== undefined)
    .slice(0, 6);
  if (cards.length === 0) return null;
  return (
    <section className="cn" aria-label="同じ駅のほかの作業カフェ">
      <h2 className="cn-h">{chain}が満席なら、同じ駅のこの店も</h2>
      <p className="cn-sub">電源ありと公式に書かれている店だけ</p>
      <ul className="cn-list">
        {cards.map((c) => (
          <li key={c.slug} className="cn-card">
            <div className="cn-top">
              <b className="cn-st">{c.name}</b>
              <span className="cn-num num">作業カフェ{c.total}店<span>・電源あり{c.power}店</span></span>
            </div>
            <ul className="cn-shops">
              {c.others.map((l) => (
                <li key={l.id}>
                  <Link href={`/place/${l.id}/`}>
                    <span className="cn-name">{l.name}</span>
                    <small>{[seatsOf(l) ? `${seatsOf(l)}席` : "", powerInfo(l).level === "some" ? "電源一部" : "電源あり"].filter(Boolean).join("・")}</small>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={`/work/${c.slug}/`} className="cn-all">{c.name}駅の{c.total}店を地図で見る →</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
