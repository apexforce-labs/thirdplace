import type { Article } from "@/lib/types";
import { DENNYS_CHECKED, DENNYS_TOTAL, dennysStores } from "./dennysStores";
import { skylarkCounter } from "./famiresStores";

/**
 * 「ファミレス 勉強」「ガスト／サイゼリヤ／マック 勉強」に答える記事。
 * 最初の1〜2画面で答えが見つかるように、答え → チェーンのボタン（押すと1枚の答え、押さなければ比較表） → 店を探す → 質問（畳む）の順に置く。
 * 店の一覧は並べない。駅名を入れるか地名を押したときだけ数店を出す。
 * 取材や発表がもとの内容には年を添え、公式を調べても出てこなかったことは「案内なし」と書く。
 * 店数は 2027-01-02 に各社の公式の店舗検索で数えた（東京都：ガスト168店、ジョナサン68店、マクドナルド359店）。
 */
/** チェーン1枚の答え。rows は [項目, 答え, 補足]。公式で見つからなかったことは「案内なし」と書く */
export type FamiresChain = {
  id: string; name: string; short: string; tag: string; verdict: string;
  rows: [string, string, string][];
  /** 下の店さがしで絞り込む名前（データがあるチェーンだけ） */ find?: string;
  /** 公式の店舗検索 */ shop: string;
  /** そのチェーンだけの詳しい記事 */ more?: { slug: string; label: string };
  src: { label: string; url: string }[];
};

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

/** 比較表。公式に手がかりがあるチェーンだけ4マスで見せ、手がかりの少ないチェーンは1行にまとめる */
export const famiresGlance: { name: string; cells?: [string, string, boolean][]; line?: string }[] = [
  { name: "デニーズ", cells: [["制限の案内なし", "", false], ["130席", "高田馬場店の例", false], ["通話は遠慮", "公式の案内", true], ["全店", "一部の席を除く", true]] },
  { name: "ガスト・ジョナサン", cells: [["禁止なし", "2019年の取材", false], [`1人席 ${skylarkCounter.length}店`, "東京", false], ["案内なし", "", false], ["1人席に", "2022年の発表", false]] },
  { name: "マクドナルド", line: "東京の359店中166店が100席以上。電源は店で確認" },
  { name: "サイゼリヤ", line: "席の数・電源・Wi-Fiは公式に案内なし" },
  { name: "ココス", line: "Wi-Fiは1日3回まで。夜は年齢の決まりあり" },
];

