import Link from "next/link";
import { articles } from "@/data/articles";
import { type Cluster, clusterOf, groupCards } from "@/lib/clusters";
import { stationBySlug } from "@/data/stations";
import { NextLink, NextView } from "./NextTrack";
import "./cluster.css";

/** まとめ記事・/dog/・トップに出す「テーマ別の記事の地図」。グループごとに子記事をカードで並べる */
export function ClusterMap({ cluster, current, heading = true }: { cluster: Cluster; current?: string; heading?: boolean }) {
  return (
    <section className="cl-map" aria-label={`${cluster.name}の記事`}>
      {heading && <h2 className="cl-map-h">条件・場所から選ぶ</h2>}
      {cluster.groups.map((g) => {
        const cards = groupCards(g);
        if (!cards.length) return null;
        return (
          <div key={g.key} id={`cl-${g.key}`} className="cl-group">
            <h3>{g.label}<small>{cards.length}本</small></h3>
            <ul className={g.key === "station" || g.key === "ward" || g.key === "brand" || g.items.length > 8 ? "cl-cards cl-cards-sm" : "cl-cards"}>
              {cards.map((c) => (
                <li key={c.slug}>
                  <Link href={`/articles/${c.slug}/`} aria-current={c.slug === current ? "page" : undefined}>
                    <b>{c.short}</b>
                    {c.n > 0 && <span className="num">{c.n}<small>店</small></span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}

/** 子記事のページ下：まとめ記事へ戻る導線と、同じグループの記事・ほかの選び方 */
export function ClusterNav({ slug }: { slug: string }) {
  const hit = clusterOf(slug);
  if (!hit?.group || hit.cluster.nav === false) return null;
  const { cluster, group } = hit;
  const pillar = articles.find((a) => a.slug === cluster.pillar);
  let siblings = groupCards(group).filter((c) => c.slug !== slug);
  // 駅の記事どうしは、近い駅から並べる（次に行きやすい駅を先に）
  const here = stationBySlug(articles.find((a) => a.slug === slug)?.station ?? "");
  const nearStations = group.key === "station" && !!here;
  if (nearStations) {
    const dist = (s: string) => {
      const st = stationBySlug(articles.find((a) => a.slug === s)?.station ?? "");
      return st ? (st.lat - here.lat) ** 2 + ((st.lng - here.lng) * 0.81) ** 2 : 99;
    };
    siblings = [...siblings].sort((x, y) => dist(x.slug) - dist(y.slug)).slice(0, 6);
  }
  const others = cluster.groups.filter((g) => g.key !== group.key);
  return (
    <NextView className="cl-nav" label="同じテーマの記事" where="article_cluster" from={slug}>
      {siblings.length > 0 && (
        <>
          <h2>{nearStations ? "近くの駅で探す" : group.label}</h2>
          <ul className={siblings.length > 6 ? "cl-cards cl-cards-sm" : "cl-cards"}>
            {siblings.map((c, i) => (
              <li key={c.slug}>
                <NextLink href={`/articles/${c.slug}/`} where="article_cluster" from={slug} axis={group.key} pos={i + 1}><b>{c.short}</b>{c.n > 0 && <span className="num">{c.n}<small>店</small></span>}</NextLink>
              </li>
            ))}
          </ul>
        </>
      )}
      {nearStations && <p className="cl-more"><NextLink href={`/articles/${cluster.pillar}/#cl-${group.key}`} where="article_cluster" from={slug} axis="more" pos={1}>ほかの駅もすべて見る →</NextLink></p>}
      <h2>ほかの選び方</h2>
      <ul className="cl-chips">
        {others.map((g, i) => {
          const first = groupCards(g)[0];
          return first ? <li key={g.key}><NextLink href={`/articles/${cluster.pillar}/#cl-${g.key}`} where="article_cluster" from={slug} axis={`other_${g.key}`} pos={i + 1}>{g.label}</NextLink></li> : null;
        })}
      </ul>
      {pillar && (
        <NextLink href={`/articles/${pillar.slug}/`} className="cl-pillar" where="article_cluster" from={slug} axis="pillar" pos={1}>
          <small>まとめ</small>
          <b>{cluster.name}をすべて見る</b>
          <span>{pillar.title.split("｜")[0]} →</span>
        </NextLink>
      )}
    </NextView>
  );
}
