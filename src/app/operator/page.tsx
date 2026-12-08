import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "運営者情報",
  description: `${BRAND.name}の運営者と連絡先、掲載の考え方をまとめています。`,
  alternates: { canonical: "/operator/" },
};

/** 運営者が変わったら、ここの OPERATOR だけを書き換える */
const OPERATOR = {
  name: "apexforce",
  url: "https://apexforce.co",
};

const row = { borderBottom: "1px solid var(--hair)" };
const th = { textAlign: "left" as const, verticalAlign: "top" as const, padding: "12px 12px 12px 0", width: "8em", color: "var(--ink-2)", fontWeight: 500 };
const td = { padding: "12px 0" };

export default function Operator() {
  return (
    <div className="wrap">
      <article className="article">
        <h1>運営者情報</h1>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 15, margin: "8px 0 24px" }}>
          <tbody>
            <tr style={row}><th style={th}>サイト名</th><td style={td}>{BRAND.name}</td></tr>
            <tr style={row}><th style={th}>URL</th><td style={td}>https://thirdplace-japan.com/</td></tr>
            <tr style={row}><th style={th}>運営者</th><td style={td}>{OPERATOR.name}（<a href={OPERATOR.url} target="_blank" rel="noopener noreferrer">{OPERATOR.url.replace("https://", "")}</a>）</td></tr>
            <tr style={row}><th style={th}>内容</th><td style={td}>東京の作業カフェと、犬と行けるお店を駅ごとにまとめた情報サイトの運営</td></tr>
            <tr style={row}><th style={th}>お問い合わせ</th><td style={td}><Link href="/contact/">お問い合わせフォーム</Link>から受け付けています。</td></tr>
          </tbody>
        </table>

        <h2>掲載の考え方</h2>
        <p>お店の情報は、各店や運営会社の公式サイト、お店が出している店舗情報で確かめ、店ごとのページに出典を付けています。掲載は無料です。広告や有料の掲載を載せる場合は、そのことを「PR」と分かるように表示し、営業時間や設備などの事実の情報は変えません。詳しくは<Link href="/about/">このサイトについて</Link>をご覧ください。</p>

        <h2>お店・運営会社の方へ</h2>
        <p>掲載内容の修正や掲載の取りやめは、<Link href="/contact/">お問い合わせ</Link>からご連絡ください。確認してから反映します。</p>

        <h2>関連するページ</h2>
        <p><Link href="/privacy/">プライバシーポリシー</Link>・<Link href="/disclaimer/">免責事項</Link></p>
      </article>
    </div>
  );
}
