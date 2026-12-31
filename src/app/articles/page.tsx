import type { Metadata } from "next";
import Link from "next/link";
import { articles } from "@/data/articles";
import { CHAIN_CLUSTER, DOG_CLUSTER, NEW_YEAR_CLUSTER, WORK_CLUSTER, type Cluster, clusterOf, clusterSize } from "@/lib/clusters";
import { ClusterMap } from "@/components/ClusterMap";
import { ArticleCards } from "@/components/ArticleCards";
import { holidayActive } from "@/data/holidayHours";
import "@/components/cluster.css";
import { ArticleTabs } from "@/components/ArticleTabs";

export const metadata: Metadata = { title: "読みもの", description: "作業・勉強できるカフェと、犬と行けるお店を、駅ごとにまとめた記事。", alternates: { canonical: "/articles/" } };

/** 記事一覧：テーマ（まとめ記事）ごとに、条件・駅で選べる形で並べる */
export default function Articles() {
  const themes: { id: string; label: string; cluster: Cluster }[] = [
    ...(holidayActive() ? [{ id: "new-year", label: "年末年始", cluster: NEW_YEAR_CLUSTER }] : []),
    { id: "work", label: "作業・勉強", cluster: WORK_CLUSTER },
    { id: "chain", label: "チェーンの電源", cluster: CHAIN_CLUSTER },
    { id: "dog", label: "犬と行く", cluster: DOG_CLUSTER },
  ];
  // どのテーマにも入っていない記事は、最後にカードで出す
  const rest = articles.filter((a) => !clusterOf(a.slug) && !themes.some((t) => t.cluster.groups.some((g) => g.items.some((i) => i.slug === a.slug))));
  return (
    <section className="wrap section art-index">
      <h1 className="art-index-h">読みもの</h1>
      <ArticleTabs />
      <nav className="cl-chips art-index-jump" aria-label="テーマ">
        {themes.map((t) => <Link key={t.id} href={`#${t.id}`} data-side={t.id === "dog" ? "dog" : "work"}>{t.label}<small>{clusterSize(t.cluster)}</small></Link>)}
      </nav>
      {themes.map((t) => {
        const pillar = articles.find((a) => a.slug === t.cluster.pillar);
        return (
          <div key={t.id} id={t.id} className="art-index-theme" data-side={t.id === "dog" ? "dog" : "work"}>
            <h2>{t.cluster.name}</h2>
            {pillar && (
              <Link href={`/articles/${pillar.slug}/`} className="cl-pillar">
                <small>まとめ</small>
                <b>{pillar.title.split("｜")[0]}</b>
                <span>{pillar.title.split("｜")[1] ?? "まとめて見る"} →</span>
              </Link>
            )}
            <ClusterMap cluster={t.cluster} heading={false} />
          </div>
        );
      })}
      {rest.length > 0 && (
        <div className="art-index-theme">
          <h2>そのほかの記事</h2>
          <ArticleCards items={rest} />
        </div>
      )}
    </section>
  );
}
