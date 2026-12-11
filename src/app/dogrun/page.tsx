import type { Metadata } from "next";
import Link from "next/link";
import { DogRunMap } from "@/components/DogRunMap";
import { DogRunCards } from "@/components/DogRunCards";
import { DOGRUN_COMMON, DOGRUN_SOURCE, dogRuns } from "@/data/dogruns";

export const metadata: Metadata = {
  title: "東京の都立公園ドッグラン12か所｜登録のしかた・犬の体重の区分・駐車場",
  description: "都立12公園のドッグランを地図にまとめました。共通の利用登録のしかた、小型犬・中大型犬エリアの体重の区分、1人で連れて入れる頭数、駐車場を、東京都公園協会の利用規約で確かめて載せています。",
  alternates: { canonical: "/dogrun/" },
};

export default function DogRunPage() {
  return (
    <div className="wrap section dogrun-page">
      <nav className="crumbs" aria-label="パンくず"><Link href="/">トップ</Link> / <Link href="/dog/">犬と行く</Link> / ドッグラン</nav>
      <header className="dogrun-hero">
        <p className="dogrun-kicker">カフェとは別のページです</p>
        <h1>東京の都立公園ドッグラン</h1>
        <p>カフェの前後に犬を走らせられる、都立公園のドッグラン12か所です。どこも同じ登録で使えます。エリアの体重の区分や連れて入れる頭数は公園ごとに違うので、行く前に確かめてください。</p>
      </header>
      <DogRunMap runs={dogRuns.map(({ id, park, lat, lng }) => ({ id, park, lat, lng }))} center={{ lat: 35.69, lng: 139.62 }} />
      <p className="dogrun-mapnote">緑の🐾がドッグランです。押すと下の説明に移ります。</p>
      <section className="dogrun-common" aria-label="12公園共通のルール">
        <h2>はじめに：12公園共通の利用登録</h2>
        <ul>{DOGRUN_COMMON.map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="src">出典：各公園の<a href="https://www.tokyo-park.or.jp/park/toneri/assets/ToneriDogRun_RiyouKiyaku.pdf" target="_blank" rel="noopener noreferrer">ドッグラン利用規約</a>、<a href={DOGRUN_SOURCE.url} target="_blank" rel="noopener noreferrer">{DOGRUN_SOURCE.label}</a>（2026年12月11日に確認）</p>
      </section>
      <h2 className="dogrun-h">12か所のドッグラン</h2>
      <DogRunCards items={dogRuns.map((run) => ({ run }))} />
    </div>
  );
}
