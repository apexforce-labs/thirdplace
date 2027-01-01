import Link from "next/link";
import { listings } from "@/data/listings";
import { articles } from "@/data/articles";
import { ArticleCards } from "@/components/ArticleCards";
import { Illo } from "@/components/Illo";
import { DogPlaceChips } from "@/components/HomeThemes";
import { SeasonBox, Shelves } from "@/components/Situations";
import { DOG_CLUSTER, clusterSize } from "@/lib/clusters";
import { HomeMyStation } from "@/components/MyStation";
import { stationOptions } from "@/lib/stationOptions";

const latest = (purpose: "work" | "dog", n: number) =>
  [...articles].filter((a) => (a.purpose ?? "work") === purpose).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, n);

/*
  トップ：駅×目的のヒーローのあとは、いまの時期の枠と、状況の棚（src/lib/situations.ts）だけを並べる。
  犬はトピッククラスターの子記事・区と駅の記事・まとめ記事へ直接リンクする
*/
export default function Home() {
  const workCount = listings.filter((l) => l.purposes.includes("work")).length;
  const dogCount = listings.filter((l) => l.purposes.includes("dog") && l.dog).length;
  return (
    <div className="pop">
    <div className="wrap">
      <p className="pop-eyebrow">TOKYO CAFE GUIDE<span>東京の作業カフェ{workCount}店と犬と入れるお店{dogCount}店を、駅ごとに公式情報で確認</span></p>
      <h1 className="pop-h1">今日は<span className="pop-mk">どっち</span>で<br />カフェに行く？</h1>
      <div className="pop-doors">
        <Link href="/work/" className="pop-door is-work">
          <span className="pop-door-art"><Illo name="work-door" alt="カフェでノートパソコンを使って作業する人" /><span className="pop-sticker">WORK</span></span>
          <span className="pop-door-bd"><b>作業する<small>電源・Wi-Fi・席・営業時間</small></b><span className="pop-door-n num">{workCount}<small>店</small></span><span className="pop-go" aria-hidden>→</span></span>
        </Link>
        <Link href="/dog/" className="pop-door is-dog">
          <span className="pop-door-art"><Illo name="dog-door" alt="カフェのテラスで犬と過ごす人" /><span className="pop-sticker">WITH DOG</span></span>
          <span className="pop-door-bd"><b>犬と行く<small>店内OK・テラス・大型犬</small></b><span className="pop-door-n num">{dogCount}<small>店</small></span><span className="pop-go" aria-hidden>→</span></span>
        </Link>
      </div>
      <HomeMyStation options={{ work: stationOptions("work"), dog: stationOptions("dog") }} />
      <SeasonBox />

      <section className="scene-group" id="g-work">
        <div className="scene-group-head home-th-head">
          <h2>カフェ作業<small>状況で選ぶ</small></h2>
          <Link href="/work/">路線図・駅から →</Link>
        </div>
        <Shelves side="work" />
      </section>

      <section className="scene-group" id="g-dog">
        <div className="scene-group-head home-th-head">
          <h2>犬と行く<small>状況で選ぶ</small></h2>
          <Link href="/dog/">地図・駅から →</Link>
        </div>
        <Shelves side="dog" />
        <h3 className="sub-head">区・駅から選ぶ</h3>
        <DogPlaceChips />
        <Link href={`/articles/${DOG_CLUSTER.pillar}/`} className="cl-pillar home-pillar">
          <small>まとめ・{clusterSize(DOG_CLUSTER)}本の記事</small>
          <b>東京のドッグカフェを条件・場所からすべて見る</b>
          <span>大きさ・席・天気・時間・区・駅で整理 →</span>
        </Link>
      </section>

      <section className="scene-group">
        <div className="scene-group-head home-th-head">
          <h2>新しい記事</h2>
          <Link href="/articles/">すべて見る →</Link>
        </div>
        <ArticleCards items={[...latest("dog", 2), ...latest("work", 1)]} />
      </section>
    </div>
    </div>
  );
}
