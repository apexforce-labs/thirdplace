import type { Metadata } from "next";
import Link from "next/link";
import { DogRunMap } from "@/components/DogRunMap";
import { DogRunCards } from "@/components/DogRunCards";
import { FaqSection, faqJsonLd } from "@/components/FaqSection";
import { dogRunHubFaq } from "@/lib/dogrunFaq";
import { SITE_URL } from "@/lib/site";
import { DOGRUN_REGIONS, DOGRUN_SOURCE, DOGRUN_STEPS as STEPS, dogRunPath, dogRuns } from "@/data/dogruns";

export const metadata: Metadata = {
  title: "東京のドッグラン｜都立公園12か所の場所・登録のしかた・体重の区分・駐車場",
  description: "都立12公園のドッグランを地域ごとに地図でまとめました。共通の利用登録のしかた、小型犬・中大型犬エリアの体重の区分、1人で連れて入れる頭数、駐車場を、東京都公園協会の利用規約で確かめて載せています。",
  alternates: { canonical: "/dogrun/" },
};


export default function DogRunPage() {
  const faq = dogRunHubFaq();
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "トップ", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "犬と行く", item: `${SITE_URL}/dog/` },
        { "@type": "ListItem", position: 3, name: "ドッグラン", item: `${SITE_URL}/dogrun/` },
      ],
    },
    {
      "@context": "https://schema.org", "@type": "ItemList", name: "東京の都立公園のドッグラン",
      numberOfItems: dogRuns.length,
      itemListElement: dogRuns.map((r, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}${dogRunPath(r.id)}`, name: `${r.park} ドッグラン` })),
    },
    faqJsonLd(faq),
  ];
  return (
    <div className="wrap section dogrun-page">
      <nav className="crumbs" aria-label="パンくず"><Link href="/">トップ</Link> / <Link href="/dog/">犬と行く</Link> / ドッグラン</nav>
      <header className="dogrun-hero">
        <p className="dogrun-kicker">カフェとは別のページです</p>
        <h1>東京の都立公園ドッグラン</h1>
        <p>カフェの前後に犬を走らせられる、都立公園のドッグラン12か所。1回の登録で全部使えます。</p>
        <div className="dogrun-stats">
          <span><b>12</b>か所</span><span><b>4</b>地域</span><span><b>12</b>か所とも駐車場あり</span>
        </div>
      </header>
      <Link className="run-banner" href="/dogrun/indoor/"><i aria-hidden>🏠</i><span><b>雨・寒い日は室内ドッグラン</b><small>都立公園の登録なしで使える6か所・中大型犬OKの所も</small></span></Link>

      <DogRunMap runs={dogRuns.map(({ id, park, lat, lng }) => ({ id, park, lat, lng }))} center={{ lat: 35.69, lng: 139.62 }} />

      <nav className="dogrun-regionnav" aria-label="地域でえらぶ">
        {DOGRUN_REGIONS.map((g) => (
          <a key={g.key} href={`#region-${g.key}`}>{g.name.replace(/（.*）/, "")}<small>{dogRuns.filter((r) => r.region === g.key).length}</small></a>
        ))}
      </nav>

      <section className="dogrun-steps" aria-label="利用登録の流れ">
        <h2>使う前に：登録の流れ（12公園共通）</h2>
        <ol>
          {STEPS.map((s) => (
            <li key={s.n}><span className="num">{s.n}</span><b>{s.title}</b><p>{s.body}</p></li>
          ))}
        </ol>
        <p className="src">ヒート中のメス、噛み癖のある犬、病気や外部寄生虫のある犬、生後4か月未満の犬は入れません。出典：各公園のドッグラン利用規約、<a href={DOGRUN_SOURCE.url} target="_blank" rel="noopener noreferrer">{DOGRUN_SOURCE.label}</a>（2026年12月11日に確認）</p>
      </section>

      {DOGRUN_REGIONS.map((g) => {
        const runs = dogRuns.filter((r) => r.region === g.key);
        return (
          <section key={g.key} id={`region-${g.key}`} className="dogrun-region" aria-label={g.name}>
            <h2>{g.name}<small>{runs.length}か所</small></h2>
            <p className="lead">{g.lead}</p>
            <DogRunCards items={runs.map((run) => ({ run }))} />
          </section>
        );
      })}
      <FaqSection title="東京の都立公園ドッグラン よくある質問" items={faq} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
