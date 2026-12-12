import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articleBySlug, articles } from "@/data/articles";
import { listingById } from "@/data/listings";
import { ListingList } from "@/components/ListingList";
import { ArticleBox, ArticlePicks, StationGlance } from "@/components/ArticleParts";
import { PurposeArt } from "@/components/PurposeArt";
import { stationBySlug } from "@/data/stations";
import { buildFaq, chainName } from "@/lib/articleFaq";
import { SITE_URL } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = articleBySlug((await params).slug);
  return a ? { title: a.title, description: a.lead, alternates: { canonical: `/articles/${a.slug}/` } } : {};
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = articleBySlug((await params).slug);
  if (!a) notFound();
  const station = a.station ? stationBySlug(a.station) : undefined;
  const purpose = a.purpose ?? "work";
  const shopIds = [...new Set(a.body.flatMap((b) => b.listings ?? []))];
  const shops = shopIds.map((id) => listingById(id)).filter((l) => l !== undefined);
  const faq = buildFaq(a, shops);
  const last = a.body[a.body.length - 1];
  const foot = last && !last.h && !last.listings && !last.links ? last : undefined;
  const body = foot ? a.body.slice(0, -1) : a.body;
  const url = `${SITE_URL}/articles/${a.slug}/`;
  const ld = [
    {
      "@context": "https://schema.org", "@type": "Article",
      headline: a.title, description: a.lead, url, mainEntityOfPage: url, inLanguage: "ja",
      datePublished: a.publishedAt, dateModified: a.updatedAt ?? a.publishedAt,
      author: { "@type": "Organization", name: "Third place", url: `${SITE_URL}/about/` },
      publisher: { "@type": "Organization", name: "Third place", url: `${SITE_URL}/` },
      image: `${SITE_URL}/og.png`,
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "トップ", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "読みもの", item: `${SITE_URL}/articles/` },
        { "@type": "ListItem", position: 3, name: a.title, item: url },
      ],
    },
    ...(shops.length ? [{
      "@context": "https://schema.org", "@type": "ItemList", name: a.title, numberOfItems: shops.length,
      itemListElement: shops.map((l, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/place/${l.id}/`, name: l.name })),
    }] : []),
    ...(faq.length ? [{
      "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    }] : []),
  ];
  return (
    <div className="wrap">
      <article className="article">
        <nav className="crumbs" aria-label="パンくず">
          <Link href="/">トップ</Link><span>/</span><Link href="/articles/">読みもの</Link>
        </nav>
        <h1>{a.title}</h1>
        <p className="lead">{a.lead}</p>
        <p className="meta num"><span>{a.publishedAt.replaceAll("-", ".")}</span><span>{a.readMin}分で読めます</span></p>
        {a.picks && (
          <ArticlePicks
            title={a.conclusion ?? `目的別に選ぶなら、この${a.picks.length}店`}
            picks={a.picks.flatMap((p) => { const l = listingById(p.id); return l ? [{ ...p, l, station: stationBySlug(l.station)?.name ?? "" }] : []; })}
          />
        )}
        <StationGlance purpose={purpose === "dog" ? "dog" : "work"} groups={[...new Set(shops.map((l) => l.station))].map((slug) => {
          const st = stationBySlug(slug);
          return { slug, name: st?.name ?? slug, color: st?.lineColor ?? "var(--ink)", items: shops.filter((l) => l.station === slug) };
        })} />
        {station && (
          <div className="art-hero">
            <PurposeArt slug={purpose} />
            <span className="art-hero-chip">{station.name}駅</span>
          </div>
        )}
        {body.map((b, i) => {
          if (b.listings) {
            return (
              <div key={i}>
                {b.h && <h2>{b.h}</h2>}
                <ListingList items={b.listings.map((id) => listingById(id)).filter((l) => l !== undefined)} mode={purpose === "dog" ? "dog" : "work"} />
              </div>
            );
          }
          if (b.links) {
            return (
              <section key={i} className="art-links">
                {b.h && <h2>{b.h}</h2>}
                <ul>{b.links.map((l) => <li key={l.href}><Link href={l.href}>{l.label} →</Link></li>)}</ul>
              </section>
            );
          }
          if (!b.h) return <p key={i} className="art-foot">{b.p}</p>;
          return <ArticleBox key={i} h={b.h} icon={b.icon} points={b.points} p={b.p} />;
        })}
        {chainName(a) && shops.length > 1 && (
          <section className="art-hours" aria-label={`${chainName(a)}の店舗ごとの営業時間`}>
            <h2>{chainName(a)}の営業時間（店舗ごと）</h2>
            <div className="art-hours-scroll">
              <table>
                <thead><tr><th>お店</th><th>駅</th><th>営業時間</th></tr></thead>
                <tbody>
                  {shops.map((l) => (
                    <tr key={l.id}><td><Link href={`/place/${l.id}/`}>{l.name}</Link></td><td>{stationBySlug(l.station)?.name}</td><td>{l.hours}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="section-note">各店の公式の店舗ページで確かめた営業時間です。祝日や施設の休館日で変わることがあります。</p>
          </section>
        )}
        {faq.length > 0 && (
          <section className="art-faq" aria-label="よくある質問">
            <h2>よくある質問</h2>
            <dl>
              {faq.map((f) => (
                <div key={f.q}>
                  <dt>{f.q}</dt>
                  <dd>{f.a}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
        {foot && <p className="art-foot">{foot.p}</p>}
        {a.slug.endsWith("-wifi-power") && a.slug !== "chain-cafe-wifi-power" && !a.body.some((b) => b.links?.some((l) => l.href === "/articles/chain-cafe-wifi-power/")) && (
          <section className="art-links">
            <h2>ほかのチェーンとくらべる</h2>
            <ul><li><Link href="/articles/chain-cafe-wifi-power/">カフェチェーンのWi-Fi・電源比較 →</Link></li></ul>
          </section>
        )}
        {a.station && purpose === "dog" && (
          <section className="art-links">
            <h2>ほかのエリアもくらべる</h2>
            <ul><li><Link href="/articles/dog-cafe-tokyo/">東京のドッグカフェ34選（大型犬OK・店内OK） →</Link></li></ul>
          </section>
        )}
        {a.station && purpose === "work" && a.title.includes("勉強") && (
          <section className="art-links">
            <h2>ほかの駅もくらべる</h2>
            <ul><li><Link href="/articles/study-cafe-tokyo/">東京で勉強できるカフェ17選（12駅） →</Link></li></ul>
          </section>
        )}
        {a.station && (
          <p style={{ marginTop: 36 }}>
            <Link href={`/${purpose}/${a.station}/`} className="btn">
              {station ? (purpose === "dog" ? `${station.name}駅で犬と入れるお店をすべて見る` : `${station.name}駅の作業カフェをすべて見る`) : "地図で探す"}
            </Link>
          </p>
        )}
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </div>
  );
}
