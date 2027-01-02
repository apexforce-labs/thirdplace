export type Scene = "solo" | "family" | "group";
export type PurposeSlug = "work" | "dog" | "kids" | "party";

export type Station = {
  slug: string;
  name: string; // 駅名（「駅」なし）
  kana: string;
  lines: string[];
  lat: number;
  lng: number;
  blurb: string;
  romaji: string;
  lineColor: string; // 駅名標の帯の色
};

export type Spot = {
  id: string;
  name: string;
  kind: "cafe" | "coworking" | "library" | "lounge";
  station: string; // Station.slug
  lat: number;
  lng: number;
  walkMin: number;
  power: { seats: number; totalSeats: number } | null; // 電源のある席数
  wifi: "free" | "carrier" | "none";
  wifiMbps: number | null; // 実測の下り速度（Mbps）
  comfort: 1 | 2 | 3 | 4 | 5; // 机の広さ・椅子・照明など作業のしやすさ
  timeLimitMin: number | null; // null = 制限なし
  quiet: 1 | 2 | 3 | 4 | 5; // 静かさ
  meetingOk: boolean; // 通話・打ち合わせ可
  priceFrom: number; // 1杯の目安（円）
  hours: string;
  scenes: Scene[];
  dog: {
    entry: "none" | "terrace" | "inside"; // 犬の入店：不可／テラス席のみ／店内OK
    menu: boolean; // 犬用ごはん・おやつがある
    water: boolean; // 水入れを出してくれる
  };
  parking: { type: "none" | "nearby" | "own"; spaces: number | null }; // 専用駐車場／近くに提携・コインP／なし
  note: string;
  verifiedAt: string; // 最終確認日 YYYY-MM-DD
  source: "sample" | "osm" | "survey" | "user";
};

export type Article = {
  slug: string;
  title: string;
  lead: string;
  station?: string;
  /** 記事の目的（未指定はカフェ作業） */
  purpose?: PurposeSlug;
  publishedAt: string;
  readMin: number;
  /** 本文。h＋points（箇条書き）を四角の枠で表示する。p は短い補足だけに使う */
  /** 手で書く「よくある質問」。店舗データから作る分の前に出す */
  faq?: { q: string; a: string; /** ページ内リンクの行き先 */ id?: string; /** 答えの下に出す小さな表 */ table?: { cols: string[]; rows: string[][] } }[];
  /** 冒頭の「結論」：目的ごとのおすすめ（目的・お店のid・選んだ理由） */
  picks?: { label: string; id: string; why: string }[];
  /** 結論の見出しの一文（例：「目的別に選ぶなら、この5店」） */
  conclusion?: string;
  /** タイトル直下の「答え」の一文。なければ店舗データから数えて作る */
  answer?: string;
  /** 実際に行った人のひとこと（一次情報）。行った日と、どの店かを書く。行っていない店のことは書かない */
  voices?: { id?: string; when: string; text: string; by?: string }[];
  /** 内容を更新した日（構造化データの dateModified） */
  updatedAt?: string;
  /**
   * 犬と行くの記事で、/dog/ の「条件でえらぶ」と同じ条件（例 "seat=inside&x=menu"）。
   * 記事から、この条件を選んだ /dog/ に移れるようにする。title・lead・answer・conclusion の
   * {n} はこの条件に合う店の数、{n:size=3&seat=inside} は別の条件に合う店の数に置きかわる
   */
  dogQuery?: string;
  /** dogQuery に合う店を、店舗データから自動で一覧にする（分け方：席・犬の大きさ・エリア） */
  dogAuto?: "where" | "size" | "area" | "station";
  /** 答えの下に数字のカードで見せる内訳（label と /dog/ の条件。n は店舗データから数える） */
  dogStats?: { label: string; q: string; n?: number }[];
  /**
   * 答えのすぐ下に出す「場所のルール」カード（例：犬と行ける神社）。公式の案内で確かめたものだけを書き、出典を必ず付ける。
   * status：ok＝行ける／part＝場所に条件あり／reserve＝予約制／ng＝行けない。near は帰りに寄れる掲載店の id
   */
  /**
   * 試験会場ごとのカード（例：共通テストの会場の近くで待てる店）。会場の名前は大学入試センターの試験場一覧のとおりに書く。
   * near は近くの掲載店：walk は会場から歩く分数の目安（地図上の距離から出した値）、open は試験の日（土日）の営業時間
   */
  examVenues?: { name: string; area: string; station: string; note?: string; src: { label: string; url: string }; near: { id: string; walk: number; open: string; why: string }[] }[];
  spots?: { name: string; area: string; status: "ok" | "part" | "reserve" | "ng"; badge: string; rules: string[]; newyear?: string; nyWarn?: boolean; src: { label: string; url: string }; near?: string[] }[];
  body: { h?: string; icon?: ArticleIcon; p?: string; points?: string[]; listings?: string[]; links?: { href: string; label: string }[]; table?: { cols: string[]; rows: string[][]; note?: string }; top?: boolean; more?: { href: string; label: string }; sbFinder?: { ward?: string; wardHref?: Record<string, string> }; komedaFinder?: boolean; komedaPower?: { area?: string; areaHref?: Record<string, string> }; /** ファミレス記事の部品。qa は「よくある質問」をここに出す */ famires?: "guide" | "qa" | "sources"; shareLounge?: boolean; longStay?: boolean; nyHub?: { rows: { id: string; name: string; station: string; href: string; summary: string; v: (string | null | undefined)[] }[]; checked: string; note?: string; placeholder?: string }; navCards?: { href: string; title: string; sub: string }[] }[];
};

export type ArticleIcon = "power" | "wifi" | "clock" | "seat" | "smoke" | "info" | "dog" | "terrace" | "food";
