"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { addMyReport, isFavorite, recordSeen, toggleFavorite } from "@/lib/favorites";
import { track } from "@/lib/track";

/**
 * 「みんなの報告」と「行った報告」。
 * - 報告はログインなしで、電源の席・混み具合・犬の居場所を数タップで送る（functions/api/form.js の "visit"）。
 * - 集計は GET /api/visits?place=<id>（functions/api/visits.js）から読む。ひとことは運営が確認してから載せるので、ここには出ない。
 * 選択肢を変えたら functions/api/form.js の VISIT_CHOICES も合わせて直すこと。
 */
type Tone = "good" | "mid" | "bad" | "none";
type Opt = { label: string; tone: Tone };
type QKey = "power" | "crowd" | "dog";
type Q = { key: QKey; label: string; options: Opt[] };
type Agg = {
  n: number; last: string | null;
  totals: Partial<Record<QKey, Record<string, number>>>;
  bands: Record<string, Partial<Record<QKey, Record<string, number>>>>;
  recent: ({ at: string; when: string; band: string | null } & Partial<Record<QKey, string>>)[];
};

const POWER: Q = { key: "power", label: "電源の席", options: [
  { label: "空いてた", tone: "good" }, { label: "少しだけ", tone: "mid" }, { label: "空いてなかった", tone: "bad" }, { label: "使わなかった", tone: "none" }] };
const CROWD: Q = { key: "crowd", label: "混み具合", options: [
  { label: "すいてた", tone: "good" }, { label: "ふつう", tone: "mid" }, { label: "混んでた", tone: "bad" }] };
const DOG: Q = { key: "dog", label: "犬がいられた場所", options: [
  { label: "店内", tone: "good" }, { label: "テラス", tone: "mid" }, { label: "入れない", tone: "bad" }] };
const WHEN = ["いまいる", "今日", "もっと前"];
const COMMENT_MAX = 80;

