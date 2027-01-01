"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { type Favorite, type MyReport, type Seen, ackFavoriteHours, clearHistory, isFavorite, setFavoriteHours, onFavoritesChange, readFavorites, readHistory, readMyReports, removeFavorite, toggleFavorite } from "@/lib/favorites";
import { track } from "@/lib/track";

/** お店ページの「保存」ボタン。状態はこの端末にだけ残る。 */
export function FavoriteButton({ id, name, station, stationName, hours }: Omit<Favorite, "savedAt">) {
  const [saved, setSaved] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  useEffect(() => {
    setSaved(isFavorite(id));
    return onFavoritesChange(() => setSaved(isFavorite(id)));
  }, [id]);
  return (
    <span className="fav-wrap">
      <button
        type="button"
        className={`fav-btn${saved ? " on" : ""}${justSaved ? " pop" : ""}`}
        aria-pressed={saved}
        onClick={() => { const now = toggleFavorite({ id, name, station, stationName, hours }); setSaved(now); setJustSaved(now); track(now ? "favorite_add" : "favorite_remove", { place: id, where: "place_header" }); }}
      >
        <span className="fav-star" aria-hidden="true">{saved ? "★" : "☆"}</span>
        {saved ? "保存済み" : "保存"}
      </button>
      {justSaved && <Link href="/favorites/" className="fav-hint" role="status">保存しました。一覧を見る →</Link>}
    </span>
  );
}

/** 記事の店カードに付ける小さな☆。押すと保存して「保存しました」を少しだけ出す */
export function FavoriteStar({ id, name, station, stationName, hours }: Omit<Favorite, "savedAt">) {
  const [saved, setSaved] = useState(false);
  const [hint, setHint] = useState(false);
  useEffect(() => {
    setSaved(isFavorite(id));
    return onFavoritesChange(() => setSaved(isFavorite(id)));
  }, [id]);
  useEffect(() => {
    if (!hint) return;
    const t = setTimeout(() => setHint(false), 4000);
    return () => clearTimeout(t);
  }, [hint]);
  return (
    <span className="fav-star-wrap">
      <button
        type="button"
        className={`fav-star-btn${saved ? " on" : ""}`}
        aria-pressed={saved}
        aria-label={saved ? `${name}を保存から外す` : `${name}を保存`}
        onClick={() => { const now = toggleFavorite({ id, name, station, stationName, hours }); setSaved(now); setHint(now); track(now ? "favorite_add" : "favorite_remove", { place: id, where: "article_card" }); }}
      >
        <span aria-hidden="true">{saved ? "★" : "☆"}</span>
      </button>
      {hint && <Link href="/favorites/" className="fav-star-hint" role="status">保存しました。営業時間が変わったら一覧で知らせます →</Link>}
    </span>
  );
}

/** ヘッダーの「保存したお店」リンク。件数は読み込み後に出す。 */
export function FavoritesNavLink() {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(readFavorites().length);
    return onFavoritesChange(() => setN(readFavorites().length));
  }, []);
  return (
    <Link href="/favorites/" className="fav-nav" aria-label={`保存したお店${n ? `（${n}件）` : ""}`}>
      <span aria-hidden="true">★</span>
      <span className="hide-sm">保存</span>
      {n > 0 && <span className="fav-count" aria-hidden="true">{n}</span>}
    </Link>
  );
}

/** /favorites/ の一覧。 */
export function FavoritesList() {
  const [list, setList] = useState<Favorite[] | null>(null);
  const [now, setNow] = useState<Record<string, string> | null>(null);
  useEffect(() => {
    setList(readFavorites());
    const off = onFavoritesChange(() => setList(readFavorites()));
    // いまの営業時間（ビルド時のデータ）。保存したときと違えば知らせる
    fetch("/now.json").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d?.hours) { setFavoriteHours(d.hours); setNow(d.hours); } }).catch(() => {});
    return off;
  }, []);
  if (list === null) return <p className="muted">読み込み中…</p>;
  if (list.length === 0) {
    return (
      <div className="fav-empty panel">
        <p>まだ保存したお店はありません。</p>
        <p className="muted">お店のページや記事の店カードの「☆」を押すと、ここに並びます。営業時間が変わったら、ここで知らせます。</p>
        <p><Link href="/work/" className="btn white">カフェ作業のお店を見る</Link> <Link href="/dog/" className="btn white">犬と行けるお店を見る</Link></p>
      </div>
    );
  }
  return (
    <ul className="fav-list">
      {list.map((f) => (
        <li key={f.id} className="panel">
          <Link href={`/place/${f.id}/`}>
            <b>{f.name}</b>
            <span className="muted">{f.stationName}駅</span>
            {now && f.hours !== undefined && now[f.id] !== undefined && now[f.id] !== f.hours && (
              <span className="fav-changed"><em>営業時間が変わりました</em>いま：{now[f.id]}<s>前：{f.hours}</s></span>
            )}
          </Link>
          {now && f.hours !== undefined && now[f.id] !== undefined && now[f.id] !== f.hours && (
            <button type="button" className="fav-remove" onClick={() => ackFavoriteHours(f.id, now[f.id])}>確認した</button>
          )}
          <button type="button" className="fav-remove" onClick={() => { removeFavorite(f.id); track("favorite_remove", { place: f.id, where: "favorites_list" }); }} aria-label={`${f.name}を保存から外す`}>外す</button>
        </li>
      ))}
    </ul>
  );
}

/** /favorites/ の「あなたの報告」と「最近見たお店」 */
export function MyActivity() {
  const [seen, setSeen] = useState<Seen[] | null>(null);
  const [mine, setMine] = useState<MyReport[]>([]);
  useEffect(() => {
    const load = () => { setSeen(readHistory()); setMine(readMyReports()); };
    load();
    return onFavoritesChange(load);
  }, []);
  if (seen === null) return null;
  const shops = new Set(mine.map((m) => m.id)).size;
  return (
    <>
      <section className="my-stats panel" aria-labelledby="my-h">
        <h2 id="my-h">あなたの報告</h2>
        {mine.length ? (
          <>
            <p className="my-num"><b className="num">{mine.length}</b>件<span>（{shops}店）</span></p>
            <p className="muted">お店のページの「みんなの報告」に加わっています。ありがとうございます。</p>
          </>
        ) : (
          <p className="muted">お店のページの「あなたも報告する」から、電源の空きや混み具合を送れます。</p>
        )}
      </section>
      <section className="my-history" aria-labelledby="hist-h">
        <div className="my-history-head">
          <h2 id="hist-h">最近見たお店</h2>
          {seen.length > 0 && <button type="button" className="fav-remove" onClick={clearHistory}>履歴を消す</button>}
        </div>
        {seen.length ? (
          <ul className="fav-list">
            {seen.map((f) => (
              <li key={f.id} className="panel">
                <Link href={`/place/${f.id}/`}>
                  <b>{f.name}</b>
                  <span className="muted">{f.stationName}駅</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">お店のページを見ると、ここに並びます。</p>
        )}
      </section>
    </>
  );
}
