/**
 * 東京の室内ドッグラン。寒い日・雨の日に、都立公園のドッグラン（利用登録が要る・屋外）の代わりに行く所。
 * 料金・時間・大きさの条件は各施設の公式サイトだけで確かめる。まとめサイトに載っていても、
 * 公式で一般の利用をやめていた所（ドッグタウン小豆沢は2025年10月に閉鎖、ドッグハウスユニークは一般貸出なし）は載せない。
 */
export const INDOOR_RUN_CHECKED = "2027-01-02";

export type IndoorSize = "all" | "small";

export type IndoorRun = {
  id: string;
  name: string;
  area: string;
  size: IndoorSize;
  sizeText: string;
  /** ひとことの答え（1行） */
  pitch: string;
  price: string;
  hours: string;
  /** 初回に要るもの・登録 */
  join: string;
  access: string;
  note?: string;
  address: string;
  lat: number;
  lng: number;
  url: string;
};

export const indoorRuns: IndoorRun[] = [
  {
    id: "hot-dog-town-ariake",
    name: "HOT DOG TOWN 有明",
    area: "江東区", size: "all", sizeText: "16〜18時は全犬種（ほかは小型犬）",
    pitch: "約120㎡・冷暖房つき。夕方は中型・大型犬も走れる。",
    price: "平日30分770円・土日祝990円",
    hours: "小型犬14〜16時、全犬種16〜18時",
    join: "会員制（年会費2,200円〜）",
    access: "ゆりかもめ「有明駅」から徒歩5分・提携駐車場あり",
    address: "東京都江東区有明1-13-7",
    lat: 35.639954, lng: 139.787628,
    url: "https://hotdogstudio.tokyo/pages/hot-dog-park",
  },
  {
    id: "dogly-dogrun",
    name: "DOGLY DOGRUN",
    area: "台東区", size: "all", sizeText: "大きさの制限の案内なし",
    pitch: "時間制限なし。休憩スペースは飲食の持ち込みもできる。",
    price: "1頭330円＋1人550円（現金のみ）",
    hours: "12:30〜17:00（休みはカレンダーで確認）",
    join: "初回にワクチンの証明書。会員登録なし",
    access: "JR「鶯谷駅」・地下鉄「入谷駅」から徒歩5分",
    note: "5歳以下の子どもは入れない",
    address: "東京都台東区根岸3-1-10",
    lat: 35.721779, lng: 139.781433,
    url: "https://doglycafe.com/dogrun/",
  },
  {
    id: "one-little-garden",
    name: "わん！リトルガーデン",
    area: "江戸川区", size: "small", sizeText: "12kg未満の小型犬",
    pitch: "ドッグカフェの室内広場。お店の客なら無料で遊べる。",
    price: "無料（カフェの利用客）",
    hours: "冬は平日11〜15時・土日祝11〜21時。1月6日から営業",
    join: "土日祝は予約がおすすめ・2時間制",
    access: "JR「新小岩駅」からバス・専用駐車場7台（無料）",
    address: "東京都江戸川区大杉5-7-3",
    lat: 35.711155, lng: 139.875702,
    url: "https://one-littlegarden.jp/",
  },
  {
    id: "joker-coppice-kichijoji",
    name: "DOG&CAT JOKER コピス吉祥寺店",
    area: "武蔵野市", size: "small", sizeText: "10kg未満の小型犬",
    pitch: "駅から徒歩5分のビルの中。約104㎡で、買い物ついでに。",
    price: "平日1時間770円・土日祝990円",
    hours: "11:00〜17:00（受付16:30まで）",
    join: "無料のドッグランカード（ワクチンの証明書で作る）",
    access: "JR「吉祥寺駅」から徒歩5分（コピス吉祥寺A館4階）",
    note: "館内はキャリーかカートに全身を入れて移動",
    address: "東京都武蔵野市吉祥寺本町1-11-5",
    lat: 35.705013, lng: 139.57933,
    url: "https://www.joker.co.jp/kichijoji/dogrun.html",
  },
  {
    id: "4and2-umegaoka",
    name: "4&2 Park 梅ヶ丘",
    area: "世田谷区", size: "small", sizeText: "10kg未満（貸切なら制限なし）",
    pitch: "高架下の屋根つき人工芝。雨でも濡れずに遊べる。",
    price: "30分550円・貸切30分1,650円",
    hours: "11〜13時・14〜17時",
    join: "申込フォームで受付・予約がおすすめ",
    access: "小田急線「梅ヶ丘駅」北口から徒歩3分・駐車場1台",
    note: "完全な室内ではなく屋根つき。同時に3頭まで",
    address: "東京都世田谷区梅丘1-43-37",
    lat: 35.655766, lng: 139.651917,
    url: "https://www.4and2.jp/umegaoka/dogrun.html",
  },
  {
    id: "wanko-no-shippo",
    name: "わんこのしっぽ",
    area: "大田区", size: "all", sizeText: "大きさの制限の案内なし",
    pitch: "関節にやさしいクッションマット。カフェつき。",
    price: "1時間1,650円（初回のみ会員費1,100円）",
    hours: "10:00〜18:00・火曜休み",
    join: "会員制・予約制",
    access: "都営浅草線「馬込駅」から徒歩5分",
    address: "東京都大田区中馬込2-23-7 2F",
    lat: 35.594318, lng: 139.711212,
    url: "https://wankonoshippp.com/dogrun/",
  },
];

export const indoorMapUrl = (r: IndoorRun) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${r.name} ${r.address}`)}`;
