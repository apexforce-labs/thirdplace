import type { Listing } from "./listings";

/**
 * チェーン以外のお店（個人店・1〜数店舗だけのお店）。
 * listings.ts の一覧に混ぜて使う。書き方のルールは listings.ts と同じ（出典で確認できた事実だけ）。
 */
const hp = (id: string) => ({ label: "ホットペッパーグルメ 店舗ページ（お店の掲載情報）", url: `https://www.hotpepper.jp/${id}/`, official: false });

export const independentListings: Listing[] = [
  // ---- 渋谷 ----
  {
    id: "fabcafe-tokyo", name: "FabCafe Tokyo", kind: "cafe", station: "shibuya", purposes: ["work"],
    lat: 35.6560, lng: 139.6953, address: "東京都渋谷区道玄坂1-22-7 道玄坂ピア 1F",
    access: "京王井の頭線 神泉駅 南口から徒歩3分、JR渋谷駅から徒歩10分",
    hours: "10:00–20:00（イベントで変わる日あり）",
    facts: [
      { label: "電源", value: "電源を無料で開放（公式に記載）", src: 0 },
      { label: "Wi-Fi", value: "無料で開放（公式に記載）", src: 0 },
    ],
    sources: [{ label: "FabCafe Tokyo 公式サイト", url: "https://fabcafe.com/jp/tokyo/", official: true }],
    note: "レーザーカッターなどの工作機械があるものづくりカフェ。神泉駅からの方が近い。",
    checkedAt: "2026-12-03", indie: true,
  },
  {
    id: "freeman-cafe-shibuya", name: "FREEMAN CAFE 渋谷メトロプラザ", kind: "cafe", station: "shibuya", purposes: ["work"],
    lat: 35.6615, lng: 139.7024, address: "東京都渋谷区渋谷1-16-14 メトロプラザ 2F",
    access: "東京メトロ・東急 渋谷駅 B1出口からすぐ",
    hours: "毎日 9:00–23:00（1月1日・3月6日はビル休館で休み）",
    facts: [
      { label: "電源", value: "全席電源完備", src: 0 },
      { label: "Wi-Fi", value: "あり", src: 0 },
      { label: "席数", value: "96席", src: 0 },
      { label: "たばこ", value: "全席禁煙（喫煙専用室あり）", src: 0 },
    ],
    sources: [hp("strJ001262731")],
    note: "全席に電源がある広いカフェ。駅の出口からすぐで、宮下公園の向かい。",
    checkedAt: "2026-12-03", indie: true,
  },
  {
    id: "moja-shibuya", name: "MOJA in the HOUSE", kind: "cafe", station: "shibuya", purposes: ["work"],
    lat: 35.6612, lng: 139.7044, address: "東京都渋谷区渋谷1-11-1 2F",
    access: "渋谷駅から徒歩7分、表参道駅から徒歩12分",
    hours: "毎日 11:00–23:00（年末年始は休み）",
    facts: [
      { label: "電源", value: "カウンター席にコンセントあり", src: 0 },
      { label: "Wi-Fi", value: "あり", src: 0 },
      { label: "席数", value: "124席", src: 0 },
      { label: "たばこ", value: "全席禁煙", src: 0 },
    ],
    sources: [hp("strJ000686145")],
    note: "ワッフルチキンが名物のカフェダイニング。作業はコンセントのあるカウンター席で。",
    checkedAt: "2026-12-03", indie: true,
  },
  {
    id: "hoshino-teleca-shibuya", name: "CAFE ホシノテレカ", kind: "cafe", station: "shibuya", purposes: ["work"],
    lat: 35.6591, lng: 139.7083, address: "東京都渋谷区渋谷2-4-6 animoshibuya 2F",
    access: "渋谷駅から徒歩約9分、表参道駅から徒歩約10分",
    hours: "毎日 11:00–22:00",
    facts: [
      { label: "電源", value: "カウンターとテーブルに電源タップ完備", src: 0 },
      { label: "Wi-Fi", value: "あり", src: 0 },
      { label: "席数", value: "17席", src: 0 },
      { label: "たばこ", value: "全席禁煙", src: 0 },
    ],
    sources: [hp("strJ003736637")],
    note: "17席の小さなカフェ。駅の東側、青山通り寄りにある。",
    checkedAt: "2026-12-03", indie: true,
  },
  // ---- 五反田 ----
  {
    id: "mobacafe-gotanda", name: "MOBaCAFE（モバカフェ）", kind: "cafe", station: "gotanda", purposes: ["work"],
    lat: 35.6256, lng: 139.7259, address: "東京都品川区東五反田2-3-2 タイセイビル 1F",
    access: "JR五反田駅 東口から徒歩3分",
    hours: "平日 8:00–20:00、土日祝 8:30–20:00",
    facts: [
      { label: "電源", value: "店内の多くの席で使える", src: 0 },
      { label: "Wi-Fi", value: "店内の多くの席で使える", src: 0 },
      { label: "席", value: "入口の横にテラス席あり。オンラインミーティング用のスペースもある", src: 0 },
    ],
    sources: [
      { label: "しながわ観光協会 MOBa CAFE", url: "https://shinagawa-kanko.or.jp/spot/mobacafe/", official: false },
      { label: "MOBaCAFE 公式Instagram", url: "https://www.instagram.com/mobacafe/", official: true },
    ],
    note: "朝8時から開いている駅近のカフェ。営業時間の変更はお店のInstagramで案内。",
    checkedAt: "2026-12-03", indie: true,
  },
  {
    id: "times-cafe-gotanda", name: "Times CAFÉ 五反田", kind: "cafe", station: "gotanda", purposes: ["work"],
    lat: 35.6260, lng: 139.7221, address: "東京都品川区西五反田2-20-4 パーク24グループ本社ビル 2F",
    access: "JR五反田駅 西口から徒歩2〜3分",
    hours: "平日 8:00–19:00、土日祝 11:00–18:00（夏季・年末年始は休み）",
    facts: [
      { label: "電源", value: "電源あり", src: 0 },
      { label: "Wi-Fi", value: "無料Wi-Fiあり", src: 0 },
      { label: "席数", value: "46席（テラス席あり）", src: 0 },
      { label: "たばこ", value: "喫煙スペースなし", src: 0 },
    ],
    sources: [
      { label: "タイムズクラブ「Wi-Fi・電源あり！五反田のおしゃれカフェ」（運営会社のサイト）", url: "https://www.timesclub.jp/sp/tanomachi_ex/tokyo/gotanda/003.html", official: true },
      { label: "タイムズクラブ Times CAFÉ 店舗情報", url: "https://www.timesclub.jp/benefit/shop/gourmet/detail.jsp?shop=S000044796", official: true },
    ],
    note: "駐車場のタイムズを運営する会社の本社ビルにある1店だけのカフェ。土日は11時から。",
    checkedAt: "2026-12-03", indie: true,
  },
  // ---- 秋葉原 ----
  {
    id: "cafe-menu-akihabara", name: "cafe MENU（カフェ メニュー）", kind: "cafe", station: "akihabara", purposes: ["work"],
    lat: 35.7018, lng: 139.7714, address: "東京都千代田区外神田3-15-6 小暮末広ビル 2F",
    access: "銀座線 末広町駅から徒歩約6分、JR秋葉原駅から徒歩約8分",
    hours: "毎日 12:00–20:00（イベントで貸切の日あり）",
    facts: [
      { label: "電源", value: "全席電源完備", src: 0 },
      { label: "Wi-Fi", value: "あり", src: 0 },
      { label: "席数", value: "12席", src: 0 },
      { label: "たばこ", value: "全席禁煙", src: 0 },
    ],
    sources: [hp("strJ003324302")],
    note: "全席に電源がある12席の小さなカフェ。イベントの貸切がある日は入れないので、行く前に確認を。",
    checkedAt: "2026-12-03", indie: true,
  },
  {
    id: "atelier-akiba-cafe", name: "創作空間cafe アトリエ あきば店", kind: "cafe", station: "akihabara", purposes: ["work"],
    lat: 35.7037, lng: 139.7744, address: "東京都台東区上野5-9-20 2k540 M-4区画",
    access: "JR秋葉原駅 電気街口・中央改札口から徒歩6分、御徒町駅 南口から徒歩4分",
    hours: "月・木〜日 11:30–20:00、火 11:30–18:00（水曜休み）",
    facts: [
      { label: "電源", value: "コンセントが使える", src: 0 },
      { label: "Wi-Fi", value: "あり", src: 0 },
      { label: "席数", value: "22席", src: 0 },
      { label: "時間制限", value: "フリータイムは入店から19:50まで（ドリンク飲み放題）", src: 0 },
      { label: "たばこ", value: "全席禁煙", src: 0 },
    ],
    sources: [hp("strJ004661207")],
    note: "高架下のものづくりの街「2k540」にある、ドリンク飲み放題の創作カフェ。缶バッジづくりもできる。",
    checkedAt: "2026-12-03", indie: true,
  },
];
