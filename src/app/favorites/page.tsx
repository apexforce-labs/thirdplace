import type { Metadata } from "next";
import { FavoritesList } from "@/components/Favorites";

export const metadata: Metadata = {
  title: "保存したお店",
  alternates: { canonical: "/favorites/" },
  robots: { index: false, follow: true },
};

export default function FavoritesPage() {
  return (
    <div className="wrap">
      <article className="article">
        <h1>保存したお店</h1>
        <p className="lead">お店のページで保存したお店です。この端末のブラウザにだけ残り、ほかの人には見えません。</p>
        <FavoritesList />
      </article>
    </div>
  );
}
