/**
 * 犬の用品・フードが買える店（カフェとは別の情報）。
 * 読む人はすでに犬を飼っている人。子犬の販売があるかは小さく示すだけにして、用品の情報を中心に載せる。
 * 店名・住所・営業時間・扱う物は、各店の公式ページ（運営会社・入居施設の店舗ページを含む）で確かめたものだけを書く。
 * 公式に書かれていないこと（犬連れで入れるか など）は「公式に記載なし」と出す。推測で埋めない。
 * 位置は住所からのおおよその位置（地図アプリで開くためのもの）。
 */
import { distKm } from "@/data/dogruns";
import { stations } from "@/data/stations";

export type GoodsKey = "food" | "treat" | "frozen" | "wear" | "carry" | "care" | "gift";
export const GOODS: Record<GoodsKey, { label: string; icon: string }> = {
  food: { label: "フード", icon: "🥣" },
  treat: { label: "おやつ", icon: "🦴" },
  frozen: { label: "冷凍ごはん・ケーキ", icon: "❄️" },
  wear: { label: "服", icon: "👕" },
  carry: { label: "キャリー・ハウス", icon: "🎒" },
  care: { label: "ケア用品", icon: "🧴" },
  gift: { label: "ギフト", icon: "🎁" },
};

export type DogIn = "ok" | "carrier" | "no" | "unknown";
export const DOG_IN: Record<DogIn, string> = {
  ok: "犬連れで来店OK",
  carrier: "キャリーに入れれば入れる",
  no: "犬は連れて入れない",
  unknown: "犬連れは要確認",
};

export type PetShop = {
  id: string;
  name: string;
  /** 早見で使う短い名前 */
  short: string;
  station: string; // stations.ts の slug
  lat: number; lng: number;
  address: string;
  /** 公式に書かれた行き方。無ければ駅からの距離の目安を出す */
  access?: string;
  hours: string;
  closed: string;
  /** ひとことで：この店で何を買うか */
  pitch: string;
  /** この店ならではの点（公式で確かめたことだけ。2〜3個） */
  points: string[];
  goods: GoodsKey[];
  /** 公式で確かめられた扱いブランド・商品 */
  brands?: string[];
  services?: string[];
  /** ポイント・支払い・クーポン */
  perks?: string;
  /** 犬連れで入れるか。ok は公式に来店を呼びかけている店、carrier/no は施設の公式ルール */
  dogIn: { level: DogIn; text: string; src?: string };
  /** 写真。店の中の写真ではなく、入っている建物の写真しかない店は caption にそう書く。
   *  使ってよい素材（利用条件が明記されたもの・自分で撮ったもの・店の許可を得たもの）だけ */
  photo?: { src: string; caption: string; credit: string; license: string; licenseUrl: string; fileUrl: string };
  /** 子犬・子猫の販売がある */
  livePets: boolean;
  parking?: string;
  url: string;
  sourceLabel: string;
  checked: string;
};

export const PET_SHOP_STATIONS = ["shinjuku", "shibuya", "futakotamagawa", "jiyugaoka", "hachioji", "kitasenju", "kamata", "machida"] as const;

/** 駅ページの上に出す、その駅で知っておくとよいこと（閉店など） */
export const PET_SHOP_NOTES: Record<string, { text: string; url: string; label: string }[]> = {
  shibuya: [
    { text: "ハンズ渋谷店6階にあった「P2 ハンズ渋谷店」は2026年11月15日で営業を終えました。", url: "https://p2-pet.com/shops_pets", label: "P2の店舗一覧（公式）" },
  ],
};

