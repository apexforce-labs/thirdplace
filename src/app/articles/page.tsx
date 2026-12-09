import type { Metadata } from "next";
import { articles } from "@/data/articles";
import { ArticleCards } from "@/components/ArticleCards";

export const metadata: Metadata = { title: "読みもの", description: "作業・勉強できるカフェと、犬と行けるお店を、駅ごとにまとめた記事。", alternates: { canonical: "/articles/" } };

export default function Articles() {
  const work = articles.filter((a) => (a.purpose ?? "work") === "work");
  const dog = articles.filter((a) => a.purpose === "dog");
  return (
    <section className="wrap section">
      <div className="section-head"><h2 id="work">作業・勉強できるカフェの記事</h2></div>
      <ArticleCards items={work} />
      <div className="section-head" style={{ marginTop: 48 }}><h2 id="dog">犬と行けるお店の記事</h2></div>
      <ArticleCards items={dog} />
    </section>
  );
}
