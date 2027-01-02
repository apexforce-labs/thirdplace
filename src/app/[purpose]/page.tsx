import Link from "next/link";
import { PET_SHOP_STATIONS, petShopPath, petShopsAt } from "@/data/petShops";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { purposeBySlug, readyPurposes } from "@/lib/purposes";
import { WorkRouteMap } from "@/components/WorkRouteMap";
import { DogRunDigest } from "@/components/DogRunDigest";
import { MALL_HOW, dogMalls } from "@/data/dogMalls";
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
import { ArticleCards } from "@/components/ArticleCards";
import { articles, studyArticles } from "@/data/articles";
import { StationPicks } from "@/components/StationPicks";
import { picksFor } from "@/lib/topPicks";
import { Illo } from "@/components/Illo";

/** 駅のボタンに出す駅：店の多い順。作業は渋谷から始める */
function pickStations(purpose: "work" | "dog", n: number) {
  const shops = (slug: string) => listingsByStation(slug, purpose).filter((l) => purpose === "work" || l.dog);
  // 犬は店内OKの店が多い駅から（最初の駅で条件のはっきりした店が並ぶように）
  const key = (slug: string) => purpose === "dog" ? shops(slug).filter((l) => l.dog!.where === "inside").length * 100 + shops(slug).length : shops(slug).length;
  const list = stationSlugsFor(purpose).map((slug) => ({ slug, name: stations.find((x) => x.slug === slug)!.name, n: shops(slug).length, k: key(slug) })).sort((a, b) => b.k - a.k).map(({ k: _k, ...x }) => x);
  const head = purpose === "work" ? list.find((x) => x.slug === "shibuya") : undefined;
  return (head ? [head, ...list.filter((x) => x !== head)] : list).slice(0, n);
}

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
    <div className="pop">
    <section className="wrap section pop-sec">
      {(() => {
        const purpose = p.slug === "dog" ? "dog" : "work";
        const sts = pickStations(purpose, purpose === "dog" ? 8 : 10);
        const n = purpose === "dog" ? dogItems(listings).length : listings.filter((l) => l.purposes.includes("work")).length;
        return (
          <>
            <p className={`pop-eyebrow is-${purpose}`}>{purpose === "dog" ? "WITH DOG" : "WORK"}<span>{purpose === "dog" ? `犬と行く・${n}店` : `カフェ作業・${n}店`}</span></p>
            <h1 className="pop-h1 pop-h1-sm">{p.slug === "dog" ? "東京で犬と入れるカフェ" : "東京で作業できるカフェ"}</h1>
            <p className="pop-lead">
              {p.slug === "dog"
                ? `${n}店を、駅・犬の大きさ・席・犬用メニューで選べます。お店が公式に出している犬連れのルールだけを載せています。`
                : `${p.lead}電源・Wi-Fi・席数・営業時間を公式情報で確かめたお店を載せています。`}
            </p>
            <StationPicks purpose={purpose} stations={sts} initial={picksFor(sts[0].slug, purpose)} />
            <Illo name={purpose === "dog" ? "street-dog" : "street-work"} className="pop-street" />
          </>
        );
      })()}
      {p.slug === "dog" ? (() => {
        const areas = dogAreas();
        const first = [...areas].sort((a, b) => b.total - a.total)[0];
        return (
          <>
            <div className="section-head" style={{ marginTop: 32 }} id="find"><h2>条件でえらぶ</h2></div>
            <DogFinder items={dogItems(listings)} />
            <details className="dogf-areas">
              <summary><span>エリアの地図から駅をえらぶ<small>駅ごとのページで、そのまわりのお店をまとめて見られます</small></span></summary>
              <DogAreaMap areas={areas} initial={first.key} />
            </details>
          </>
        );
      })() : (
        <>
          <div className="section-head" style={{ marginTop: 32 }} id="stations"><h2>駅をえらぶ</h2></div>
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
          <section className="goods-strip" aria-label="犬の用品・フードの店">
            <span className="goods-kicker">カフェとは別の情報</span>
            <h2>駅で探す 犬の用品・フードの店</h2>
            <ul>
              {PET_SHOP_STATIONS.map((slug) => {
                const st = stations.find((s) => s.slug === slug)!;
                return <li key={slug}><Link href={petShopPath(slug)}><b>{st.name}駅</b><span>{petShopsAt(slug).length}店・フード、おやつ、服、キャリー</span></Link></li>;
              })}
            </ul>
          </section>
          <section className="goods-strip mall-strip" aria-label="犬と入れるショッピングモール">
            <span className="goods-kicker">冬・雨の日に</span>
            <h2>犬と入れるショッピングモール</h2>
            <ul>
              {["grandberry-park", "yokohama-bay-quarter", "mop-tama-minamiosawa", "lalaport-toyosu"].map((id) => dogMalls.find((x) => x.id === id)!).map((m) => (
                <li key={m.id}><Link href={`/dog-mall/#mall-${m.id}`}><b>{m.name}</b><span>{MALL_HOW[m.how].label}・{m.area}</span></Link></li>
              ))}
            </ul>
            <Link className="goods-more" href="/dog-mall/">7か所の犬連れのルールを見る（歩いてOK・カートならOK）</Link>
          </section>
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
    </div>
  );
}
