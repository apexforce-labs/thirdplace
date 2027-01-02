import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { listingById, listings } from "@/data/listings";
import { stationBySlug } from "@/data/stations";
import { ShopConfirmForm, type ConfirmItem } from "@/components/SubmitForm";
import { DOG_WHERE, dogMenuText, dogParkingText } from "@/lib/dog";

export const dynamicParams = false;
export function generateStaticParams() {
  return listings.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const l = listingById((await params).id);
  return {
    title: l ? `${l.name}の掲載内容の確認（お店の方へ）` : "掲載内容の確認",
    // お店の方に案内するためのページ。検索には出さない
    robots: { index: false, follow: false },
  };
}

const FACTS = ["定休日", "電源", "Wi-Fi", "席数", "席", "たばこ", "禁煙・喫煙", "料金", "時間制限"];

export default async function ConfirmPage({ params }: { params: Promise<{ id: string }> }) {
  const l = listingById((await params).id);
  if (!l) notFound();
  const st = stationBySlug(l.station);
  const items: ConfirmItem[] = [
    { label: "営業時間", value: l.hours },
    ...FACTS.flatMap((k) => l.facts.filter((f) => f.label === k).slice(0, 1).map((f) => ({ label: f.label, value: f.value }))),
    ...(l.dog
      ? [
          { label: "犬が入れる場所", value: `${DOG_WHERE[l.dog.where]}。${l.dog.whereNote}` },
          { label: "犬用のメニュー", value: dogMenuText(l.dog) },
          { label: "駐車場", value: dogParkingText(l.dog) },
        ]
      : []),
    { label: "住所", value: l.address },
  ];
  return (
    <div className="wrap">
      <div className="form">
        <nav className="crumbs" aria-label="パンくず"><Link href="/for-shops/">お店の方へ</Link><span>/</span><span>掲載内容の確認</span></nav>
        <h1 className="cf-h1">{l.name}<small>{st?.name}駅・掲載内容の確認</small></h1>
        <p style={{ color: "var(--ink-2)" }}>
          このページでは、<Link href={`/place/${l.id}/`}>{l.name}のページ</Link>に載せている内容を、お店の方に確かめていただけます。1項目ずつ「合っている」か「違う」を押して送ってください。2分ほどで終わります。確認が済むと、お店のページと記事の一覧に<b>「お店が確認済み」</b>と表示します。
        </p>
        <p className="hint">いまの内容は、お店の公式サイトや公式SNSで {l.checkedAt.replaceAll("-", ".")} に確かめたものです。掲載は無料で、確認の有無や掲載料で評価や順位は変わりません。</p>
        <ShopConfirmForm place={l.id} shop={l.name} items={items} />
        {l.dog && <p className="hint">犬の大きさの条件や写真も送れます：<Link href={`/for-shops/dog/?place=${l.id}`}>犬の条件・写真を送る</Link></p>}
      </div>
    </div>
  );
}
