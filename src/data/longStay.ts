/**
 * 時間制限なしで長居できる作業場所（東京）。各店の公式サイトに書かれている「席の時間」のルールだけで分けた。
 * free＝ドリンク1杯で席の時間制限なし（公式に明記）／welcome＝公式に「長時間利用OK・長居歓迎」と書いている店／
 * paid＝時間で払い、1日の上限がある場所／busy＝混雑時だけ時間制になる店。2027-01-01に公式サイトで確認。
 * place は、このサイトに店舗ページがある店の id。near は満席のときに案内する /work/ の駅。
 */
export const LS_CHECKED = "2027-01-01";
export type LongStayGroup = "free" | "welcome" | "paid" | "busy";
export type LongStayRow = {
  id: string; name: string; group: LongStayGroup; area: string; access: string; hours: string;
  seats: string; power: string; wifi: string; price: string; rule: string; call: string;
  url: string; place?: string; near?: string; late?: boolean; early?: boolean;
  /** 地図で行き方を開くための住所（公式の表記） */
  addr?: string;
  /** 毎日同じ営業時間の店だけ：開店・閉店（0時からの分。翌2:00＝1560）と休みの曜日（0＝日）。「いま開いているか」に使う */
  t?: [number, number]; off?: number[];
};
const SC_RULE = "席の時間制限なし（24時間が上限）。10分以上外に出たらドリンクの買い直し。飲食物の持ち込み不可";
const SC_CALL = "会話・電話OK。Web会議はイヤホン・マイクで";
const sc = (id: string, name: string, area: string, access: string, hours: string, seats: string, price: string, extra: Partial<LongStayRow> = {}): LongStayRow => ({
  id: `selfcafe-${id}`, name: `セルフカフェ ${name}`, group: "free", area, access, hours, seats, power: "あり（一部の席はなし）", wifi: "あり（時間制限なし）",
  price, rule: SC_RULE, call: SC_CALL, url: `https://selfcafe.jp/shop/tokyo/${id}/`, ...extra,
});
export const longStays: LongStayRow[] = [
  sc("shibuyajinnan", "渋谷神南店", "渋谷", "渋谷駅から徒歩5分（地下2階）", "6:00〜翌2:00", "94席", "ドリンク1杯（無人・キャッシュレス）", { addr: "東京都渋谷区神南1-19-14 クリスタルポイント地下2階", t: [360, 1560], near: "shibuya", late: true, early: true }),
  sc("shinjukunishiguchi", "新宿西口Shinjuku Future Gallery店", "新宿", "新宿駅から徒歩1分", "10:00〜20:00（日曜・年末年始休み）", "30席", "ドリンク1杯 440円", { addr: "東京都新宿区西新宿1-5-11 新宿三葉ビル1階", t: [600, 1200], off: [0], near: "shinjuku" }),
  sc("waseda", "早稲田店", "早稲田", "東西線 早稲田駅から徒歩1分（4階）", "6:00〜24:00", "50席", "ドリンク1杯 400〜440円", { addr: "東京都新宿区馬場下町61-6 高橋ビル4階", t: [360, 1440], near: "takadanobaba", late: true, early: true }),
  sc("otsukaminamiguchi", "大塚駅南口店", "大塚", "JR大塚駅から徒歩1分（6階）", "6:00〜24:00", "48席", "ドリンク1杯 390〜460円", { addr: "東京都豊島区南大塚2-46-3 大塚グリーンビル6階", t: [360, 1440], near: "ikebukuro", late: true, early: true }),
  sc("sugamominamiguchi", "巣鴨駅南口店", "巣鴨", "JR巣鴨駅から徒歩1分（2階）", "5:00〜翌1:00", "30席", "ドリンク1杯 390〜460円", { addr: "東京都豊島区巣鴨1-17-8 nZ1178ビル2階", t: [300, 1500], late: true, early: true }),
  sc("shimotakaido", "下高井戸店", "下高井戸", "京王線 下高井戸駅から徒歩1分（3階）", "5:00〜翌1:00", "33席", "ドリンク1杯 400〜460円", { addr: "東京都世田谷区赤堤4-45-11 第62東京ビル3階", t: [300, 1500], late: true, early: true }),
  sc("chitosekarasuyama", "千歳烏山店", "千歳烏山", "京王線 千歳烏山駅から徒歩2分（3階）", "5:00〜翌1:00", "45席", "ドリンク1杯 400〜460円", { addr: "東京都世田谷区南烏山6-3-14 池田ビル3階", t: [300, 1500], late: true, early: true }),
  sc("umejima", "梅島店", "梅島", "東武スカイツリーライン 梅島駅から徒歩1分（4階）", "5:00〜翌4:00", "30席", "ドリンク1杯 390〜460円", { addr: "東京都足立区梅田8-3-9 石井サニービル4階", t: [300, 1680], late: true, early: true }),
  {
    id: "smart-cafe-akihabara", addr: "東京都千代田区神田須田町2-25-2 GYB秋葉原1F", t: [0, 1440], name: "スマートカフェ 秋葉原店", group: "free", area: "秋葉原", access: "秋葉原駅から徒歩3分", hours: "24時間（12/30〜1/3は休み）",
    seats: "公式に記載なし", power: "あり", wifi: "あり", price: "ドリンク1杯 480円", rule: "時間制限なし。会員登録不要。10分以上外に出たらドリンクの買い直し。持ち込み不可",
    call: "会話・電話OK（まわりに配慮）", url: "https://www.smart-cafe.jp/faq.html", place: "smart-cafe-akihabara", near: "akihabara", late: true, early: true,
  },
  {
    id: "billys-cafe-kichijoji", addr: "東京都武蔵野市吉祥寺本町1-11-21 ロイビル4F", name: "BILLY's CAFE", group: "welcome", area: "吉祥寺", access: "吉祥寺駅から徒歩5分（4階）", hours: "日によって変わる（公式のスケジュールで確認）",
    seats: "公式に記載なし（間隔は広め）", power: "あり（テラス席も）", wifi: "無料（時間無制限）", price: "カフェのメニューを注文",
    rule: "公式に「長時間利用も可能」「時間制限なし」。充電器やPC台の貸し出しあり", call: "WEB会議OK（カメラ・通話）", url: "https://www.billys-cafe.com/", place: "billys-cafe-kichijoji", near: "kichijoji",
  },
  {
    id: "over-coffee-hub-kichijoji", addr: "東京都武蔵野市吉祥寺本町2-10-6", t: [630, 1080], name: "OVER COFFEE HUB（1階カフェ）", group: "welcome", area: "吉祥寺", access: "吉祥寺駅 北口から徒歩3分", hours: "10:30〜18:00（年末年始休み）",
    seats: "公式に記載なし", power: "全席あり", wifi: "高速Wi-Fi", price: "カフェのメニューを注文",
    rule: "公式に「長時間滞在歓迎」。予約なしで営業時間内いつまでも", call: "1階カフェでは通話・ビデオ会議は控える", url: "https://www.overcoffee.jp/coworking-cafe-service-kichijoji", place: "over-coffee-hub-kichijoji", near: "kichijoji",
  },
  {
    id: "cafekolm-shimouma", addr: "東京都世田谷区下馬3-38-2", t: [660, 1020], name: "Cafekolm", group: "welcome", area: "三軒茶屋", access: "三軒茶屋駅から徒歩12分（バス「日大前」から1分）", hours: "11:00〜17:00（不定休）",
    seats: "18席", power: "全席あり", wifi: "無料", price: "カフェのメニューを注文",
    rule: "公式に「作業や読書での長居も歓迎」。公式サイトから席の予約ができる", call: "公式に記載なし", url: "https://kolm.jp/visit", place: "cafekolm-shimouma", near: "sangenjaya",
  },
  {
    id: "accea-cafe", name: "アクセアカフェ（都内31店）", group: "paid", area: "都内各地", access: "神田・大手町・渋谷・新宿南口・東京駅八重洲・五反田など", hours: "店による（24時間営業の店もある）",
    seats: "店による", power: "全席あり", wifi: "無料", price: "30分 396円、1day（最大9時間）3,850円。アプリ決済で 242円・3,025円",
    rule: "時間で払うコワーキング。フリードリンク、飲食物の持ち込みOK（お酒は不可）", call: "全席で会話・電話・オンライン通話OK", url: "https://cafe.accea.co.jp/spotlist/?type=accea_cafe", late: true,
  },
  {
    id: "share-lounge", name: "SHARE LOUNGE（東京・神奈川39店）", group: "paid", area: "渋谷・東京駅・銀座ほか", access: "TSUTAYA・蔦屋書店の中など", hours: "多くは8:00〜22:00（23時までの店もある）",
    seats: "店による", power: "ほぼ全席", wifi: "無料", price: "60分 1,100〜1,870円、1日の上限 3,850円〜",
    rule: "時間で払うラウンジ。ドリンク・スナック込み、予約なしでも入れる", call: "イヤホンで通話OK（通話できないエリアのある店も）", url: "/articles/share-lounge-tokyo/",
  },
  {
    id: "cafe-insquare-ikebukuro", addr: "東京都豊島区東池袋1-6-4 伊藤ビル6階", name: "Cafe insquare", group: "busy", area: "池袋", access: "池袋駅 東口の駅前（6階）", hours: "平日 10:00〜17:00、休日 10:00〜19:00",
    seats: "公式に記載なし", power: "あり", wifi: "あり", price: "カフェのメニューを注文", rule: "混雑時は2時間制になる場合あり", call: "公式に記載なし",
    url: "https://www.cafe-insquare.jp/", place: "cafe-insquare-ikebukuro", near: "ikebukuro",
  },
  {
    id: "asa-yoshiyasu-kichijoji", addr: "東京都武蔵野市吉祥寺本町2-7-13 レディーバードビル301号", t: [690, 1080], name: "Swing Chair & Hemp Cafe 麻よしやす", group: "busy", area: "吉祥寺", access: "吉祥寺駅から徒歩5分", hours: "11:30〜18:00",
    seats: "ロッキングチェア7・ハンモック7ほか", power: "全席あり", wifi: "無料の高速Wi-Fi", price: "カフェのメニューを注文", rule: "混雑時は90分制。予約不可", call: "PC・スマホの通話や音出しは不可",
    url: "https://r.goope.jp/asa44/", place: "asa-yoshiyasu-kichijoji", near: "kichijoji",
  },
  {
    id: "flying-scotsman-akihabara", addr: "東京都千代田区外神田4-2-6 AKIBA426ビル 3F", name: "フライング・スコッツマン 秋葉原店", group: "busy", area: "秋葉原", access: "秋葉原駅 電気街口から徒歩3分", hours: "平日 11:00〜22:00、土日祝 10:00〜20:00",
    seats: "32席", power: "公式に記載なし", wifi: "無料", price: "1人1品以上（小学生以上）", rule: "混雑時は90分制", call: "公式に記載なし",
    url: "https://fscotsman.jp", place: "flying-scotsman-akihabara", near: "akihabara",
  },
];
