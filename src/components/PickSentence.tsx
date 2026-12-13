"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import type { PickShop } from "@/lib/topPicks";

type Purpose = { key: string; label: string; verb: string; icon: string; dog: boolean };
type Picks = { n: number; shops: PickShop[] };
const KEY = "tp-top-choice";

const S = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const ICONS: Record<string, React.ReactNode> = {
  book: <><path d="M4 6c4-2 7-1 10 1v16c-3-2-6-3-10-1z" {...S} /><path d="M24 6c-4-2-7-1-10 1v16c3-2 6-3 10-1z" {...S} /></>,
  plug: <><path d="M10 4v6M18 4v6" {...S} /><path d="M7 10h14v4a7 7 0 0 1-14 0z" {...S} /><path d="M14 21v4" {...S} /></>,
  sun: <><circle cx="14" cy="17" r="5" {...S} /><path d="M14 6v3M5 17H3M25 17h-2M7.5 10.5l1.6 1.6M20.5 10.5l-1.6 1.6M3 24h22" {...S} /></>,
  moon: <path d="M19 5a9 9 0 1 0 5 15A8 8 0 0 1 19 5z" {...S} />,
  dog: <><path d="M6 12l2-6 4 3h4l4-3 2 6v5a8 8 0 0 1-16 0z" {...S} /><path d="M11 15h.01M17 15h.01M12.5 19.5c1 .8 2 .8 3 0" {...S} /></>,
  terrace: <><path d="M4 11 14 5l10 6z" {...S} /><path d="M14 11v13M8 24h12M6 17h16" {...S} /></>,
};
const Icon = ({ k }: { k: string }) => <svg viewBox="0 0 28 28" width="20" height="20" aria-hidden>{ICONS[k]}</svg>;

/** 「◯◯で◯◯したい。」の文。駅と目的を変えると下のカードが入れ替わる。前回の選択を覚えておく */
export function PickSentence({ stations, purposes, start, initial }: { stations: { slug: string; name: string }[]; purposes: Purpose[]; start: { station: string; purpose: string }; initial: Picks }) {
  const [station, setStation] = useState(start.station);
  const [purpose, setPurpose] = useState(start.purpose);
  const [picks, setPicks] = useState<Picks | null>(initial);
  const all = useRef<Record<string, Picks> | null>(null);
  const first = useRef(true);

  const load = async () => {
    if (!all.current) all.current = await fetch("/top-picks.json").then((r) => r.json()).catch(() => ({}));
    return all.current!;
  };
  // 前回の選択で開く
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (v && stations.some((s) => s.slug === v.station) && purposes.some((p) => p.key === v.purpose)) { setStation(v.station); setPurpose(v.purpose); }
    } catch {}
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (first.current && station === start.station && purpose === start.purpose) { first.current = false; return; }
    first.current = false;
    try { localStorage.setItem(KEY, JSON.stringify({ station, purpose })); } catch {}
    let live = true;
    load().then((d) => { if (live) setPicks(d[`${station}|${purpose}`] ?? { n: 0, shops: [] }); });
    return () => { live = false; };
  }, [station, purpose]); // eslint-disable-line react-hooks/exhaustive-deps

  const st = stations.find((s) => s.slug === station)!;
  const p = purposes.find((x) => x.key === purpose)!;
  const href = `/${p.dog ? "dog" : "work"}/${station}/`;
  return (
    <div className={`ps${p.dog ? " is-dog" : ""}`}>
      <p className="ps-sent">
        <label className="ps-sel"><span className="sr-only">駅</span>
          <span className="ps-val" aria-hidden>{st.name}</span>
          <select value={station} onChange={(e) => setStation(e.target.value)}>{stations.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}</select>
        </label>で<br />
        <label className="ps-sel ps-pur"><span className="sr-only">目的</span>
          <span className="ps-val" aria-hidden>{p.verb}</span>
          <select value={purpose} onChange={(e) => setPurpose(e.target.value)}>{purposes.map((x) => <option key={x.key} value={x.key}>{x.verb}</option>)}</select>
        </label>したい。
      </p>
      <div className="ps-opts" role="group" aria-label="目的">
        {purposes.map((x) => (
          <button key={x.key} type="button" className={x.dog ? "dog" : ""} aria-pressed={x.key === purpose} onClick={() => setPurpose(x.key)}><Icon k={x.icon} />{x.label}</button>
        ))}
      </div>
      <p className="ps-found" aria-live="polite">
        <span>{st.name}駅で{p.label}のお店{picks ? ` ${picks.n}店` : ""}</span>
        {!!picks?.n && <Link href={href}>すべて見る →</Link>}
      </p>
      <div className="ps-res">
        {picks && picks.n === 0 && <p className="ps-empty">{st.name}駅で{p.label}のお店はまだ載っていません。<Link href={p.dog ? "/dog/" : "/work/"}>ほかの駅から探す →</Link></p>}
        {picks?.shops.map((s) => (
          <Link key={s.id} href={`/place/${s.id}/`} className="rh-card" style={{ "--line": s.line } as CSSProperties}>
            <span className="rh-card-top"><span className="rh-st">{s.st}駅</span></span>
            <b>{s.name}</b>
            {p.dog ? (
              <span className="rh-spec">
                <span className="ok"><strong>{s.where}</strong>入れる席</span>
                <span className={s.menu ? "ok" : ""}><strong>{s.menu ? "あり" : "—"}</strong>犬メニュー</span>
                <span><strong>{s.parking}</strong>駐車場</span>
                <span><strong>{s.close}</strong>まで</span>
              </span>
            ) : (
              <span className="rh-spec">
                <span className={s.power ? "ok" : ""}><strong>{s.power ? "あり" : "—"}</strong>電源</span>
                <span className={s.wifi ? "ok" : ""}><strong>{s.wifi ? "あり" : "—"}</strong>Wi-Fi</span>
                <span><strong>{s.seats}</strong>席数</span>
                <span><strong>{s.close}</strong>まで</span>
              </span>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
