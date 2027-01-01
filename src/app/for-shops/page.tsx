import type { Metadata } from "next";
import Link from "next/link";
import { ShopForm } from "@/components/SubmitForm";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "お店・運営会社の方へ",
  description: "掲載情報の更新、写真やメニューの追加、掲載プランのご相談はこちらから。掲載は無料です。",
  alternates: { canonical: "/for-shops/" },
};

export default function ForShops() {
  return (
    <div className="wrap">
      <div className="form">
        <h1>お店・運営会社の方へ</h1>
        <p style={{ color: "var(--ink-2)" }}>
          {BRAND.name}は、電源・Wi-Fi・犬の同伴ルールなどを各店の公式情報で確かめて載せている、駅ごとのカフェ案内です。掲載は無料で、お店の方からの申し込みがなくても公式情報をもとに掲載しています。
        </p>
        <h2>できること</h2>
        <ul>
          <li><b>情報の更新（無料）</b>：電源の席数や営業時間、犬の同伴ルールが変わったら教えてください。公式サイトやSNSで確かめてから反映します。</li>
          <li><b>写真・メニューの掲載（無料）</b>：お店からいただいた写真や、公式Instagramの投稿を載せられます。</li>
          <li><b>有料の掲載プラン（準備中）</b>：駅ページでの紹介枠や特集への掲載を準備しています。ご案内を希望される方は下のフォームでお知らせください。</li>
        </ul>
        <Link href="/for-shops/dog/" className="dogshop-cta">
          <b>犬と入れるお店の方へ</b>
          <span>店内OK・テラスのみ・犬の大きさや写真を、専用のフォームで送れます →</span>
        </Link>
        <p className="hint">有料プランでも、電源・Wi-Fi・犬の同伴ルールなどの事実は公式情報のとおりに載せ、評価を変えることはありません。有料の枠には「PR」と表示します（<Link href="/ad-policy/">広告・掲載ポリシー</Link>）。</p>
        <ShopForm />
      </div>
    </div>
  );
}
