import type { CSSProperties } from "react";
import Link from "next/link";
import type { Listing } from "@/data/listings";
import { stations } from "@/data/stations";
import { DOG_WHERE } from "@/lib/dog";
import { hasPower, opensEarly, closesLate, type Scene } from "@/lib/scenes";
import "./scenes.css";

const P = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
/** シーンの線画アイコン（自作） */
export function SceneIcon({ icon }: { icon: Scene["icon"] }) {
  const d: Record<Scene["icon"], React.ReactNode> = {
    plug: <><path d="M10 4v6M18 4v6" {...P} /><path d="M7 10h14v4a7 7 0 0 1-14 0z" {...P} /><path d="M14 21v4" {...P} /></>,
    sun: <><circle cx="14" cy="17" r="5" {...P} /><path d="M14 6v3M5 17H3M25 17h-2M7.5 10.5l1.6 1.6M20.5 10.5l-1.6 1.6M3 24h22" {...P} /></>,
    moon: <path d="M19 5a9 9 0 1 0 5 15A8 8 0 0 1 19 5z" {...P} />,
    house: <><path d="M4 13 14 5l10 8v10H4z" {...P} /><path d="M11 23v-6h6v6" {...P} /></>,
    terrace: <><path d="M4 11 14 5l10 6z" {...P} /><path d="M14 11v13M8 24h12M6 17h16" {...P} /></>,
    bone: <path d="M8 9a3 3 0 1 1 2-3l8 8a3 3 0 1 1 3 2 3 3 0 1 1-2 3l-8-8a3 3 0 1 1-3-2z" {...P} />,
    dish: <><path d="M4 18h20M6 18a8 8 0 0 1 16 0M14 8v2M3 22h22" {...P} /></>,
    car: <><path d="M5 18v-4l3-6h12l3 6v4z" {...P} /><circle cx="9" cy="20" r="2" {...P} /><circle cx="19" cy="20" r="2" {...P} /></>,
  };
  return <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden>{d[icon]}</svg>;
}

/** 横スクロールの小さな店カード。写真はないので、駅の線の色の帯と駅名で見分ける */
export function ShopCard({ l }: { l: Listing }) {
  const st = stations.find((s) => s.slug === l.station)!;
  const tags: { t: string; dog?: boolean }[] = [];
  if (l.dog) {
    tags.push({ t: DOG_WHERE[l.dog.where], dog: true });
    if (l.dog.menu) tags.push({ t: "犬ごはん", dog: true });
  } else {
    if (hasPower(l)) tags.push({ t: "電源" });
    if (opensEarly(l)) tags.push({ t: "朝早く" });
    if (closesLate(l)) tags.push({ t: "夜遅く" });
  }
  return (
    <Link href={`/place/${l.id}/`} className="shop-card" style={{ "--line": st.lineColor } as CSSProperties}>
      <span className="shop-band"><span className="shop-st">{st.name}</span><span className="shop-romaji">{st.romaji}</span></span>
      <b>{l.name}</b>
      <small>{l.hours}</small>
      <span className="shop-tags">{tags.slice(0, 3).map((x) => <span key={x.t} className={x.dog ? "dog" : ""}>{x.t}</span>)}</span>
    </Link>
  );
}
