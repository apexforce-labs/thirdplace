/**
 * よく使う駅。ログインなしで、この端末のブラウザ（localStorage）にだけ保存する。サーバーには送らない。
 * トップを開いたとき、この駅で「いま開いている店」を先に出すのに使う。
 */
export type MyStation = { slug: string; name: string; purpose: "work" | "dog"; at: string };

const KEY = "tp_my_station_v1";
const EVENT = "tp-my-station-change";

export function readMyStation(): MyStation | null {
  if (typeof window === "undefined") return null;
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
    return v && typeof v.slug === "string" && typeof v.name === "string" ? { purpose: "work", ...v } : null;
  } catch {
    return null;
  }
}

export function saveMyStation(s: Omit<MyStation, "at">) {
  try { window.localStorage.setItem(KEY, JSON.stringify({ ...s, at: new Date().toISOString() })); } catch { /* 保存できない環境では何もしない */ }
  window.dispatchEvent(new Event(EVENT));
}

export function clearMyStation() {
  try { window.localStorage.removeItem(KEY); } catch { /* 何もしない */ }
  window.dispatchEvent(new Event(EVENT));
}

export function onMyStationChange(fn: () => void): () => void {
  const h = (e: Event) => { if (e.type === EVENT || (e as StorageEvent).key === KEY) fn(); };
  window.addEventListener(EVENT, h);
  window.addEventListener("storage", h);
  return () => { window.removeEventListener(EVENT, h); window.removeEventListener("storage", h); };
}

/** 駅の選択肢（記事やトップに渡す） */
export type StationOpt = { slug: string; name: string; n: number };
