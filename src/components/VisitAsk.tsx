"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { isFavorite, toggleFavorite } from "@/lib/favorites";
import { track } from "@/lib/track";
import { type AskQ, type Pending, QUESTIONS, USE_NOTE, clearPending, dueNow, markAnswered, readPending, setPending } from "@/lib/visitAsk";
import "./visitask.css";

/**
 * 地図・道順・公式ページを開いた人にだけ、下から出して聞くシート（全ページ共通、layout で1つだけ置く）。
 * - 1問目は「お店の情報が合っていたか」。答えたら、任意で2問目（作業なら滞在時間、犬なら大きさ）。
 * - 地図を開いてから30分以上たって、戻ってきたとき・次にサイトを開いたとき（3日以内）に出す。すぐ戻った人には出さない。
 * - 「まだ行っていない」は集計に入れず、2時間後以降にもう一度だけ。答えた店には30日聞かない。
 * - 送るのは1回だけ（2問目に答えた・飛ばした・閉じた・ページを離れたとき）。同じ人・同じ店は30分に1回しか数えないため。
 * 聞く相手の記録は src/lib/visitAsk.ts、送り先は functions/api/form.js の "visit"。
 */
type Totals = Record<string, number>;
type Ans = Record<string, string>;

const EXTERNAL = (a: HTMLAnchorElement) => {
  try { return new URL(a.href, location.href).host !== location.host; } catch { return false; }
};

function bodyOf(p: Pending, ans: Ans) {
  const now = new Date();
  const fresh = Date.now() - p.at < 24 * 3600 * 1000;
  const b = new URLSearchParams({
    "form-name": "visit", "bot-field": "", place: p.id, when: fresh ? "今日" : "もっと前",
    weekday: String(now.getDay()), hour: String(now.getHours()), src: "ask",
  });
  for (const [k, v] of Object.entries(ans)) if (v) b.append(k, v);
  return b;
}

