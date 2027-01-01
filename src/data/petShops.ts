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

export const PET_SHOP_STATIONS = ["shinjuku", "shibuya"] as const;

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
];

export const petShopPath = (station: string) => `/dog-goods/${station}/`;
export const petShopsAt = (station: string) => petShops.filter((s) => s.station === station);

/** 駅の中心からの徒歩の目安（直線距離×1.3を分速80mで割る） */
export const walkMin = (s: PetShop) => {
  const st = stations.find((x) => x.slug === s.station);
  if (!st) return undefined;
  return Math.max(1, Math.round((distKm(st, s) * 1300) / 80));
};

export const mapUrl = (s: PetShop) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.name} ${s.address}`)}`;
