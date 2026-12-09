import type { CSSProperties } from "react";
import Link from "next/link";
import { stations } from "@/data/stations";
import { listingsByStation, stationSlugsFor } from "@/data/listings";
import { ROUTES, YAMANOTE_ANGLE } from "@/lib/routes";
import "./hubs.css";

/** 作業カフェのまとめページの駅えらび：山手線の輪＋路線ごとの一列。すべて普通のリンク */
export function WorkRouteMap() {
  const slugs = stationSlugsFor("work");
  const byslug = new Map(stations.map((s) => [s.slug, s]));
  const n = (slug: string) => listingsByStation(slug, "work").length;
  const ring = slugs.filter((s) => s in YAMANOTE_ANGLE);
  const routes = ROUTES.map((r) => ({ ...r, stops: r.stops.filter((s) => slugs.includes(s)) })).filter((r) => r.stops.some((s) => !ring.includes(s)));
  const placed = new Set([...ring, ...routes.flatMap((r) => r.stops)]);
  const others = slugs.filter((s) => !placed.has(s));

  const cx = 195, cy = 172, r = 112;
  return (
    <div className="route-map">
      <svg viewBox="0 0 390 345" className="ring" role="img" aria-label="山手線の駅">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#80C241" strokeWidth={9} />
        <text x={cx} y={cy - 4} textAnchor="middle" className="ring-title">山手線</text>
        <text x={cx} y={cy + 18} textAnchor="middle" className="ring-sub">数字は掲載店数</text>
        {ring.map((slug) => {
          const a = (YAMANOTE_ANGLE[slug] * Math.PI) / 180;
          const x = cx + r * Math.cos(a), y = cy - r * Math.sin(a);
          const cos = Math.cos(a);
          const anchor = cos > 0.3 ? "start" : cos < -0.3 ? "end" : "middle";
          const lx = anchor === "middle" ? cx + (r + 34) * cos : cx + (r + 18) * cos;
          const ly = cy - (r + 30) * Math.sin(a) + 5;
          return (
            <a key={slug} href={`/work/${slug}/`} className="ring-stop">
              <circle cx={x} cy={y} r={16} fill="transparent" />
              <circle cx={x} cy={y} r={9} className="dot" />
              <text x={lx} y={ly} textAnchor={anchor} className="ring-label">
                {byslug.get(slug)!.name}
                <tspan dx={3} className="ring-num">{n(slug)}</tspan>
              </text>
            </a>
          );
        })}
      </svg>

      {routes.map((rt) => (
        <div key={rt.name} className="route-line" style={{ "--lc": rt.color } as CSSProperties}>
          <p className="route-name"><i />{rt.name}</p>
          <ol className="track">
            {rt.stops.map((slug) => (
              <li key={slug}>
                <Link href={`/work/${slug}/`}>
                  <span className={`dot${ring.includes(slug) ? " transfer" : ""}`} />
                  <b>{byslug.get(slug)!.name}</b>
                  <small>{n(slug)}</small>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      ))}

      {others.length > 0 && (
        <div className="route-others">
          <p className="route-name">そのほかの駅</p>
          <ul>
            {others.map((slug) => (
              <li key={slug}><Link href={`/work/${slug}/`}>{byslug.get(slug)!.name}<span className="num">{n(slug)}</span></Link></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
