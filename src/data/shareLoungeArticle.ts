import type { Article } from "@/lib/types";
import { SL_CHECKED, shareLounges } from "./shareLounge";

// ── TSUTAYA の SHARE LOUNGE：東京・神奈川の店を、料金・営業時間・個室で比べる ──
const md = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}`;
const yen = (n: number) => `${n.toLocaleString("ja-JP")}円`;
const n = shareLounges.length;
const tokyo = shareLounges.filter((r) => r.pref === "東京都").length;
const kana = n - tokyo;
const minP = Math.min(...shareLounges.map((r) => r.p60));
const maxP = Math.max(...shareLounges.map((r) => r.p60));
const minDay = Math.min(...shareLounges.filter((r) => !r.dayFlat).map((r) => r.day));
const cheapest = shareLounges.filter((r) => r.p60 === minP);
const late = shareLounges.filter((r) => r.close >= 23 * 60);
const early = shareLounges.filter((r) => r.open <= 7 * 60 + 30);
const solo = shareLounges.filter((r) => r.solo);
const names = (rs: typeof shareLounges, k = 5) => rs.slice(0, k).map((r) => r.name.replace(/^(SHARE LOUNGE|TSUTAYA BOOKSTORE|TSUTAYA) /, "")).join("・") + (rs.length > k ? `など${rs.length}店` : "");

export const shareLoungeArticle: Article = {
  slug: "share-lounge-tokyo",
  title: `シェアラウンジ東京・神奈川の${n}店を比較｜料金・営業時間・個室・予約なしで入れるか（公式情報）`,
  lead: `TSUTAYAのSHARE LOUNGE（シェアラウンジ）は、電源・Wi-Fi・ドリンクがついた有料の作業ラウンジです。公式サイトの店舗ページに出ている60分の料金・1日の上限・営業時間・個室の有無を、東京${tokyo}店・神奈川${kana}店ぶん書き写して、エリアや条件で比べられるようにしました。`,
  purpose: "work",
  publishedAt: "2027-01-01",
  readMin: 3,
  answer: `${md(SL_CHECKED)}時点の公式サイトで、60分は${yen(minP)}〜${yen(maxP)}（ソフトドリンク込み・税込）、1日いても上限${yen(minDay)}からです。会員登録や予約なしでも受付で入れ、全店で電源・Wi-Fi・フリードリンクつき、イヤホンを使えば通話もできます。23時まで開くのは${late.length}店、1人用の個室があるのは${solo.length}店です。`,
  body: [
    { shareLounge: true },
    { h: "はじめて行く前に知っておくこと", icon: "info", points: [
      "会員登録も予約もなしで、受付で入れる。ただし満席だと入れないので、確実に座りたい日はアプリで席を予約する",
      "いちばん短くて60分から（一部の店は30分から）。予定の時間を5分すぎると延長料金がかかり、1日の上限より高くはならない",
      "ほぼ全席にコンセントがあり、充電ケーブルも無料で借りられる。Wi-Fiも無料",
      "ソフトドリンクとスナックは料金に込み。食べ物や飲み物の持ち込みもできる（お酒はアルコールプランのときだけ、においの強いものは不可）",
      "通話やオンライン会議は、イヤホンを使えばできる。店によっては通話できないエリアがある",
      "店頭では現金が使えない（キャッシュレスのみ）。アプリで予約・決済すると10%OFF（1日利用・回数券・月額は対象外）",
      "一時的に外に出てもよい（その間も利用時間に含まれる）",
    ] },
    { h: "カフェとどちらを選ぶか", icon: "seat", points: [
      `2〜3時間なら、カフェのコーヒー1杯（400〜600円）より高いが、電源とWi-Fiの席を探さずに済み、通話もできる。いちばん安い${names(cheapest)}は60分${yen(minP)}`,
      "半日〜1日いるなら、1日の上限があるので料金が読める。朝から夕方まで作業する日に向いている",
      "1時間だけ・安くすませたい日は、電源とWi-Fiのあるカフェで十分。満席のときも、各店のカードから近くの作業カフェに移れる",
    ] },
    { h: "ほかの作業場所もくらべる", navCards: [
      { href: "/work/", title: "無料で使える作業カフェ", sub: "駅ごとに電源・Wi-Fi・席数つき" },
      { href: "/articles/web-meeting-cafe-manners/", title: "カフェでWeb会議するとき", sub: "話してもいい店と気をつけること" },
      { href: "/articles/early-morning-work-cafe-tokyo/", title: "朝7時前から開く作業カフェ", sub: `シェアラウンジの朝は${early.length ? "7時台から" : "8時から"}` },
      { href: "/articles/late-night-work-cafe-tokyo/", title: "22時以降も開く作業カフェ", sub: "電源・Wi-Fi・席数つき" },
    ] },
    { p: `出典：SHARE LOUNGE 公式サイトの各店舗ページ・「はじめての方へ」・料金ページ、${md(SL_CHECKED)}に確認。料金はソフトドリンクプランの税込、アプリ割引の前。提携店（Creative Lounge MOVなど）と、平日の夕方だけ開く店は入れていません。料金や営業時間は変わることがあるので、お出かけ前に公式の店舗ページで確認してください。` },
  ],
  faq: [
    { q: "シェアラウンジは予約なしで入れる？", a: "入れます。会員登録も予約もなしで、受付でそのまま使えます。ただし満席のときは入れないため、確実に座りたいときはアプリで席を予約します（公式の「はじめての方へ」）。" },
    { q: "シェアラウンジの料金はいくら？", a: `60分${yen(minP)}〜${yen(maxP)}で、店ごとに違います。1日いても上限（${yen(minDay)}から）より高くはなりません。いずれもソフトドリンク込み・税込で、アプリで予約・決済すると10%OFFです（${md(SL_CHECKED)}時点の公式サイト）。` },
    { q: "シェアラウンジで電話やWeb会議はできる？", a: "イヤホンを使えばできます。店によっては通話できないエリアがあるので、案内に従います。WEB会議用の席がある店や、1人用の個室がある店もあります（この記事の一覧で絞れます）。" },
    { q: "シェアラウンジは夜何時まで開いている？", a: `多くの店は22時まで。23時まで開くのは${names(late)}です（公式の店舗ページ）。` },
    { q: "シェアラウンジで現金は使える？", a: "店頭では現金が使えません。クレジットカードや電子マネーなどのキャッシュレスで払います。" },
    { q: "いちばん安いシェアラウンジは？", a: `60分${yen(minP)}の${names(cheapest)}です。1日の上限も${yen(minDay)}と、ほかの店より安くなっています。` },
  ],
};