export const petShops: PetShop[] = [
  // ───── 新宿 ─────
  {
    id: "kojima-nishishinjuku", name: "ペットの専門店コジマ 西新宿店", short: "コジマ", station: "shinjuku",
    lat: 35.687558, lng: 139.68884,
    address: "新宿区西新宿4-32-6 1F",
    hours: "平日 11:00〜20:00／土日祝 10:00〜20:00", closed: "年中無休",
    pitch: "いつものフードを買い足すなら。定番の大手ブランドがそろう大型チェーン。",
    points: ["ロイヤルカナンなど定番フードのフェアを定期的に開く", "トリミングサロンがあり、LINE・Webで予約できる", "犬と一緒の来店を店が呼びかけている"],
    goods: ["food", "treat", "frozen", "care"],
    brands: ["ロイヤルカナン", "プロフェッショナルバランス", "ユニ・チャーム", "ネスレ", "冷凍ケーキ・惣菜"],
    services: ["トリミングサロン（予約制）"],
    perks: "アプリ「コジポケ」のクーポンあり",
    dogIn: { level: "ok", text: "店舗ページで「おうちの仔と一緒にご来店ください」と案内" },
    livePets: true, parking: "専用駐車場なし",
    url: "https://pets-kojima.com/shop/0111/", sourceLabel: "コジマ公式の店舗ページ", checked: "2027-01-01",
  },
  {
    id: "petparadise-subnade", name: "ペットパラダイス 新宿サブナード", short: "ペットパラダイス", station: "shinjuku",
    lat: 35.6932, lng: 139.7017,
    address: "新宿区歌舞伎町1丁目 靖国通り下 新宿サブナード地下街内 109区画",
    access: "新宿サブナード（地下街）の中",
    hours: "10:30〜21:00（最新の時間は施設へ）", closed: "不定休",
    pitch: "服・ハーネス・お散歩バッグを選ぶなら。オリジナルのほか、キャラクターやアパレルとのコラボも。",
    points: ["オリジナルの犬服に加え、ディズニー・スヌーピー、J.PRESS・Leeのコラボ服", "ダックス向け（DSS・DS）など小型犬のサイズが細かい", "地下街の中なので雨の日も濡れずに寄れる"],
    goods: ["wear", "carry"],
    brands: ["PET PARADISE オリジナル", "ディズニー", "スヌーピー", "J.PRESS", "Lee"],
    perks: "オンワードメンバーズのポイント対象",
    dogIn: { level: "carrier", text: "サブナードの店舗案内で「キャリーバッグ使用でのペット同伴が可能」と案内（2021年の案内）", src: "https://www.subnade.co.jp/2021/03/10/post-1714" },
    photo: { src: "/img/dog-goods/subnade.jpg", caption: "入っている地下街：新宿サブナード（2013年撮影）", credit: "Wikipedia user -Wpcpey", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.ja", fileUrl: "https://commons.wikimedia.org/wiki/File:SHINJUKU_SUBNADE_201306.jpg" },
    livePets: false,
    url: "https://crosset.onward.co.jp/stores/50335220", sourceLabel: "オンワード・クローゼットの店舗ページ", checked: "2027-01-01",
  },
  {
    id: "paddy-isetan-shinjuku", name: "Paddy by WAFONA 伊勢丹新宿店", short: "Paddy（伊勢丹）", station: "shinjuku",
    lat: 35.6918, lng: 139.7047,
    address: "新宿区新宿3-14-1 伊勢丹新宿店 本館5階",
    hours: "10:00〜20:00", closed: "定休日なし",
    pitch: "肌や口のケア用品と、素材にこだわったおやつを選ぶなら。",
    points: ["ペットケア用品ブランドWAFONAの直営店。自然派シャンプーは詰め替え用の大容量もある", "国産のおやつや、期間限定の「おやつ展」などの催しがある", "三越伊勢丹のオンラインストアでも同じブランドを買える"],
    goods: ["care", "treat", "food", "wear"],
    brands: ["WAFONA（シャンプー・オーラルケア）", "ComeUme（ウェア）"],
    dogIn: { level: "carrier", text: "伊勢丹新宿店の一般フロアは、手で運べるキャリーに全身を入れて閉めれば同伴できる（伊勢丹の公式案内）" },
    photo: { src: "/img/dog-goods/isetan-shinjuku.jpg", caption: "入っている建物：伊勢丹新宿店 本館", credit: "Kakidai", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.ja", fileUrl: "https://commons.wikimedia.org/wiki/File:2025_Isetan_Shinjuku.jpg" },
    livePets: false,
    url: "https://www.paddy-wafona.com/", sourceLabel: "Paddy by WAFONA 公式サイト", checked: "2027-01-01",
  },
  // ───── 渋谷 ─────
  {
    id: "petgoods-sato-shibuchika", name: "ペットグッズさとう 渋谷本店", short: "さとう（しぶちか）", station: "shibuya",
    lat: 35.6587, lng: 139.6996,
    address: "渋谷区道玄坂2-2-1 しぶちか（渋谷地下商店街）",
    access: "渋谷駅からつながる地下商店街「しぶちか」の中",
    hours: "10:00〜20:00", closed: "不定休",
    pitch: "通勤や乗り換えのついでにフードを買い足すなら。駅の地下にある犬・猫用品の専門店。",
    points: ["渋谷駅の地下街の中。地上に出ずに寄れる", "ペットの健康や飼い方の相談にのってくれると案内", "クレジットカード・電子マネーが使える"],
    goods: ["food", "treat", "care"],
    dogIn: { level: "unknown", text: "公式に記載なし（お店に確かめてください）" },
    livePets: false,
    url: "https://shibuchika.jp/?page_id=135", sourceLabel: "しぶちか（渋谷地下商店街振興組合）の店舗ページ", checked: "2027-01-01",
  },
  {
    id: "p2-hikarie-shinqs", name: "P2 DOG&CAT 渋谷ヒカリエShinQs店", short: "P2（ヒカリエ）", station: "shibuya",
    lat: 35.659, lng: 139.7035,
    address: "渋谷区渋谷2-21-1 渋谷ヒカリエShinQs 5F",
    hours: "平日・土 11:00〜21:00／日・祝 11:00〜20:00", closed: "施設に準ずる",
    pitch: "ごはんのトッピングやおやつ、おしゃれな服を選ぶなら。犬は連れて入れないので、ひとりで寄るときに。",
    points: ["トッピングや手作りごはんの具材に使えるデリ・おやつを置くと案内", "韓国の人気ウェアブランドBENNYS・BITE MEを扱う", "ハンズ渋谷のP2が閉店したので、渋谷でP2に行くならここ"],
    goods: ["food", "treat", "care", "wear", "gift"],
    brands: ["BENNYS（ウェア）", "BITE ME（ウェア）"],
    dogIn: { level: "no", text: "渋谷ヒカリエは補助犬以外のペットは館内に入れない。キャリーやカートでも不可（ヒカリエの公式案内）", src: "https://www.hikarie.jp/faq/" },
    photo: { src: "/img/dog-goods/hikarie.jpg", caption: "入っている建物：渋谷ヒカリエ（2013年撮影）", credit: "Guilhem Vellut", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0/deed.ja", fileUrl: "https://commons.wikimedia.org/wiki/File:Shibuya_Hikarie_(9046531648).jpg" },
    livePets: false,
    url: "https://www.tokyu-dept.co.jp/shinqs/floor/detail.html?shopcode=P2", sourceLabel: "渋谷ヒカリエShinQs（東急百貨店）の店舗ページ", checked: "2027-01-01",
  },
  {
    id: "petparadise-spainzaka", name: "PET PARADISE 渋谷スペイン坂", short: "PET PARADISE", station: "shibuya",
    lat: 35.661295, lng: 139.69891,
    address: "渋谷区宇田川町16-13 内田ビル1F",
    hours: "11:00〜21:00（最新の時間は店舗へ）", closed: "不定休",
    pitch: "服・ハーネス・お散歩バッグを選ぶなら。路面の1階にある店。",
    points: ["オリジナルの犬服に加え、ディズニー・スヌーピー、J.PRESS・Leeのコラボ服", "ダックス向け（DSS・DS）など小型犬のサイズが細かい", "ビルの1階で、地上から入れる"],
    goods: ["wear", "carry"],
    brands: ["PET PARADISE オリジナル", "ディズニー", "スヌーピー", "J.PRESS", "Lee"],
    perks: "オンワードメンバーズのポイント対象",
    dogIn: { level: "unknown", text: "公式に記載なし（お店に確かめてください）" },
    livePets: false,
    url: "https://crosset.onward.co.jp/stores/50335251", sourceLabel: "オンワード・クローゼットの店舗ページ", checked: "2027-01-01",
  },
  // ───── 二子玉川（駅の近く＋車で行ける店） ─────
  {
    id: "joker-futako", name: "DOG&CAT JOKER 二子玉川", short: "JOKER", station: "futakotamagawa",
    lat: 35.613522, lng: 139.626984,
    address: "世田谷区玉川3-17-1 玉川髙島屋S･C 西館",
    access: "玉川髙島屋S･C 西館。正面の駐車場から各階に入れる",
    hours: "10:00〜20:00", closed: "玉川髙島屋S･Cに準ずる",
    pitch: "買い物も、トリミングも、預かりもまとめて済ませたいなら。西館の1〜3階を使う大きな店。",
    points: ["1階にトリミングサロン、2階にしつけ教室と動物病院（いずみ動物医療グループ）", "3階に屋内のドッグラン・ホテル・デイケア", "オリジナルブランド「犬と生活」を扱う"],
    goods: ["food", "treat", "wear", "care"],
    brands: ["犬と生活（オリジナル）"],
    services: ["トリミング", "しつけ教室", "動物病院", "屋内ドッグラン", "ホテル・デイケア"],
    dogIn: { level: "carrier", text: "玉川髙島屋S･Cは、ペットケースなどに全身を入れればペット同伴できる（施設の公式案内）" },
    photo: { src: "/img/dog-goods/tamagawa-takashimaya.jpg", caption: "入っている施設：玉川髙島屋S･C（写真は南館。店は西館）", credit: "Nyao148", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/deed.ja", fileUrl: "https://commons.wikimedia.org/wiki/File:Tamagawa-Takashimaya-SC-South.JPG" },
    livePets: true, parking: "玉川髙島屋S･Cの駐車場（無料サービスあり）",
    url: "https://www.joker.co.jp/futako", sourceLabel: "JOKER公式の店舗ページ", checked: "2027-01-01",
  },
  {
    id: "p2-futako-rise", name: "P2 DOG&CAT 二子玉川ライズS.C.店", short: "P2（ライズ）", station: "futakotamagawa",
    lat: 35.611366, lng: 139.628525,
    address: "世田谷区玉川2-21-1 二子玉川ライズ・ショッピングセンター タウンフロント1F",
    hours: "10:00〜20:00", closed: "元日",
    pitch: "フードの買い足しと、犬好きの人へのプレゼント選びに。駅前のライズの1階。",
    points: ["犬・猫の専門店。グッズとフードをそろえると案内", "ペット好きの人へのプレゼントが充実", "タウンフロントの1階で、駅からすぐ"],
    goods: ["food", "treat", "care", "gift"],
    dogIn: { level: "carrier", text: "二子玉川ライズは、カートかキャリーに全身を入れれば同伴できる。飲食店のエリアには入れない（施設の公式案内）" },
    photo: { src: "/img/dog-goods/futako-rise.jpg", caption: "入っている施設：二子玉川ライズ タウンフロント（2018年撮影）", credit: "Wpcpey", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.ja", fileUrl: "https://commons.wikimedia.org/wiki/File:Futako-Tamagawa_Rise_Shopping_Center_Town_Front_Atrium_2018.jpg" },
    livePets: false, parking: "ライズの駐車場（駐車券サービスあり）",
    url: "https://www.rise.sc/shopguide/detail/index_cd-000177.html", sourceLabel: "二子玉川ライズの店舗ページ", checked: "2027-01-01",
  },
  {
    id: "futakotamagawa-pet", name: "二子玉川ペット", short: "二子玉川ペット", station: "futakotamagawa",
    lat: 35.608936, lng: 139.63446,
    address: "世田谷区上野毛2-23-22",
    access: "上野毛駅から歩いて行ける距離",
    hours: "10:00〜18:00", closed: "木曜・祝日・年末年始・お盆",
    pitch: "車でフードやシーツをまとめ買いするなら。店の前に停められる地元の用品店。",
    points: ["犬・猫の用品をそろえる地元の総合ペット用品店", "店の前に駐車スペースが4台分ある", "交通系IC・iD・QUICPayなどが使える"],
    goods: ["food", "treat", "care"],
    perks: "交通系IC・iD・QUICPay・nanaco・WAON",
    dogIn: { level: "unknown", text: "公式に記載なし（お店に確かめてください）" },
    livePets: false, parking: "店の前に4台（青空）",
    url: "https://www.instagram.com/futakotamagawapet/", sourceLabel: "店の公式Instagram", checked: "2027-01-01",
  },
  {
    id: "kojima-yoga", name: "ペットの専門店コジマ ソコラ用賀店", short: "コジマ（用賀）", station: "futakotamagawa",
    lat: 35.633827, lng: 139.623779,
    address: "世田谷区上用賀6-6-6 ソコラ用賀2F",
    hours: "平日 11:00〜20:00／土日祝 10:00〜20:00", closed: "ソコラ用賀の休日",
    pitch: "車で行って、フードの買い出しと病院・トリミングを一度に。ソコラ用賀の2階。",
    points: ["動物病院・トリミングサロン・ペットホテルが同じフロアにある", "こいぬのほいくえん（しつけの預かり）もある", "ソコラ用賀の駐車場が使える"],
    goods: ["food", "treat", "frozen", "care"],
    services: ["動物病院", "トリミングサロン", "ペットホテル", "こいぬのほいくえん"],
    perks: "アプリ「コジポケ」のクーポンあり",
    dogIn: { level: "unknown", text: "公式に記載なし（お店に確かめてください）" },
    photo: { src: "/img/dog-goods/socola-yoga.jpg", caption: "入っている施設：ソコラ用賀（2023年撮影）", credit: "Souka Kinmei", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.ja", fileUrl: "https://commons.wikimedia.org/wiki/File:SOCOLA(%E3%82%BD%E3%82%B3%E3%83%A9)%E7%94%A8%E8%B3%80.jpg" },
    livePets: true, parking: "ソコラ用賀の駐車場",
    url: "https://pets-kojima.com/shop/0115/", sourceLabel: "コジマ公式の店舗ページ", checked: "2027-01-01",
  },
  // ───── 自由が丘 ─────
  {
    id: "hitowan-jiyugaoka", name: "HITOWAN 自由が丘店", short: "HITOWAN", station: "jiyugaoka",
    lat: 35.609863, lng: 139.669617,
    address: "目黒区自由が丘1-24-10 1階",
    hours: "平日 10:00〜20:00／土日祝 9:00〜20:00", closed: "無休（年末年始をのぞく）",
    pitch: "ごはんを見直したいなら。手作りの冷凍ごはんやフリーズドライが中心の、食べもの寄りの店。",
    points: ["獣医師と作ったキューブ型の手作りごはん・フリーズドライ・ドライフード", "小型犬・シニア犬向けのフードが中心。偏食やシニアの相談もできると案内", "biteme・MATIE など服やお出かけグッズも扱う"],
    goods: ["food", "treat", "frozen", "wear", "carry"],
    brands: ["HITOWAN（オリジナル）", "biteme", "MATIE（キャリー・スリング）", "todley"],
    dogIn: { level: "ok", text: "店舗ページで「ワンちゃん・猫ちゃんと一緒にご入店いただけます」と案内（リードかバッグで）" },
    livePets: false, parking: "専用駐車場なし",
    url: "https://hitowan.jp/blogs/shop-list/hitowan-jiyugaoka", sourceLabel: "HITOWAN公式の店舗ページ", checked: "2027-01-01",
  },
  {
    id: "mandarine-jiyugaoka", name: "MANDARINE BROTHERS 直営店", short: "マンダリン", station: "jiyugaoka",
    lat: 35.60627, lng: 139.669067,
    address: "世田谷区奥沢5-27-19",
    access: "自由が丘駅 南口から徒歩2分",
    hours: "11:00〜20:00（カフェL.O. 19:30）", closed: "不定休",
    pitch: "ハーネスやリードを、犬に合わせて選ぶなら。カフェもある、ブランド唯一の直営店。",
    points: ["ハーネス・リード・服のブランドの直営店", "店内のどこでも犬と一緒に入れる", "カフェを併設。犬のメニューもある"],
    goods: ["wear", "carry", "treat"],
    brands: ["MANDARINE BROTHERS"],
    dogIn: { level: "ok", text: "公式ブログで「店内全エリアペット入店可」と案内", src: "https://www.mandarinebrothers.com/blog/2025/12/22" },
    livePets: false, parking: "専用駐輪場あり",
    url: "https://www.mandarinebrothers.com/blog/2025/12/22", sourceLabel: "MANDARINE BROTHERS公式ブログ", checked: "2027-01-01",
  },
  {
    id: "petdesign-jiyugaoka", name: "PET DESIGN 自由が丘店", short: "PET DESIGN", station: "jiyugaoka",
    lat: 35.609871, lng: 139.668488,
    address: "目黒区自由が丘1-24-17",
    hours: "11:00〜20:00", closed: "1月1日〜2日",
    pitch: "生食寄りのフードやサプリを試したいなら。トリミングとホテルもある店。",
    points: ["フリーズドライのドッグフード K9 Natural を扱う", "シルク由来のサプリ SILKFUL、非加熱の酵素ドリンク needU も", "トリミングとペットホテルがある"],
    goods: ["food", "treat", "care"],
    brands: ["K9 Natural", "SILKFUL", "needU"],
    services: ["トリミング", "ペットホテル"],
    dogIn: { level: "unknown", text: "公式に記載なし（お店に確かめてください）" },
    livePets: true,
    url: "https://petdesign.jp/jiyugaoka", sourceLabel: "PET DESIGN公式の店舗ページ", checked: "2027-01-01",
  },
  {
    id: "petparadise-jiyugaoka", name: "PET PARADISE 自由が丘", short: "PET PARADISE", station: "jiyugaoka",
    lat: 35.608849, lng: 139.667892,
    address: "目黒区自由が丘2-9-10 黒田ビル1F",
    hours: "10:00〜19:00（最新の時間は店舗へ）", closed: "不定休",
    pitch: "服やお散歩グッズを選ぶなら。自由が丘の街歩きのついでに寄れる1階の店。",
    points: ["オリジナルの犬服・グッズのブランドの店", "ビルの1階で、通りから入れる", "駅から歩いて数分"],
    goods: ["wear", "carry"],
    brands: ["PET PARADISE オリジナル"],
    dogIn: { level: "unknown", text: "公式に記載なし（お店に確かめてください）" },
    livePets: false,
    url: "https://shop.creativeyoko.co.jp/stores", sourceLabel: "運営会社（クリエイティブヨーコ）の店舗検索", checked: "2027-01-01",
  },
  {
    id: "peteco-setagaya", name: "ペットエコ 世田谷店", short: "ペットエコ", station: "jiyugaoka",
    lat: 35.605347, lng: 139.647064,
    address: "世田谷区等々力2-36-2 エクセル等々力1F",
    access: "環八と目黒通りの「等々力不動前」交差点の角。等々力駅から徒歩3分",
    hours: "10:30〜19:00", closed: "元日のみ",
    pitch: "ナチュラル・オーガニック系のフードをじっくり選ぶなら。車で寄れる犬・猫の専門店。",
    points: ["ナチュラル・オーガニック系のプレミアムフードのコーナーがある", "素材系のおやつが充実と案内", "無料の駐車場が7台"],
    goods: ["food", "treat", "wear", "care"],
    services: ["トリミング", "ペットホテル"],
    dogIn: { level: "unknown", text: "公式に記載なし（お店に確かめてください）" },
    livePets: true, parking: "7台（無料）",
    url: "https://www.peteco.jp/shop/setagaya.html", sourceLabel: "ペットエコ公式の店舗ページ", checked: "2027-01-01",
  },
  {
    id: "kojima-himonya", name: "ペットの専門店コジマ GRAND目黒碑文谷店", short: "コジマ（碑文谷）", station: "jiyugaoka",
    lat: 35.622875, lng: 139.685547,
    address: "目黒区碑文谷2-21-6",
    hours: "平日 11:00〜20:00／土日祝 10:00〜20:00", closed: "年中無休",
    pitch: "定番フードをまとめて買うなら。大型の「GRAND」店。",
    points: ["コジマの大型店「GRAND SHOP」", "トリミングサロンがあり、LINE・Webで予約できる", "アプリ「コジポケ」のクーポンが使える"],
    goods: ["food", "treat", "frozen", "care"],
    services: ["トリミングサロン"],
    perks: "アプリ「コジポケ」のクーポンあり",
    dogIn: { level: "unknown", text: "公式に記載なし（お店に確かめてください）" },
    livePets: true, parking: "専用の駐車場・駐輪場なし",
    url: "https://pets-kojima.com/shop/0116/", sourceLabel: "コジマ公式の店舗ページ", checked: "2027-01-01",
  },
  {
    id: "kojima-senzoku", name: "ペットの専門店コジマ 洗足店", short: "コジマ（洗足）", station: "jiyugaoka",
    lat: 35.600502, lng: 139.692307,
    address: "大田区南千束1-34-5",
    hours: "平日 11:00〜20:00／土日祝 10:00〜20:00", closed: "年中無休",
    pitch: "用品だけを買いに行くなら。子犬・子猫の販売がなく、フードと用品が中心の店。",
    points: ["店にない商品も取り寄せてくれると案内", "ロイヤルカナンの療法食も扱う（購入には獣医師の診察が必要）", "Uber Eatsでトイレシートなども頼める"],
    goods: ["food", "treat", "frozen", "care"],
    brands: ["プロフェッショナルバランス", "ロイヤルカナン（療法食）"],
    services: ["トリミングサロン"],
    perks: "アプリ「コジポケ」のクーポンあり",
    dogIn: { level: "unknown", text: "公式に記載なし（お店に確かめてください）" },
    livePets: false, parking: "専用駐車場なし（近くにコインパーキング）",
    url: "https://pets-kojima.com/shop/0013/", sourceLabel: "コジマ公式の店舗ページ", checked: "2027-01-01",
  },
  // ───── 八王子 ─────
  {
    id: "kojima-hachioji", name: "ペットの専門店コジマ 八王子店", short: "コジマ（八王子）", station: "hachioji",
    lat: 35.660389, lng: 139.329071,
    address: "八王子市八日町6-7 八王子エルシィ1階",
    access: "八王子駅から徒歩15分。大きな犬の看板が目印",
    hours: "平日 11:00〜20:00／土日祝 10:00〜20:00", closed: "年中無休",
    pitch: "駅から歩いて行ける大型店。病院・トリミング・ホテルもそろう。",
    points: ["動物病院・トリミングサロン・犬と猫のホテルがある大型店", "ロイヤルカナンの療法食を扱う（購入には獣医師の診察が必要）", "近くに無料駐車場9台と提携駐車場"],
    goods: ["food", "treat", "frozen", "care"],
    brands: ["ロイヤルカナン（療法食）"],
    services: ["動物病院", "トリミングサロン", "ペットホテル"],
    perks: "アプリ「コジポケ」のクーポンあり",
    dogIn: { level: "unknown", text: "公式に記載なし（お店に確かめてください）" },
    livePets: true, parking: "近くに無料9台。提携のコムパークは2,500円以上で40分無料",
    url: "https://pets-kojima.com/shop/0064/", sourceLabel: "コジマ公式の店舗ページ", checked: "2027-01-01",
  },
  {
    id: "kojima-takiyama", name: "ペットの専門店コジマ イオン八王子滝山店", short: "コジマ（滝山）", station: "hachioji",
    lat: 35.684898, lng: 139.341461,
    address: "八王子市滝山町1-884 イオン八王子滝山",
    hours: "用品 10:00〜20:00（ドッグラン・トリミングは19:00まで）", closed: "イオン八王子滝山に準ずる",
    pitch: "車で行って、ドッグランで遊ばせてから買い物を。2026年6月にできた大型店。",
    points: ["ドッグランのある大型店（ドッグランは19時まで）", "こいぬのほいくえん・トリミング・ホテルもある", "イオンの駐車場が使える"],
    goods: ["food", "treat", "frozen", "care"],
    services: ["ドッグラン", "トリミングサロン", "トレーナーズホテル", "こいぬのほいくえん"],
    perks: "アプリ「コジポケ」のクーポンあり",
    dogIn: { level: "unknown", text: "公式に記載なし（お店に確かめてください）" },
    livePets: true, parking: "イオン八王子滝山の駐車場",
    url: "https://pets-kojima.com/shop/0127/", sourceLabel: "コジマ公式の店舗ページ", checked: "2027-01-01",
  },
  {
    id: "peteco-tama-honten", name: "ペットエコ 多摩本店", short: "ペットエコ", station: "hachioji",
    lat: 35.615646, lng: 139.397476,
    address: "八王子市別所2-37-1",
    hours: "10:00〜19:00", closed: "元日のみ",
    pitch: "とにかく品ぞろえで選ぶなら。売り場が約1,500㎡ある、車で行く大型店。",
    points: ["2階が犬・猫の売り場。世界各国のプレミアムフードが集まるコーナー", "服のコーナーや、犬のケーキ・オードブルもある", "犬と一緒にくつろげる休憩スペースとドリンクバー（有料）"],
    goods: ["food", "treat", "frozen", "wear", "care", "gift"],
    services: ["動物病院", "トリミング", "ホテル・一時預かり"],
    dogIn: { level: "ok", text: "店舗ページで「わんちゃんと一緒にくつろげるスペース」があると案内" },
    livePets: true, parking: "60台（無料）",
    url: "https://www.peteco.jp/shop/tama-honten.html", sourceLabel: "ペットエコ公式の店舗ページ", checked: "2027-01-01",
  },
  // ───── 北千住（足立） ─────
  {
    id: "petfood-yuki", name: "ペットフードユキ", short: "ユキ", station: "kitasenju",
    lat: 35.749054, lng: 139.809082,
    address: "足立区千住旭町13-10",
    access: "北千住駅 東口の千住旭町商店街",
    hours: "11:00〜19:00", closed: "日曜・祝日",
    pitch: "フードの相談をしながら選ぶなら。駅の東口すぐのフード専門店。",
    points: ["ロイヤルカナンのヘルスニュートリション・スペシャリステがいる店", "体調が気になるときの相談にのってくれると案内", "駅から歩いてすぐの商店街の中"],
    goods: ["food", "treat"],
    brands: ["ロイヤルカナン"],
    dogIn: { level: "unknown", text: "公式に記載なし（お店に確かめてください）" },
    livePets: false,
    url: "https://petfoodyuki.jimdofree.com/", sourceLabel: "ペットフードユキ公式サイト", checked: "2027-01-01",
  },
  {
    id: "yourpetia-umejima", name: "ユアペティア 梅島店", short: "ユアペティア", station: "kitasenju",
    lat: 35.766693, lng: 139.798157,
    address: "足立区梅田6-9-15 ショッピングタウンカリブ梅島内",
    hours: "10:00〜20:00", closed: "施設に準ずる",
    pitch: "車でフードとシーツをまとめ買いするなら。用品が中心で、子犬・子猫の販売はない店。",
    points: ["オリンピック（ホームセンター）の中のペット専門店", "犬・猫の生体販売はなし（公式の店舗一覧）", "駐車場200台、30分無料"],
    goods: ["food", "treat", "care"],
    dogIn: { level: "unknown", text: "公式に記載なし（お店に確かめてください）" },
    livePets: false, parking: "200台（テナント共通・30分無料）",
    url: "https://www.olympic-corp.co.jp/petia/shop/P61", sourceLabel: "ユアペティア（オリンピック）公式の店舗ページ", checked: "2027-01-01",
  },
  {
    id: "kojima-adachi", name: "ペットの専門店コジマ 足立店", short: "コジマ（足立）", station: "kitasenju",
    lat: 35.776699, lng: 139.838821,
    address: "足立区東和5-14-12",
    hours: "平日 11:00〜20:00／土日祝 10:00〜20:00", closed: "年中無休",
    pitch: "車で行って、病院とトリミングもまとめて。無料の大型駐車場がある店。",
    points: ["動物病院を併設。トリミングサロンもある", "無料の大型駐車場が30台以上", "冷凍ケーキ・惣菜も扱う"],
    goods: ["food", "treat", "frozen", "care"],
    services: ["動物病院", "トリミングサロン"],
    perks: "アプリ「コジポケ」のクーポンあり",
    dogIn: { level: "unknown", text: "公式に記載なし（お店に確かめてください）" },
    livePets: true, parking: "無料30台以上（足立区東和5-10-28）",
    url: "https://pets-kojima.com/shop/0011/", sourceLabel: "コジマ公式の店舗ページ", checked: "2027-01-01",
  },
  {
    id: "kojima-nishiarai", name: "ペットの専門店コジマ アリオ西新井店", short: "コジマ（西新井）", station: "kitasenju",
    lat: 35.774689, lng: 139.785782,
    address: "足立区西新井栄町1-20-1 アリオ西新井1F",
    hours: "10:00〜21:00", closed: "アリオ西新井に準ずる",
    pitch: "夜9時まで開いている大型店。アリオの買い物ついでに。",
    points: ["21時まで開いている", "動物病院・トリミング・犬のホテルがある大型店", "1,000円以上の買い物で駐車2時間無料"],
    goods: ["food", "treat", "frozen", "care"],
    services: ["動物病院", "トリミングサロン", "ペットホテル（犬）"],
    perks: "アプリ「コジポケ」のクーポンあり",
    dogIn: { level: "unknown", text: "公式に記載なし（お店に確かめてください）" },
    photo: { src: "/img/dog-goods/ario-nishiarai.jpg", caption: "入っている施設：アリオ西新井（2021年撮影）", credit: "LERK", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.ja", fileUrl: "https://commons.wikimedia.org/wiki/File:Ario_Nishiarai_20210422_154315.jpg" },
    livePets: true, parking: "アリオの駐車場（1,000円以上で2時間・2,000円以上で4時間無料）",
    url: "https://pets-kojima.com/shop/0096/", sourceLabel: "コジマ公式の店舗ページ", checked: "2027-01-01",
  },
  // ───── 蒲田（大田） ─────
  {
    id: "petsmile-kamata", name: "PET SMILE サンロード蒲田店", short: "ペットスマイル", station: "kamata",
    lat: 35.562164, lng: 139.714523,
    address: "大田区西蒲田7-66-12",
    access: "蒲田駅 西口から徒歩2分。サンロード蒲田のアーケードの中",
    hours: "10:00〜19:30", closed: "正月以外は年中無休",
    pitch: "生肉やプレミアムフードを選ぶなら。3階に室内ドッグランもある、駅近の3階建て。",
    points: ["1階が犬・猫の用品。生肉やプレミアムドライフード、サプリもそろう", "2階にトリミングとドッグカフェ、3階に室内ドッグラン", "店にない物は取り寄せてくれると案内"],
    goods: ["food", "treat", "frozen", "wear", "carry", "care"],
    services: ["トリミング", "ドッグカフェ", "室内ドッグラン", "しつけ教室"],
    dogIn: { level: "unknown", text: "ドッグカフェと室内ドッグランはあるが、売り場に犬と入れるかは公式に記載なし" },
    photo: { src: "/img/dog-goods/sunroad-kamata.jpg", caption: "入っている商店街：サンロード蒲田の入口（2009年撮影）", credit: "Kamemaru2000", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/deed.ja", fileUrl: "https://commons.wikimedia.org/wiki/File:Sunroad_kamata_entrance.JPG" },
    livePets: false,
    url: "https://petsmile.co.jp/shop/kamata/", sourceLabel: "PET SMILE公式の店舗ページ", checked: "2027-01-01",
  },
  {
    id: "marco-zoshiki", name: "DOG GOODS SHOP Marco", short: "Marco", station: "kamata",
    lat: 35.550762, lng: 139.71344,
    address: "大田区仲六郷2-18-12",
    access: "京急 雑色駅から徒歩3分",
    hours: "11:00〜19:30", closed: "月曜・木曜（営業カレンダーあり）",
    pitch: "無添加のおやつや、海外ブランドのハーネスを選ぶなら。犬と一緒に入れる小さな専門店。",
    points: ["原材料にこだわったフードと無添加おやつ。量り売りのジャーキーもある", "海外ブランド中心のハーネス・首輪・リード・キャリー・ベッド", "服は店で試着できる"],
    goods: ["food", "treat", "wear", "carry"],
    dogIn: { level: "ok", text: "公式サイトのよくある質問で「もちろんご入店いただけます」と案内" },
    livePets: false,
    url: "https://dog-goods-marco.com/", sourceLabel: "DOG GOODS SHOP Marco公式サイト", checked: "2027-01-01",
  },
  {
    id: "kojima-omori", name: "ペットの専門店コジマ マチノマ大森店", short: "コジマ（大森）", station: "kamata",
    lat: 35.574562, lng: 139.725647,
    address: "大田区大森西3-1-38 マチノマ大森2F",
    hours: "平日 11:00〜20:00／土日祝 10:00〜20:00", closed: "マチノマ大森の休日（1/1・2は休み）",
    pitch: "車で行くなら。駐車場の広い商業施設の中の店。",
    points: ["トリミングサロンと予防医療の診療がある", "マチノマ大森の駐車場277台。最初の1時間無料", "アプリ「コジポケ」のクーポンが使える"],
    goods: ["food", "treat", "frozen", "care"],
    services: ["トリミングサロン", "予防医療の診療"],
    perks: "アプリ「コジポケ」のクーポンあり",
    dogIn: { level: "unknown", text: "公式に記載なし（お店に確かめてください）" },
    livePets: true, parking: "277台（最初の1時間無料・最大4時間無料）",
    url: "https://pets-kojima.com/shop/0108/", sourceLabel: "コジマ公式の店舗ページ", checked: "2027-01-01",
  },
  {
    id: "yourpetia-shimomaruko", name: "ユアペティア 下丸子店", short: "ユアペティア", station: "kamata",
    lat: 35.568829, lng: 139.67923,
    address: "大田区下丸子4-21-4",
    hours: "10:00〜21:00", closed: "施設に準ずる",
    pitch: "夜9時まで開いているので、仕事帰りの買い足しに。",
    points: ["21時まで開いている", "ペットサロンがある（サロンは水曜のみ）", "ホームセンター「オリンピック」系列のペット専門店"],
    goods: ["food", "treat", "care"],
    services: ["ペットサロン（水曜のみ）"],
    dogIn: { level: "unknown", text: "公式に記載なし（お店に確かめてください）" },
    livePets: true,
    url: "https://www.olympic-corp.co.jp/petia/shop/P56", sourceLabel: "ユアペティア（オリンピック）公式の店舗ページ", checked: "2027-01-01",
  },
  // ───── 町田 ─────
  {
    id: "kojima-machida", name: "ペットの専門店コジマ 町田店", short: "コジマ（町田）", station: "machida",
    lat: 35.554443, lng: 139.442276,
    address: "町田市旭町1-24-1 ままともプラザ町田1F",
    hours: "平日 11:00〜20:00／土日祝 10:00〜20:00", closed: "ままともプラザの休日",
    pitch: "車で行ってまとめ買いするなら。駐車場310台の大型店。",
    points: ["大型店。トリミングと予防医療の診療がある", "こいぬのほいくえんは月曜・日曜", "屋上・平面あわせて310台、90分無料"],
    goods: ["food", "treat", "frozen", "care"],
    services: ["トリミングサロン", "予防医療の診療", "トレーナーズホテル", "こいぬのほいくえん"],
    perks: "アプリ「コジポケ」のクーポンあり",
    dogIn: { level: "unknown", text: "公式に記載なし（お店に確かめてください）" },
    livePets: true, parking: "310台（90分無料）",
    url: "https://pets-kojima.com/shop/0119/", sourceLabel: "コジマ公式の店舗ページ", checked: "2027-01-01",
  },
  {
    id: "joker-minamimachida", name: "DOG&CAT JOKER 南町田グランベリーパーク店", short: "JOKER", station: "machida",
    lat: 35.510033, lng: 139.470398,
    address: "町田市鶴間3-4-1 南町田グランベリーパーク",
    access: "南町田グランベリーパーク駅のすぐ近く",
    hours: "10:00〜20:00", closed: "施設の休館日",
    pitch: "ベビーカー型のペットカートを見比べたいなら。エアバギーの全色サンプルがある店。",
    points: ["AIRBUGGY（DOME3・FIT WITH）の全色サンプルを置いている", "ミニドッグランとしつけ教室がある", "トリミング・ホテルもある"],
    goods: ["food", "treat", "carry", "care"],
    brands: ["AIRBUGGY"],
    services: ["トリミング", "ホテル", "しつけ教室", "ミニドッグラン"],
    dogIn: { level: "unknown", text: "公式に記載なし（お店に確かめてください）" },
    photo: { src: "/img/dog-goods/grandberry.jpg", caption: "入っている施設：南町田グランベリーパーク（2020年撮影）", credit: "NEO-NEED", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.ja", fileUrl: "https://commons.wikimedia.org/wiki/File:Grandberry_Park_-_Central_Court_(Park_Plaza)_01b.jpg" },
    livePets: true,
    url: "https://www.joker.co.jp/machida", sourceLabel: "JOKER公式の店舗ページ", checked: "2027-01-01",
  },
  {
    id: "petforest-negishi", name: "ペットフォレスト アメリア町田根岸店", short: "ペットフォレスト（根岸）", station: "machida",
    lat: 35.576424, lng: 139.410843,
    address: "町田市根岸2-18-1",
    access: "町田駅からバス20分「根岸」下車 徒歩5分",
    hours: "10:00〜21:00", closed: "年中無休",
    pitch: "夜9時まで開いている、車で行く店。動物病院もある。",
    points: ["21時まで開いている", "動物病院と美容室がある", "ショッピングセンターの駐車場445台"],
    goods: ["food", "treat", "care"],
    services: ["動物病院", "美容室（トリミング）"],
    dogIn: { level: "unknown", text: "公式に記載なし（お店に確かめてください）" },
    livePets: true, parking: "ショッピングセンターの駐車場445台",
    url: "https://petforest.co.jp/shop/247/", sourceLabel: "ペットフォレスト公式の店舗ページ", checked: "2027-01-01",
  },
  {
    id: "petforest-tamasakai", name: "ペットフォレスト 町田多摩境店", short: "ペットフォレスト（多摩境）", station: "machida",
    lat: 35.602093, lng: 139.368607,
    address: "町田市小山ヶ丘3-22-20",
    access: "京王相模原線 多摩境駅から徒歩3分",
    hours: "10:00〜20:00", closed: "不定休",
    pitch: "犬と一緒に売り場を歩きながら選ぶなら。ゆったりした店内の大型店。",
    points: ["犬と一緒に歩ける、ゆったりした店内と案内", "フード・おもちゃ・用品を幅広く扱う", "動物病院がある。駐車場28台"],
    goods: ["food", "treat", "care"],
    services: ["動物病院", "美容室（トリミング）", "しつけ教室"],
    dogIn: { level: "ok", text: "店舗ページで「ワンちゃんと一緒に歩けるゆったりとした店内」と案内" },
    livePets: true, parking: "28台",
    url: "https://petforest.co.jp/shop/236/", sourceLabel: "ペットフォレスト公式の店舗ページ", checked: "2027-01-01",
  },
];

export const petShopPath = (station: string) => `/dog-goods/${station}/`;
export const petShopsAt = (station: string) => petShops.filter((s) => s.station === station);

/** 駅の中心からの直線距離（km） */
export const stationKm = (s: PetShop) => {
  const st = stations.find((x) => x.slug === s.station);
  return st ? distKm(st, s) : undefined;
};

/** 駅の中心からの徒歩の目安（直線距離×1.3を分速80mで割る） */
export const walkMin = (s: PetShop) => {
  const km = stationKm(s);
  if (km === undefined) return undefined;
  return Math.max(1, Math.round((km * 1300) / 80));
};

/** 歩いて行けるとみなす距離。これより遠い店は「車・自転車で行く店」として出す */
export const WALK_KM = 1.6;
export const isFar = (s: PetShop) => (stationKm(s) ?? 0) > WALK_KM;

/** カードに出す駅からの距離の目安 */
export const reachLabel = (s: PetShop) => {
  const km = stationKm(s);
  if (km === undefined) return undefined;
  return km > WALK_KM ? `駅から約${km.toFixed(1)}km・車や自転車で` : `駅から徒歩${walkMin(s)}分ほど`;
};

export const mapUrl = (s: PetShop) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.name} ${s.address}`)}`;
