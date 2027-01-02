import type { Article } from "@/lib/types";
import { DENNYS_CHECKED, DENNYS_TOTAL, dennysStores } from "./dennysStores";
import { macLarge, skylarkCounter } from "./famiresStores";
import type { FamiresFilter } from "./famiresFind";

/**
 * 「ファミレス 勉強」「ガスト／サイゼリヤ／マック 勉強」に答える記事。
 * 最初の1〜2画面で答えが見つかるように、答え → 使い方別の4つ → 比較表 → 店を探す → 質問（畳む） → 根拠と出典（畳む）の順に置く。
 * 店の一覧は並べない。駅名を入れるか地名を押したときだけ数店を出す。
 * 根拠を3つに分けて見せる：公式（各社のサイト・店舗検索・発表）／報道（広報が取材に答えたもの）／要確認（公式を調べても出てこなかったもの）。
 * 店数は 2027-01-02 に各社の公式の店舗検索で数えた（東京都：ガスト168店、ジョナサン68店、マクドナルド359店）。
 */
export type FamiresBasis = "公式" | "報道" | "要確認";
export type FamiresChain = { name: string; best: string; rows: [string, string, FamiresBasis][]; src: { label: string; url: string }[] };

const tokyo = dennysStores.filter((s) => s.pref === "東京都");
const min = (t: string) => Number(t.split(":")[0]) * 60 + Number(t.split(":")[1]);
const late = tokyo.filter((s) => min(s.wd[1]) >= 23 * 60).length;
const early = tokyo.filter((s) => min(s.wd[0]) <= 7 * 60).length;
const gustoCounter = skylarkCounter.filter((r) => r[0].startsWith("ガスト")).length;
const jonaCounter = skylarkCounter.length - gustoCounter;
const C = `${Number(DENNYS_CHECKED.slice(5, 7))}/${Number(DENNYS_CHECKED.slice(8))}`;

const WIFI_SK = { label: "Wi-Fi", url: "https://www.skylark.co.jp/wi-fi/" };
const COUNTER_SK = { label: "カウンター席の発表", url: "https://corp.skylark.co.jp/Portals/0/images/news/press_release/2022/220212_%E3%82%AB%E3%82%A6%E3%83%B3%E3%82%BF%E3%83%BC%E5%B8%AD%E5%B0%8E%E5%85%A5%E3%81%AB%E3%81%A4%E3%81%84%E3%81%A6/220212_%E3%82%AB%E3%82%A6%E3%83%B3%E3%82%BF%E3%83%BC%E5%B8%AD%E5%B0%8E%E5%85%A5%20v2.pdf" };
const PRESS_SK = { label: "広報への取材（2019年・しらべぇ）", url: "https://sirabee.com/2019/11/23/20162204333/" };

/** 検索から来た人が最初に押す4つ。押すと、その条件で店を探す欄に移る（安くだけは値段の質問へ） */
export const famiresPicks: { want: string; go: string; why: string; filter?: FamiresFilter; href: string }[] = [
  { want: "長く使う", go: "デニーズ", why: "全店に電源とWi-Fi", filter: "power", href: "#find" },
  { want: "1人で集中", go: "ガスト", why: "カウンター席のある店", filter: "solo", href: "#find" },
  { want: "席が多い", go: "マック", why: "100席以上の店を選べる", filter: "big", href: "#find" },
  { want: "安く", go: "サイゼリヤ", why: "ドリンクバー330円", href: "#price" },
];

/** 比較表。公式に手がかりがあるチェーンだけ4マスで見せ、手がかりの少ないチェーンは1行にまとめる */
export const famiresGlance: { name: string; cells?: [string, string, boolean][]; line?: string }[] = [
  { name: "デニーズ", cells: [["制限の案内なし", "", false], ["130席", "高田馬場店の例", false], ["通話は遠慮", "公式の案内", true], ["全店", "一部の席を除く", true]] },
  { name: "ガスト・ジョナサン", cells: [["禁止なし", "2019年の取材", false], [`1人席 ${skylarkCounter.length}店`, "東京", false], ["案内なし", "", false], ["1人席に", "2022年の発表", false]] },
  { name: "マクドナルド", line: "東京の359店中166店が100席以上。電源は店で確認" },
  { name: "サイゼリヤ", line: "席の数・電源・Wi-Fiは公式に案内なし" },
  { name: "ココス", line: "Wi-Fiは1日3回まで。夜は年齢の決まりあり" },
];

