/**
 * 都立公園のドッグラン（カフェとは別の情報）。
 * 出典は東京都公園協会「公園へ行こう！」の各公園ページ・利用規約（PDF）と「公園別ドッグラン利用規約早見表」。
 * 位置は OpenStreetMap のドッグランの位置。OSM に無い公園は公園のおおよその位置（approx: true）。
 */
export type RegionKey = "west" | "north" | "east" | "tama";
/** 地域の分け方（ページで並べる順） */
export const DOGRUN_REGIONS: { key: RegionKey; name: string; lead: string }[] = [
  { key: "west", name: "23区の西（世田谷・渋谷）", lead: "犬を飼う家が都内でいちばん多い世田谷区と、渋谷のまんなか。" },
  { key: "north", name: "23区の北（板橋・練馬・足立）", lead: "広い公園の中にあり、車でも行きやすい。" },
  { key: "east", name: "23区の東（江東・葛飾・江戸川）", lead: "下町と湾岸のエリア。水元公園は2026年7月に改修を終えて再開。" },
  { key: "tama", name: "多摩（小金井・調布・多摩・町田）", lead: "駐車場の大きい公園が多く、週末に車で行く人向け。" },
];

export type DogRun = {
  id: string;
  park: string;
  /** ドッグランの位置。approx は公園のおおよその位置 */
  lat: number; lng: number; approx?: boolean;
  address: string;
  /** 公式に書かれている行き方 */
  access: string;
  hours: string;
  region: RegionKey;
  /** 小型犬／中・大型犬のエリア分け（早見表の書き方） */
  areas: string;
  /** カードの見出し用：エリアごとの体重の区分 */
  zones: { label: string; rule: string }[];
  /** 1人が一緒に入れる頭数 */
  perPerson: string;
  parking: string;
  /** 事前登録が要るか。required: true なら入る前に登録証が必要 */
  registration: { required: boolean; how: string };
  note?: string;
  url: string; // 公園の施設ページ（ドッグランの欄）
  rulesUrl: string; // その公園の利用規約PDF
};

const P = "https://www.tokyo-park.or.jp/park";
/** 都立12公園は共通の事前登録（各公園の利用規約） */
const TORITSU_REG = { required: true, how: "WEB申請・都立12公園共通。登録証の発行まで1週間〜10日" };
const DAYTIME = "24時間（明るい時間の利用をお願い、と案内）";

/** 都立12公園で共通のルール（各公園の利用規約） */
export const DOGRUN_COMMON = [
  "都立12公園は共通の利用登録制。登録すると12公園どこでも使える（入口の暗証番号は登録者に知らされる）",
  "登録はWEB申請だけ（窓口では不可）。登録証の発行まで1週間～10日ほどかかる",
  "その年度の狂犬病予防注射済票（自治体が出すプレート）が必要。病院の紙の証明書では登録できない",
  "1頭ごとに登録。生後4か月未満の犬は登録できない。有効期限は翌年度の6月30日まで",
  "ヒート中のメス、噛み癖のある犬、病気や外部寄生虫のある犬は入れない",
];
/** 登録の流れ（12公園共通。各公園の利用規約から） */
export const DOGRUN_STEPS = [
  { n: 1, title: "注射済票を用意", body: "その年度の狂犬病予防注射済票（自治体が出すプレート）。病院の紙の証明書では登録できない" },
  { n: 2, title: "WEBで申請", body: "各公園のページの申請フォームから。窓口では受け付けない。1頭ごとに登録" },
  { n: 3, title: "登録証が届く", body: "1週間〜10日ほど。入口の暗証番号も知らされる。有効期限は翌年度の6月30日まで" },
  { n: 4, title: "12公園どこでも", body: "1回の登録で都立12公園のドッグランを使える。エリアの区分は公園ごとに違う" },
];
export const DOGRUN_SOURCE = { label: "東京都公園協会「公園別ドッグラン利用規約早見表」", url: `${P}/assets/dogrun-riyorule_202604.pdf` };

