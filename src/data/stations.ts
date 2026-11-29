import type { Station } from "@/lib/types";

// 駅の一覧。座標は駅のおおよその中心。
export const stations: Station[] = [
  { slug: "shibuya", romaji: "Shibuya", lineColor: "#80C241", name: "渋谷", kana: "しぶや", lines: ["JR山手線", "東急東横線", "東京メトロ銀座線"], lat: 35.658, lng: 139.7016, blurb: "再開発で新しいビルが増えたエリア。駅の東西で雰囲気が大きく変わる。" },
  { slug: "shinjuku", romaji: "Shinjuku", lineColor: "#80C241", name: "新宿", kana: "しんじゅく", lines: ["JR山手線", "小田急線", "京王線"], lat: 35.6896, lng: 139.7006, blurb: "乗り換えの合間にも使える。出口が多いので、どの口から近いかで選ぶ。" },
  { slug: "ikebukuro", romaji: "Ikebukuro", lineColor: "#80C241", name: "池袋", kana: "いけぶくろ", lines: ["JR山手線", "東武東上線", "西武池袋線"], lat: 35.7295, lng: 139.7109, blurb: "東口と西口で街の性格が違う。大型の商業施設が多い。" },
  { slug: "tokyo", romaji: "Tokyo", lineColor: "#80C241", name: "東京", kana: "とうきょう", lines: ["JR山手線", "東海道新幹線", "東京メトロ丸ノ内線"], lat: 35.6812, lng: 139.7671, blurb: "出張の前後や新幹線の待ち時間に。八重洲側と丸の内側で探す。" },
  { slug: "shinagawa", romaji: "Shinagawa", lineColor: "#80C241", name: "品川", kana: "しながわ", lines: ["JR山手線", "京急本線", "東海道新幹線"], lat: 35.6285, lng: 139.7388, blurb: "港南口はオフィス街、高輪口はホテルが多いエリア。" },
  { slug: "ebisu", romaji: "Ebisu", lineColor: "#80C241", name: "恵比寿", kana: "えびす", lines: ["JR山手線", "東京メトロ日比谷線"], lat: 35.6467, lng: 139.7101, blurb: "落ち着いた小さな店が多いエリア。席数は事前に確認を。" },
  { slug: "nakameguro", romaji: "Naka-meguro", lineColor: "#DA0442", name: "中目黒", kana: "なかめぐろ", lines: ["東急東横線", "東京メトロ日比谷線"], lat: 35.644, lng: 139.6988, blurb: "目黒川沿いは週末に混みやすい。平日の日中が狙い目。" },
  { slug: "kichijoji", romaji: "Kichijoji", lineColor: "#F15A22", name: "吉祥寺", kana: "きちじょうじ", lines: ["JR中央線", "京王井の頭線"], lat: 35.7031, lng: 139.5798, blurb: "個人経営の店が多い街。公園帰りの犬連れも多い。" },
  { slug: "akihabara", romaji: "Akihabara", lineColor: "#80C241", name: "秋葉原", kana: "あきはばら", lines: ["JR山手線", "JR総武線", "つくばエクスプレス"], lat: 35.6984, lng: 139.7731, blurb: "電気街と昭和通り側で客層が変わる。夜遅くまで開く店も探せる。" },
  { slug: "yokohama", romaji: "Yokohama", lineColor: "#00B2E5", name: "横浜", kana: "よこはま", lines: ["JR東海道線", "東急東横線", "相鉄線"], lat: 35.4658, lng: 139.6223, blurb: "西口と東口で商業施設が分かれる。乗り換えついでに寄りやすい。" },
  { slug: "takadanobaba", romaji: "Takadanobaba", lineColor: "#80C241", name: "高田馬場", kana: "たかだのばば", lines: ["JR山手線", "西武新宿線", "東京メトロ東西線"], lat: 35.7128, lng: 139.7038, blurb: "大学や専門学校が多い学生の街。早稲田通り沿いに店が集まる。" },
  { slug: "gotanda", romaji: "Gotanda", lineColor: "#80C241", name: "五反田", kana: "ごたんだ", lines: ["JR山手線", "東急池上線", "都営浅草線"], lat: 35.6262, lng: 139.7236, blurb: "スタートアップのオフィスが多いエリア。西口側に店が多い。" },
  { slug: "ochanomizu", romaji: "Ochanomizu", lineColor: "#F15A22", name: "御茶ノ水", kana: "おちゃのみず", lines: ["JR中央線", "JR総武線", "東京メトロ丸ノ内線"], lat: 35.6996, lng: 139.765, blurb: "大学や予備校が多い学生の街。神保町まで歩いて回れる。" },
  { slug: "tamachi", romaji: "Tamachi", lineColor: "#80C241", name: "田町", kana: "たまち", lines: ["JR山手線", "JR京浜東北線", "都営三田線（三田駅）"], lat: 35.6457, lng: 139.7476, blurb: "大学とオフィスが集まるエリア。西口は三田側、東口は芝浦側。" },
  { slug: "komazawadaigaku", romaji: "Komazawa-daigaku", lineColor: "#20A288", name: "駒沢大学", kana: "こまざわだいがく", lines: ["東急田園都市線"], lat: 35.6331, lng: 139.6613, blurb: "駒沢オリンピック公園の最寄り。公園帰りの犬連れが多いエリア。" },
  { slug: "sangenjaya", romaji: "Sangen-jaya", lineColor: "#20A288", name: "三軒茶屋", kana: "さんげんぢゃや", lines: ["東急田園都市線", "東急世田谷線"], lat: 35.6437, lng: 139.6702, blurb: "世田谷通りと国道246号が分かれる街。路地に小さな店が多い。" },
  { slug: "gakugeidaigaku", romaji: "Gakugei-daigaku", lineColor: "#DA0442", name: "学芸大学", kana: "がくげいだいがく", lines: ["東急東横線"], lat: 35.6287, lng: 139.6851, blurb: "商店街が長く続く住宅地。碑文谷公園や駒沢通り沿いに店が多い。" },
  { slug: "yutenji", romaji: "Yutenji", lineColor: "#DA0442", name: "祐天寺", kana: "ゆうてんじ", lines: ["東急東横線"], lat: 35.6372, lng: 139.6911, blurb: "中目黒と学芸大学の間の落ち着いた住宅地。" },
  { slug: "jiyugaoka", romaji: "Jiyugaoka", lineColor: "#DA0442", name: "自由が丘", kana: "じゆうがおか", lines: ["東急東横線", "東急大井町線"], lat: 35.6076, lng: 139.6688, blurb: "雑貨とスイーツの店が多い街。九品仏川緑道は犬の散歩道としても人気。" },
  { slug: "daikanyama", romaji: "Daikanyama", lineColor: "#DA0442", name: "代官山", kana: "だいかんやま", lines: ["東急東横線"], lat: 35.6481, lng: 139.7033, blurb: "旧山手通り沿いにテラスのある店が多い。西郷山公園も近い。" },
  { slug: "shimokitazawa", romaji: "Shimo-kitazawa", lineColor: "#2288CC", name: "下北沢", kana: "しもきたざわ", lines: ["小田急線", "京王井の頭線"], lat: 35.6614, lng: 139.668, blurb: "古着と小さなカフェの街。線路跡の下北線路街も散歩しやすい。" },
  { slug: "umegaoka", romaji: "Umegaoka", lineColor: "#2288CC", name: "梅ヶ丘", kana: "うめがおか", lines: ["小田急線"], lat: 35.6556, lng: 139.6534, blurb: "羽根木公園の最寄り。静かな住宅地。" },
  { slug: "denenchofu", romaji: "Den-en-chofu", lineColor: "#DA0442", name: "田園調布", kana: "でんえんちょうふ", lines: ["東急東横線", "東急目黒線"], lat: 35.5966, lng: 139.6675, blurb: "駅前から放射状に並木道が広がる住宅地。多摩川も近い。" },
  { slug: "kamata", romaji: "Kamata", lineColor: "#00B2E5", name: "蒲田", kana: "かまた", lines: ["JR京浜東北線", "東急池上線", "東急多摩川線"], lat: 35.5626, lng: 139.7161, blurb: "大田区の中心。西口と東口で街の雰囲気が変わる。" },
  { slug: "machida", romaji: "Machida", lineColor: "#9ACD32", name: "町田", kana: "まちだ", lines: ["JR横浜線", "小田急線"], lat: 35.5421, lng: 139.4456, blurb: "JRと小田急の駅が少し離れている。乗り換えは歩いて数分。" },
  { slug: "shakujiikoen", romaji: "Shakujii-koen", lineColor: "#E8A31A", name: "石神井公園", kana: "しゃくじいこうえん", lines: ["西武池袋線"], lat: 35.7436, lng: 139.6066, blurb: "石神井公園の池のまわりは犬の散歩コースとして人気。" },
];

export const stationBySlug = (slug: string) => stations.find((s) => s.slug === slug);
