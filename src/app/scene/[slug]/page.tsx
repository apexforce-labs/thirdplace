import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { stations } from "@/data/stations";
import { ListingList } from "@/components/ListingList";
import { SceneIcon } from "@/components/SceneParts";
import { readyScenes, sceneBySlug, sceneShops } from "@/lib/scenes";
import { latestChecked } from "@/lib/aiSummary";
import { placeItemListLd } from "@/lib/placeLd";
import { SITE_URL } from "@/lib/site";

type Params = Promise<{ slug: string }>;
export const dynamicParams = false;
export function generateStaticParams() {
  return readyScenes().map((s) => ({ slug: s.slug }));
}
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const s = sceneBySlug((await params).slug);
  if (!s) return {};
  return { title: `${s.h1}｜${sceneShops(s).length}店を駅ごとに`, description: s.description, alternates: { canonical: `/scene/${s.slug}/` } };
}

export default async function ScenePage({ params }: { params: Params }) {
  const s = sceneBySlug((await params).slug);
  if (!s || !readyScenes().includes(s)) notFound();
  const shops = sceneShops(s);
  const groups = stations
    .map((st) => ({ st, items: shops.filter((l) => l.station === st.slug) }))
    .filter((g) => g.items.length)
    .sort((a, b) => b.items.length - a.items.length);
  const others = readyScenes().filter((x) => x.slug !== s.slug && x.purpose === s.purpose);
  let n = 0;
  const url = `${SITE_URL}/scene/${s.slug}/`;
  const parent = s.purpose === "dog" ? "犬と行く" : "カフェ作業";
  const checked = latestChecked(shops);
  const ld = [
    {
      "@context": "https://schema.org", "@type": "CollectionPage", name: s.h1, url, inLanguage: "ja",
      description: `${s.description}全${shops.length}店・${groups.length}駅。`,
      ...(checked ? { dateModified: checked } : {}),
      isPartOf: { "@id": `${SITE_URL}/#website` },
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "トップ", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: parent, item: `${SITE_URL}/${s.purpose}/` },
        { "@type": "ListItem", position: 3, name: s.label, item: url },
      ],
    },
    placeItemListLd(s.h1, groups.flatMap((g) => g.items)),
  ];
  return (
    <div className="wrap section">
      <nav className="crumbs" aria-label="パンくず"><Link href="/">トップ</Link> / <Link href={`/${s.purpose}/`}>{s.purpose === "dog" ? "犬と行く" : "カフェ作業"}</Link> / {s.label}</nav>
      <h1 style={{ display: "flex", gap: 10, alignItems: "center" }}><SceneIcon icon={s.icon} />{s.h1}</h1>
      <p className="lead">{s.description}全{shops.length}店・{groups.length}駅。お出かけ前に各店の公式情報もご確認ください。</p>
      {groups.map(({ st, items }) => {
        const start = n;
        n += items.length;
        return (
          <section key={st.slug} className="scene-station">
            <h2><Link href={`/${s.purpose}/${st.slug}/`}>{st.name}駅</Link>（{items.length}店）</h2>
            <ListingList items={items} start={start} mode={s.purpose === "dog" ? "dog" : "work"} />
          </section>
        );
      })}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      {others.length > 0 && (
        <section className="scene-station">
          <h2>ほかのシーンからさがす</h2>
          <ul className="scene-others">
            {others.map((o) => <li key={o.slug}><Link href={`/scene/${o.slug}/`}><SceneIcon icon={o.icon} />{o.label}</Link></li>)}
          </ul>
        </section>
      )}
    </div>
  );
}