export const famiresChains: FamiresChain[] = [
  { name: "デニーズ", best: "迷ったらここ", rows: [
    ["勉強・長居", "時間制限の案内なし。電源の案内で「ちょっと仕事をしたい」時の利用をすすめている", "公式"],
    ["広さ", "130席（高田馬場）、124席（金沢八景）など。ほかの店の席数は公式に出ていない", "公式"],
    ["静かさ", "店内の電話とWEB会議の通話は「ご遠慮ください」。全席禁煙", "公式"],
    ["電源", "全店にあり（一部の席にはない）", "公式"],
    ["Wi-Fi", "全店。パスワードは店内の掲示", "公式"],
    ["夜", `東京${tokyo.length}店中${late}店が23時以降まで`, "公式"],
  ], src: [{ label: "よくある質問", url: "https://www.dennys.co.jp/dennys-japan/contact/" }, { label: "コンセント", url: "https://www.dennys.jp/service/charge/" }, { label: "店舗検索", url: "https://shop.dennys.jp/" }] },
  { name: "ガスト", best: "1人で使うなら", rows: [
    ["勉強・長居", "「勉強や仕事を禁止していない」「ドリンクバーだけでもよい」。混雑時は声をかけることがある（2019年の取材）", "報道"],
    ["広さ", `カウンター席がある店は東京168店中${gustoCounter}店（1店に平均5〜6席）`, "公式"],
    ["静かさ", "静かに使うための案内はない。1人席のある店を選ぶ", "要確認"],
    ["電源", "カウンター全席に設置と2022年に発表。同じ年の末に一部を見直したので、店で確認", "公式"],
    ["Wi-Fi", "全店。60分ごとにつなぎ直し、回数の制限なし", "公式"],
    ["夜", "東京168店中153店が23時以降まで", "公式"],
  ], src: [PRESS_SK, COUNTER_SK, WIFI_SK, { label: "電源の見直し（J-CAST）", url: "https://www.j-cast.com/2022/12/23453253.html" }] },
  { name: "ジョナサン", best: "朝から使うなら", rows: [
    ["勉強・長居", "ガストと同じ会社で、広報の答えも同じ（2019年。禁止していない・混雑時は声かけ）", "報道"],
    ["広さ", `カウンター席がある店は東京68店中${jonaCounter}店`, "公式"],
    ["静かさ", "静かに使うための案内はない。全席禁煙（東京の全店）", "要確認"],
    ["電源", "カウンター全席に設置と2022年に発表。今あるかは店で確認", "公式"],
    ["Wi-Fi", "全店。60分ごとにつなぎ直し", "公式"],
    ["朝・夜", "東京68店中60店が朝7時までに開き、66店が23時以降まで", "公式"],
  ], src: [PRESS_SK, COUNTER_SK, WIFI_SK] },
  { name: "マクドナルド", best: "席の多さ・24時間", rows: [
    ["勉強・長居", "公式の案内は見つからない。店の貼り紙に従う", "要確認"],
    ["広さ", "客席100席以上の店が東京359店中166店", "公式"],
    ["静かさ", "公式の案内は見つからない。昼と夕方を外す", "要確認"],
    ["電源", "公式の店舗検索にも項目がない", "要確認"],
    ["Wi-Fi", "東京359店中283店。1回60分、会員登録が必要", "公式"],
    ["夜", "24時間営業が東京に66店", "公式"],
  ], src: [{ label: "店舗検索", url: "https://map.mcdonalds.co.jp/" }, { label: "Wi-Fi", url: "https://www.mcdonalds.co.jp/shop/mcdwifi/" }] },
  { name: "サイゼリヤ", best: "いちばん安い", rows: [
    ["勉強・長居", "利用方法のページに、勉強の可否も時間制限も書かれていない", "要確認"],
    ["広さ", "席数は公式に出ていない", "要確認"],
    ["静かさ", "公式の案内は見つからない", "要確認"],
    ["電源・Wi-Fi", "利用方法（設備編）にも店舗ページにも記載なし。ない前提で行く", "要確認"],
    ["値段", "ドリンクバー単品330円、料理と一緒なら210円から", "公式"],
  ], src: [{ label: "利用方法", url: "https://www.saizeriya.co.jp/how-to-use-saizeriya/" }, { label: "メニュー", url: "https://book.saizeriya.co.jp/library/site/menu1907/book-lists/" }] },
  { name: "ココス", best: "年齢の決まりに注意", rows: [
    ["勉強・長居", "勉強の案内はない。中学生以下だけは19時以降、18歳未満だけは22時以降は使えない", "公式"],
    ["広さ・静かさ", "席数も静かさも公式の案内は見つからない", "要確認"],
    ["電源", "よくある質問に記載なし", "要確認"],
    ["Wi-Fi", "1回60分、1日3回まで。富山・石川・福井・岐阜・滋賀・奈良・京都の店は使えない", "公式"],
  ], src: [{ label: "よくあるご質問", url: "https://www.cocos-jpn.co.jp/faq/" }] },
];

