import type { Listing } from "@/data/listings";

/**
 * 作業カフェの駅ページで、検索の言葉（電源・Wi-Fi・夜・勉強）に合わせた見出しや要約を作るための判定。
 * facts の公式情報の文章だけから読み取り、「記載なし」は数えない（推測では埋めない）。
 */
const factValue = (l: Listing, label: string) => l.facts.find((f) => f.label === label)?.value ?? "";
const NOT_STATED = /記載なし|ありません|^なし|電源なし|Wi-Fiなし|使えない|利用不可/;
const stated = (v: string) => v !== "" && !NOT_STATED.test(v);

export const hasPower = (l: Listing) => stated(factValue(l, "電源"));
export const hasWifi = (l: Listing) => stated(factValue(l, "Wi-Fi"));

/** 営業時間の文に出てくる一番遅い時刻（時）。24時間営業は 24。読み取れなければ null */
export const latestHour = (l: Listing): number | null => {
  if (/24時間/.test(l.hours)) return 24;
  const hs = [...l.hours.matchAll(/[–〜~-]\s*(\d{1,2}):\d{2}/g)].map((m) => Number(m[1]));
  return hs.length ? Math.max(...hs) : null;
};
/** 22時以降に閉まる店（＝夜遅くまで開いている店） */
export const opensLate = (l: Listing) => (latestHour(l) ?? 0) >= 22;

/** 説明文で個人店を先に出すための、大手チェーンの名前（#42 の indie フィールドが入ったらそちらに置き換える） */
const BIG_CHAIN = /ルノアール|ドトール|スターバックス|タリーズ|エクセルシオール|ベローチェ|サンマルク|PRONTO|プロント|コメダ|クリエ|上島珈琲|ブルーボトル|星乃珈琲|椿屋|宮越屋|JRE MALL|BECK'S/;
export const isBigChain = (l: Listing) => BIG_CHAIN.test(l.name);

export function workStats(items: Listing[]) {
  return {
    n: items.length,
    power: items.filter(hasPower).length,
    wifi: items.filter(hasWifi).length,
    both: items.filter((l) => hasPower(l) && hasWifi(l)).length,
    late: items.filter(opensLate).length,
  };
}

/** 検索結果に出す説明文。件数と、電源・Wi-Fiの両方が公式にある店の名前を入れる */
export function workDescription(stationName: string, items: Listing[]) {
  const s = workStats(items);
  const picks = items.filter((l) => hasPower(l) && hasWifi(l)).sort((a, b) => Number(isBigChain(a)) - Number(isBigChain(b))).slice(0, 3).map((l) => l.name.replace(/（.*?）/g, ""));
  const counts = [`電源あり${s.power}店`, `Wi-Fiあり${s.wifi}店`, s.late > 0 ? `22時以降まで営業${s.late}店` : ""].filter(Boolean).join("・");
  return `${stationName}駅周辺で作業・勉強できるカフェ${s.n}店（${counts}）。${picks.length ? `${picks.join("、")}など、` : ""}電源・Wi-Fi・席数・営業時間をお店の公式情報で確かめてまとめました。`;
}