export const dogRuns: DogRun[] = [
  {
    id: "komazawa", park: "駒沢オリンピック公園", lat: 35.62399, lng: 139.66418,
    address: "世田谷区駒沢公園・目黒区東が丘2丁目・八雲5丁目",
    access: "東急田園都市線 駒沢大学駅から徒歩15分", hours: DAYTIME,
    region: "west", zones: [{ label: "小型犬", rule: "8kg未満" }, { label: "中・大型犬", rule: "6kg以上" }],
    areas: "小型犬（8kg未満）／中・大型犬（6kg以上）", perPerson: "2頭まで",
    parking: "あり（有料）。土日祝は混むので公共交通機関で、と案内",
    registration: TORITSU_REG,
    url: `${P}/komazawa-olympic/facility/index.html`, rulesUrl: `${P}/komazawa-olympic/assets/20260303KomazawaolympicDogRun_RiyouKiyaku.pdf`,
  },
  {
    id: "yoyogi", park: "代々木公園", lat: 35.67292, lng: 139.69412,
    address: "渋谷区代々木神園町",
    access: "JR原宿駅・千代田線 代々木公園駅から徒歩3分、小田急線 代々木八幡駅から徒歩6分", hours: DAYTIME,
    region: "west", zones: [{ label: "超小型犬", rule: "5kgまで" }, { label: "小・中型犬", rule: "12kgまで" }, { label: "中・大型犬", rule: "10kg以上" }],
    areas: "超小型犬（5kgまで）／小・中型犬（12kgまで）／中・大型犬（10kg以上）の3エリア", perPerson: "2頭まで（闘犬種は1頭まで）",
    parking: "あり（65台・有料・24時間）",
    registration: TORITSU_REG,
    url: `${P}/yoyogi/facility/index.html`, rulesUrl: `${P}/yoyogi/assets/20260303YoyogiDogRun_RiyouKiyaku.pdf`,
  },
  {
    id: "kiba", park: "木場公園", lat: 35.67197, lng: 139.80841,
    address: "江東区平野4丁目ほか",
    access: "東京メトロ東西線 木場駅から徒歩10分、清澄白河駅から徒歩15分", hours: DAYTIME,
    region: "east", zones: [{ label: "小型犬", rule: "10kg未満" }, { label: "中・大型犬", rule: "10kg以上" }],
    areas: "小型犬（10kg未満）／中・大型犬（10kg以上）", perPerson: "2頭まで",
    parking: "あり（木場公園第一駐車場）",
    registration: TORITSU_REG,
    note: "ドッグランの前にテイクアウトもできるカフェがある（公園の案内）",
    url: `${P}/kiba/facility/index.html`, rulesUrl: `${P}/kiba/assets/20260303KibaDogRun_RiyouKiyaku.pdf`,
  },
  {
    id: "mizumoto", park: "水元公園", lat: 35.79135, lng: 139.86949,
    address: "葛飾区水元公園ほか",
    access: "JR金町駅・京成金町駅から京成バス「水元公園」下車、徒歩7分", hours: DAYTIME,
    region: "east", zones: [{ label: "小型犬", rule: "おおむね8kg未満" }, { label: "中・大型犬", rule: "おおむね6kg以上" }],
    areas: "小型犬（おおむね8kg未満）／中・大型犬（おおむね6kg以上）", perPerson: "3頭まで",
    parking: "あり（有料）",
    registration: TORITSU_REG,
    note: "改修を終えて2026年7月21日にオープン。申請が混んでいて、登録証の発行に2週間ほどかかることがある",
    url: `${P}/mizumoto/facility/index.html`, rulesUrl: `${P}/mizumoto/assets/mizumoto_dogrun_kiyaku080401.pdf`,
  },
  {
    id: "shinozaki", park: "篠崎公園", lat: 35.7075, lng: 139.895, approx: true,
    address: "江戸川区上篠崎1丁目ほか",
    access: "都営新宿線 篠崎駅から徒歩16分、またはJR小岩駅から京成バス「浅間神社」下車徒歩4分", hours: DAYTIME,
    region: "east", zones: [{ label: "小型犬", rule: "8kg未満" }, { label: "中・大型犬", rule: "体重制限なし" }],
    areas: "小型犬（8kg未満）／中・大型犬（体重制限なし）", perPerson: "制御できる頭数まで",
    parking: "あり（有料）",
    registration: TORITSU_REG,
    url: `${P}/shinozaki/facility/index.html`, rulesUrl: `${P}/shinozaki/assets/20260303ShinozakiDogRun_RiyouKiyaku.pdf`,
  },
  {
    id: "toneri", park: "舎人公園", lat: 35.79796, lng: 139.76963,
    address: "足立区舎人公園・西伊興町ほか",
    access: "日暮里・舎人ライナー 舎人公園駅下車", hours: DAYTIME,
    region: "north", zones: [{ label: "小型犬", rule: "限定犬種" }, { label: "中・大型犬", rule: "小型犬以外" }],
    areas: "小型犬エリア（限定犬種）／中・大型犬エリア", perPerson: "制御できる頭数まで",
    parking: "あり（有料）。土日祝は混むので公共交通機関で、と案内",
    registration: TORITSU_REG,
    note: "18歳以上の人が利用できる。ボールやおもちゃは使えない",
    url: `${P}/toneri/facility/index.html`, rulesUrl: `${P}/toneri/assets/ToneriDogRun_RiyouKiyaku.pdf`,
  },
  {
    id: "johoku-chuo", park: "城北中央公園", lat: 35.75614, lng: 139.67599,
    address: "板橋区桜川1丁目・練馬区氷川台1丁目ほか",
    access: "東武東上線 上板橋駅から徒歩15分、氷川台駅から徒歩20分", hours: DAYTIME,
    region: "north", zones: [{ label: "小型犬", rule: "8kg未満" }, { label: "中・大型犬", rule: "8kg以上" }],
    areas: "小型犬（8kg未満）／中・大型犬（8kg以上）", perPerson: "2頭まで",
    parking: "あり（有料）。台数が少ないので公共交通機関で、と案内",
    registration: TORITSU_REG,
    url: `${P}/johoku-chuo/facility/index.html`, rulesUrl: `${P}/johoku-chuo/assets/20260303Johoku-chuoDogRun_RiyouKiyaku.pdf`,
  },
  {
    id: "rokakoshun-en", park: "蘆花恒春園", lat: 35.6622, lng: 139.61275,
    address: "世田谷区粕谷1丁目",
    access: "京王線 芦花公園駅・八幡山駅から徒歩15分", hours: "6:00～22:00（6～10月は5:00～22:00）",
    region: "west", zones: [{ label: "小型犬", rule: "10kg未満" }, { label: "フリー", rule: "火・木は中・大型犬優先" }],
    areas: "小型犬（10kg未満）／フリーエリア（火・木は中・大型犬優先）", perPerson: "2頭まで",
    parking: "あり（有料）",
    registration: TORITSU_REG,
    url: `${P}/rokakoshun-en/facility/index.html`, rulesUrl: `${P}/rokakoshun-en/assets/20260303Rokakoshun-enDogRun_RiyouKiyaku.pdf`,
  },
  {
    id: "koganei", park: "小金井公園", lat: 35.71616, lng: 139.52354,
    address: "小金井市関野町1丁目ほか（ユーカリ広場の西側）",
    access: "JR武蔵小金井駅・西武新宿線 花小金井駅から西武バス「小金井公園西口」下車", hours: DAYTIME,
    region: "tama", zones: [{ label: "小型犬", rule: "10kg未満" }, { label: "中・大型犬", rule: "10kg以上" }],
    areas: "小型犬（10kg未満）／中・大型犬（10kg以上）", perPerson: "制御できる頭数まで",
    parking: "あり（第一431台・第二126台、有料・24時間）",
    registration: TORITSU_REG,
    url: `${P}/koganei/facility/index.html`, rulesUrl: `${P}/koganei/assets/20260303KoganeiDogRun_RiyouKiyaku.pdf`,
  },
  {
    id: "jindai", park: "神代植物公園", lat: 35.6715, lng: 139.55274,
    address: "調布市深大寺元町ほか",
    access: "京王線 調布駅・JR三鷹駅・吉祥寺駅からバス「神代植物公園前」下車", hours: DAYTIME,
    region: "tama", zones: [{ label: "小型犬", rule: "9kg以下" }, { label: "中・大型犬", rule: "8kg以上" }],
    areas: "小型犬（9kg以下）／中・大型犬（8kg以上）", perPerson: "1頭まで",
    parking: "あり（有料）。混むので公共交通機関で、と案内",
    registration: TORITSU_REG,
    url: `${P}/jindai/facility/index.html`, rulesUrl: `${P}/jindai/assets/20260602JindaiDogRun_RiyouKiyaku%20%28003%29.pdf`,
  },
  {
    id: "sakuragaoka", park: "桜ヶ丘公園", lat: 35.64016, lng: 139.46349,
    address: "多摩市連光寺3・5丁目",
    access: "京王線 聖蹟桜ヶ丘駅から京王バス（永山駅行き）「桜ヶ丘公園西口」下車1分", hours: "6:00～日の入り",
    region: "tama", zones: [{ label: "小型犬", rule: "10kg未満" }, { label: "中・大型犬", rule: "10kg以上" }],
    areas: "小型犬（10kg未満）／中・大型犬（10kg以上）", perPerson: "2頭まで",
    parking: "あり（台数が少ないので土日祝は公共交通機関で、と案内）",
    registration: TORITSU_REG,
    url: `${P}/sakuragaoka/facility/index.html`, rulesUrl: `${P}/sakuragaoka/assets/20260303SakuragaokaDogRun_RiyouKiyaku.pdf`,
  },
  {
    id: "oyamadairi", park: "小山内裏公園", lat: 35.5995, lng: 139.3815, approx: true,
    address: "町田市小山ケ丘・八王子市南大沢ほか",
    access: "京王相模原線 多摩境駅から徒歩10分、南大沢駅から京王バス「南大沢学園前」下車1分", hours: DAYTIME,
    region: "tama", zones: [{ label: "小型犬", rule: "6kg未満" }, { label: "中・大型犬", rule: "6kg以上" }],
    areas: "小型犬（6kg未満）／中・大型犬（6kg以上）", perPerson: "小・中型犬は2頭まで、大型犬は1頭まで",
    parking: "あり（23台）",
    registration: TORITSU_REG,
    note: "ドッグランの名前は「わんわんふれあい広場」。作業のため一時閉鎖することがあるので、公園のお知らせを確認",
    url: `${P}/oyamadairi/facility/index.html`, rulesUrl: `${P}/oyamadairi/assets/20260303OyamadairiDogRun_RiyouKiyaku.pdf`,
  },
];

export const dogRunById = (id: string) => dogRuns.find((r) => r.id === id);
/** 公園ごとのページのURL */
export const dogRunPath = (id: string) => `/dogrun/${id}/`;

/** 2点間の直線距離（km） */
export const distKm = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

/** ある地点から近い順のドッグラン（maxKm 以内） */
export const dogRunsNear = (p: { lat: number; lng: number }, maxKm = 4) =>
  dogRuns.map((r) => ({ run: r, km: distKm(p, r) })).filter((x) => x.km <= maxKm).sort((a, b) => a.km - b.km);
