import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DogRunMap } from "@/components/DogRunMap";
import { DogRunCards } from "@/components/DogRunCards";
import { FaqSection, faqJsonLd } from "@/components/FaqSection";
import { DOGRUN_REGIONS, DOGRUN_SOURCE, DOGRUN_STEPS, dogRunById, dogRunPath, dogRuns } from "@/data/dogruns";
import { dogCafesNear, dogRunFaq, dogStationsNear } from "@/lib/dogrunFaq";
import { DOG_WHERE } from "@/lib/dog";
import { SITE_URL } from "@/lib/site";

type Params = Promise<{ id: string }>;
export const dynamicParams = false;
export function generateStaticParams() {
  return dogRuns.map((r) => ({ id: r.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const r = dogRunById((await params).id);
  if (!r) return {};
  const zones = r.zones.map((z) => `${z.label}${z.rule}`).join("・");
  return {
    title: `${r.park}のドッグラン｜登録のしかた・体重の区分・駐車場・近くの犬OKカフェ`,
    description: `${r.park}（${r.address.replace(/ほか.*$|（.*）/g, "")}）のドッグラン。${r.registration.required ? "利用には都立12公園共通の事前登録（WEB申請）が必要。" : ""}エリアは${zones}、1人${r.perPerson}。利用時間・駐車場・行き方と近くの犬と入れるカフェを、東京都公園協会の利用規約で確かめてまとめました。`,
    alternates: { canonical: dogRunPath(r.id) },
  };
}

export default async function DogRunParkPage({ params }: { params: Params }) {
  const r = dogRunById((await params).id);
  if (!r) notFound();
  const region = DOGRUN_REGIONS.find((g) => g.key === r.region)!;
  const faq = dogRunFaq(r);
  const cafes = dogCafesNear(r).slice(0, 6);
  const nearStations = dogStationsNear(r).slice(0, 4);
  const others = dogRuns.filter((x) => x.id !== r.id);
  const sameRegion = others.filter((x) => x.region === r.region);
  const url = `${SITE_URL}${dogRunPath(r.id)}`;
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "トップ", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "犬と行く", item: `${SITE_URL}/dog/` },
        { "@type": "ListItem", position: 3, name: "ドッグラン", item: `${SITE_URL}/dogrun/` },
        { "@type": "ListItem", position: 4, name: r.park, item: url },
      ],
    },
    {
      "@context": "https://schema.org", "@type": "Park",
      name: `${r.park} ドッグラン`, url,
      address: { "@type": "PostalAddress", addressRegion: "東京都", streetAddress: r.address, addressCountry: "JP" },
      geo: { "@type": "GeoCoordinates", latitude: r.lat, longitude: r.lng },
      amenityFeature: [
        { "@type": "LocationFeatureSpecification", name: "駐車場", value: true },
        ...r.zones.map((z) => ({ "@type": "LocationFeatureSpecification", name: `${z.label}エリア（${z.rule}）`, value: true })),
      ],
      sameAs: r.url,
    },
    faqJsonLd(faq),
  ];
  return (
    <div className="wrap section dogrun-page">
      <nav className="crumbs" aria-label="パンくず">
        <Link href="/">トップ</Link> / <Link href="/dog/">犬と行く</Link> / <Link href="/dogrun/">ドッグラン</Link> / {r.park}
      </nav>
      <header className="dogrun-hero">
        <p className="dogrun-kicker">{region.name.replace(/（.*）/, "")}の都立公園</p>
        <h1>{r.park}のドッグラン</h1>
        <p>{r.registration.required ? "使う前に、都立12公園共通の利用登録（WEB申請）が必要です。" : ""}エリアの体重の区分、1人で連れて入れる頭数、駐車場と行き方を、東京都公園協会の利用規約で確かめて載せています。</p>
        <div className="dogrun-stats">
          {r.zones.map((z) => <span key={z.label}>{z.label} {z.rule}</span>)}
          <span>1人 {r.perPerson}</span>
        </div>
      </header>

      <DogRunMap
        runs={[{ id: r.id, park: r.park, lat: r.lat, lng: r.lng }]}
        stations={nearStations.slice(0, 2).map(({ s }) => ({ name: s.name, lat: s.lat, lng: s.lng }))}
        center={r}
        zoom={14}
      />

      <section className="dogrun-region" aria-label={`${r.park}のドッグランの基本情報`} style={{ marginTop: 20 }}>
        <h2>基本情報</h2>
        <DogRunCards items={[{ run: r }]} link={false} />
      </section>

      <section className="dogrun-steps" aria-label="利用登録の流れ">
        <h2>使う前に：登録の流れ（都立12公園共通）</h2>
        <ol>
          {DOGRUN_STEPS.map((s) => (
            <li key={s.n}><span className="num">{s.n}</span><b>{s.title}</b><p>{s.body}</p></li>
          ))}
        </ol>
        <p className="src">ヒート中のメス、噛み癖のある犬、病気や外部寄生虫のある犬、生後4か月未満の犬は入れません。出典：<a href={r.rulesUrl} target="_blank" rel="noopener noreferrer">{r.park} ドッグラン利用規約（PDF）</a>、<a href={DOGRUN_SOURCE.url} target="_blank" rel="noopener noreferrer">{DOGRUN_SOURCE.label}</a>（2026年12月11日に確認）</p>
      </section>

      <section className="dogrun-region" aria-label={`${r.park}の近くの犬と入れるカフェ`}>
        <h2>近くの犬と入れるカフェ<small>{cafes.length ? `直線3km以内 ${cafes.length}店` : ""}</small></h2>
        {cafes.length ? (
          <>
            <p className="lead">ドッグランで遊んだあとに寄れる、犬連れOKのお店です。犬と座れる席はお店の情報で確かめています。</p>
            <ul className="dogrun-cafes">
              {cafes.map(({ l, km }) => (
                <li key={l.id}>
                  <Link href={`/place/${l.id}/`}>
                    <b>{l.name}</b>
                    <span>{DOG_WHERE[l.dog!.where]}{l.dog!.menu ? "・犬用メニューあり" : ""}{l.dog!.parking === "own" ? "・駐車場あり" : ""}</span>
                    <small>ドッグランから約{km.toFixed(1)}km</small>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="lead">ドッグランから直線3km以内には、いま載せている犬連れOKのお店はありません。</p>
        )}
        {nearStations.length > 0 && (
          <p className="dogrun-near-st">
            近くの駅で探す：
            {nearStations.map(({ s }) => <Link key={s.slug} href={`/dog/${s.slug}/`}>{s.name}駅で犬と入れるカフェ</Link>)}
          </p>
        )}
      </section>

      <FaqSection title={`${r.park}のドッグラン よくある質問`} items={faq} />

      <nav className="other-stations" aria-label="ほかの都立公園のドッグラン" style={{ marginTop: 32 }}>
        <h2>ほかの都立公園のドッグラン</h2>
        <ul>
          {[...sameRegion, ...others.filter((x) => x.region !== r.region)].map((x) => (
            <li key={x.id}><Link href={dogRunPath(x.id)}>{x.park}</Link></li>
          ))}
        </ul>
      </nav>
      <p><Link className="dogrun-more" href="/dogrun/">都立公園のドッグラン12か所を地図で見る</Link></p>
      <Link className="run-banner" href="/dogrun/indoor/"><i aria-hidden>🏠</i><span><b>雨の日は室内ドッグランへ</b><small>東京の6か所・料金と犬の大きさの条件</small></span></Link>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
