/**
 * お気に入り（保存したお店）。ログインなしで、この端末のブラウザ（localStorage）にだけ保存する。
 * サーバーには送らない。将来の会員登録で引き継げるよう、形を小さく保つ。
 */
export type Favorite = { id: string; name: string; station: string; stationName: string; savedAt: string };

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

export function removeFavorite(id: string) {
  write(readFavorites().filter((x) => x.id !== id));
}

export function onFavoritesChange(fn: () => void): () => void {
  const h = (e: Event) => { if (e.type === EVENT || (e as StorageEvent).key === KEY) fn(); };
  window.addEventListener(EVENT, h);
  window.addEventListener("storage", h);
  return () => { window.removeEventListener(EVENT, h); window.removeEventListener("storage", h); };
}
