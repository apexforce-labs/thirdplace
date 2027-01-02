import type { Metadata } from "next";
import Link from "next/link";
import { DOG_MALL_CHECKED, dogMalls } from "@/data/dogMalls";
import { DogMallFinder } from "@/components/DogMallFinder";
import { faqJsonLd } from "@/components/FaqSection";
import { SITE_URL } from "@/lib/site";

const TITLE = "東京で犬と入れるショッピングモール7選｜歩かせてOK・カートならOKの違い";
const DESC = "犬連れで行けるショッピングモールを、東京と横浜の7か所にしぼりました。床を歩かせて入れる店があるか、カート・キャリーが要るか、食事はどこでできるかを、各施設の公式のペットのルールで確かめています。冬や雨の日の犬とのお出かけに。";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/dog-mall/" },
  openGraph: { title: TITLE, description: DESC, url: "/dog-mall/", type: "article" },
};

const md = (d: string) => `${Number(d.slice(5, 7))}月${Number(d.slice(8, 10))}日`;

const FAQ = [
  { q: "ペットカートがないと犬とショッピングモールに入れない？", a: "施設によります。南町田グランベリーパークと横浜ベイクォーターは、リードで歩いて入れる店があります。三井アウトレットパーク多摩南大沢は、キャリーに入れるか抱っこで店に入れます。ららぽーと横浜と二子玉川ライズは、カートやケースに入れるのが前提です。カートを持っていないなら、横浜ベイクォーター2階のPET-SPAで有料で借りられます。" },
  { q: "大型犬でも入れるショッピングモールは？", a: "公式の案内で大きさの制限がはっきり書かれているのは、ららぽーと横浜（中型犬・大型犬は入館不可）です。南町田グランベリーパークと横浜ベイクォーターは、リードでOKの店なら大きさの制限は書かれていません。屋外のアウトレットは通路をリードで歩けますが、店に入るにはキャリーか抱っこが要るので、大型犬は店の外で待つことになります。" },
  { q: "犬と一緒にごはんを食べられる？", a: "どの施設も、飲食店の店内はほとんどが犬連れ不可です。食べられるのはテラス席で、多摩南大沢は「Butter」「PIZZERIA 1830」のテラス席、ららぽーと豊洲はスターバックスなどのテラス席と、店内も犬OKのドッグカフェ「レドゥブルー」があります。" },
  { q: "雨の日に犬と行くならどこ？", a: "屋根のある館内を犬と回れるのは、横浜ベイクォーター（館内をリードで歩ける所が多い）と二子玉川ライズ（ケースに全身を入れる）です。南町田グランベリーパークやアウトレットは屋外の通路が多いので、雨の日は濡れます。" },
  { q: "犬を預けて買い物できる？", a: "南町田グランベリーパークのドッグ&キャットジョーカー（犬のみ）と、横浜ベイクォーター2階のPET-SPAで一時預かりがあります（どちらも有料）。三井アウトレットパークの多摩南大沢と横浜ベイサイドには預かり所はありません。" },
];

const MORE = [
  { href: "/dog/", icon: "☕", label: "犬と入れるカフェ", sub: "駅・区から探す" },
  { href: "/articles/dog-lunch-tokyo/", icon: "🍝", label: "犬連れでランチ", sub: "レストラン・カフェ" },
  { href: "/dogrun/indoor/", icon: "🏠", label: "室内ドッグラン", sub: "雨・寒い日に走らせる" },
  { href: "/dogrun/", icon: "🐾", label: "都立公園のドッグラン", sub: "12か所・登録のしかた" },
  { href: "/dog-goods/", icon: "🦴", label: "犬の用品・フードの店", sub: "駅ごとに" },
  { href: "/articles/large-dog-cafe-tokyo/", icon: "🐕‍🦺", label: "大型犬と店内に入れる店", sub: "13店" },
  { href: "/articles/dog-run-cafe-tokyo/", icon: "🌿", label: "ドッグラン付きのカフェ", sub: "走らせてからお茶" },
];

export default function DogMallPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "トップ", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "犬と行く", item: `${SITE_URL}/dog/` },
        { "@type": "ListItem", position: 3, name: "犬と入れるショッピングモール", item: `${SITE_URL}/dog-mall/` },
      ],
    },
    {
      "@context": "https://schema.org", "@type": "ItemList", name: "東京と近郊の犬と入れるショッピングモール",
      itemListElement: dogMalls.map((m, i) => ({
        "@type": "ListItem", position: i + 1,
        item: { "@type": "ShoppingCenter", name: m.name, address: m.address, geo: { "@type": "GeoCoordinates", latitude: m.lat, longitude: m.lng } },
      })),
    },
    faqJsonLd(FAQ),
  ];
  return (
    <div className="wrap section mall-page">
      <nav className="crumbs" aria-label="パンくず"><Link href="/">トップ</Link> / <Link href="/dog/">犬と行く</Link> / 犬と入れるショッピングモール</nav>
      <header className="mall-hero">
        <p className="mall-kicker">冬・雨の日の犬とお出かけに</p>
        <h1>犬と入れるショッピングモール<span>東京と横浜の7か所</span></h1>
        <dl className="mall-answer">
          <div><dt>歩かせたい</dt><dd><a href="#mall-grandberry-park">南町田グランベリーパーク</a>と<a href="#mall-yokohama-bay-quarter">横浜ベイクォーター</a>。リードでOKの店がある</dd></div>
          <div><dt>カートがある</dt><dd><a href="#mall-mop-tama-minamiosawa">多摩南大沢のアウトレット</a>。犬と入れる店が70店以上</dd></div>
          <div><dt>ごはんも</dt><dd>店内はほぼ不可。<a href="#mall-lalaport-toyosu">ららぽーと豊洲</a>は店内も犬OKのドッグカフェがある</dd></div>
        </dl>
      </header>
      <DogMallFinder malls={dogMalls} />
      <p className="mall-note">施設全体のルールです。店ごとの可否は入口のステッカーで決まります。各施設の公式の案内で{md(DOG_MALL_CHECKED)}に確認。行く前に「公式のペットのルール」も見てください。</p>
      <section className="mall-next" aria-label="犬とのお出かけ、ほかの行き先">
        <h2>犬とのお出かけ、ほかの行き先</h2>
        <ul>
          {MORE.map((x) => (
            <li key={x.href}><Link href={x.href}><i aria-hidden>{x.icon}</i><b>{x.label}</b><small>{x.sub}</small></Link></li>
          ))}
        </ul>
      </section>
      <section className="art-faq mall-faq" aria-label="よくある質問">
        <h2>犬とショッピングモール よくある質問</h2>
        {FAQ.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
