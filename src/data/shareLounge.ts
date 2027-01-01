/**
 * TSUTAYA の SHARE LOUNGE（シェアラウンジ）の東京都・神奈川県の店。
 * 公式サイトの店舗ページ（https://www.sharelounge.jp/store/{id}）の「基本情報」「料金」「施設・設備・サービス」を、2027-01-01に書き写した。
 * 提携店（Creative Lounge MOV・文喫など）と、平日の夕方だけ開く店（大手町・丸の内の2店）、エキスパートオフィス霞が関は入れていない。
 * p60＝ソフトドリンクプランの60分、ext＝延長30分、day＝1日最大（dayFlat は「1日利用」の定額）。いずれも税込・アプリ割引の前。
 * open・close は分（8:00＝480）。solo＝1名個室、web＝WEB会議席、room＝ROOM（個室・会議室、別料金）。
 */
export const SL_CHECKED = "2027-01-01";
export type ShareLoungeRow = { id: string; name: string; area: string; pref: "東京都" | "神奈川県"; access: string; station: string; hours: string; open: number; close: number; p60: number; ext: number; day: number; dayFlat?: boolean; solo: boolean; web: boolean; room: boolean };
export const shareLounges: ShareLoungeRow[] = [
  { id: "2330", name: "TSUTAYA BOOKSTORE 渋谷スクランブルスクエア", area: "渋谷", pref: "東京都", access: "渋谷駅直結", station: "shibuya", hours: "10:00〜23:00", open: 600, close: 1380, p60: 1870, ext: 935, day: 6600, solo: false, web: false, room: true },
  { id: "2334", name: "TSUTAYA BOOKSTORE 渋谷サクラステージ", area: "渋谷", pref: "東京都", access: "渋谷駅 新南改札直結", station: "shibuya", hours: "8:00〜23:00", open: 480, close: 1380, p60: 1870, ext: 935, day: 6600, solo: true, web: false, room: true },
  { id: "2333", name: "SHARE LOUNGE Olive LOUNGE 渋谷", area: "渋谷", pref: "東京都", access: "渋谷駅 ハチ公口 徒歩3分", station: "shibuya", hours: "7:00〜22:00", open: 420, close: 1320, p60: 1870, ext: 935, day: 6600, solo: false, web: false, room: true },
  { id: "2312", name: "SHIBUYA TSUTAYA", area: "渋谷", pref: "東京都", access: "渋谷駅 A7口 徒歩3分", station: "shibuya", hours: "8:00〜23:00", open: 480, close: 1380, p60: 1870, ext: 935, day: 6600, dayFlat: true, solo: false, web: false, room: true },
  { id: "2320", name: "代官山 蔦屋書店", area: "代官山", pref: "東京都", access: "代官山駅 徒歩5分", station: "daikanyama", hours: "7:00〜22:00", open: 420, close: 1320, p60: 1870, ext: 935, day: 6930, solo: false, web: false, room: true },
  { id: "2332", name: "TSUTAYA BOOKSTORE 恵比寿ガーデンプレイス", area: "恵比寿", pref: "東京都", access: "恵比寿駅 徒歩5分", station: "ebisu", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1430, ext: 715, day: 5060, solo: false, web: false, room: true },
  { id: "2050", name: "SHARE LOUNGE Olive LOUNGE 新宿通", area: "新宿", pref: "東京都", access: "新宿三丁目駅 B5出口すぐ", station: "shinjuku", hours: "7:30〜22:30", open: 450, close: 1350, p60: 1870, ext: 935, day: 6600, solo: false, web: false, room: false },
  { id: "2437", name: "SHARE LOUNGE 池袋 IT tower TOKYO", area: "池袋", pref: "東京都", access: "池袋駅 C4出口直結", station: "ikebukuro", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1430, ext: 715, day: 5060, solo: false, web: false, room: true },
  { id: "2046", name: "TSUTAYA BOOKSTORE MARUNOUCHI", area: "東京駅・丸の内", pref: "東京都", access: "東京駅 丸の内南口 徒歩1分", station: "tokyo", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1870, ext: 935, day: 6930, solo: false, web: false, room: true },
  { id: "2053", name: "SHARE LOUNGE ワークスタイリング八重洲南口", area: "東京駅・八重洲", pref: "東京都", access: "東京駅直結", station: "tokyo", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1870, ext: 935, day: 6600, solo: true, web: false, room: false },
  { id: "2048", name: "SHARE LOUNGE ワークスタイリング銀座", area: "銀座", pref: "東京都", access: "銀座駅 徒歩1分", station: "", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1430, ext: 715, day: 5060, solo: false, web: false, room: false },
  { id: "2033", name: "銀座 蔦屋書店", area: "銀座", pref: "東京都", access: "銀座駅 徒歩2分", station: "", hours: "10:30〜21:00", open: 630, close: 1260, p60: 1870, ext: 935, day: 6930, dayFlat: true, solo: true, web: false, room: false },
  { id: "2000", name: "六本木 蔦屋書店", area: "六本木", pref: "東京都", access: "六本木駅 徒歩10分", station: "", hours: "8:00〜23:00", open: 480, close: 1380, p60: 1870, ext: 935, day: 6930, solo: false, web: false, room: true },
  { id: "2049", name: "SHARE LOUNGE 神谷町駅前", area: "神谷町", pref: "東京都", access: "神谷町駅 4a出口 徒歩1分", station: "", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1430, ext: 715, day: 5060, solo: false, web: false, room: true },
  { id: "2012", name: "SHARE LOUNGE 田町駅前", area: "田町", pref: "東京都", access: "三田駅 徒歩1分・田町駅 徒歩3分", station: "tamachi", hours: "8:00〜23:00", open: 480, close: 1380, p60: 1430, ext: 715, day: 5060, solo: false, web: true, room: false },
  { id: "2052", name: "SHARE LOUNGE 晴海トリトン with H¹T", area: "晴海", pref: "東京都", access: "勝どき駅 徒歩7分", station: "", hours: "9:00〜21:00", open: 540, close: 1260, p60: 1320, ext: 660, day: 4620, solo: true, web: false, room: true },
  { id: "2055", name: "SHARE LOUNGE WORKS 水道橋", area: "水道橋", pref: "東京都", access: "水道橋駅 徒歩1分", station: "suidobashi", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1320, ext: 660, day: 4620, solo: true, web: false, room: false },
  { id: "2058", name: "SHARE LOUNGE WORKS 神田小川町", area: "神田小川町", pref: "東京都", access: "小川町駅 徒歩1分", station: "ochanomizu", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1320, ext: 660, day: 4620, solo: true, web: false, room: false },
  { id: "2143", name: "TSUTAYA BOOKSTORE 大井町トラックス", area: "大井町", pref: "東京都", access: "大井町駅直通", station: "", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1430, ext: 715, day: 4950, solo: false, web: false, room: true },
  { id: "2138", name: "SHARE LOUNGE 亀戸 with H1T", area: "亀戸", pref: "東京都", access: "亀戸駅 東口 徒歩2分", station: "kameido", hours: "8:00〜21:00", open: 480, close: 1260, p60: 1320, ext: 660, day: 4620, solo: true, web: false, room: false },
  { id: "2139", name: "SHARE LOUNGE 押上", area: "押上", pref: "東京都", access: "押上駅 B3出口 徒歩1分", station: "oshiage", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1320, ext: 660, day: 4620, solo: false, web: false, room: true },
  { id: "2436", name: "SHARE LOUNGE Olive LOUNGE 町屋", area: "町屋", pref: "東京都", access: "町屋駅 1番出口 徒歩1分", station: "", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1320, ext: 660, day: 4620, solo: false, web: false, room: false },
  { id: "2435", name: "SHARE LOUNGE Olive LOUNGE 成増", area: "成増", pref: "東京都", access: "地下鉄成増駅 5番出口 徒歩1分", station: "", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1100, ext: 550, day: 3850, solo: false, web: false, room: false },
  { id: "2142", name: "SHARE LOUNGE Olive LOUNGE 都立大学駅前", area: "都立大学", pref: "東京都", access: "都立大学駅 徒歩1分", station: "", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1320, ext: 660, day: 4620, solo: false, web: false, room: false },
  { id: "2144", name: "SHARE LOUNGE 自由が丘ミューズスクエア", area: "自由が丘", pref: "東京都", access: "自由が丘駅 正面口 徒歩1分", station: "jiyugaoka", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1540, ext: 770, day: 4620, solo: false, web: false, room: true },
  { id: "2235", name: "二子玉川 蔦屋家電", area: "二子玉川", pref: "東京都", access: "二子玉川駅 徒歩4分", station: "futakotamagawa", hours: "10:00〜20:00", open: 600, close: 1200, p60: 1320, ext: 660, day: 4620, solo: false, web: false, room: false },
  { id: "2242", name: "SHARE LOUNGE 駒沢大学駅前", area: "駒沢大学", pref: "東京都", access: "駒沢大学駅 徒歩1分", station: "komazawadaigaku", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1320, ext: 660, day: 4620, solo: false, web: false, room: true },
  { id: "2243", name: "SHARE LOUNGE 馬事公苑", area: "馬事公苑", pref: "東京都", access: "用賀駅からバス「農大前」徒歩4分", station: "", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1320, ext: 660, day: 4620, solo: false, web: false, room: false },
  { id: "2237", name: "TSUTAYA BOOKSTORE 下北沢", area: "下北沢", pref: "東京都", access: "下北沢駅 徒歩1分", station: "shimokitazawa", hours: "9:00〜22:00", open: 540, close: 1320, p60: 1320, ext: 660, day: 4620, solo: false, web: false, room: false },
  { id: "2239", name: "SHARE LOUNGE Olive LOUNGE 下高井戸", area: "下高井戸", pref: "東京都", access: "下高井戸駅 西口 徒歩1分", station: "", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1320, ext: 660, day: 4620, solo: false, web: false, room: true },
  { id: "2335", name: "SHARE LOUNGE Olive LOUNGE 高円寺", area: "高円寺", pref: "東京都", access: "高円寺駅 南口 徒歩1分", station: "koenji", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1320, ext: 660, day: 4620, solo: false, web: false, room: true },
  { id: "2737", name: "SHARE LOUNGE キラリナ京王吉祥寺", area: "吉祥寺", pref: "東京都", access: "吉祥寺駅直結", station: "kichijoji", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1540, ext: 770, day: 4620, solo: false, web: false, room: true },
  { id: "2831", name: "SHARE LOUNGE フォレストスクエア仙川", area: "仙川", pref: "東京都", access: "仙川駅 徒歩2分", station: "", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1320, ext: 660, day: 4620, solo: false, web: false, room: false },
  { id: "1790", name: "SHARE LOUNGE みなとみらい", area: "みなとみらい", pref: "神奈川県", access: "みなとみらい駅 徒歩4分", station: "", hours: "9:00〜21:00", open: 540, close: 1260, p60: 1320, ext: 660, day: 4620, solo: false, web: false, room: false },
  { id: "1823", name: "SHARE LOUNGE Olive LOUNGE 鶴見", area: "鶴見", pref: "神奈川県", access: "鶴見駅 西口 徒歩3分", station: "", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1100, ext: 550, day: 3850, solo: false, web: false, room: false },
  { id: "1787", name: "TSUTAYA BOOKSTORE 新綱島", area: "新綱島", pref: "神奈川県", access: "新綱島駅直結", station: "", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1320, ext: 660, day: 4620, solo: false, web: false, room: false },
  { id: "1800", name: "TSUTAYA BOOKSTORE 川崎駅前店", area: "川崎", pref: "神奈川県", access: "川崎駅 アゼリア直結", station: "", hours: "9:00〜21:00", open: 540, close: 1260, p60: 1320, ext: 660, day: 4620, solo: false, web: false, room: false },
  { id: "1985", name: "TSUTAYA BOOKSTORE 海老名", area: "海老名", pref: "神奈川県", access: "海老名駅 徒歩3分", station: "", hours: "8:00〜22:00", open: 480, close: 1320, p60: 1320, ext: 660, day: 4620, solo: false, web: false, room: false },
  { id: "1981", name: "湘南 T-SITE", area: "辻堂", pref: "神奈川県", access: "辻堂駅からバス・車", station: "", hours: "8:00〜21:00", open: 480, close: 1260, p60: 1210, ext: 605, day: 4180, solo: false, web: false, room: false },
];
