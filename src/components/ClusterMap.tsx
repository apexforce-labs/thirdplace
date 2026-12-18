import Link from "next/link";
import { articles } from "@/data/articles";
import { type Cluster, clusterOf, groupCards } from "@/lib/clusters";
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
            <ul className={g.key === "station" || g.key === "ward" ? "cl-cards cl-cards-sm" : "cl-cards"}>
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
  if (!hit?.group) return null;
  const { cluster, group } = hit;
  const pillar = articles.find((a) => a.slug === cluster.pillar);
  const siblings = groupCards(group).filter((c) => c.slug !== slug);
  const others = cluster.groups.filter((g) => g.key !== group.key);
  return (
    <section className="cl-nav" aria-label="同じテーマの記事">
      {siblings.length > 0 && (
        <>
          <h2>{group.label}</h2>
          <ul className="cl-cards">
            {siblings.map((c) => (
              <li key={c.slug}>
                <Link href={`/articles/${c.slug}/`}><b>{c.short}</b>{c.n > 0 && <span className="num">{c.n}<small>店</small></span>}</Link>
              </li>
            ))}
          </ul>
        </>
      )}
      <h2>ほかの選び方</h2>
      <ul className="cl-chips">
        {others.map((g) => {
          const first = groupCards(g)[0];
          return first ? <li key={g.key}><Link href={`/articles/${cluster.pillar}/#cl-${g.key}`}>{g.label}</Link></li> : null;
        })}
      </ul>
      {pillar && (
        <Link href={`/articles/${pillar.slug}/`} className="cl-pillar">
          <small>まとめ</small>
          <b>{cluster.name}をすべて見る</b>
          <span>{pillar.title.split("｜")[0]} →</span>
        </Link>
      )}
    </section>
  );
}
