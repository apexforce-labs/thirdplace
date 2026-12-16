import type { Metadata } from "next";
import { FavoritesList, MyActivity } from "@/components/Favorites";

export const metadata: Metadata = {
  title: "保存したお店・履歴",
  alternates: { canonical: "/favorites/" },
  robots: { index: false, follow: true },
};

export default function FavoritesPage() {
  return (
    <div className="wrap">
      <article className="article">
        <h1>保存したお店</h1>
        <p className="lead">保存したお店、最近見たお店、あなたの報告です。どれもこの端末のブラウザにだけ残り、ほかの人には見えません。</p>
        <FavoritesList />
        <MyActivity />
      </article>
    </div>
  );
}
