"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { addMyReport, isFavorite, recordSeen, toggleFavorite } from "@/lib/favorites";
import { track } from "@/lib/track";
import { OwnerVisit } from "./OwnerVisit";
import { ownerVisitOf } from "@/data/ownerVisits";
import { USE_NOTE } from "@/lib/visitAsk";

/**
 * お店ページの「行った記録」。
 * - 上に運営が行ったときの記録（src/data/ownerVisits.ts。ある店だけ）、その下にみんなの報告の集計。
 * - 報告は、来た目的に合わせた2問だけ（作業＝電源の席・混み具合、犬＝犬の居場所・混み具合）。ログインなし。
 *   送り先は functions/api/form.js の "visit"。地図を開いた人への1問（VisitAsk）と同じ集計に入る。
 * - 集計は GET /api/visits?place=<id>（functions/api/visits.js）から読む。ひとことは運営が確認してから載せるので、ここには出ない。
 * 選択肢を変えたら functions/api/form.js の VISIT_CHOICES も合わせて直すこと。
 */
type Tone = "good" | "mid" | "bad" | "none";
type Opt = { label: string; tone: Tone };
type QKey = "power" | "crowd" | "dog" | "outlet" | "stay" | "dogsize";
type Q = { key: QKey; label: string; options: Opt[] };
type Agg = {
  n: number; last: string | null;
  totals: Partial<Record<QKey, Record<string, number>>>;
  bands: Record<string, Partial<Record<QKey, Record<string, number>>>>;
  recent: ({ at: string; when: string; band: string | null } & Partial<Record<QKey, string>>)[];
};

const CROWD: Q = { key: "crowd", label: "混み具合", options: [
  { label: "すいてた", tone: "good" }, { label: "ふつう", tone: "mid" }, { label: "混んでた", tone: "bad" }] };
const DOG: Q = { key: "dog", label: "犬がいられた場所", options: [
  { label: "店内", tone: "good" }, { label: "テラス", tone: "mid" }, { label: "入れない", tone: "bad" }] };
/** 情報の確認（電源のある席があったか）。VisitAsk と同じ値 */
const OUTLET: Q = { key: "outlet", label: "電源のある席", options: [
  { label: "あった", tone: "good" }, { label: "見つからなかった", tone: "bad" }] };
/** 来た客の様子（5件そろうまでは内訳を出さない） */
const STAY: Q = { key: "stay", label: "いた時間", options: [
  { label: "1時間まで", tone: "none" }, { label: "1〜3時間", tone: "none" }, { label: "3時間より長く", tone: "none" }] };
const DOGSIZE: Q = { key: "dogsize", label: "一緒に行った犬", options: [
  { label: "小型", tone: "none" }, { label: "中型", tone: "none" }, { label: "大型", tone: "none" }] };
/** 内訳を出すのに要る件数（来た客の様子は、少ないと個人が分かりやすいため） */
const MIN_BREAKDOWN: Partial<Record<QKey, number>> = { stay: 5, dogsize: 5 };

const ICONS: Record<QKey, React.ReactNode> = {
  power: <path d="M9 3v5M15 3v5M6.5 8h11v3.5a5.5 5.5 0 0 1-11 0zM12 17v4" />,
  crowd: <><circle cx="8" cy="8" r="2.6" /><circle cx="16.5" cy="9" r="2.2" /><path d="M3.5 19c.5-3.2 2.3-5 4.5-5s4 1.8 4.5 5M13.5 18.5c.4-2.4 1.6-3.9 3.3-3.9 1.8 0 3 1.5 3.4 3.9" /></>,
  outlet: <path d="M9 3v5M15 3v5M6.5 8h11v3.5a5.5 5.5 0 0 1-11 0zM12 17v4" />,
  stay: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  dogsize: <><path d="M4 18c0-5 4-8 9-8s7 3 7 8M17 10l3-4 1.5 1-1 4" /></>,
  dog: <><path d="M5 5.5 3.5 11l3 1M19 5.5 20.5 11l-3 1" /><path d="M6.5 7.5C8 5.8 9.8 5 12 5s4 .8 5.5 2.5V15a5.5 5.5 0 0 1-11 0z" /><path d="M11 14.5h2l-1 1.2z" fill="currentColor" /></>,
};
function QIcon({ name }: { name: QKey }) {
  return (
    <span className={`visit-ico ${name}`} aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{ICONS[name]}</svg>
    </span>
  );
}

const mmdd = (iso: string) => { const d = new Date(iso); return `${d.getMonth() + 1}/${d.getDate()}`; };
const sum = (o?: Record<string, number>) => Object.values(o ?? {}).reduce((a, b) => a + b, 0);

/** 時間帯ごとの傾向。同じ時間帯に2件以上あるものだけを使う */
function bandHints(agg: Agg): { good?: string; bad?: string } {
  let good: [string, number] | undefined, bad: [string, number] | undefined;
  for (const [b, qs] of Object.entries(agg.bands ?? {})) {
    const c = qs.crowd; const n = sum(c);
    if (!c || n < 2) continue;
    const g = (c["すいてた"] ?? 0) / n, x = (c["混んでた"] ?? 0) / n;
    if (g >= 0.5 && (!good || g > good[1])) good = [b, g];
    if (x >= 0.5 && (!bad || x > bad[1])) bad = [b, x];
  }
  return { good: good?.[0], bad: bad?.[0] };
}