/** ボタンの並びは、チェーン名つきの検索が多い順（マック → ガスト → サイゼリヤ → …） */
export const famiresChains: FamiresChain[] = [
  { id: "mac", name: "マクドナルド", short: "マック", tag: "席が多い", find: "マクドナルド", shop: "https://map.mcdonalds.co.jp/", more: { slug: "mcdonalds-study", label: "何を頼む・何時間まで・席の多い店の探し方" },
    verdict: "勉強を禁止する決まりは、公式に見つからない。席の多い店を選べるのが強み。",
    rows: [
      ["長居", "時間制限の案内なし", "混んだら席をゆずる"],
      ["電源", "店で確認", "公式の店舗検索に項目がない"],
      ["広さ", "100席以上が166店", "東京359店のうち"],
      ["静かさ", "案内なし", "席の多い店で、昼と夕方を外す"],
      ["Wi-Fi", "東京283店で使える", "1回60分・会員登録が必要"],
      ["値段", "コーヒー140円〜", "特殊立地の店などは違う"],
      ["時間", "24時間営業が66店", "東京"],
    ], src: [{ label: "店舗検索", url: "https://map.mcdonalds.co.jp/" }, { label: "Wi-Fi", url: "https://www.mcdonalds.co.jp/shop/mcdwifi/" }, { label: "メニュー", url: "https://www.mcdonalds.co.jp/menu/drink/" }] },
  { id: "gusto", name: "ガスト", short: "ガスト", tag: "1人で集中", find: "ガスト", shop: "https://store-info.skylark.co.jp/",
    verdict: "2019年の取材に、会社が「禁止していない」と回答。1人ならカウンター席のある店へ。",
    rows: [
      ["長居", "時間制限の案内なし", "混雑時は声かけも（2019年の取材）"],
      ["電源", "カウンター席にある店も", "2022年に設置を発表、年末に一部見直し。店で確認"],
      ["広さ", `カウンター席が${gustoCounter}店`, "東京168店のうち。1店に平均5〜6席"],
      ["静かさ", "案内なし", "4人席よりカウンター席を選ぶ"],
      ["Wi-Fi", "全店で使える", "60分ごとにつなぎ直し・回数制限なし"],
      ["値段", "ドリンクバー439円〜", "料理と一緒なら250円〜"],
      ["時間", "153店が夜11時以降まで", "東京168店のうち。113店は朝7時までに開く"],
    ], src: [PRESS_SK, COUNTER_SK, { label: "電源の見直し（J-CAST）", url: "https://www.j-cast.com/2022/12/23453253.html" }, WIFI_SK] },
  { id: "saizeriya", name: "サイゼリヤ", short: "サイゼリヤ", tag: "いちばん安い", shop: "https://shop.saizeriya.co.jp/sz_restaurant/",
    verdict: "勉強を禁止する決まりは、公式に見つからない。電源もWi-Fiも案内がないので、紙の教材向き。",
    rows: [
      ["長居", "時間制限の案内なし", "混んだら席をゆずる"],
      ["電源", "案内なし", "ない前提で、充電して行く"],
      ["広さ", "案内なし", "席の数は公式に出ていない"],
      ["静かさ", "案内なし", "昼と夕方を外す"],
      ["Wi-Fi", "案内なし", "スマホの回線を使う"],
      ["値段", "ドリンクバー330円", "料理と一緒なら210円〜"],
      ["時間", "店ごとに違う", "公式の店舗検索で見られる"],
    ], src: [{ label: "利用方法", url: "https://www.saizeriya.co.jp/how-to-use-saizeriya/" }, { label: "メニュー", url: "https://book.saizeriya.co.jp/library/site/menu1907/book-lists/" }] },
  { id: "dennys", name: "デニーズ", short: "デニーズ", tag: "長く使う", find: "デニーズ", shop: "https://shop.dennys.jp/",
    verdict: "全店に電源とWi-Fiがあり、店内の通話は控えるよう案内している。長く使う日の第一候補。",
    rows: [
      ["長居", "時間制限の案内なし", "「ちょっと仕事をしたい」時にもと案内"],
      ["電源", "全店にある", "ない席もあるので、入るときに伝える"],
      ["広さ", "130席の店もある", "高田馬場店の例。席数が分かる店は少ない"],
      ["静かさ", "通話は遠慮", "電話とWEB会議の両方。全席禁煙"],
      ["Wi-Fi", "全店で使える", "パスワードは店内に掲示"],
      ["値段", "ドリンクバー638円", "朝6〜11時は396円、料理と一緒なら495円"],
      ["時間", `${late}店が夜11時以降まで`, `東京${tokyo.length}店のうち。${early}店は朝7時までに開く`],
    ], src: [{ label: "よくある質問", url: "https://www.dennys.co.jp/dennys-japan/contact/" }, { label: "コンセント", url: "https://www.dennys.jp/service/charge/" }, { label: "ドリンクバー", url: "https://www.dennys.jp/menu/drink-bar/" }] },
  { id: "jonathan", name: "ジョナサン", short: "ジョナサン", tag: "朝早くから", find: "ジョナサン", shop: "https://store-info.skylark.co.jp/",
    verdict: "ガストと同じ会社で、2019年の取材に「禁止していない」と回答。朝7時までに開く店が多い。",
    rows: [
      ["長居", "時間制限の案内なし", "混雑時は声かけも（2019年の取材）"],
      ["電源", "カウンター席にある店も", "2022年に設置を発表、年末に一部見直し。店で確認"],
      ["広さ", `カウンター席が${jonaCounter}店`, "東京68店のうち"],
      ["静かさ", "案内なし", "全席禁煙（東京の全店）"],
      ["Wi-Fi", "全店で使える", "60分ごとにつなぎ直し・回数制限なし"],
      ["値段", "ドリンクバー549円〜", "料理と一緒なら439円〜（平日昼は296円〜）"],
      ["時間", "60店が朝7時までに開く", "東京68店のうち。66店は夜11時以降まで"],
    ], src: [PRESS_SK, COUNTER_SK, WIFI_SK] },
  { id: "cocos", name: "ココス", short: "ココス", tag: "夜は年齢制限", shop: "https://maps.cocos-jpn.co.jp/jp/index.html",
    verdict: "勉強を禁止する決まりは、公式に見つからない。18歳未満だけなら夜10時まで。",
    rows: [
      ["長居", "時間制限の案内なし", "中学生以下だけなら夜7時まで"],
      ["電源", "店で確認", "よくある質問に記載がない"],
      ["広さ", "案内なし", "席の数は公式に出ていない"],
      ["静かさ", "案内なし", "昼と夕方を外す"],
      ["Wi-Fi", "1回60分・1日3回", "北陸・岐阜・滋賀・奈良・京都は対象外"],
      ["値段", "ドリンクバー495円", "夜10時以降の来店は10%の深夜料金"],
      ["時間", "店ごとに違う", "公式の店舗検索で見られる"],
    ], src: [{ label: "よくあるご質問", url: "https://www.cocos-jpn.co.jp/faq/" }] },
];

export const famiresArticle: Article = {
  slug: "famires-study-power-wifi",
  title: "ファミレスで勉強していい？長居できる店の選び方｜ガスト・サイゼリヤ・デニーズ・マックの電源・広さ・静かさ",
  lead: "ファミレスやマクドナルドで長く勉強するときに気になる、勉強していいか・席の広さ・静かさ・電源・値段を、各社の公式情報で調べて比べました。公式で分からないことは「要確認」と書いています。",
  purpose: "work",
  publishedAt: DENNYS_CHECKED,
  readMin: 4,
  answer: "主な6チェーンの公式に、勉強の禁止も時間の上限も見つからなかった。混んできたら席をゆずり、店の貼り紙があれば従う。",
  body: [
    { famires: "guide" },
    { famires: "qa" },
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
    { q: "高校生だけで夜に使える？", a: "ココスは、18歳未満だけなら夜10時まで、中学生以下だけなら夜7時までです（公式）。ほかのチェーンは公式に見つからなかったので、遅い時間は店に確認してください。" },
    { q: "朝早くや夜中も開いている？", a: `東京のデニーズは${tokyo.length}店中${early}店が平日の朝7時までに開き、${late}店が夜11時以降まで開いています。夜中に使うなら、24時間営業のマクドナルドが東京に66店あります。デニーズ・ココス・サイゼリヤは、夜10時以降に10%の深夜料金がかかります。` },
  ],
};
