import Link from "next/link";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { purposeBySlug, readyPurposes } from "@/lib/purposes";
import { WorkRouteMap } from "@/components/WorkRouteMap";
import { DogRunDigest } from "@/components/DogRunDigest";
import { DogAreaMap, type DogAreaData } from "@/components/DogAreaMap";
import { DogFinder } from "@/components/DogFinder";
import { dogItems } from "@/lib/dogFinder";
import { DOG_CLUSTER } from "@/lib/clusters";
import { ClusterMap } from "@/components/ClusterMap";
import { stations } from "@/data/stations";
import { listings, listingsByStation, stationSlugsFor } from "@/data/listings";
import { dogStats, hubDogFaq } from "@/lib/dogSeo";
import { FaqSection, faqJsonLd } from "@/components/FaqSection";
import { SITE_URL } from "@/lib/site";
import { DOG_AREAS } from "@/lib/routes";
import { PurposeIcon } from "@/components/Icons";
import { ArticleCards } from "@/components/ArticleCards";
import { articles, studyArticles } from "@/data/articles";

type Params = Promise<{ purpose: string }>;
export const dynamicParams = false;
export function generateStaticParams() {
  return readyPurposes.map((p) => ({ purpose: p.slug }));
}
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const p = purposeBySlug((await params).purpose);
  if (!p) return {};
  const description = p.slug === "dog"
    ? (() => {
        const st = dogStats(listings.filter((l) => l.purposes.includes("dog")));
        return `東京で犬と入れるカフェ・ランチ${st.n}店を${stationSlugsFor("dog").length}駅ごとに。店内OK${st.inside}店・テラスのみ${st.terrace}店・犬用メニューあり${st.menu}店・駐車場あり${st.parking}店を、お店が出している情報で確かめてまとめました。都立公園のドッグラン12か所も。`;
      })()
    : `${p.lead}電源やWi-Fiを公式情報で確かめたお店を、東京の駅ごとにまとめています。`;
  return { title: p.slug === "dog" ? "東京で犬と入れるカフェ｜犬連れOKのドッグカフェ・ランチを駅ごとに（店内OK・テラス）" : `東京で${p.name}ならここ`, description, alternates: { canonical: `/${p.slug}/` } };
}

/** 犬と行くのエリアごとの駅と店数。エリアに書いていない駅は「そのほか」にまとめる */
function dogAreas(): DogAreaData[] {
  const slugs = stationSlugsFor("dog");
  const toStation = (slug: string) => {
    const s = stations.find((x) => x.slug === slug)!;
    const ls = listingsByStation(slug, "dog").filter((l) => l.dog);
    return { slug, name: s.name, kana: s.kana, total: ls.length, inside: ls.filter((l) => l.dog!.where === "inside").length, terrace: ls.filter((l) => l.dog!.where === "terrace").length, parking: ls.filter((l) => l.dog!.parking === "own").length };
  };
  const areas = DOG_AREAS.map((a) => ({ ...a, list: a.stations.filter((s) => slugs.includes(s)) }));
  const rest = slugs.filter((s) => !DOG_AREAS.some((a) => a.stations.includes(s)));
  if (rest.length) areas.push({ key: "other", name: "そのほか", x: 300, y: 340, stations: rest, list: rest });
  return areas
    .filter((a) => a.list.length)
    .map(({ key, name, x, y, list }) => {
      const st = list.map(toStation).sort((p, q) => q.total - p.total);
      return { key, name, x, y, stations: st, total: st.reduce((n, s) => n + s.total, 0), parking: st.reduce((n, s) => n + s.parking, 0) };
    });
}

export default async function PurposePage({ params }: { params: Params }) {
  const p = purposeBySlug((await params).purpose);
  if (!p?.ready) notFound();
  return (
    <section className="wrap section">
      <div className="purpose-hero" style={{ "--c": p.color, "--soft": p.soft } as CSSProperties}>
        <span className="ic"><PurposeIcon slug={p.slug} /></span>
        <div>
          <h1>{p.slug === "dog" ? "東京で犬と入れるカフェ" : p.name}</h1>
          <p>
            {p.slug === "dog"
              ? `${dogItems(listings).length}店を、駅・犬の大きさ・席・犬用メニューで選べます。お店が公式に出している犬連れのルールだけを載せています。`
              : `${p.lead}まずは電源・Wi-Fi・席数・営業時間を公式情報で確かめたお店を載せています。`}
          </p>
        </div>
      </div>
      {p.slug === "dog" ? (() => {
        const areas = dogAreas();
        const first = [...areas].sort((a, b) => b.total - a.total)[0];
        return (
          <>
            <div className="section-head" style={{ marginTop: 32 }}><h2>条件でえらぶ</h2></div>
            <DogFinder items={dogItems(listings)} />
            <details className="dogf-areas">
              <summary><span>エリアの地図から駅をえらぶ<small>駅ごとのページで、そのまわりのお店をまとめて見られます</small></span></summary>
              <DogAreaMap areas={areas} initial={first.key} />
            </details>
          </>
        );
      })() : (
        <>
          <div className="section-head" style={{ marginTop: 32 }}><h2>駅をえらぶ</h2></div>
          <WorkRouteMap />
        </>
      )}
      {p.slug === "work" ? (
        <>
          <div className="section-head" style={{ marginTop: 48 }}><h2>勉強におすすめのカフェ</h2></div>
          <p className="section-note">営業時間・席数・時間制限の有無・電源で選んだお店を、記事にまとめています。</p>
          <ArticleCards items={studyArticles()} />
          <div className="section-head" style={{ marginTop: 48 }}><h2>Wi-Fi・電源をチェーンごとに</h2></div>
          <ArticleCards items={articles.filter((a) => (a.purpose ?? "work") === "work" && a.slug.endsWith("wifi-power"))} />
        </>
      ) : (
        <>
          <div className="dogrun-divider" id="dogrun">
            <span className="paw" aria-hidden>🐾</span>
            <div>
              <h2>ドッグラン情報</h2>
              <p>ここからはカフェではなく、犬を思いきり走らせられるドッグランの情報です。</p>
            </div>
          </div>
          <DogRunDigest />
          <div className="section-head" style={{ marginTop: 56 }}>
            <h2>犬と行けるお店の記事</h2>
            <Link href={`/articles/${DOG_CLUSTER.pillar}/`}>まとめ記事を見る →</Link>
          </div>
          <ClusterMap cluster={DOG_CLUSTER} heading={false} />
        </>
      )}
      {p.slug === "dog" && (() => {
        const faq = hubDogFaq(listings.filter((l) => l.purposes.includes("dog")));
        const jsonLd = [
          {
            "@context": "https://schema.org", "@type": "ItemList", name: "東京の駅ごとの犬と入れるカフェ",
            itemListElement: stationSlugsFor("dog").map((slug, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/dog/${slug}/`, name: `${stations.find((x) => x.slug === slug)?.name}駅で犬と入れるカフェ` })),
          },
          faqJsonLd(faq),
        ];
        return (
          <>
            <FaqSection title="東京で犬とカフェに行く よくある質問" items={faq} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
          </>
        );
      })()}
    </section>
  );
}
