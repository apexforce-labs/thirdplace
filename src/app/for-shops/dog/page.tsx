import type { Metadata } from "next";
import Link from "next/link";
import { DogShopForm } from "@/components/SubmitForm";
import { listings } from "@/data/listings";
import { stationBySlug } from "@/data/stations";

export const metadata: Metadata = {
  title: "犬OKのお店の方へ：犬の条件・写真の更新",
  description: "犬と入れるお店の方が、店内・テラスの可否、犬の大きさ、お願いしていること、写真を送れる窓口です。掲載は無料です。",
  alternates: { canonical: "/for-shops/dog/" },
};

export default function ForDogShops() {
  const shops = listings
    .filter((l) => l.purposes.includes("dog") && l.dog)
    .map((l) => ({ id: l.id, name: l.name, station: `${stationBySlug(l.station)?.name ?? ""}駅` }))
    .sort((a, b) => a.name.localeCompare(b.name, "ja"));
  return (
    <div className="wrap">
      <div className="form">
        <nav className="crumbs" aria-label="パンくず"><Link href="/">トップ</Link><span>/</span><Link href="/for-shops/">お店の方へ</Link><span>/</span><span>犬OKのお店</span></nav>
        <h1>犬OKのお店の方へ</h1>
        <p style={{ color: "var(--ink-2)" }}>
          犬連れのお客さまは、出かける前に「店内に入れるか」「大型犬は大丈夫か」を確かめています。お店の方から教えていただいた条件と写真を、お店のページにそのまま反映します。掲載は無料です。
        </p>
        <ul className="dogshop-points">
          <li><b>すぐ伝わる</b>店内OK・テラスのみ・大きさの条件が、駅の一覧と検索の絞り込みにも出ます。</li>
          <li><b>写真を載せられる</b>お店の権利がある写真や公式Instagramの投稿を、お店のページに載せます。</li>
          <li><b>公式情報と照らし合わせます</b>いただいた内容は公式サイトやSNSと確かめてから反映し、評価を変えることはありません。</li>
        </ul>
        <DogShopForm shops={shops} />
      </div>
    </div>
  );
}
