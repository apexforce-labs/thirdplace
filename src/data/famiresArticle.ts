import type { Article } from "@/lib/types";
import { DENNYS_CHECKED, DENNYS_TOTAL, dennysStores } from "./dennysStores";

/**
 * 「ファミレス 勉強」「ファミレス 電源」「ガスト／サイゼリヤ／マック 勉強」に答える記事。
 * 書くのは各社の公式サイトで確かめたことだけ。公式に案内がないものは「案内なし」と書き、「ない」とは書かない。
 * ガスト・ジョナサンの店舗数と時間は、すかいらーくの公式の店舗検索から 2027-01-02 に数えた（東京都：ガスト168店、ジョナサン68店、平日の時間）。
 */
export type FamiresChain = { name: string; best?: string; power: [string, "on" | "off"]; wifi: [string, "on" | "off"]; night: string; note: string; src: { label: string; url: string }[] };

const tokyo = dennysStores.filter((s) => s.pref === "東京都");
const min = (t: string) => Number(t.split(":")[0]) * 60 + Number(t.split(":")[1]);
const late = tokyo.filter((s) => min(s.wd[1]) >= 23 * 60).length;
const early = tokyo.filter((s) => min(s.wd[0]) <= 7 * 60).length;
const C = `${Number(DENNYS_CHECKED.slice(5, 7))}/${Number(DENNYS_CHECKED.slice(8))}`;

export const famiresChains: FamiresChain[] = [
  { name: "デニーズ", best: "電源で選ぶなら", power: ["全店にあり", "on"], wifi: ["全店", "on"], night: `東京${tokyo.length}店中${late}店が23時以降まで`, note: "公式に「コンセントを全店に設置」「ちょっと仕事をしたい」時にも、と案内がある。全席禁煙。", src: [{ label: "コンセント", url: "https://www.dennys.jp/service/charge/" }, { label: "店舗検索", url: "https://shop.dennys.jp/" }] },
  { name: "ガスト", best: "店の多さで選ぶなら", power: ["案内なし", "off"], wifi: ["全店・60分ごと", "on"], night: "東京168店中153店が23時以降まで", note: "Wi-Fiは60分で切れるが、何度でもつなぎ直せる。登録はいらない。", src: [{ label: "Wi-Fi", url: "https://www.skylark.co.jp/wi-fi/" }, { label: "店舗検索", url: "https://store-info.skylark.co.jp/" }] },
  { name: "ジョナサン", power: ["案内なし", "off"], wifi: ["全店・60分ごと", "on"], night: "東京68店中66店が23時以降まで", note: "Wi-Fiの使い方はガストと同じ。東京の68店中60店が朝7時までに開く。", src: [{ label: "Wi-Fi", url: "https://www.skylark.co.jp/wi-fi/" }, { label: "店舗検索", url: "https://store-info.skylark.co.jp/" }] },
  { name: "マクドナルド", best: "24時間の店を探すなら", power: ["案内なし", "off"], wifi: ["一部の店・1回60分", "on"], night: "24時間営業の店がある", note: "公式の店舗検索で「FREE WiFi」「24時間営業」「客席100席以上」にしぼれる。Wi-Fiは会員登録が必要。", src: [{ label: "Wi-Fi", url: "https://www.mcdonalds.co.jp/shop/mcdwifi/" }, { label: "店舗検索", url: "https://map.mcdonalds.co.jp/" }] },
  { name: "サイゼリヤ", power: ["案内なし", "off"], wifi: ["案内なし", "off"], night: "店ごとに違う", note: "公式の「利用方法（設備編）」に電源もWi-Fiも出てこない。紙の教材で勉強する日向き。", src: [{ label: "利用方法", url: "https://www.saizeriya.co.jp/how-to-use-saizeriya/" }, { label: "店舗検索", url: "https://shop.saizeriya.co.jp/sz_restaurant/" }] },
  { name: "ココス", power: ["案内なし", "off"], wifi: ["60分×1日3回", "on"], night: "店ごとに違う", note: "Wi-Fiは全店にあるが、富山・石川・福井・岐阜・滋賀・奈良・京都の店では使えない。", src: [{ label: "よくあるご質問", url: "https://www.cocos-jpn.co.jp/faq/" }] },
];

