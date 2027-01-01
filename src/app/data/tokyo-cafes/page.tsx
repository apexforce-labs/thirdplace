import type { Metadata } from "next";
import Link from "next/link";
import { cafeStats, pct } from "@/lib/cafeStats";
import { fmtDate } from "@/lib/aiSummary";
import { FaqSection, faqJsonLd } from "@/components/FaqSection";
import { OG_BASE, SITE_URL } from "@/lib/site";
import { CafeFinder, type FinderItem } from "@/components/CafeFinder";
import { listings } from "@/data/listings";
import { stations } from "@/data/stations";
import { encodeWeek, listingWeek } from "@/lib/hours";
import { encodeHoliday } from "@/data/holidayHours";
import { hasPower, hasWifi, opensLate } from "@/lib/workSeo";
import { bigDogOk } from "@/lib/dogSeo";
import "./data.css";

const s = cafeStats();
const URL = `${SITE_URL}/data/tokyo-cafes/`;
const TITLE = `東京のカフェ${s.total}店を条件で探す｜電源・Wi-Fi・夜・犬と店内OK（公式情報で調査）`;
const DESC = `電源とWi-Fiがある、22時以降も開いている、犬と店内に入れる、などの条件と駅で、いま営業中の店から探せます。作業向け${s.work.n}店・犬連れOK${s.dog.n}店を公式情報で確かめ、電源の記載は${pct(s.work.power, s.work.n)}%、犬と店内OKは${pct(s.dog.inside, s.dog.n)}%でした。`;

const finderItems: FinderItem[] = listings.map((l) => ({
  id: l.id, name: l.name, station: l.station, stationName: stations.find((x) => x.slug === l.station)?.name ?? "", access: l.access,
  week: encodeWeek(listingWeek(l)), hol: encodeHoliday(l.id), work: l.purposes.includes("work"),
  power: hasPower(l), wifi: hasWifi(l), late: opensLate(l), indie: l.indie === true,
  dog: l.dog ? { where: l.dog.where, big: bigDogOk(l), parking: l.dog.parking === "own", menu: l.dog.menu } : undefined,
}));
const finderStations = stations.map((x) => ({ slug: x.slug, name: x.name, work: finderItems.filter((i) => i.work && i.station === x.slug).length, dog: finderItems.filter((i) => i.dog && i.station === x.slug).length }));

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/data/tokyo-cafes/" },
  openGraph: { ...OG_BASE, title: TITLE, description: DESC, url: "/data/tokyo-cafes/", type: "article" },
};

const w = s.work, d = s.dog;
const faq = [
  { q: "東京のカフェで電源が使える店はどれくらい？", a: `作業・勉強向けに掲載している東京のカフェ${w.n}店のうち、公式情報に電源（コンセント）が書かれているのは${w.power}店（${pct(w.power, w.n)}%）。電源とWi-Fiの両方が書かれているのは${w.both}店（${pct(w.both, w.n)}%）です（${fmtDate(s.checked)}時点）。` },
  { q: "チェーン店と個人店では、どちらが電源のある店が多い？", a: `大手チェーン${s.chain.n}店では${pct(s.chain.power, s.chain.n)}%、チェーン以外${s.indie.n}店では${pct(s.indie.power, s.indie.n)}%が公式情報に電源を書いています。Wi-Fiはチェーン${pct(s.chain.wifi, s.chain.n)}%、チェーン以外${pct(s.indie.wifi, s.indie.n)}%です。` },
  { q: "電源とWi-Fiのあるカフェが多い駅は？", a: `掲載店の中では${s.stationRows.slice(0, 3).map((r) => `${r.name}（${r.both}店）`).join("、")}の順に多く、22時以降まで開いている店も${s.stationRows[0].name}は${s.stationRows[0].late}店あります。` },
  { q: "東京で犬と一緒に店内に入れるカフェはどれくらい？", a: `犬連れOKとして掲載している${d.n}店のうち、店内OKは${d.inside}店（${pct(d.inside, d.n)}%）、テラス席のみは${d.terrace}店（${pct(d.terrace, d.n)}%）、事前の相談が必要なのは${d.ask}店です。大型犬OKと公式に書かれているのは${d.big}店（${pct(d.big, d.n)}%）でした。` },
  { q: "このデータは引用してもいい？", a: "はい。このページへのリンクを出典として添えていただければ、数字・表・CSVは記事やSNS、資料に自由に使えます（CC BY 4.0）。" },
];