export function VisitAsk() {
  const [p, setP] = useState<Pending | null>(null);
  const [step, setStep] = useState<"ask" | "more" | "sending" | "sent" | "error">("ask");
  const [ans, setAns] = useState<Ans>({});
  const [totals, setTotals] = useState<Totals | null>(null);
  const [saved, setSaved] = useState(false);
  const how = useRef<"return" | "next">("next");
  const unsent = useRef<{ p: Pending; ans: Ans } | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  const open = useCallback((why: "return" | "next") => {
    if (unsent.current) return;
    const x = readPending();
    if (!x || !dueNow(x, why)) return;
    how.current = why;
    setP(x); setStep("ask"); setAns({}); setTotals(null); setSaved(false);
    track("visit_ask_show", { place: x.id, q: x.q, how: why, wait_min: Math.round((Date.now() - x.at) / 60000) });
  }, []);

  useEffect(() => {
    // 地図・公式などのリンク（data-ask-id の中）を押したら、聞く相手として覚える
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (!EXTERNAL(a) && !a.href.startsWith("tel:"))) return;
      const box = a.closest("[data-ask-id]") as HTMLElement | null;
      if (!box) return;
      // お店ページでは、出典（data-out="source"）は行く人の動きではないので数えない
      const out = a.dataset.out;
      if (out && !["route", "official", "reserve", "tel"].includes(out)) return;
      const d = box.dataset;
      setPending({
        id: d.askId ?? "", name: d.askName ?? "", q: (d.askQ as AskQ) ?? "crowd", at: Date.now(),
        station: d.askStation, stationName: d.askStationName,
      });
    };
    const onVisible = () => { if (document.visibilityState === "visible") open("return"); };
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) open("return"); };
    // 1問目だけ答えてページを離れたら、その分だけ送る
    const onHide = () => {
      const u = unsent.current;
      if (!u) return;
      unsent.current = null;
      try { navigator.sendBeacon?.("/api/form", bodyOf(u.p, u.ans)); } catch { /* なにもしない */ }
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", onShow);
    window.addEventListener("pagehide", onHide);
    const t = window.setTimeout(() => open("next"), 1200);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", onShow);
      window.removeEventListener("pagehide", onHide);
      window.clearTimeout(t);
    };
  }, [open]);

  useEffect(() => { if (p) sheetRef.current?.focus(); }, [p]);

  if (!p) return null;
  const Q = QUESTIONS[p.q];

  async function send(a: Ans) {
    if (!p) return;
    unsent.current = null;
    setStep("sending");
    try {
      const res = await fetch("/api/form", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: bodyOf(p, a).toString() });
      if (!res.ok) throw new Error(String(res.status));
      const j = await res.json().catch(() => null) as { totals?: Record<string, Totals> } | null;
      setTotals(j?.totals?.[Q.key] ?? null);
      markAnswered(p.id); clearPending();
      setSaved(isFavorite(p.id));
      setStep("sent");
      track("visit_ask_answer", { place: p.id, q: p.q, how: how.current, answer: a[Q.key] ?? "", more: Q.more && a[Q.more.key] ? a[Q.more.key] : "" });
    } catch {
      setStep("error");
      track("visit_submit_error", { place: p.id, where: "ask" });
    }
  }

  function first(value: string) {
    const a = { [Q.key]: value };
    setAns(a);
    markAnswered(p!.id); clearPending();
    if (Q.more) { unsent.current = { p: p!, ans: a }; setStep("more"); } else send(a);
  }

  const close = (why: "close" | "later") => {
    if (step === "more") { send(ans); return; }
    if (step === "ask") {
      if (why === "later" && !p.snoozed) setPending({ ...p, snoozed: Date.now() });
      else clearPending();
      track("visit_ask_skip", { place: p.id, q: p.q, how: how.current, why });
    }
    setP(null);
  };

  const n = totals ? Object.values(totals).reduce((x, y) => x + y, 0) : 0;
  const picked = ans[Q.key];

  return (
    <div className="vask" role="presentation">
      <button type="button" className="vask-dim" aria-label="閉じる" onClick={() => close("close")} />
      <div className="vask-sheet" role="dialog" aria-modal="true" aria-labelledby="vask-h" tabIndex={-1} ref={sheetRef}>
        <span className="vask-grab" aria-hidden="true" />
        <button type="button" className="vask-x" aria-label="閉じる" onClick={() => close("close")}>×</button>
        {step === "ask" || step === "error" ? (
          <>
            <p className="vask-eyebrow">{how.current === "return" ? "さっき地図を開いたお店" : "前に地図を開いたお店"}</p>
            <h2 id="vask-h" className="vask-h">{Q.ask(p.name)}</h2>
            <div className={`vask-opts n${Q.opts.length}`}>
              {Q.opts.map((o) => (
                <button key={o.value} type="button" className={`vask-opt tone-${o.tone}`} onClick={() => first(o.value)}>{o.label}</button>
              ))}
            </div>
            <button type="button" className="vask-later" onClick={() => close("later")}>まだ行っていない・行かなかった</button>
            {step === "error" && <p className="form-error" role="alert">送信できませんでした。時間をおいて、もう一度お試しください。</p>}
            <p className="vask-fine">登録なし。{USE_NOTE}<Link href="/privacy/#visit">くわしく</Link></p>
          </>
        ) : step === "more" || (step === "sending" && Q.more && !totals) ? (
          <>
            <p className="vask-ok"><span aria-hidden="true">✓</span>「{Q.opts.find((o) => o.value === picked)?.label}」で受け付けました</p>
            <h2 id="vask-h" className="vask-h">よければもう1問：{Q.more!.ask(p.name)}</h2>
            <div className={`vask-opts n${Q.more!.opts.length}`}>
              {Q.more!.opts.map((o) => (
                <button key={o.value} type="button" className="vask-opt tone-none" disabled={step === "sending"} onClick={() => { const a = { ...ans, [Q.more!.key]: o.value }; setAns(a); send(a); }}>{o.label}</button>
              ))}
            </div>
            <button type="button" className="vask-later" disabled={step === "sending"} onClick={() => send(ans)}>答えない</button>
            <p className="vask-fine">{step === "sending" ? "送信中…" : "お店が、どんな人が来ているかを知る目安になります。"}</p>
          </>
        ) : step === "sending" ? (
          <p className="vask-fine" role="status">送信中…</p>
        ) : (
          <div role="status">
            <p className="vask-ok"><span aria-hidden="true">✓</span>ありがとうございます</p>
            <h2 id="vask-h" className="vask-h">「{p.name}」に、あなたの答えを載せました</h2>
            {totals && n > 0 && (
              <ul className="vask-res">
                {Q.opts.map((o) => (
                  <li key={o.value} className={`tone-${o.tone}${o.value === picked ? " me" : ""}`}>
                    <span>{o.label}</span><b className="num">{totals[o.value] ?? 0}</b><small>件{o.value === picked ? "（あなた）" : ""}</small>
                  </li>
                ))}
              </ul>
            )}
            <div className="vask-next">
              {p.station && p.stationName && (saved ? (
                <Link href="/favorites/" className="vask-btn">保存したお店を見る</Link>
              ) : (
                <button type="button" className="vask-btn" onClick={() => { toggleFavorite({ id: p.id, name: p.name, station: p.station!, stationName: p.stationName! }); setSaved(true); track("favorite_add", { place: p.id, where: "after_ask" }); }}>☆ このお店を保存</button>
              ))}
              <button type="button" className="vask-btn ghost" onClick={() => setP(null)}>閉じる</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
