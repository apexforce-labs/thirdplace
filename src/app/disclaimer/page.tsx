import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = { title: "免責事項", alternates: { canonical: "/disclaimer/" } };

export default function Disclaimer() {
  return (
    <div className="wrap">
      <article className="article">
        <h1>免責事項</h1>

        <h2>掲載情報について</h2>
        <p>{BRAND.name}（以下「当サイト」）に載せているお店の情報は、各ページに書いた確認日の時点で、お店や運営会社が公式に出している情報をもとにしています。正確さには気をつけていますが、内容の正しさや新しさを保証するものではありません。営業時間、設備、犬連れのルールなどは変わることがあるので、お出かけ前に各店の公式情報をご確認ください。</p>

        <h2>損害について</h2>
        <p>当サイトの情報を使ったことで生じた損害やトラブルについて、運営者は責任を負いかねます。</p>

        <h2>外部サイトへのリンク</h2>
        <p>当サイトからリンクしている外部サイトの内容については、それぞれのサイトの運営者が責任を持ちます。リンク先で起きたことについて、運営者は責任を負いかねます。</p>

        <h2>著作権</h2>
        <p>当サイトの文章・イラスト・デザインの著作権は運営者にあります。地図データは © OpenStreetMap contributors、人物イラストは Open Peeps by Pablo Stanley（CC0）を使っています。</p>

        <h2>情報の誤りに気づいたら</h2>
        <p>閉店や内容の変更に気づいたら、<Link href="/submit/">情報を送る</Link>から教えてください。確認してから直します。</p>

        <p className="muted">制定日：2026年12月8日</p>
      </article>
    </div>
  );
}