function Tile({ n, of, label, sub, to }: { n: number; of: number; label: string; sub: string; to: string }) {
  const p = pct(n, of);
  return (
    <a className="dr-tile" href={`#find-${to}`}>
      <div className="dr-num">{p}<span>%</span></div>
      <div className="dr-bar" aria-hidden><i style={{ width: `${p}%` }} /></div>
      <div className="dr-label">{label}</div>
      <div className="dr-sub">{sub}<span className="dr-go">店を見る →</span></div>
    </a>
  );
}

export default function TokyoCafeData() {
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "Dataset",
      name: `東京のカフェ${s.total}店の電源・Wi-Fi・犬連れルール調査`,
      description: DESC, url: URL, dateModified: s.checked, inLanguage: "ja",
      license: "https://creativecommons.org/licenses/by/4.0/",
      creator: { "@type": "Organization", name: "Third place", url: SITE_URL },
      spatialCoverage: { "@type": "Place", name: "東京都・神奈川県の主要駅周辺" },
      variableMeasured: ["電源の有無（公式記載）", "Wi-Fiの有無（公式記載）", "22時以降の営業", "犬の入店（店内・テラス・要相談）", "大型犬の可否", "犬用メニュー", "駐車場"],
      distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${SITE_URL}/data/tokyo-cafes.csv` }],
    },
    faqJsonLd(faq),
  ];
  return (
    <div className="wrap">
      <article className="article data-report">
        <p className="dr-kicker">公式情報で確認した{s.total}店・{fmtDate(s.checked)}更新</p>
        <h1>東京のカフェを、条件と駅で探す</h1>
        <p className="dr-lead">電源・Wi-Fi・夜遅くまで・犬と店内OKなど、お店の公式情報に書かれている条件で絞り込めます。いま開いている店が先に並びます。</p>
        <CafeFinder items={finderItems} stations={finderStations} />

        <h2 className="dr-section">数字で見る東京のカフェ</h2>
        <p className="answer-box"><b>まとめ</b>作業・勉強向けのカフェ{w.n}店のうち、公式に電源が書かれているのは{pct(w.power, w.n)}%、Wi-Fiは{pct(w.wifi, w.n)}%、両方そろうのは{pct(w.both, w.n)}%。{"「カフェなら電源がある」とは言えず、半分は書かれていません。"}犬連れOKの{d.n}店では、店内まで入れるのは{pct(d.inside, d.n)}%で、大型犬OKは{pct(d.big, d.n)}%でした。</p>

        <h3>作業・勉強向けのカフェ（{w.n}店）</h3>
        <div className="dr-grid">
          <Tile n={w.power} of={w.n} label="電源あり" sub={`${w.power}店が公式に記載`} to="work-power" />
          <Tile n={w.wifi} of={w.n} label="Wi-Fiあり" sub={`${w.wifi}店が公式に記載`} to="work-wifi" />
          <Tile n={w.both} of={w.n} label="電源＋Wi-Fi" sub={`${w.both}店`} to="work-both" />
          <Tile n={w.late} of={w.n} label="22時以降も営業" sub={`${w.late}店`} to="work-late" />
        </div>

        <h3>チェーンと個人店のちがい</h3>
        <div className="dr-table-wrap">
          <table className="dr-table">
            <thead><tr><th></th><th>店数</th><th>電源あり</th><th>Wi-Fiあり</th></tr></thead>
            <tbody>
              <tr><th>大手チェーン</th><td>{s.chain.n}</td><td>{pct(s.chain.power, s.chain.n)}%</td><td>{pct(s.chain.wifi, s.chain.n)}%</td></tr>
              <tr><th>チェーン以外</th><td>{s.indie.n}</td><td>{pct(s.indie.power, s.indie.n)}%</td><td>{pct(s.indie.wifi, s.indie.n)}%</td></tr>
            </tbody>
          </table>
        </div>

        <h3>駅別：電源とWi-Fiがそろうカフェの数</h3>
        <div className="dr-table-wrap">
          <table className="dr-table">
            <thead><tr><th>駅</th><th>掲載店</th><th>電源＋Wi-Fi</th><th>電源あり</th><th>22時以降</th></tr></thead>
            <tbody>
              {s.stationRows.map((r) => (
                <tr key={r.slug}><th><Link href={`/work/${r.slug}/`}>{r.name}</Link></th><td>{r.n}</td><td><b>{r.both}</b></td><td>{r.power}</td><td>{r.late}</td></tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3>犬と行けるお店（{d.n}店）</h3>
        <div className="dr-grid">
          <Tile n={d.inside} of={d.n} label="店内OK" sub={`${d.inside}店`} to="dog-inside" />
          <Tile n={d.big} of={d.n} label="大型犬OK" sub={`${d.big}店が公式に記載`} to="dog-big" />
          <Tile n={d.menu} of={d.n} label="犬用メニュー" sub={`${d.menu}店`} to="dog-menu" />
          <Tile n={d.parking} of={d.n} label="お店の駐車場" sub={`${d.parking}店`} to="dog-parking" />
        </div>

        <h3>駅別：犬と店内に入れるお店の数（上位15駅）</h3>
        <div className="dr-table-wrap">
          <table className="dr-table">
            <thead><tr><th>駅</th><th>掲載店</th><th>店内OK</th><th>テラスのみ</th><th>大型犬OK</th></tr></thead>
            <tbody>
              {s.dogRows.slice(0, 15).map((r) => (
                <tr key={r.slug}><th><Link href={`/dog/${r.slug}/`}>{r.name}</Link></th><td>{r.n}</td><td><b>{r.inside}</b></td><td>{r.terrace}</td><td>{r.big}</td></tr>
              ))}
            </tbody>
          </table>
        </div>

        <FaqSection title="よくある質問" items={faq} />

        <section className="dr-cite">
          <h2>引用・転載について</h2>
          <p>数字・表・CSVは、このページへのリンクを出典として添えれば、記事・SNS・資料に自由に使えます（<a href="https://creativecommons.org/licenses/by/4.0/deed.ja" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>）。</p>
          <p className="dr-cite-text">出典：Third place「東京のカフェを、条件と駅で探す」（{fmtDate(s.checked)}） {URL}</p>
          <p><a className="dr-dl" href="/data/tokyo-cafes.csv" download>駅別の集計をCSVでダウンロード（全{s.stationRows.length + s.dogRows.length}行）</a></p>
        </section>

        <h2>調べ方</h2>
        <ul>
          <li>対象は、このサイトに載せている東京・神奈川の主要駅周辺のカフェ{s.total}店です（作業向け{w.n}店、犬連れOK{d.n}店。両方に載る店があります）。</li>
          <li>電源・Wi-Fi・営業時間・犬の入店ルールは、お店や運営会社の公式サイト、お店が予約サイトに出している店舗情報で確かめました。公式に書かれていない項目は「あり」に数えていません。そのため、実際には使える店が含まれていない場合があります。</li>
          <li>「大手チェーン」はスターバックス・ドトール・タリーズ・コメダなど全国チェーンです。数字は店を追加・確認するたびに自動で更新されます。</li>
          <li>くわしい基準は<Link href="/about/">このサイトについて</Link>にあります。</li>
        </ul>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
