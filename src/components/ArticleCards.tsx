import Link from "next/link";
import type { Article } from "@/lib/types";

/** 記事カードの一覧（読みもの・目的ページ・トップで共通） */
export function ArticleCards({ items }: { items: Article[] }) {
  return (
    <div className="article-list">
      {items.map((a) => (
        <Link key={a.slug} href={`/articles/${a.slug}/`} className="article-card">
          <h3>{a.title}</h3>
          <p>{a.lead}</p>
          <span className="meta num"><span>{a.publishedAt.replaceAll("-", ".")}</span><span>{a.readMin}分で読めます</span></span>
        </Link>
      ))}
    </div>
  );
}
