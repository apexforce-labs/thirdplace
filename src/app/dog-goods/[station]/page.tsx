import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PetShopCards } from "@/components/PetShopCards";
import { PetShopMap } from "@/components/PetShopMap";
import { FaqSection, faqJsonLd } from "@/components/FaqSection";
import { PET_SHOP_NOTES, PET_SHOP_STATIONS, isFar, petShopPath, petShopsAt, stationKm, type GoodsKey } from "@/data/petShops";
import { listingsByStation } from "@/data/listings";
import { dogRunsNear } from "@/data/dogruns";
import { stations } from "@/data/stations";
import { SITE_URL } from "@/lib/site";

type Params = Promise<{ station: string }>;
export const dynamicParams = false;
export function generateStaticParams() {
  return PET_SHOP_STATIONS.map((station) => ({ station }));
}

const stationOf = (slug: string) => (PET_SHOP_STATIONS as readonly string[]).includes(slug) ? stations.find((s) => s.slug === slug) : undefined;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const st = stationOf((await params).station);
  if (!st) return {};
  const shops = petShopsAt(st.slug);
  const far = shops.some(isFar);
  return {
    title: far
      ? `${st.name}のペット用品店｜駅近と車で行ける大型店${shops.length}店（駐車場・犬連れ・営業時間）`
      : `${st.name}駅のペット用品店｜犬のフード・おやつ・服が買える${shops.length}店（営業時間・犬連れ）`,
    description: `${st.name}${far ? "駅の近くと、車や自転車で行ける範囲" : "駅の近く"}で、犬のフード・おやつ・服・キャリー・ケア用品が買える店${shops.length}店。${shops.map((s) => s.name).join("、")}の営業時間・場所・${far ? "駐車場・" : ""}犬連れで入れるかを、各店の公式ページで確かめてまとめました。`,
    alternates: { canonical: petShopPath(st.slug) },
  };
}

/** 買いたいもの → 店 の早見（3行に収める） */
const PICKS: { label: string; icon: string; keys: GoodsKey[] }[] = [
  { label: "フード・おやつ", icon: "🥣", keys: ["food", "treat", "frozen"] },
  { label: "ケア用品", icon: "🧴", keys: ["care"] },
  { label: "服・キャリー", icon: "👕", keys: ["wear", "carry"] },
];

