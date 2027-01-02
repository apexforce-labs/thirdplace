"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { track } from "@/lib/track";
import "./visitask.css";

/**
 * 記事の店カードで、公式に書かれていないこと（電源の記載なし・犬の席が要確認）だけを、
 * 行ったことがある人に1タップで聞く。答えがたまると、カードに「行った人の回答」として出る。
 * 送り先は /api/form の "visit"（src=gap・いつ行ったかは聞かないので when=もっと前）。
 * 件数は /api/visits?places= で記事ごとに1回だけ読む（useVisitTotals）。
 */
export type Totals = Record<string, Record<string, number>>;
export type Agg = { n: number; last: string | null; totals: Totals };
type Kind = "outlet" | "dog";

const Q: Record<Kind, { key: string; lead: string; opts: { label: string; value: string; tone: "good" | "mid" | "bad" }[] }> = {
  outlet: { key: "outlet", lead: "電源は公式に書かれていません。行ったことがあれば", opts: [{ label: "電源あった", value: "あった", tone: "good" }, { label: "なかった", value: "見つからなかった", tone: "bad" }] },
  dog: { key: "dog", lead: "犬の席はお店に確認が要ります。犬と行ったことがあれば", opts: [{ label: "店内OK", value: "店内", tone: "good" }, { label: "テラス", value: "テラス", tone: "mid" }, { label: "入れない", value: "入れない", tone: "bad" }] },
};
const DONE = "tp_gap_done_v1";
const mmdd = (iso: string) => { const d = new Date(iso); return `${d.getMonth() + 1}/${d.getDate()}`; };

/** 記事の店の件数を1回だけ読む */
export function useVisitTotals(ids: string[]) {
  const [m, setM] = useState<Record<string, Agg>>({});
  const key = ids.slice(0, 40).join(",");
  useEffect(() => {
    if (!key) return;
    let alive = true;
    fetch(`/api/visits?places=${encodeURIComponent(key)}`)
      .then((r) => (r.ok ? r.json() : {}))
      .then((j) => { if (alive && j && typeof j === "object") setM(j as Record<string, Agg>); })
      .catch(() => { /* 読めなくても聞くことはできる */ });
    return () => { alive = false; };
  }, [key]);
  return m;
}

function doneOf(id: string): string {
  try { return (JSON.parse(localStorage.getItem(DONE) ?? "{}") as Record<string, string>)[id] ?? ""; } catch { return ""; }
}
function setDone(id: string, v: string) {
  try {
    const d = JSON.parse(localStorage.getItem(DONE) ?? "{}") as Record<string, string>;
    d[id] = v;
    localStorage.setItem(DONE, JSON.stringify(Object.fromEntries(Object.entries(d).slice(-200))));
  } catch { /* なにもしない */ }
}

/** 「行った人の回答」の1行（答えがあるときだけ） */
function Result({ kind, agg, mine }: { kind: Kind; agg?: Agg; mine?: string }) {
  const q = Q[kind];
  const t = { ...(agg?.totals?.[q.key] ?? {}) };
  const n = Object.values(t).reduce((a, b) => a + b, 0);
  if (!n) return null;
  return (
    <p className="ga-res">
      <span className="ga-lb">行った人の回答</span>
      {q.opts.filter((o) => t[o.value]).map((o) => (
        <span key={o.value} className={`ga-pill tone-${o.tone}${mine === o.value ? " me" : ""}`}>{o.label} {t[o.value]}</span>
      ))}
      {agg?.last && <small>最終 {mmdd(agg.last)}</small>}
    </p>
  );
}

export function GapAsk({ id, kind, agg }: { id: string; kind: Kind; agg?: Agg }) {
  const q = Q[kind];
  const [mine, setMine] = useState("");
  const [local, setLocal] = useState<Agg | undefined>(agg);
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  useEffect(() => { setMine(doneOf(id)); }, [id]);
  useEffect(() => { setLocal(agg); }, [agg]);

  async function send(value: string) {
    setState("sending");
    const now = new Date();
    const body = new URLSearchParams({ "form-name": "visit", "bot-field": "", place: id, when: "もっと前", weekday: String(now.getDay()), hour: String(now.getHours()), src: "gap", [q.key]: value });
    try {
      const res = await fetch("/api/form", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() });
      if (!res.ok) throw new Error(String(res.status));
      const j = await res.json().catch(() => null) as { totals?: Totals } | null;
      setLocal((a) => {
        if (j?.totals) return { n: (a?.n ?? 0) + 1, last: now.toISOString(), totals: j.totals };
        const t = { ...(a?.totals ?? {}) }; t[q.key] = { ...(t[q.key] ?? {}), [value]: (t[q.key]?.[value] ?? 0) + 1 };
        return { n: (a?.n ?? 0) + 1, last: now.toISOString(), totals: t };
      });
      setDone(id, value); setMine(value); setState("idle");
      track("gap_answer", { place: id, q: q.key, answer: value });
    } catch {
      setState("error");
      track("visit_submit_error", { place: id, where: "gap" });
    }
  }

  return (
    <div className="ga">
      <Result kind={kind} agg={local} mine={mine} />
      {mine ? (
        <p className="ga-thx">✓ ありがとうございます。あなたの回答を載せました。</p>
      ) : (
        <div className="ga-ask">
          <span className="ga-lead">{q.lead}</span>
          <span className="ga-opts">
            {q.opts.map((o) => (
              <button key={o.value} type="button" className={`ga-opt tone-${o.tone}`} disabled={state === "sending"} onClick={() => send(o.value)}>{o.label}</button>
            ))}
          </span>
          {state === "error" && <span className="form-error" role="alert">送信できませんでした</span>}
          <small className="ga-fine">登録なし・個人が分からない形で集計します（<Link href="/privacy/#visit">くわしく</Link>）</small>
        </div>
      )}
    </div>
  );
}

/** 公式の情報がある店は、答えがあるときだけ結果を出す */
export function GapResult({ kind, agg }: { kind: Kind; agg?: Agg }) {
  return <Result kind={kind} agg={agg} />;
}
