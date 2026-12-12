import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { stationBySlug } from "@/data/stations";
import { readyTopics, topicBySlug, topicItems, topicsForStation } from "@/data/workTopics";
import { ListingList } from "@/components/ListingList";
import { ListingMap } from "@/components/ListingMap";
import { walkRouteFor } from "@/lib/walkRoutes";
import { WorkStats, WorkTable } from "@/components/WorkStationGuide";
import { workDescription } from "@/lib/workSeo";
import { SITE_URL } from "@/lib/site";

type Params = Promise<{ purpose: string; station: string; topic: string }>;

export const dynamicParams = false;
export function generateStaticParams() {
  return readyTopics().map((t) => ({ purpose: "work", station: t.station, topic: t.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { station, topic } = await params;
  const st = stationBySlug(station); const t = topicBySlug(station, topic);
  if (!st || !t) return {};
  const items = topicItems(t);
  return {
    title: t.title(st.name, items.length),
    description: workDescription(`${st.name}`, items).replace(`${st.name}駅周辺で`, `${st.name}駅${t.ids ? t.label : ""}周辺で`),
    alternates: { canonical: `/work/${st.slug}/${t.slug}/` },
  };
}

export default async function TopicPage({ params }: { params: Params }) {
  const { purpose, station, topic } = await params;
  const st = stationBySlug(station); const t = topicBySlug(station, topic);
  if (purpose !== "work" || !st || !t) notFound();
  const items = topicItems(t);
  const siblings = topicsForStation(st.slug).filter((x) => x.slug !== t.slug);
  const url = `${SITE_URL}/work/${st.slug}/${t.slug}/`;
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "トップ", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "カフェ作業", item: `${SITE_URL}/work/` },
        { "@type": "ListItem", position: 3, name: `${st.name}駅`, item: `${SITE_URL}/work/${st.slug}/` },
        { "@type": "ListItem", position: 4, name: t.label, item: url },
      ],
    },
    {
      "@context": "https://schema.org", "@type": "ItemList", name: t.h1(st.name), numberOfItems: items.length,
      itemListElement: items.map((l, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/place/${l.id}/`, name: l.name })),
    },
  ];
  return (
    <div className="wrap station-page">
      <nav className="crumbs" aria-label="パンくず">
        <Link href="/">トップ</Link><span>/</span><Link href="/work/">カフェ作業</Link><span>/</span>
        <Link href={`/work/${st.slug}/`}>{st.name}駅</Link><span>/</span><span>{t.label}</span>
      </nav>
      <header className="station-head">
        <div className="title">
          <span className="dot" style={{ background: st.lineColor } as CSSProperties} aria-hidden />
          <h1>{t.h1(st.name)}</h1>
        </div>
        <p className="blurb">{t.lead}</p>
        <p className="muted">{items.length}店。電源・Wi-Fi・席数・営業時間は各店の公式情報で確かめたものです。個人店を先に並べています。</p>
        <WorkStats items={items} />
      </header>
      <WorkTable items={items} caption={`${t.h1(st.name)}の早見表`} />
      <div className="station-layout" style={{ marginTop: 24 }}>
        <ListingMap center={{ lat: st.lat, lng: st.lng, label: st.name }} points={items.map((l, i) => ({ id: l.id, name: l.name, lat: l.lat, lng: l.lng, n: i + 1, route: walkRouteFor(l.id) }))} />
        <div className="listing-groups"><ListingList items={items} /></div>
      </div>
      <nav className="other-stations" aria-label="ほかの絞り込み" style={{ marginTop: 24 }}>
        <h2>{st.name}駅のほかの探し方</h2>
        <ul>
          <li><Link href={`/work/${st.slug}/`}>{st.name}駅のすべての作業カフェ</Link></li>
          {siblings.map((x) => (
            <li key={x.slug}><Link href={`/work/${st.slug}/${x.slug}/`}>{x.label}<span className="num">{topicItems(x).length}</span></Link></li>
          ))}
        </ul>
      </nav>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
