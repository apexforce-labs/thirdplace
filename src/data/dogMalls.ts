import { distKm } from "@/data/dogruns";
import { stations } from "@/data/stations";

/**
 * 犬と入れるショッピングモール（東京と近郊）。
 * 犬連れのルールは各施設の公式の「ペットをお連れのお客様へ」の案内だけで確かめる。
 * まとめサイトや口コミの情報は使わない。店ごとの可否は入口のステッカーで変わるので、施設の全体ルールを載せる。
 */
export const DOG_MALL_CHECKED = "2027-01-02";

/** 入り方の3段階。来た人が最初に知りたいのは「床を歩かせられるか、カートが要るか」 */
export type MallHow = "walk" | "cart" | "outdoor";
export const MALL_HOW: Record<MallHow, { label: string; short: string; icon: string }> = {
  walk: { label: "リードで歩いて入れる店がある", short: "歩いてOK", icon: "🐕" },
  cart: { label: "カート・キャリーに入れれば入れる", short: "カートで", icon: "🛒" },
  outdoor: { label: "屋外とテラス席が中心", short: "屋外中心", icon: "🌳" },
};

export type DogMall = {
  id: string;
  name: string;
  area: string; // 市区町村
  tokyo: boolean;
  how: MallHow;
  /** ひとことの答え（カードの最初の1行） */
  pitch: string;
  /** 犬連れのルール（公式の案内の要約）。上から大事な順 */
  rules: string[];
  /** 犬のための設備やサービス */
  extras?: string[];
  /** 食事はどこでできるか */
  food: string;
  /** 大きさの条件 */
  size?: string;
  access: string;
  parking?: string;
  address: string;
  lat: number;
  lng: number;
  petUrl: string;
  /** 近くの犬ページの駅（駅ページからこのモールへつなぐ） */
  station?: string;
};