export default async function DogGoodsStationPage({ params }: { params: Params }) {
  const st = stationOf((await params).station);
  if (!st) notFound();
  const shops = [...petShopsAt(st.slug)].sort((a, b) => (stationKm(a) ?? 0) - (stationKm(b) ?? 0));
  const farShops = shops.filter(isFar);
  const parked = shops.filter((s) => s.parking && !/なし/.test(s.parking));
  const picks = PICKS.map((g) => ({ g, shops: shops.filter((s) => g.keys.some((k) => s.goods.includes(k))) })).filter((x) => x.shops.length > 0);
  const names = (l: string) => shops.filter((s) => s.dogIn.level === l).map((s) => s.name).join("、");
  const cafes = listingsByStation(st.slug, "dog").length;
  const runs = dogRunsNear(st, 5).slice(0, 2);
  const notes = PET_SHOP_NOTES[st.slug] ?? [];
  const others = PET_SHOP_STATIONS.filter((x) => x !== st.slug).map((x) => stations.find((s) => s.slug === x)!);
  const faq = [
    { q: `${st.name}駅の近くでドッグフードが買える店は？`, a: `${shops.filter((s) => s.goods.includes("food")).map((s) => s.name).join("、")}です。営業時間や場所は各店のカードにまとめています。` },
    { q: `${st.name}で犬を連れて入れるペット用品店は？`, a: [
      names("ok") && `犬と一緒の来店を店が案内しているのは${names("ok")}です。`,
      names("carrier") && `${names("carrier")}は、キャリーに入れれば入れます。`,
      names("no") && `${names("no")}は、入っている建物が補助犬以外のペットを断っているので、犬は連れて行けません。`,
      names("unknown") && `${names("unknown")}は公式に書かれていないので、行く前にお店に確かめてください。`,
    ].filter(Boolean).join("") },
    ...(parked.length > 0 ? [{ q: `${st.name}周辺で駐車場があるペット用品店は？`, a: parked.map((s) => `${s.name}（${s.parking}）`).join("、") + "。台数や無料の条件は各店・各施設の公式の情報です。" }] : []),
  ];
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "トップ", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "犬と行く", item: `${SITE_URL}/dog/` },
        { "@type": "ListItem", position: 3, name: "犬の用品・フードの店", item: `${SITE_URL}/dog-goods/` },
        { "@type": "ListItem", position: 4, name: `${st.name}駅`, item: `${SITE_URL}${petShopPath(st.slug)}` },
      ],
    },
    {
      "@context": "https://schema.org", "@type": "ItemList", name: `${st.name}駅の犬のペット用品店`,
      numberOfItems: shops.length,
      itemListElement: shops.map((s, i) => ({
        "@type": "ListItem", position: i + 1,
        item: { "@type": "PetStore", name: s.name, address: s.address, url: s.url, geo: { "@type": "GeoCoordinates", latitude: s.lat, longitude: s.lng } },
      })),
    },
    faqJsonLd(faq),
  ];
  return (
    <div className="wrap section goods-page">
      <nav className="crumbs" aria-label="パンくず"><Link href="/">トップ</Link> / <Link href="/dog/">犬と行く</Link> / <Link href="/dog-goods/">犬の用品・フードの店</Link> / {st.name}</nav>
      <header className="goods-hero">
        <p className="goods-kicker">カフェとは別のページです</p>
        <h1>{farShops.length > 0 ? `${st.name}で犬のフード・用品が買える店` : `${st.name}駅で犬のフード・用品が買える店`}</h1>
        <p>{farShops.length > 0
          ? `駅の近く${shops.length - farShops.length}店と、車や自転車で行ける${farShops.length}店。犬を連れて行けるか、駐車場、扱いブランドも公式の情報で確かめました。`
          : `${shops.length}店。犬を連れて行けるか、扱いブランドも公式の情報で確かめました。`}</p>
      </header>

      <dl className="goods-picks" aria-label="買いたいものから選ぶ">
        {picks.map(({ g, shops: ss }) => (
          <div key={g.label}>
            <dt><i aria-hidden>{g.icon}</i>{g.label}</dt>
            <dd>{ss.map((s) => <a key={s.id} href={`#shop-${s.id}`}>{s.short}</a>)}</dd>
          </div>
        ))}
      </dl>

      {notes.map((n) => (
        <p key={n.text} className="goods-notice">{n.text}<a href={n.url} target="_blank" rel="noopener noreferrer">{n.label}</a></p>
      ))}

      <PetShopMap shops={shops.map(({ id, short, lat, lng }) => ({ id, short, lat, lng }))} stations={[{ name: st.name, lat: st.lat, lng: st.lng }]} center={st} />
      <PetShopCards items={shops} />
      <p className="goods-src">店名・住所・営業時間・扱うものは、各店の公式の店舗ページで2027年1月1日に確かめました。年末年始やセールの時期は時間が変わることがあります。徒歩の分数と距離は、駅の中心からの直線距離をもとにした目安です。</p>

      <section className="goods-next" aria-label="買い物のあとに">
        <h2>買い物のあとに</h2>
        <ul>
          {cafes > 0 && <li><Link href={`/dog/${st.slug}/`}><b>{st.name}駅で犬と入れるカフェ</b><span>{cafes}店。店内OKかテラスだけかで選べます</span></Link></li>}
          {runs.map(({ run: r, km }) => (
            <li key={r.id}><Link href={`/dogrun/${r.id}/`}><b>{r.park}のドッグラン</b><span>駅から約{km.toFixed(1)}km・事前登録が必要</span></Link></li>
          ))}
        </ul>
      </section>

      {others.length > 0 && (
        <p className="goods-other">ほかの駅で探す：{others.map((o) => <Link key={o.slug} href={petShopPath(o.slug)}>{o.name}駅のペット用品店</Link>)}</p>
      )}
      <FaqSection title={`${st.name}駅のペット用品店 よくある質問`} items={faq} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