export const famiresArticle: Article = {
  slug: "famires-study-power-wifi",
  title: "ファミレスで勉強するならどこ？電源が全店にあるのはデニーズ｜ガスト・サイゼ・マックのコンセント・Wi-Fiを公式で比較",
  lead: "ファミレスやマクドナルドで勉強・作業をするときに気になる、電源・Wi-Fi・夜の営業時間を、各社の公式サイトで確かめて比べました。デニーズは1都3県の全店を駅名で探せます。",
  purpose: "work",
  publishedAt: DENNYS_CHECKED,
  readMin: 3,
  answer: `パソコンやスマホを充電しながら勉強するなら、デニーズ。公式に全国${DENNYS_TOTAL}店すべてがコンセントあり・Wi-Fiあり・全席禁煙。ガストは全店でWi-Fiが使えるが、電源の案内は公式にない（${C}確認）。`,
  body: [
    { h: "6チェーンの電源・Wi-Fi・夜の時間", famires: "chains" },
    { h: `コンセントがあるデニーズを駅名で探す（1都3県${dennysStores.length}店）`, famires: "dennys" },
    { h: "毎日、朝4時以降まで開いている東京のファミレス", top: true, table: {
      cols: ["店", "営業時間", "コンセント"],
      rows: [
        ["デニーズ 赤羽駅前店", "5:00〜翌4:00", "あり"],
        ["デニーズ 高円寺駅前店", "6:00〜翌4:00", "あり"],
        ["デニーズ 駒込駅前店", "6:00〜翌4:00", "あり"],
        ["デニーズ 清澄店", "6:30〜翌4:30", "あり"],
        ["ガスト 渋谷宇田川町店", "6:00〜翌5:00", "案内なし"],
        ["ガスト 新宿靖国通店", "6:00〜翌5:00", "案内なし"],
        ["ガスト 池袋西口店", "6:00〜翌5:00", "案内なし"],
        ["ガスト 下北沢駅前店", "6:00〜翌5:00", "案内なし"],
        ["ガスト 立川駅南口店", "6:00〜翌5:00", "案内なし"],
        ["ガスト 上野広小路店", "7:00〜翌5:00", "案内なし"],
        ["ガスト 町田駅前店", "7:00〜翌5:00", "案内なし"],
        ["ジョナサン 新宿西口大ガード店", "7:00〜翌5:00", "案内なし"],
      ],
      note: `デニーズ・ガスト・ジョナサンの公式の店舗検索で${C}に確認した、いつもの営業時間。年末年始は短くなる店がある。`,
    } },
    { h: "勉強していいの？長くいてもいい？", icon: "info", points: [
      "今回見た各社の公式ページには、勉強を禁止する決まりも、時間制限も書かれていなかった。店に貼り紙や案内があれば、それに従う",
      "昼（12時前後）と夜（18〜20時ごろ）は食事の客が増える時間。席をゆずれるように、この時間を外すと使いやすい",
      "長くいる日は、食事やドリンクバーを注文する。4人席しか空いていない混雑時は切り上げる",
      "デニーズのコンセントは全店にあるが、全部の席にあるとは書かれていない。入るときに「コンセントのある席」と伝える",
    ] },
    { h: "静かに集中したい日は", links: [
      { href: "/articles/free-study-space-exam-tokyo/", label: "東京で無料で勉強できる場所" },
      { href: "/articles/exam-study-cafe-by-station/", label: "共通テスト前に自習できるカフェ（6駅）" },
      { href: "/articles/komeda-wifi-power/", label: "コンセントがあるコメダ（1都3県を区・市で探す）" },
      { href: "/articles/tokyo-study-work-cafe/", label: "東京で作業・勉強できるカフェ" },
    ] },
    { p: "設備や営業時間は変わることがあります。お出かけ前に、各社の公式の店舗検索で確認してください。" },
  ],
  faq: [
    { q: "ファミレスで電源（コンセント）が使えるのはどこ？", a: `デニーズは公式に「コンセントを全店に設置いたしました」と案内していて、店舗検索でも全国${DENNYS_TOTAL}店すべてが「コンセントあり」です（${C}確認）。ガスト・ジョナサン・サイゼリヤ・ココスは、公式サイトに電源の案内が見当たりません。` },
    { q: "ガストで勉強するときWi-Fiは使える？", a: "ガストは全店で無料のWi-Fiが使えます。1回60分で、切れたらもう一度つなぎ直せます（回数の制限なし・登録不要）。" },
    { q: "サイゼリヤにWi-Fiやコンセントはある？", a: "サイゼリヤの公式サイトの「利用方法（設備編）」と、確認した店舗ページには、Wi-Fiも電源も書かれていません。必要な日は、スマホのテザリングと充電済みの端末を用意するか、ほかの店を選ぶのが確実です。" },
    { q: "マクドナルドで勉強しやすい店の探し方は？", a: "公式の店舗検索で「FREE WiFi」「客席100席以上」「24時間営業」にしぼれます。Wi-Fiは一部の店で使え、1回60分までです。電源の案内は公式にありません。" },
    { q: "朝早くから勉強できるファミレスは？", a: `デニーズは東京${tokyo.length}店のうち${early}店、ガストは168店のうち113店、ジョナサンは68店のうち60店が、平日の朝7時までに開きます（公式の店舗検索で${C}に確認）。` },
  ],
};
