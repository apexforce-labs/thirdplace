import type { Metadata } from "next";
import Link from "next/link";
import { PET_SHOP_STATIONS, petShopPath, petShopsAt } from "@/data/petShops";
import { stations } from "@/data/stations";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "東京の犬のペット用品店｜駅ごとにフード・おやつ・服が買える店",
  description: "犬を飼っている人向けに、駅の近くで犬のフード・おやつ・服・キャリー・ケア用品が買える店を駅ごとにまとめました。営業時間・場所・犬連れで入れるかを各店の公式ページで確かめています。",
  alternates: { canonical: "/dog-goods/" },
};

export default function DogGoodsHub() {
  const rows = PET_SHOP_STATIONS.map((slug) => ({ st: stations.find((s) => s.slug === slug)!, shops: petShopsAt(slug) }));
  const jsonLd = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "トップ", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "犬と行く", item: `${SITE_URL}/dog/` },
      { "@type": "ListItem", position: 3, name: "犬の用品・フードの店", item: `${SITE_URL}/dog-goods/` },
    ],
  };
  return (
    <div className="wrap section goods-page">
      <nav className="crumbs" aria-label="パンくず"><Link href="/">トップ</Link> / <Link href="/dog/">犬と行く</Link> / 犬の用品・フードの店</nav>
      <header className="goods-hero">
        <p className="goods-kicker">カフェとは別のページです</p>
        <h1>駅で探す 犬の用品・フードの店</h1>
        <p>フードやおやつの買い足し、服やキャリー選びに。駅ごとに、公式ページで確かめた店だけを載せています。</p>
      </header>
      <ul className="goods-hub">
        {rows.map(({ st, shops }) => (
          <li key={st.slug}>
            <Link href={petShopPath(st.slug)}>
              <b>{st.name}駅</b><span>{shops.length}店</span>
              <small>{shops.map((s) => s.name).join("・")}</small>
            </Link>
          </li>
        ))}
      </ul>
      <p className="goods-other"><Link href="/dog/">犬と入れるカフェを駅で探す</Link><Link href="/dogrun/">都立公園のドッグラン</Link></p>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
