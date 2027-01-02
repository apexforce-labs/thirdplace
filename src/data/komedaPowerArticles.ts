import type { Article } from "@/lib/types";
import { KOMEDA_STORES_CHECKED, komedaStores, type KomedaStore } from "./komedaStores";

/**
 * 区・市ごとの「コンセントがあるコメダ」。
 * 「コメダ コンセント」は検索した人の場所で結果が変わる（新宿区で検索すると「新宿区のコメダ（電源あり）」が上に出る）ので、
 * 区・市で1ページずつ用意して、その地域の人の検索に合わせる。スタバの年末年始で区のページがまとめ記事の2倍クリックされた型と同じ。
 * 新宿・渋谷・池袋（豊島区）は、駅ごとの記事（komeda-power-shinjuku-shibuya / komeda-power-ikebukuro-kichijoji）がすでに上位に出ているので作らない。
 */

const md = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8))}`;
const C = md(KOMEDA_STORES_CHECKED);

export const KOMEDA_AREA_SLUG: Record<string, string> = {
  横浜市: "yokohama", さいたま市: "saitama", 川崎市: "kawasaki", 大田区: "ota", 松戸市: "matsudo", 杉並区: "suginami", 江東区: "koto", 藤沢市: "fujisawa",
  板橋区: "itabashi", 葛飾区: "katsushika", 台東区: "taito", 北区: "kita", 川口市: "kawaguchi", 所沢市: "tokorozawa", 千葉市: "chiba",
};
/** すでにある駅ごとの記事（区のページの代わりにリンクする） */
export const KOMEDA_STATION_PAGES: Record<string, { href: string; label: string }> = {
  新宿区: { href: "/articles/komeda-power-shinjuku-shibuya/", label: "新宿・渋谷・下北沢・三軒茶屋のコメダ（コンセントあり8店）" },
  渋谷区: { href: "/articles/komeda-power-shinjuku-shibuya/", label: "新宿・渋谷・下北沢・三軒茶屋のコメダ（コンセントあり8店）" },
  豊島区: { href: "/articles/komeda-power-ikebukuro-kichijoji/", label: "池袋・吉祥寺・高円寺・秋葉原・東京駅のコメダ（コンセントあり9店）" },
};
const MIN_POWER = 4;

const inArea = (a: string) => komedaStores.filter((s) => s.area === a);
const powered = (xs: KomedaStore[]) => xs.filter((s) => s.power);
export const komedaAreas = Object.keys(KOMEDA_AREA_SLUG).filter((a) => powered(inArea(a)).length >= MIN_POWER);
export const komedaAreaHref = (a: string) => `/articles/komeda-power-${KOMEDA_AREA_SLUG[a]}/`;
export const komedaAreaHrefs = Object.fromEntries([...komedaAreas.map((a) => [a, komedaAreaHref(a)]), ...Object.entries(KOMEDA_STATION_PAGES).map(([a, v]) => [a, v.href])]);

const closeH = (s: KomedaStore) => {
  const h = Number(s.close.slice(0, 2));
  return h < 6 ? h + 24 : h;
};
const stationOf = (s: KomedaStore) => {
  const m = s.access.normalize("NFKC").match(/([一-龥ぁ-んァ-ヶヵヶー]{1,8})駅/);
  return m?.[1].replace(/^.*線/, "").replace(/店$/, "");
};

export const komedaPowerArticles: Article[] = komedaAreas.map((a) => {
  const all = inArea(a);
  const pw = powered(all);
  const free = pw.filter((s) => s.smoking === "全席禁煙");
  const late = pw.filter((s) => closeH(s) >= 23 && !s.note);
  const stations = [...new Set(pw.map(stationOf).filter((x): x is string => !!x && x.length >= 2 && !/号|方面/.test(x)))].slice(0, 5);
  const noPower = all.filter((s) => !s.power);
  const pref = all[0].pref;
  const others = komedaAreas.filter((x) => x !== a && inArea(x)[0].pref === pref);
  return {
    slug: `komeda-power-${KOMEDA_AREA_SLUG[a]}`,
    title: `${a}でコンセントがあるコメダ珈琲店${pw.length}店｜${stations.slice(0, 3).join("・")}${stations.length ? "など" : ""}、Wi-Fi・営業時間・禁煙を一覧`,
    lead: `${a}のコメダ珈琲店${all.length}店のうち、公式の店舗ページに「電源：コンセント」の記載がある${pw.length}店です。Wi-Fi・いつもの営業時間・禁煙かどうかも、公式の表示をそのまま載せました（${C}確認）。`,
    purpose: "work",
    publishedAt: KOMEDA_STORES_CHECKED,
    readMin: 2,
    answer: `${C}時点のコメダ公式の店舗ページで、${a}のコメダ${all.length}店のうち${pw.length}店にコンセントあり${noPower.length ? `（${noPower.map((s) => s.name).join("・")}は記載なし）` : "（全店）"}。${free.length}店が全席禁煙で、${late.length ? `${late.length}店が23時以降まで開いている（当面の短縮営業の店を除く）。` : ""}`,
    body: [
      { komedaPower: { area: a } },
      { h: "行く前に", icon: "info", points: [
        "公式の店舗ページに書かれているのは「コンセント」があるかどうかだけ。どの席に何口あるかは書かれていないので、座る前に店で確認する",
        "Wi-Fiは「Komeda_Wi-Fi」（メールアドレスかSNSアカウントで登録）。「Wi-Fi2種」の店は .FREE_Wi-Fi_PASSPORT_J も使える",
        "営業時間は変わることがある。出かける前に、店名から公式の店舗ページを開いて確認する",
      ] },
      { h: "ほかの区・市のコメダ", links: [
        { href: "/articles/komeda-wifi-power/", label: "コメダ珈琲のコンセント・Wi-Fi（1都3県の全店を区・市で探す）" },
        ...others.map((x) => ({ href: komedaAreaHref(x), label: `${x}のコメダ（コンセントあり${powered(inArea(x)).length}店）` })),
        ...(pref === "東京都" ? Object.values(KOMEDA_STATION_PAGES).filter((v, i, xs) => xs.findIndex((y) => y.href === v.href) === i) : []),
      ] },
      { h: "あわせて見る", links: [
        { href: "/articles/komeda-new-year-hours/", label: "コメダの年末年始・元旦の営業時間" },
        { href: "/articles/tokyo-study-work-cafe/", label: "東京で作業・勉強できるカフェ（電源・Wi-Fiで比較）" },
      ] },
      { p: "設備や営業時間は変わることがあります。お出かけ前に、各店の公式の店舗ページで確認してください。" },
    ],
    faq: [
      { q: `${a}でコンセントがあるコメダは？`, a: `${pw.slice(0, 6).map((s) => s.name).join("、")}${pw.length > 6 ? `など${pw.length}店` : ""}です（${C}時点のコメダ公式の店舗ページ）。` },
      { q: `${a}のコメダで夜遅くまで作業できる店は？`, a: late.length ? `${late.slice(0, 4).map((s) => `${s.name}（${Number(s.close.slice(0, 2)) < 6 ? "翌" : ""}${Number(s.close.slice(0, 2))}:${s.close.slice(3)}まで）`).join("、")}は、コンセントがあり23時以降まで開いています。` : `${a}でコンセントがあるコメダは、23時より前に閉まる店か、当面の間は営業時間を短くしている店です。各店の時間は上の一覧を見てください。` },
    ],
  };
});
