"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { type MyStation, type StationOpt, clearMyStation, onMyStationChange, readMyStation, saveMyStation } from "@/lib/myStation";
import { onFavoritesChange, readFavorites, setFavoriteHours } from "@/lib/favorites";
import { OpenNowSummary } from "./OpenNow";
import { track } from "@/lib/track";
import type { NowData } from "@/app/now.json/route";

const LABEL = { work: "作業カフェ", dog: "犬と入れるお店" } as const;
const norm = (s: string) => s.normalize("NFKC").replace(/\s|駅/g, "");

function useMyStation() {
  const [st, setSt] = useState<MyStation | null | undefined>(undefined);
  useEffect(() => {
    setSt(readMyStation());
    return onMyStationChange(() => setSt(readMyStation()));
  }, []);
  return st;
}

let nowData: Promise<NowData | null> | null = null;
function loadNow() {
  nowData ??= fetch("/now.json").then((r) => (r.ok ? r.json() : null)).catch(() => null);
  return nowData;
}

/** 駅を選んで登録するフォーム（記事とトップで共通） */
function Picker({ options, purpose, initial, where, onDone }: { options: StationOpt[]; purpose: "work" | "dog"; initial?: string; where: string; onDone?: () => void }) {
  const [sel, setSel] = useState(initial ?? "");
  useEffect(() => { if (initial) setSel(initial); }, [initial]);
  const save = () => {
    const o = options.find((x) => x.slug === sel);
    if (!o) return;
    saveMyStation({ slug: o.slug, name: o.name, purpose });
    track("station_register", { station: o.slug, purpose, where });
    onDone?.();
  };
  return (
    <div className="mys-row">
      <select value={sel} onChange={(e) => setSel(e.target.value)} aria-label="よく行く駅">
        <option value="">駅を選ぶ</option>
        {options.map((o) => <option key={o.slug} value={o.slug}>{o.name}駅（{o.n}店）</option>)}
      </select>
      <button type="button" className="mys-btn" disabled={!sel} onClick={save}>登録する</button>
    </div>
  );
}

/**
 * 記事の店一覧のすぐ下に出す「よく行く駅を登録」。
 * スタバの年末年始の記事では、検索した駅名（tp:sb-query）を先に選んでおく
 */
export function StationSave({ options, purpose, suggest }: { options: StationOpt[]; purpose: "work" | "dog"; suggest?: string }) {
  const st = useMyStation();
  const [guess, setGuess] = useState(suggest);
  const [edit, setEdit] = useState(false);
  useEffect(() => {
    const h = (e: Event) => {
      const q = norm(String((e as CustomEvent).detail ?? ""));
      if (q.length < 2) return;
      const hit = options.find((o) => q.includes(norm(o.name))) ?? options.find((o) => norm(o.name).startsWith(q));
      if (hit) setGuess(hit.slug);
    };
    window.addEventListener("tp:sb-query", h);
    return () => window.removeEventListener("tp:sb-query", h);
  }, [options]);
  if (st === undefined) return <div className="mys is-loading" aria-hidden />;
  if (st && !edit) {
    return (
      <aside className="mys is-on" aria-label="よく使う駅">
        <p className="mys-h"><span aria-hidden>📍</span>よく使う駅：<b>{st.name}駅</b></p>
        <p className="mys-p">トップを開くと、{st.name}駅で<b>いま開いている{LABEL[st.purpose]}</b>が先に出ます。</p>
        <p className="mys-links"><Link href="/" onClick={() => track("station_open_home", { station: st.slug, where: "article" })}>トップで見る →</Link><button type="button" className="mys-link" onClick={() => setEdit(true)}>駅を変える</button></p>
      </aside>
    );
  }
  const g = options.find((o) => o.slug === guess);
  return (
    <aside className="mys" aria-label="よく行く駅を登録">
      <p className="mys-h"><span aria-hidden>📍</span>{g ? `${g.name}駅をよく使うなら` : "よく行く駅を登録しておく"}</p>
      <p className="mys-p">次にトップを開いたとき、その駅で<b>いま開いている{LABEL[purpose]}</b>がすぐ出ます。ログイン不要で、この端末にだけ保存します。</p>
      <Picker options={options} purpose={purpose} initial={guess} where="article" onDone={() => setEdit(false)} />
    </aside>
  );
}