export const famiresArticle: Article = {
  slug: "famires-study-power-wifi",
  title: "ファミレスで勉強していい？長居できる店の選び方｜ガスト・サイゼ・マック・デニーズの広さ・静かさ・電源を比較",
  lead: "ファミレスやマクドナルドで長く勉強するときに気になる、勉強していいか・席の広さ・静かさ・電源・値段を、各社の公式情報で調べて比べました。公式で分からないことは「要確認」と書いています。",
  purpose: "work",
  publishedAt: DENNYS_CHECKED,
  readMin: 4,
  answer: "主な6チェーンの公式に、勉強の禁止も時間の上限も見つからなかった。混んできたら席をゆずり、店の貼り紙があれば従う。",
  body: [
    { famires: "guide" },
    { famires: "qa" },
    { famires: "sources" },
    { p: "設備・値段・営業時間は変わることがあります。お出かけ前に、各社の公式サイトで確認してください。" },
  ],
  faq: [
    { q: "迷惑にならない使い方は？", a: "昼食と夕食のあいだの時間に行き、1人ならカウンター席か2人席を選びます。席を待つ人が出たら切り上げてください。ガスト・ジョナサンの広報は2019年の取材に、混雑時は声をかけることがあると答えています。" },
    { q: "ドリンクバーだけでもいい？いくら？", id: "price", a: `ガスト・ジョナサンの広報は、ドリンクバーだけでもよいと答えています（2019年の取材）。デニーズは朝6〜11時なら、ドリンクバーだけで396円です。値段は税込、${C}に公式メニューで確認。店によって違うことがあります。`, table: { cols: ["", "飲み物だけ", "料理と一緒"], rows: [
      ["サイゼリヤ", "330円", "210円〜"],
      ["ガスト", "439〜549円", "250〜329円"],
      ["ココス", "495円", "店で確認"],
      ["ジョナサン", "549円〜", "439円〜"],
      ["デニーズ", "638円", "495円"],
    ] } },
    { q: "コンセントはどの席にある？", a: "デニーズは全店にありますが、ない席もあります。入るときに「コンセントのある席で」と伝えるのが確実です。ガスト・ジョナサンは、2022年にカウンター全席への設置を発表し、同じ年の末に一部を見直しました。今使えるかは店で確認してください。" },
    { q: "Wi-Fiは何分使える？", a: "ガスト・ジョナサンは60分ごとにつなぎ直せば、何回でも使えます。マクドナルドは1回60分で会員登録が必要、ココスは1回60分で1日3回までです。デニーズは全店で使え、パスワードは店内に掲示されています。サイゼリヤは公式に案内がありません。" },
    { q: "高校生だけで夜に使える？", a: "ココスは、18歳未満だけなら夜10時まで、中学生以下だけなら夜7時までです（公式）。ほかのチェーンは公式に見つからなかったので、遅い時間は店に確認してください。" },
    { q: "朝早くや夜中も開いている？", a: `東京のデニーズは${tokyo.length}店中${early}店が平日の朝7時までに開き、${late}店が夜11時以降まで開いています。夜中に使うなら、24時間営業のマクドナルドが東京に66店あります。デニーズ・ココス・サイゼリヤは、夜10時以降に10%の深夜料金がかかります。` },
  ],
};
