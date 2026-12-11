/**
 * 作業カフェのまとめページ（/work/）の路線図。
 * 山手線は輪に、ほかの路線は横一列に並べる。掲載店のない駅は自動で出ない。
 * 新しい駅を足したら、ここに角度か路線を書き足す（書かなければ「そのほかの駅」に出る）。
 */

/** 山手線の駅の位置。角度は東（右）を0度、反時計回り。おおよその地理の並びに合わせる */
export const YAMANOTE_ANGLE: Record<string, number> = {
  tokyo: 0, akihabara: 40, ueno: 62, nippori: 84, komagome: 100, sugamo: 108,
  ikebukuro: 118, mejiro: 134, takadanobaba: 150, shinokubo: 165, shinjuku: 180, yoyogi: 190, harajuku: 200,
  shibuya: 214, ebisu: 230, meguro: 240, gotanda: 250, osaki: 260,
  shinagawa: 272, takanawagateway: 282, tamachi: 298, hamamatsucho: 315, shimbashi: 332, yurakucho: 346,
};

export type Route = { name: string; color: string; stops: string[] };

/** 山手線以外の路線。stops は路線の並び順。山手線の駅も乗り換えとして並べてよい */
export const ROUTES: Route[] = [
  { name: "東急東横線", color: "#DA0442", stops: ["shibuya", "daikanyama", "nakameguro", "yutenji", "gakugeidaigaku", "jiyugaoka", "denenchofu", "yokohama"] },
  { name: "JR中央線", color: "#F15A22", stops: ["tokyo", "ochanomizu", "shinjuku", "nakano", "koenji", "kichijoji", "mitaka", "tachikawa", "hachioji"] },
  { name: "東急田園都市線", color: "#20A288", stops: ["shibuya", "sangenjaya", "komazawadaigaku", "futakotamagawa", "minamimachida"] },
  { name: "小田急線", color: "#2288CC", stops: ["shinjuku", "shimokitazawa", "umegaoka", "machida"] },
];

/**
 * 犬と行くのまとめページ（/dog/）のエリア。x・y は地図の上のおおよその位置（390×400 の枠）。
 * ここにない駅は「そのほか」にまとめて出す。
 */
export type Area = { key: string; name: string; x: number; y: number; stations: string[] };
export const DOG_AREAS: Area[] = [
  { key: "kichijoji", name: "吉祥寺・杉並", x: 142, y: 130, stations: ["kichijoji", "mitaka", "ogikubo", "koenji", "shimoigusa", "eifukucho"] },
  { key: "nerima", name: "練馬・板橋", x: 218, y: 58, stations: ["shakujiikoen", "ekoda", "nerima", "oyama", "tokiwadai"] },
  { key: "adachi", name: "足立・葛飾", x: 328, y: 76, stations: ["kitasenju", "takenotsuka", "rokucho", "daishimae", "kameari", "kanamachi", "shinkoiwa"] },
  { key: "center", name: "都心・渋谷", x: 252, y: 150, stations: ["ebisu", "hiroo", "omotesando", "kitasando", "kokuritsukyogijo", "shinjukugyoenmae", "kagurazaka", "waseda", "higashiikebukuro", "shibuya", "shinjuku", "ikebukuro"] },
  { key: "east", name: "下町・湾岸", x: 335, y: 222, stations: ["kiyosumishirakawa", "morishita", "monzennakacho", "kuramae", "oshiage", "kameido", "hirai", "nishikasai", "kasai", "toyosu", "shinkiba"] },
  { key: "southwest", name: "目黒・世田谷・大田", x: 200, y: 262, stations: ["nakameguro", "daikanyama", "yutenji", "gakugeidaigaku", "jiyugaoka", "kuhombutsu", "denenchofu", "komazawadaigaku", "sangenjaya", "shimokitazawa", "umegaoka", "futakotamagawa", "yoga", "sakurashinmachi", "chitosefunabashi", "soshigayaokura", "kamata"] },
  { key: "tama", name: "八王子・多摩", x: 58, y: 178, stations: ["hachioji", "nishihachioji", "takaosanguchi", "hachiojiminamino", "minamiosawa", "seisekisakuragaoka"] },
  { key: "machida", name: "町田・相模原", x: 92, y: 312, stations: ["machida", "minamimachida", "tsurukawa", "kobuchi"] },
];