export const dogMalls: DogMall[] = [
  {
    id: "grandberry-park",
    name: "南町田グランベリーパーク",
    area: "町田市", tokyo: true, how: "walk",
    pitch: "店の入口に「リードにつないで入店できます」のステッカーがある店なら、床を歩かせたまま入れる。ペットトイレがあり、隣の鶴間公園で散歩もできる。",
    rules: [
      "店の入口のステッカーは3種類：リードでOK／顔の出ないバッグ・カートでOK／入店不可",
      "施設の中はリードをつなぐか、顔の出ないバッグ・カートに入れる",
      "スヌーピーミュージアム、まちライブラリー、トイレ・授乳室には入れない",
    ],
    extras: ["ペットトイレ3か所（流せるトイレ・足洗いシャワー）", "隣の鶴間公園はリードで散歩できる", "ドッグ&キャットジョーカーで一時預かり（犬のみ）"],
    food: "飲食店ごとにステッカーで確認",
    access: "東急田園都市線「南町田グランベリーパーク駅」直結",
    parking: "犬連れは駐車場B・Cを使う（A・Dは不可）",
    address: "東京都町田市鶴間3-4-1",
    lat: 35.510033, lng: 139.470398,
    petUrl: "https://gbp.minamimachida-grandberrypark.com/pet/index.html",
    station: "minamimachida",
  },
  {
    id: "mop-tama-minamiosawa",
    name: "三井アウトレットパーク 多摩南大沢",
    area: "八王子市", tokyo: true, how: "cart",
    pitch: "犬と入れる店が70店以上。キャリーに入れるか抱っこすれば、服や靴の店にも一緒に入れる。",
    rules: [
      "屋外の通路はリードを短く持って歩ける",
      "店にはキャリーに入れるか、抱きかかえて入る",
      "一部の店は、ふたを閉めたカート・キャリーでだけ入れる",
    ],
    extras: ["ペットパラダイス（犬用品の店）が入っている"],
    food: "飲食店は「Butter」「PIZZERIA 1830」のテラス席だけ",
    access: "京王相模原線「南大沢駅」が最寄り",
    parking: "施設の駐車場あり。カートの貸し出しと足洗い場はない",
    address: "東京都八王子市南大沢1-600",
    lat: 35.615612, lng: 139.379501,
    petUrl: "https://mitsui-shopping-park.com/mop/tama/info/pet.html",
    station: "minamiosawa",
  },
  {
    id: "lalaport-toyosu",
    name: "アーバンドック ららぽーと豊洲",
    area: "江東区", tokyo: true, how: "outdoor",
    pitch: "1階の海側が「ウェルカムペットエリア」。ドッグランと、犬と店内に入れるドッグカフェがある。",
    rules: [
      "ららぽーと豊洲1の2〜4階と、豊洲2・3の館内は犬連れ不可",
      "1階の屋外とテラス席は、リードで過ごせるエリアがある",
      "一部のテラス席は、カート・キャリーに頭まで入れて使う",
    ],
    extras: ["ドッグランと水飲み場", "ドッグカフェ「レドゥブルー」は店内も犬OK"],
    food: "スターバックス、エッグスンシングスなどのテラス席",
    access: "東京メトロ有楽町線「豊洲駅」が最寄り",
    parking: "犬連れはノースポートの駐車場を使う",
    address: "東京都江東区豊洲2-4-9",
    lat: 35.6563, lng: 139.792923,
    petUrl: "https://mitsui-shopping-park.com/lalaport/toyosu/service/pet_area.html",
    station: "toyosu",
  },
  {
    id: "futako-rise",
    name: "二子玉川ライズ・ショッピングセンター",
    area: "世田谷区", tokyo: true, how: "cart",
    pitch: "館内と原っぱ広場は、ペットケースに全身を入れれば一緒に回れる。店に入れるかは店ごとに確認。",
    rules: [
      "館内はペットケースに全身を入れる",
      "食料品・飲食店と、二子玉川 蔦屋家電は原則犬連れ不可",
      "ほかの店は店ごとに聞く",
    ],
    food: "飲食店は不可",
    access: "東急田園都市線・大井町線「二子玉川駅」直結",
    address: "東京都世田谷区玉川2-21-1",
    lat: 35.611366, lng: 139.628525,
    petUrl: "https://www.rise.sc/faq/index.html",
    station: "futakotamagawa",
  },
  {
    id: "yokohama-bay-quarter",
    name: "横浜ベイクォーター",
    area: "横浜市神奈川区", tokyo: false, how: "walk",
    pitch: "館内はリードで歩ける所が多い。「ペットもご同伴いただけます」の店なら一緒に入れる。",
    rules: [
      "館内はリードをつける。「キャリーバッグエリア」の表示がある所は顔の出ないキャリー・カート",
      "店の入口のステッカーは4種類：同伴OK／抱っこかキャリー／テラス席のみ／不可",
      "エレベーター・エスカレーターは抱っこかキャリー・カート",
    ],
    extras: ["2階「PET-SPA」で一時預かりとペットカートの貸し出し（有料）", "6階ベイガーデンにペットエリア"],
    food: "テラス席のみOKの店がある（ステッカーで確認）",
    access: "JR・各線「横浜駅」きた東口Aから徒歩3分",
    parking: "施設の駐車場あり（30分ごと340円）",
    address: "神奈川県横浜市神奈川区金港町1-10",
    lat: 35.466892, lng: 139.626587,
    petUrl: "https://www.yokohama-bayquarter.com/pet/rule",
    station: "yokohama",
  },
  {
    id: "mop-yokohama-bayside",
    name: "三井アウトレットパーク 横浜ベイサイド",
    area: "横浜市金沢区", tokyo: false, how: "cart",
    pitch: "犬と入れる店が約80。ペットルートの通路はリードで歩けて、店にはカート・キャリーか抱っこで入る。",
    rules: [
      "犬と入れる店には、キャリー・カートに入れるか抱っこで入る",
      "リードは必ずつけて短く持つ",
      "レストランの店内は不可。テラス席を使う",
    ],
    extras: ["ペットパラダイス（犬用品の店）が入っている"],
    food: "レストランはテラス席。フードホールの一部の店も入店可",
    access: "金沢シーサイドライン「鳥浜駅」から徒歩5分",
    parking: "施設の駐車場あり。カートの貸し出しと一時預かりはない",
    address: "神奈川県横浜市金沢区白帆5-2",
    lat: 35.379951, lng: 139.646271,
    petUrl: "https://mitsui-shopping-park.com/mop/yokohama/info/pet.html",
  },
  {
    id: "lalaport-yokohama",
    name: "ららぽーと横浜",
    area: "横浜市都筑区", tokyo: false, how: "cart",
    pitch: "1階だけ、顔の出ないカート・キャリーに入れて通れる。犬と入れる店は「ドッグ&キャットジョーカー」だけ。",
    rules: [
      "2階・3階は犬連れ不可。エスカレーターも不可",
      "ペットの顔が出ないタイプのカート・キャリーに限る",
      "中型犬・大型犬は入館不可",
    ],
    food: "店内の飲食は不可",
    size: "小型犬のみ",
    access: "JR横浜線「鴨居駅」が最寄り",
    parking: "1階の平面駐車場が便利",
    address: "神奈川県横浜市都筑区池辺町4035-1",
    lat: 35.5173, lng: 139.566422,
    petUrl: "https://mitsui-shopping-park.com/lalaport/yokohama/service/pet_area.html",
  },
];

export const mapUrlOf = (m: DogMall) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${m.name} ${m.address}`)}`;

/** 駅から近いモール（直線 km 以内）。犬の駅ページの下に出す */
export function dogMallsNear(stationSlug: string, km = 4) {
  const st = stations.find((s) => s.slug === stationSlug);
  if (!st) return [];
  return dogMalls
    .map((m) => ({ m, km: distKm(st, m) }))
    .filter((x) => x.km <= km)
    .sort((a, b) => a.km - b.km);
}
