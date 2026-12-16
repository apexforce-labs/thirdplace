import type { CSSProperties } from "react";
import Link from "next/link";
import { listings } from "@/data/listings";
import { articles } from "@/data/articles";
import { ArticleCards } from "@/components/ArticleCards";
import { RouteHero } from "@/components/RouteHero";
import { SceneIcon, ShopCard } from "@/components/SceneParts";
import { GROUPS, readyScenes, sceneShops, spread } from "@/lib/scenes";
import { holidayActive } from "@/data/holidayHours";

export default function Home() {
  const scenes = readyScenes();
  const used = new Set<string>();
  const workCount = listings.filter((l) => l.purposes.includes("work")).length;
  const dogCount = listings.filter((l) => l.purposes.includes("dog") && l.dog).length;
  const groups = GROUPS.map((g) => ({ ...g, items: scenes.filter((s) => s.group === g.key) })).filter((g) => g.items.length);
  return (
    <>
    <RouteHero workCount={workCount} dogCount={dogCount} />
    <div className="wrap">
      {holidayActive() && (
        <aside className="season-strip" aria-label="年末年始のおしらせ">
          <b>年末年始（12/29〜1/3）に出かける前に</b>
          <Link href="/articles/new-year-cafe-hours-tokyo/">元日に開いているカフェ・休む店 →</Link>
          <Link href="/articles/renoir-new-year-hours/">ルノアールは元日も多くの店が営業 →</Link>
          <Link href="/articles/winter-break-study-cafe-tokyo/">冬休みの受験勉強に使えるカフェ →</Link>
        </aside>
      )}
      <nav className="scene-tabs" aria-label="目的からさがす">
        {groups.map((g) => (
          <a key={g.key} href={`#g-${g.key}`} className={g.key === "dog" ? "dog" : ""}><SceneIcon icon={g.icon} />{g.label}</a>
        ))}
      </nav>

      {groups.map((g) => (
        <section key={g.key} id={`g-${g.key}`} className="scene-group">
          <div className="scene-group-head">
            <h2><SceneIcon icon={g.icon} />{g.label}<small>{g.title}</small></h2>
            {g.hub && <Link href={g.hub}>駅から選ぶ →</Link>}
          </div>
          <nav className="scene-subs" aria-label={`${g.label}の小分類`}>
            {g.items.map((s) => <a key={s.slug} href={`#s-${s.slug}`}>{s.label}</a>)}
          </nav>
          {g.items.map((s) => {
            const shops = sceneShops(s);
            return (
              <div key={s.slug} id={`s-${s.slug}`} className="scene-row">
                <div className="scene-row-head">
                  <h3>{s.title}</h3>
                  <Link href={`/scene/${s.slug}/`}>{shops.length}店すべて →</Link>
                </div>
                <p className="scene-row-lead">{s.lead}</p>
                <ul className="shop-scroll">
                  {spread(shops, 10, used).map((l) => <li key={l.id}><ShopCard l={l} /></li>)}
                </ul>
              </div>
            );
          })}
        </section>
      ))}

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
        <h3 className="sub-head">作業・勉強</h3>
        <ArticleCards items={[...articles].filter((a) => (a.purpose ?? "work") === "work").sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 3)} />
        <h3 className="sub-head">犬と行く</h3>
        <ArticleCards items={[...articles].filter((a) => a.purpose === "dog").sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 3)} />
      </section>
    </div>
    </>
  );
}
