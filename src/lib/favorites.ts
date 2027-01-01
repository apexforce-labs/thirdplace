/**
 * お気に入り（保存したお店）。ログインなしで、この端末のブラウザ（localStorage）にだけ保存する。
 * サーバーには送らない。将来の会員登録で引き継げるよう、形を小さく保つ。
 */
export type Favorite = { id: string; name: string; station: string; stationName: string; savedAt: string; hours?: string };

const KEY = "tp_favorites_v1";
const EVENT = "tp-favorites-change";

export function readFavorites(): Favorite[] {
  if (typeof window === "undefined") return [];
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => x && typeof x.id === "string") : [];
  } catch {
    return [];
  }
}

function write(list: Favorite[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // 保存できない環境（プライベートモードなど）では何もしない
  }
  window.dispatchEvent(new Event(EVENT));
}

export function isFavorite(id: string): boolean {
  return readFavorites().some((f) => f.id === id);
}

export function toggleFavorite(f: Omit<Favorite, "savedAt">): boolean {
  const list = readFavorites();
  if (list.some((x) => x.id === f.id)) {
    write(list.filter((x) => x.id !== f.id));
    return false;
  }
  write([{ ...f, savedAt: new Date().toISOString() }, ...list].slice(0, 200));
  return true;
}

/** 保存した時点の営業時間を覚えておく（あとで変わったら一覧で知らせる）。hours が無い古い保存にも使う */
export function setFavoriteHours(hours: Record<string, string>) {
  const list = readFavorites();
  let changed = false;
  const next = list.map((f) => (f.hours === undefined && hours[f.id] ? ((changed = true), { ...f, hours: hours[f.id] }) : f));
  if (changed) write(next);
}

/** 変わった営業時間を見たことにする */
export function ackFavoriteHours(id: string, hours: string) {
  write(readFavorites().map((f) => (f.id === id ? { ...f, hours } : f)));
}

export function removeFavorite(id: string) {
  write(readFavorites().filter((x) => x.id !== id));
}

export function onFavoritesChange(fn: () => void): () => void {
  const h = (e: Event) => { if (e.type === EVENT || (e as StorageEvent).key === KEY) fn(); };
  window.addEventListener(EVENT, h);
  window.addEventListener("storage", h);
  return () => { window.removeEventListener(EVENT, h); window.removeEventListener("storage", h); };
}

/* ---------- 最近見たお店・あなたの報告（どちらもこの端末にだけ保存） ---------- */
export type Seen = { id: string; name: string; stationName: string; at: string };
const HISTORY_KEY = "tp_history_v1";
const MY_REPORTS_KEY = "tp_my_reports_v1";

function readList<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const v = JSON.parse(window.localStorage.getItem(key) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function writeList(key: string, v: unknown[]) {
  try { window.localStorage.setItem(key, JSON.stringify(v)); } catch { /* 保存できない環境では何もしない */ }
  window.dispatchEvent(new Event(EVENT));
}

export function readHistory(): Seen[] { return readList<Seen>(HISTORY_KEY); }
export function recordSeen(s: Omit<Seen, "at">) {
  writeList(HISTORY_KEY, [{ ...s, at: new Date().toISOString() }, ...readHistory().filter((x) => x.id !== s.id)].slice(0, 12));
}
export function clearHistory() { writeList(HISTORY_KEY, []); }

export type MyReport = { id: string; name: string; at: string };
export function readMyReports(): MyReport[] { return readList<MyReport>(MY_REPORTS_KEY); }
export function addMyReport(r: Omit<MyReport, "at">) {
  writeList(MY_REPORTS_KEY, [{ ...r, at: new Date().toISOString() }, ...readMyReports()].slice(0, 500));
}
