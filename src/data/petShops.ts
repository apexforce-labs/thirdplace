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
  goods: GoodsKey[];
  /** 公式に書かれた扱いブランド・商品の例 */
  brands?: string;
  services?: string[];
  /** 犬連れで入れるか。ok は公式に来店を呼びかけている店だけ */
  dogIn: { ok: boolean; text: string };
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
    { text: "ハンズ渋谷店6階の「P2 ハンズ渋谷店」は2026年11月15日で営業を終えました。フードやおやつなら、同じP2の渋谷ヒカリエShinQs店（下のカード）が駅から近いです。", url: "https://p2-pet.com/shops_pets", label: "P2の店舗一覧（公式）" },
  ],
};

export const petShops: PetShop[] = [
  // ───── 新宿 ─────
  {
    id: "kojima-nishishinjuku", name: "ペットの専門店コジマ 西新宿店", short: "コジマ", station: "shinjuku",
    lat: 35.687558, lng: 139.68884,
    address: "新宿区西新宿4-32-6 1F",
    hours: "平日 11:00〜20:00／土日祝 10:00〜20:00", closed: "年中無休",
    pitch: "フードやおやつをまとめて買うなら。トリミングサロンもある大型チェーン。",
    goods: ["food", "treat", "frozen", "care"],
    brands: "ロイヤルカナン、プロフェッショナルバランス、冷凍ケーキ・惣菜など（店舗ページのセール案内より）",
    services: ["トリミングサロン"],
    dogIn: { ok: true, text: "店舗ページで「おうちの仔と一緒にご来店ください」と案内" },
    livePets: true, parking: "専用駐車場なし",
    url: "https://pets-kojima.com/shop/0111/", sourceLabel: "コジマ公式の店舗ページ", checked: "2027-01-01",
  },
  {
    id: "petparadise-subnade", name: "ペットパラダイス 新宿サブナード", short: "ペットパラダイス", station: "shinjuku",
    lat: 35.6932, lng: 139.7017,
    address: "新宿区歌舞伎町1丁目 靖国通り下 新宿サブナード地下街内 109区画",
    access: "新宿サブナード（地下街）の中",
    hours: "10:30〜21:00（最新の時間は施設へ）", closed: "不定休",
    pitch: "服・キャリー・ハウスを見たいとき。地下街の中なので雨の日でも寄りやすい。",
    goods: ["wear", "carry"],
    dogIn: { ok: false, text: "公式に記載なし（お店に確かめてください）" },
    livePets: false,
    url: "https://crosset.onward.co.jp/stores/50335220", sourceLabel: "オンワード・クローゼットの店舗ページ", checked: "2027-01-01",
  },
  {
    id: "paddy-isetan-shinjuku", name: "Paddy by WAFONA 伊勢丹新宿店", short: "Paddy（伊勢丹）", station: "shinjuku",
    lat: 35.6918, lng: 139.7047,
    address: "新宿区新宿3-14-1 伊勢丹新宿店 本館5階",
    hours: "10:00〜20:00", closed: "定休日なし",
    pitch: "ペットケア用品ブランドWAFONAの店。シャンプーなどのケア用品とおやつを選ぶなら。",
    goods: ["care", "treat", "food", "wear"],
    dogIn: { ok: false, text: "公式に記載なし（百貨店の中の店なので、来店前に確かめてください）" },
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
    pitch: "犬・猫のフードと用品の専門店。駅の地下で、通勤や乗り換えのついでに買える。",
    goods: ["food", "treat", "care"],
    dogIn: { ok: false, text: "公式に記載なし（お店に確かめてください）" },
    livePets: false,
    url: "https://shibuchika.jp/?page_id=135", sourceLabel: "しぶちか（渋谷地下商店街振興組合）の店舗ページ", checked: "2027-01-01",
  },
  {
    id: "p2-hikarie-shinqs", name: "P2 DOG&CAT 渋谷ヒカリエShinQs店", short: "P2（ヒカリエ）", station: "shibuya",
    lat: 35.659, lng: 139.7035,
    address: "渋谷区渋谷2-21-1 渋谷ヒカリエShinQs 5F",
    hours: "平日・土 11:00〜21:00／日・祝 11:00〜20:00", closed: "施設に準ずる",
    pitch: "安全・安心をうたうフードとおやつ、日用品をそろえた犬と猫の専門店。",
    goods: ["food", "treat", "care", "gift"],
    dogIn: { ok: false, text: "公式に記載なし（商業施設の中の店なので、来店前に確かめてください）" },
    livePets: false,
    url: "https://www.tokyu-dept.co.jp/shinqs/floor/detail.html?shopcode=P2", sourceLabel: "渋谷ヒカリエShinQs（東急百貨店）の店舗ページ", checked: "2027-01-01",
  },
  {
    id: "petparadise-spainzaka", name: "PET PARADISE 渋谷スペイン坂", short: "PET PARADISE", station: "shibuya",
    lat: 35.661295, lng: 139.69891,
    address: "渋谷区宇田川町16-13 内田ビル1F",
    hours: "11:00〜21:00（最新の時間は店舗へ）", closed: "不定休",
    pitch: "服・キャリーリュック・ハウスなど、お出かけと部屋の用品を見るなら。",
    goods: ["wear", "carry"],
    dogIn: { ok: false, text: "公式に記載なし（お店に確かめてください）" },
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
