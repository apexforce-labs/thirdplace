import type { CSSProperties } from "react";
import Link from "next/link";
import { listings } from "@/data/listings";
import { articles } from "@/data/articles";
import { CupMark } from "@/components/Illustrations";
import { SceneIcon, ShopCard } from "@/components/SceneParts";
import { readyScenes, sceneShops, spread } from "@/lib/scenes";

export default function Home() {
  const scenes = readyScenes();
  const used = new Set<string>();
  const workCount = listings.filter((l) => l.purposes.includes("work")).length;
  const dogCount = listings.filter((l) => l.purposes.includes("dog") && l.dog).length;
  const groups = [
    { key: "work", label: "作業", items: scenes.filter((s) => s.purpose === "work") },
    { key: "dog", label: "犬と", items: scenes.filter((s) => s.purpose === "dog") },
  ];
  return (
    <div className="wrap">
      <section className="scene-hero">
        <p className="hero2-eyebrow"><CupMark size={26} /> 東京の作業カフェと、犬と入れるお店の案内</p>
        <h1>きょうは、<br />どこで<em>過ごそう</em>。</h1>
        <p>やりたいことから選べます。作業できるカフェ{workCount}店と、犬と入れるお店{dogCount}店を、各店の公式情報で確かめて載せています。</p>
        <nav className="scene-tabs" aria-label="シーンからさがす">
          {groups.map((g) => (
            <span key={g.key} style={{ display: "contents" }}>
              <span className="grp" aria-hidden>{g.label}</span>
              {g.items.map((s) => (
                <a key={s.slug} href={`#s-${s.slug}`} className={s.purpose === "dog" ? "dog" : ""}><SceneIcon icon={s.icon} />{s.label}</a>
              ))}
            </span>
          ))}
        </nav>
      </section>

      {scenes.map((s) => {
        const shops = sceneShops(s);
        return (
          <section key={s.slug} id={`s-${s.slug}`} className="scene-row">
            <div className="scene-row-head">
              <h2>{s.title}</h2>
              <Link href={`/scene/${s.slug}/`}>{shops.length}店すべて →</Link>
            </div>
            <p className="scene-row-lead">{s.lead}</p>
            <ul className="shop-scroll">
              {spread(shops, 10, used).map((l) => <li key={l.id}><ShopCard l={l} /></li>)}
            </ul>
          </section>
        );
      })}

      <section className="section">
        <div className="section-head"><h2>駅からさがす</h2></div>
        <div className="home-doors">
          <Link href="/work/" className="home-door" style={{ "--soft": "var(--p-work-soft)", "--c": "var(--p-work)" } as CSSProperties}>
            <b>カフェ作業</b><span>路線図から駅を選ぶ</span><strong>{workCount}<small style={{ fontSize: 12 }}>店</small></strong>
          </Link>
          <Link href="/dog/" className="home-door" style={{ "--soft": "var(--sand)", "--c": "#b8582a" } as CSSProperties}>
            <b>犬と行く</b><span>エリアの地図から選ぶ</span><strong>{dogCount}<small style={{ fontSize: 12 }}>店</small></strong>
          </Link>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>読みもの</h2>
          <Link href="/articles/">すべて見る →</Link>
        </div>
        <div className="article-list">
          {[...articles].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 3).map((a) => (
            <Link key={a.slug} href={`/articles/${a.slug}/`} className="article-card">
              <h3>{a.title}</h3>
              <p>{a.lead}</p>
              <span className="meta"><span>{a.publishedAt.replaceAll("-", ".")}</span><span>{a.readMin}分で読めます</span></span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
