"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { isFavorite, toggleFavorite } from "@/lib/favorites";
import { track } from "@/lib/track";
import { type AskQ, type Pending, QUESTIONS, clearPending, dueNow, markAnswered, readPending, setPending } from "@/lib/visitAsk";
import "./visitask.css";

/**
 * 地図・道順・公式ページを開いた人にだけ、下から1問だけ聞くシート（全ページ共通、layout で1つだけ置く）。
 * - 地図から戻ってきたとき（90秒以上離れていたら）と、次にサイトを開いたとき（3日以内）に出す。
 * - 「まだ行っていない」なら30分後以降にもう一度だけ。答えた店には30日聞かない。
 * 聞く相手の記録は src/lib/visitAsk.ts、送り先は functions/api/form.js の "visit"。
 */
type Totals = Record<string, number>;

const EXTERNAL = (a: HTMLAnchorElement) => {
  try { return new URL(a.href, location.href).host !== location.host; } catch { return false; }
};

export function VisitAsk() {
  const [p, setP] = useState<Pending | null>(null);
  const [state, setState] = useState<"ask" | "sending" | "sent" | "error">("ask");
  const [picked, setPicked] = useState<string>("");
  const [totals, setTotals] = useState<Totals | null>(null);
  const [saved, setSaved] = useState(false);
  const how = useRef<"return" | "next">("next");
  const sheetRef = useRef<HTMLDivElement>(null);

  const open = useCallback((why: "return" | "next") => {
    const x = readPending();
    if (!x || !dueNow(x, why)) return;
    how.current = why;
    setP(x); setState("ask"); setPicked(""); setTotals(null); setSaved(false);
    track("visit_ask_show", { place: x.id, q: x.q, how: why, wait_min: Math.round((Date.now() - x.at) / 60000) });
  }, []);

  useEffect(() => {
    // 地図・公式などのリンク（data-ask-id の中）を押したら、聞く相手として覚える
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || !EXTERNAL(a)) return;
      const box = a.closest("[data-ask-id]") as HTMLElement | null;
      if (!box) return;
      const d = box.dataset;
      setPending({
        id: d.askId ?? "", name: d.askName ?? "", q: (d.askQ as AskQ) ?? "crowd", at: Date.now(),
        station: d.askStation, stationName: d.askStationName,
      });
    };
    const onVisible = () => { if (document.visibilityState === "visible") open("return"); };
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) open("return"); };
    document.addEventListener("click", onClick, true);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", onShow);
    const t = window.setTimeout(() => open("next"), 1200);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", onShow);
      window.clearTimeout(t);
    };
  }, [open]);

  useEffect(() => { if (p) sheetRef.current?.focus(); }, [p]);

  if (!p) return null;
  const Q = QUESTIONS[p.q];

  const close = (why: "close" | "later") => {
    if (why === "later" && !p.snoozed && state === "ask") setPending({ ...p, snoozed: Date.now() });
    else clearPending();
    if (state === "ask") track("visit_ask_skip", { place: p.id, q: p.q, how: how.current, why });
    setP(null);
  };

  async function answer(value: string) {
    if (!p) return;
    setPicked(value); setState("sending");
    const now = new Date();
    const fresh = Date.now() - p.at < 24 * 3600 * 1000;
    const body = new URLSearchParams({
      "form-name": "visit", "bot-field": "", place: p.id, when: fresh ? "今日" : "もっと前",
      weekday: String(now.getDay()), hour: String(now.getHours()), src: "ask", [Q.key]: value,
    });
    try {
      const res = await fetch("/api/form", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() });
      if (!res.ok) throw new Error(String(res.status));
      const j = await res.json().catch(() => null) as { totals?: Record<string, Totals> } | null;
      setTotals(j?.totals?.[Q.key] ?? null);
      markAnswered(p.id); clearPending();
      setSaved(isFavorite(p.id));
      setState("sent");
      track("visit_ask_answer", { place: p.id, q: p.q, how: how.current, answer: value });
    } catch {
      setState("error");
      track("visit_submit_error", { place: p.id, where: "ask" });
    }
  }

  const n = totals ? Object.values(totals).reduce((a, b) => a + b, 0) : 0;

  return (
    <div className="vask" role="presentation">
      <button type="button" className="vask-dim" aria-label="閉じる" onClick={() => close("close")} />
      <div className="vask-sheet" role="dialog" aria-modal="true" aria-labelledby="vask-h" tabIndex={-1} ref={sheetRef}>
        <span className="vask-grab" aria-hidden="true" />
        <button type="button" className="vask-x" aria-label="閉じる" onClick={() => close("close")}>×</button>
        {state !== "sent" ? (
          <>
            <p className="vask-eyebrow">{how.current === "return" ? "さっき地図を開いたお店" : "前に地図を開いたお店"}</p>
            <h2 id="vask-h" className="vask-h">{Q.ask(p.name)}</h2>
            <div className={`vask-opts n${Q.opts.length}`}>
              {Q.opts.map((o) => (
                <button key={o.value} type="button" className={`vask-opt tone-${o.tone}${picked === o.value ? " on" : ""}`} disabled={state === "sending"} onClick={() => answer(o.value)}>{o.label}</button>
              ))}
            </div>
            <button type="button" className="vask-later" onClick={() => close("later")}>まだ行っていない・行かなかった</button>
            {state === "error" && <p className="form-error" role="alert">送信できませんでした。時間をおいて、もう一度お試しください。</p>}
            <p className="vask-fine">{state === "sending" ? "送信中…" : `1タップで送信・登録なし。${Q.why}`}</p>
          </>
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