const ICONS: Record<QKey, React.ReactNode> = {
  power: <path d="M9 3v5M15 3v5M6.5 8h11v3.5a5.5 5.5 0 0 1-11 0zM12 17v4" />,
  crowd: <><circle cx="8" cy="8" r="2.6" /><circle cx="16.5" cy="9" r="2.2" /><path d="M3.5 19c.5-3.2 2.3-5 4.5-5s4 1.8 4.5 5M13.5 18.5c.4-2.4 1.6-3.9 3.3-3.9 1.8 0 3 1.5 3.4 3.9" /></>,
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
  const qs: Q[] = [...(isWork ? [POWER] : []), CROWD, ...(hasDog ? [DOG] : [])];
  const [agg, setAgg] = useState<Agg | null>(null);
  const [aggFailed, setAggFailed] = useState(false);
  const [ans, setAns] = useState<Partial<Record<QKey, string>>>({});
  const [when, setWhen] = useState(WHEN[0]);
  const [comment, setComment] = useState("");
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
      .catch(() => { if (alive) setAggFailed(true); });
    return () => { alive = false; };
  }, [placeId, placeName, stationName]);

  /**
   * 報告を送る。quick は「混んでた？」の1タップ報告（混み具合だけ、いつ＝今日）。
   * 省略時は「くわしく報告する」の選択内容を送る。
   */
  async function send(quick?: string) {
    setState("sending");
    const now = new Date();
    const a: Partial<Record<QKey, string>> = quick ? { crowd: quick } : ans;
    const w = quick ? "今日" : when;
    const note = quick ? "" : comment.trim();
    const body = new URLSearchParams({ "form-name": "visit", "bot-field": "", place: placeId, when: w, weekday: String(now.getDay()), hour: String(now.getHours()) });
    for (const q of qs) if (a[q.key]) body.append(q.key, a[q.key]!);
    if (note) body.append("comment", note.slice(0, COMMENT_MAX));
    try {
      const res = await fetch("/api/form", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() });
      if (!res.ok) throw new Error(String(res.status));
      addMyReport({ id: placeId, name: placeName });
      setAgg((g) => addLocal(g ?? { n: 0, last: null, totals: {}, bands: {}, recent: [] }, a, w));
      setSaved(isFavorite(placeId));
      setState("sent");
      track("visit_submit", { place: placeId, has_comment: note ? 1 : 0, answers: quick ? 1 : picked, mode: quick ? "quick" : "full" });
      // ひとこと付きの件数を GA4 の設定（カスタムディメンション）なしで数えられるよう、別のイベントでも送る
      if (note) track("visit_comment_submit", { place: placeId });
    } catch {
      setState("error");
      track("visit_submit_error", { place: placeId });
    }
  }

  return (
    <section className="visit panel" aria-labelledby="visit-h" ref={sectionRef}>
      <header className="visit-head">
        <h2 id="visit-h">みんなの報告</h2>
        {agg && agg.n > 0 && <span className="visit-meta">{agg.n}件{agg.last ? `・最終 ${mmdd(agg.last)}` : ""}</span>}
      </header>

      {agg === null && !aggFailed && <div className="crowd-loading" aria-hidden="true"><span /><span /></div>}
      {agg && agg.n > 0 && <Summary agg={agg} qs={qs} />}
      {((agg && agg.n === 0) || aggFailed) && state !== "sent" && (
        <p className="crowd-empty">まだ報告がありません。行ったことがあれば、最初の報告をお願いします。</p>
      )}

      <div className="visit-form">
        {state === "sent" ? (
          <>
            <div className="visit-thanks" role="status">
              <span className="visit-check" aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              </span>
              <div>
                <h3>報告ありがとうございます</h3>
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
            <div className="visit-quick">
              <div className="visit-form-head">
                <h3><QIcon name="crowd" />今日、混んでた？</h3>
                <span className="visit-badge">1タップで送信・登録なし</span>
              </div>
              <div className="visit-opts n3">
                {CROWD.options.map((o) => (
                  <button key={o.label} type="button" className={`visit-opt tone-${o.tone}`} disabled={state === "sending"}
                    onClick={() => { once("visit_start"); send(o.label); }}>
                    <span className="dot" aria-hidden="true" />{o.label}
                  </button>
                ))}
              </div>
              {state === "error" && <p className="form-error" role="alert">送信できませんでした。時間をおいて、もう一度お試しください。</p>}
              <span className="visit-note">{state === "sending" ? "送信中…" : "押すとすぐ送られます。名前やメールアドレスは送られません。"}</span>
            </div>
            <details className="visit-more">
              <summary>{[isWork ? "電源の席" : "", hasDog ? "犬の居場所" : "", "ひとこと"].filter(Boolean).join("・")}も報告する</summary>
            {qs.map((q) => (
              <fieldset key={q.key} className="visit-q">
                <legend><QIcon name={q.key} />{q.label}</legend>
                <div className={`visit-opts n${q.options.length}`}>
                  {q.options.map((o) => {
                    const on = ans[q.key] === o.label;
                    return (
                      <button key={o.label} type="button" className={`visit-opt tone-${o.tone}${on ? " on" : ""}`} aria-pressed={on}
                        onClick={() => { once("visit_start"); setAns((a) => ({ ...a, [q.key]: a[q.key] === o.label ? "" : o.label })); }}>
                        <span className="dot" aria-hidden="true" />{o.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}
            <div className="visit-when">
              <span className="visit-when-label" id={`when-${placeId}`}>いつ行った？</span>
              <div className="visit-seg" role="group" aria-labelledby={`when-${placeId}`}>
                {WHEN.map((o) => (
                  <button key={o} type="button" className={when === o ? "on" : ""} aria-pressed={when === o} onClick={() => setWhen(o)}>{o}</button>
                ))}
              </div>
            </div>
            <details className="visit-comment" onToggle={(e) => { if ((e.currentTarget as HTMLDetailsElement).open) once("visit_comment_open"); }}>
              <summary>ひとこと添える（任意）</summary>
              <label>
                <span className="visually-hidden">ひとこと</span>
                <textarea value={comment} maxLength={COMMENT_MAX} rows={2} placeholder="例：窓側の席に電源あり。15時ごろから混みはじめた"
                  onChange={(e) => setComment(e.target.value)} />
              </label>
              <span className="visit-count">{comment.length}/{COMMENT_MAX}・運営が確認してから載せることがあります</span>
            </details>
            <div className="visit-foot">
              <button type="button" className="btn visit-send" disabled={!picked || state === "sending"} onClick={() => send()}>
                {state === "sending" ? "送信中…" : picked ? `報告を送る（${picked}/${qs.length}）` : "どれか1つ選んでください"}
              </button>
              <span className="visit-note">名前やメールアドレスは送られません。<Link href="/privacy/">プライバシーポリシー</Link></span>
            </div>
            </details>
          </>
        )}
      </div>
    </section>
  );
}