function addLocal(agg: Agg, ans: Partial<Record<QKey, string>>, when: string): Agg {
  const now = new Date();
  const next: Agg = JSON.parse(JSON.stringify(agg));
  const fresh = when !== "もっと前";
  const band = fresh ? `${now.getDay() === 0 || now.getDay() === 6 ? "休日" : "平日"}・${now.getHours() < 11 ? "朝" : now.getHours() < 14 ? "昼" : now.getHours() < 18 ? "午後" : "夜"}` : null;
  for (const [q, v] of Object.entries(ans) as [QKey, string][]) {
    if (!v) continue;
    next.totals[q] ??= {};
    next.totals[q]![v] = (next.totals[q]![v] ?? 0) + 1;
  }
  next.n += 1;
  next.last = now.toISOString();
  next.recent = [{ at: now.toISOString(), when: fresh ? "今日" : "もっと前", band, ...ans }, ...next.recent].slice(0, 12);
  return next;
}

function Summary({ agg, qs }: { agg: Agg; qs: Q[] }) {
  const hints = bandHints(agg);
  const shown = qs.filter((q) => sum(agg.totals[q.key]) > 0);
  return (
    <div className="crowd-sum">
      {shown.map((q) => {
        const t = agg.totals[q.key] ?? {};
        const n = sum(t);
        const top = q.options.reduce((a, o) => ((t[o.label] ?? 0) > (t[a.label] ?? 0) ? o : a), q.options[0]);
        if (n < (MIN_BREAKDOWN[q.key] ?? 0)) {
          return (
            <div key={q.key} className="crowd-row">
              <div className="crowd-row-head"><QIcon name={q.key} /><span className="crowd-q">{q.label}</span><span className="crowd-top"><span className="crowd-of">{n}件。{MIN_BREAKDOWN[q.key]}件そろうまでは件数だけ出します</span></span></div>
            </div>
          );
        }
        return (
          <div key={q.key} className="crowd-row">
            <div className="crowd-row-head">
              <QIcon name={q.key} />
              <span className="crowd-q">{q.label}</span>
              <span className="crowd-top">いちばん多いのは<b>「{top.label}」</b><span className="crowd-of">{n}件中{t[top.label] ?? 0}件</span></span>
            </div>
            <div className="crowd-bar" role="img" aria-label={`${q.label}：${q.options.filter((o) => t[o.label]).map((o) => `${o.label}${t[o.label]}件`).join("、")}`}>
              {q.options.filter((o) => t[o.label]).map((o) => (
                <span key={o.label} className={`seg tone-${o.tone}`} style={{ flexGrow: t[o.label] }} title={`${o.label} ${t[o.label]}件`} />
              ))}
            </div>
            <ul className="crowd-legend" aria-hidden="true">
              {q.options.filter((o) => t[o.label]).map((o) => (
                <li key={o.label}><span className={`dot tone-${o.tone}`} />{o.label} {t[o.label]}</li>
              ))}
            </ul>
          </div>
        );
      })}
      {(hints.good || hints.bad) && (
        <p className="crowd-hint">
          {hints.good && <span><span className="dot tone-good" />すいていることが多い：<b>{hints.good}</b></span>}
          {hints.bad && <span><span className="dot tone-bad" />混んでいることが多い：<b>{hints.bad}</b></span>}
        </p>
      )}
      {agg.recent.length > 0 && (
        <details className="crowd-recent">
          <summary>最近の報告を見る</summary>
          <ul>
            {agg.recent.slice(0, 6).map((r, i) => (
              <li key={i}>
                <span className="when">{mmdd(r.at)}{r.band ? `（${r.band}）` : r.when === "もっと前" ? "（以前の来店）" : ""}</span>
                <span>{qs.filter((q) => r[q.key]).map((q) => `${q.label}：${r[q.key]}`).join("／")}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
      {agg.n < 5 && <p className="crowd-note">報告がまだ少ないので、目安として見てください。</p>}
    </div>
  );
}

export function VisitReport({ placeId, placeName, station, stationName, isWork, hasDog }: {
  placeId: string; placeName: string; station: string; stationName: string; isWork: boolean; hasDog: boolean;
}) {
  // 来た目的に合わせた2問（犬の店は犬の居場所を先に）
  // 作業＝電源のある席（情報の確認）＋いた時間、犬＝犬の居場所（情報の確認）＋犬の大きさ
  const qs: Q[] = hasDog && !isWork ? [DOG, DOGSIZE] : isWork ? [OUTLET, STAY] : [CROWD];
  const mine = ownerVisitOf(placeId);
  const [agg, setAgg] = useState<Agg | null>(null);
  const [ans, setAns] = useState<Partial<Record<QKey, string>>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [saved, setSaved] = useState(false);
  const picked = qs.filter((q) => ans[q.key]).length;
  const sectionRef = useRef<HTMLElement>(null);
  const sent = useRef<Set<string>>(new Set());
  /** 1ページ1回だけ送るイベント */
  const once = (event: string) => {
    if (sent.current.has(event)) return;
    sent.current.add(event);
    track(event, { place: placeId });
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { once("visit_section_view"); io.disconnect(); }
    }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placeId]);

  useEffect(() => {
    recordSeen({ id: placeId, name: placeName, stationName });
    let alive = true;
    fetch(`/api/visits?place=${encodeURIComponent(placeId)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((a: Agg) => { if (alive) setAgg({ ...a, n: a.n ?? 0, last: a.last ?? null, totals: a.totals ?? {}, bands: a.bands ?? {}, recent: a.recent ?? [] }); })
      .catch(() => { /* 集計が読めなくても、報告はできる */ });
    return () => { alive = false; };
  }, [placeId, placeName, stationName]);

  async function send(a: Partial<Record<QKey, string>>) {
    setState("sending");
    const now = new Date();
    const body = new URLSearchParams({ "form-name": "visit", "bot-field": "", place: placeId, when: "今日", weekday: String(now.getDay()), hour: String(now.getHours()), src: "place" });
    for (const q of qs) if (a[q.key]) body.append(q.key, a[q.key]!);
    try {
      const res = await fetch("/api/form", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() });
      if (!res.ok) throw new Error(String(res.status));
      addMyReport({ id: placeId, name: placeName });
      setAgg((g) => addLocal(g ?? { n: 0, last: null, totals: {}, bands: {}, recent: [] }, a, "今日"));
      setSaved(isFavorite(placeId));
      setState("sent");
      track("visit_submit", { place: placeId, has_comment: 0, answers: qs.filter((q) => a[q.key]).length, mode: "two" });
    } catch {
      setState("error");
      track("visit_submit_error", { place: placeId });
    }
  }

  /** 選ぶ。全部答えたらすぐ送る（1問目だけでも「送る」で送れる） */
  function pick(q: QKey, v: string) {
    once("visit_start");
    const next = { ...ans, [q]: ans[q] === v ? "" : v };
    setAns(next);
    if (qs.every((x) => next[x.key])) send(next);
  }

  const hasAgg = !!agg && agg.n > 0;
  return (
    <section className="visit panel" aria-labelledby="visit-h" ref={sectionRef}>
      <header className="visit-head">
        <h2 id="visit-h">行った記録</h2>
        {hasAgg && <span className="visit-meta">みんなの報告 {agg!.n}件{agg!.last ? `・最終 ${mmdd(agg!.last)}` : ""}</span>}
      </header>

      {mine && <OwnerVisit v={mine} />}
      {hasAgg && <Summary agg={agg!} qs={qs} />}

      <div className="visit-form">
        {state === "sent" ? (
          <>
            <div className="visit-thanks" role="status">
              <span className="visit-check" aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              </span>
              <div>
                <h3>ありがとうございます</h3>
                <p>上の集計に加わりました。次にこのお店を探す人の目安になります。</p>
              </div>
            </div>
            {saved ? (
              <Link href="/favorites/" className="visit-next">保存したお店・あなたの報告を見る →</Link>
            ) : (
              <button type="button" className="fav-btn" onClick={() => { toggleFavorite({ id: placeId, name: placeName, station, stationName }); setSaved(true); track("favorite_add", { place: placeId, where: "after_report" }); }}>
                <span className="fav-star" aria-hidden="true">☆</span>このお店を保存しておく
              </button>
            )}
          </>
        ) : (
          <>
            <div className="visit-form-head">
              <h3>行ったことがあれば、{qs.length === 1 ? "1問" : `${qs.length}問`}だけ</h3>
              <span className="visit-badge">登録なし</span>
            </div>
            {qs.map((q) => (
              <fieldset key={q.key} className="visit-q">
                <legend><QIcon name={q.key} />{q.label}</legend>
                <div className={`visit-opts n${q.options.length}`}>
                  {q.options.map((o) => {
                    const on = ans[q.key] === o.label;
                    return (
                      <button key={o.label} type="button" className={`visit-opt tone-${o.tone}${on ? " on" : ""}`} aria-pressed={on} disabled={state === "sending"}
                        onClick={() => pick(q.key, o.label)}>
                        <span className="dot" aria-hidden="true" />{o.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}
            {picked > 0 && picked < qs.length && (
              <button type="button" className="btn visit-send" disabled={state === "sending"} onClick={() => send(ans)}>この{picked}問だけ送る</button>
            )}
            {state === "error" && <p className="form-error" role="alert">送信できませんでした。時間をおいて、もう一度お試しください。</p>}
            <span className="visit-note">{state === "sending" ? "送信中…" : <>全部選ぶとすぐ送られます。{USE_NOTE}<Link href="/privacy/#visit">くわしく</Link></>}</span>
          </>
        )}
      </div>
    </section>
  );
}
