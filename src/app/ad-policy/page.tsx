import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "広告・掲載ポリシー",
  description: "有料掲載の表示のしかたと、掲載内容の決め方について。",
  alternates: { canonical: "/ad-policy/" },
};

export default function AdPolicy() {
  return (
    <div className="wrap">
      <article className="form prose">
        <h1>広告・掲載ポリシー</h1>
        <p>{BRAND.name}は、お店からの掲載料や、紹介した商品・サービスの成果報酬を運営費にあてます。読む方が広告とそうでないものを見分けられるよう、次のルールを守ります。</p>
        <h2>掲載の基本</h2>
        <ul>
          <li>掲載は無料です。お店からの申し込みがなくても、公式情報で確かめられたお店は掲載します。</li>
          <li>電源・Wi-Fi・時間制限・犬の同伴ルールなどの事実は、お店の公式サイトや公式SNSで確かめたことだけを書き、確認した日付を表示します。</li>
          <li>作業スコアは、運営が現地で確かめた結果だけを載せます。</li>
        </ul>
        <h2>有料掲載</h2>
        <ul>
          <li>掲載料をいただいているお店には、一覧と店舗ページに「PR」と表示します。</li>
          <li>有料掲載でも、事実の記載やスコアは変えません。掲載料を理由に、事実と違う内容や、よく見せる表現を書くことはありません。</li>
          <li>有料掲載で増えるのは、写真やメニューの掲載、駅ページの紹介枠など、見せ方の部分だけです。</li>
        </ul>
        <h2>記事の中の広告</h2>
        <ul>
          <li>企業からの依頼で書いた記事には、冒頭に「PR」と依頼元を表示します。</li>
          <li>記事内に成果報酬型の広告リンク（アフィリエイト）がある場合は、その記事に表示します。</li>
        </ul>
        <h2>ご相談</h2>
        <p>掲載内容の修正や有料掲載のご相談は<Link href="/for-shops/">お店・運営会社の方へ</Link>から、それ以外は<Link href="/contact/">お問い合わせ</Link>からどうぞ。運営者は<Link href="/operator/">運営者情報</Link>をご覧ください。</p>
      </article>
    </div>
  );
}