/** トップの「よく使う駅」。登録していればその駅のいま開いている店、していなければ小さな登録フォーム */
export function HomeMyStation({ options }: { options: Record<"work" | "dog", StationOpt[]> }) {
  const st = useMyStation();
  const [data, setData] = useState<NowData | null>(null);
  const [edit, setEdit] = useState(false);
  const [favs, setFavs] = useState<{ n: number; changed: number }>({ n: 0, changed: 0 });
  useEffect(() => {
    if (!st && !readFavorites().length) return;
    loadNow().then(setData);
  }, [st]);
  useEffect(() => {
    if (!data) return;
    const count = () => {
      const list = readFavorites();
      setFavs({ n: list.length, changed: list.filter((f) => f.hours !== undefined && data.hours[f.id] !== undefined && data.hours[f.id] !== f.hours).length });
    };
    setFavoriteHours(data.hours);
    count();
    return onFavoritesChange(count);
  }, [data]);
  const sta = useMemo(() => (st && data ? data.stations[st.purpose]?.[st.slug] : undefined), [st, data]);
  if (st === undefined) return null;
  const favLine = favs.n > 0 && (
    <Link href="/favorites/" className="mys-fav">
      <span aria-hidden>★</span><span>保存したお店 {favs.n}店{favs.changed > 0 && <b>（営業時間が変わった店 {favs.changed}）</b>}</span><span className="mys-fav-go" aria-hidden>→</span>
    </Link>
  );
  if (!st || edit) {
    return (
      <section className="mys mys-home" aria-label="よく行く駅を登録">
        <p className="mys-h"><span aria-hidden>📍</span>よく行く駅を登録すると、ここに「いま開いている店」が出ます</p>
        <Picker options={options.work} purpose="work" initial={st?.purpose === "work" ? st.slug : undefined} where="home" onDone={() => setEdit(false)} />
        <p className="mys-sub">犬と行くなら：<select aria-label="犬と行く駅" value="" onChange={(e) => { const o = options.dog.find((x) => x.slug === e.target.value); if (o) { saveMyStation({ slug: o.slug, name: o.name, purpose: "dog" }); track("station_register", { station: o.slug, purpose: "dog", where: "home" }); setEdit(false); } }}>
          <option value="">駅を選ぶ</option>
          {options.dog.map((o) => <option key={o.slug} value={o.slug}>{o.name}駅（{o.n}店）</option>)}
        </select></p>
        {favLine}
      </section>
    );
  }
  return (
    <section className={`mys mys-home is-on${st.purpose === "dog" ? " is-dog" : ""}`} aria-label={`${st.name}駅でいま開いている店`}>
      <div className="mys-home-head">
        <h2><span aria-hidden>📍</span>{st.name}駅<small>{LABEL[st.purpose]}</small></h2>
        <button type="button" className="mys-link" onClick={() => setEdit(true)}>変える</button>
        <button type="button" className="mys-link" onClick={() => { clearMyStation(); track("station_clear", { station: st.slug }); }}>登録をやめる</button>
      </div>
      {sta ? <OpenNowSummary items={sta.items} /> : <div className="open-now is-loading" aria-hidden />}
      <Link href={`/${st.purpose}/${st.slug}/`} className="mys-all" onClick={() => track("station_open_list", { station: st.slug, where: "home" })}>{st.name}駅の{LABEL[st.purpose]}{sta ? `${sta.items.length}店` : ""}をすべて見る →</Link>
      {favLine}
    </section>
  );
}
