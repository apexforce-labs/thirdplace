import type { Metadata } from "next";
import Link from "next/link";
import { INDOOR_RUN_CHECKED, indoorRuns } from "@/data/indoorDogRuns";
import { IndoorRunFinder } from "@/components/IndoorRunFinder";
import { faqJsonLd } from "@/components/FaqSection";
import { SITE_URL } from "@/lib/site";

const TITLE = "東京の室内ドッグラン6選｜雨・寒い日に、都立公園の登録なしで使える";
const DESC = "雨の日や寒い日に犬を走らせられる、東京の室内ドッグランを6か所にしぼりました。料金・時間・犬の大きさの条件・初回に要るものを、各施設の公式サイトで確かめています。中・大型犬が入れる所、無料の所、時間制限のない所も。";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/dogrun/indoor/" },
  openGraph: { title: TITLE, description: DESC, url: "/dogrun/indoor/", type: "article" },
};

const md = (d: string) => `${Number(d.slice(5, 7))}月${Number(d.slice(8, 10))}日`;

const FAQ = [
  { q: "室内ドッグランに初めて行くとき、何が要る？", a: "HOT DOG TOWN、DOGLY、JOKER、4&2は、1年以内に受けたワクチンの証明書を初回に見せる決まりです（HOT DOG TOWNは5種以上の混合ワクチン）。コピーやスマホの画像でよい所もあります（JOKERコピス吉祥寺店）。マナーベルトやおむつを求める所が多いので、持って行くと安心です。" },
  { q: "大型犬が入れる室内ドッグランは？", a: "HOT DOG TOWN 有明は16〜18時が全犬種の時間です。DOGLY DOGRUN（台東区）とわんこのしっぽ（大田区）は、公式に大きさの制限が書かれていません。JOKER、わん！リトルガーデン、4&2は小型犬だけです。" },
  { q: "無料で使える室内ドッグランは？", a: "江戸川区のわん！リトルガーデンは、ドッグカフェの利用客なら12kg未満の小型犬が無料で遊べます。DOGLY DOGRUNは1頭330円と1人550円で、営業中は時間の制限がありません。" },
  { q: "都立公園のドッグランとの違いは？", a: "都立公園のドッグランは無料ですが屋外で、東京都公園協会への利用登録が要ります。室内ドッグランは有料の所が多いかわりに、雨や寒さに関係なく使え、登録は各施設で済みます。" },
];

const MORE = [
  { href: "/dogrun/", icon: "🌳", label: "都立公園のドッグラン", sub: "12か所・無料・登録のしかた" },
  { href: "/dog-mall/", icon: "🛍️", label: "犬と入れるモール", sub: "雨の日の買い物に" },
  { href: "/articles/dog-run-cafe-tokyo/", icon: "☕", label: "ドッグラン付きのカフェ", sub: "走らせてからお茶" },
  { href: "/dog/", icon: "🐾", label: "犬と入れるカフェ", sub: "駅・区から探す" },
];

export default function IndoorDogRunPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "トップ", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "犬と行く", item: `${SITE_URL}/dog/` },
        { "@type": "ListItem", position: 3, name: "ドッグラン", item: `${SITE_URL}/dogrun/` },
        { "@type": "ListItem", position: 4, name: "室内ドッグラン", item: `${SITE_URL}/dogrun/indoor/` },
      ],
    },
    {
      "@context": "https://schema.org", "@type": "ItemList", name: "東京の室内ドッグラン",
      itemListElement: indoorRuns.map((r, i) => ({
        "@type": "ListItem", position: i + 1,
        item: { "@type": "LocalBusiness", name: r.name, address: r.address, url: r.url, geo: { "@type": "GeoCoordinates", latitude: r.lat, longitude: r.lng } },
      })),
    },
    faqJsonLd(FAQ),
  ];
  return (
    <div className="wrap section mall-page">
      <nav className="crumbs" aria-label="パンくず"><Link href="/">トップ</Link> / <Link href="/dog/">犬と行く</Link> / <Link href="/dogrun/">ドッグラン</Link> / 室内</nav>
      <header className="mall-hero">
        <p className="mall-kicker">雨・寒い日に</p>
        <h1>東京の室内ドッグラン<span>公式で確かめた6か所</span></h1>
        <dl className="mall-answer">
          <div><dt>大型犬も</dt><dd><a href="#run-hot-dog-town-ariake">HOT DOG TOWN 有明</a>。16〜18時は全犬種</dd></div>
          <div><dt>無料で</dt><dd><a href="#run-one-little-garden">わん！リトルガーデン</a>（江戸川区）。カフェの客なら無料</dd></div>
          <div><dt>長くいたい</dt><dd><a href="#run-dogly-dogrun">DOGLY DOGRUN</a>（鶯谷）。1頭330円で時間制限なし</dd></div>
        </dl>
        <p className="run-need"><b>持ち物：</b>1年以内のワクチンの証明書。ほとんどの施設で初回に見せます。</p>
      </header>
      <IndoorRunFinder runs={indoorRuns} />
      <p className="mall-note">料金・時間・条件は各施設の公式サイトで{md(INDOOR_RUN_CHECKED)}に確認。貸切やイベントで使えない日があるので、行く前に公式の営業日を見てください。まとめサイトに載っていても、一般の利用をやめた施設（ドッグタウン小豆沢など）は外しています。</p>
      <section className="mall-next" aria-label="ほかの行き先">
        <h2>晴れた日・ほかの過ごし方</h2>
        <ul>
          {MORE.map((x) => (
            <li key={x.href}><Link href={x.href}><i aria-hidden>{x.icon}</i><b>{x.label}</b><small>{x.sub}</small></Link></li>
          ))}
        </ul>
      </section>
      <section className="art-faq mall-faq" aria-label="よくある質問">
        <h2>室内ドッグラン よくある質問</h2>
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
