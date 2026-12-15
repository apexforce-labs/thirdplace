"use client";

import { useState } from "react";
import Link from "next/link";
import { isFavorite, toggleFavorite } from "@/lib/favorites";

/**
 * 「行った報告」。ログインなしで、電源の空き・混み具合・犬の居場所を数タップで送る。
 * 受け口は functions/api/form.js の "visit"。項目を変えたらそちらの FORMS も直すこと。
 * 個人を特定する情報は受け取らない（曜日と時刻だけを送る）。
 */
type Tone = "good" | "mid" | "bad" | "none";
type Opt = { label: string; tone: Tone };
type Q = { key: string; label: string; icon: "power" | "crowd" | "dog"; options: Opt[] };

const WHEN = ["いまいる", "今日", "もっと前"];

const ICONS = {
  power: <path d="M9 3v5M15 3v5M6.5 8h11v3.5a5.5 5.5 0 0 1-11 0zM12 17v4" />,
  crowd: <><circle cx="8" cy="8" r="2.6" /><circle cx="16.5" cy="9" r="2.2" /><path d="M3.5 19c.5-3.2 2.3-5 4.5-5s4 1.8 4.5 5M13.5 18.5c.4-2.4 1.6-3.9 3.3-3.9 1.8 0 3 1.5 3.4 3.9" /></>,
  dog: <><path d="M5 5.5 3.5 11l3 1M19 5.5 20.5 11l-3 1" /><path d="M6.5 7.5C8 5.8 9.8 5 12 5s4 .8 5.5 2.5V15a5.5 5.5 0 0 1-11 0z" /><path d="M11 14.5h2l-1 1.2z" fill="currentColor" /></>,
};

function QIcon({ name }: { name: keyof typeof ICONS }) {
  return (
    <span className={`visit-ico ${name}`} aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{ICONS[name]}</svg>
    </span>
  );
}

export function VisitReport({ placeId, placeName, station, stationName, isWork, hasDog }: {
  placeId: string; placeName: string; station: string; stationName: string; isWork: boolean; hasDog: boolean;
}) {
  const qs: Q[] = [
    ...(isWork ? [{ key: "power", label: "電源の席", icon: "power" as const, options: [
      { label: "空いてた", tone: "good" as Tone }, { label: "少しだけ", tone: "mid" as Tone }, { label: "空いてなかった", tone: "bad" as Tone }, { label: "使わなかった", tone: "none" as Tone }] }] : []),
    { key: "crowd", label: "混み具合", icon: "crowd", options: [
      { label: "すいてた", tone: "good" }, { label: "ふつう", tone: "mid" }, { label: "混んでた", tone: "bad" }] },
    ...(hasDog ? [{ key: "dog", label: "犬がいられた場所", icon: "dog" as const, options: [
      { label: "店内", tone: "good" as Tone }, { label: "テラス", tone: "mid" as Tone }, { label: "入れない", tone: "bad" as Tone }] }] : []),
  ];
  const [ans, setAns] = useState<Record<string, string>>({});
  const [when, setWhen] = useState(WHEN[0]);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [saved, setSaved] = useState(false);
  const picked = qs.filter((q) => ans[q.key]).length;

  async function send() {
    setState("sending");
    const now = new Date();
    const body = new URLSearchParams({ "form-name": "visit", "bot-field": "", place: placeId, when, weekday: String(now.getDay()), hour: String(now.getHours()) });
    for (const q of qs) if (ans[q.key]) body.append(q.key, ans[q.key]);
    try {
      const res = await fetch("/api/form", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() });
      if (!res.ok) throw new Error(String(res.status));
      setSaved(isFavorite(placeId));
      setState("sent");
    } catch {
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <section className="visit panel" aria-labelledby="visit-h">
        <div className="visit-thanks" role="status">
          <span className="visit-check" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </span>
          <div>
            <h2 id="visit-h">報告ありがとうございます</h2>
            <p>次にこのお店を探す人が、席の空き具合の目安にできます。</p>
          </div>
        </div>
        {saved ? (
          <Link href="/favorites/" className="visit-next">保存したお店を見る →</Link>
        ) : (
          <button type="button" className="fav-btn" onClick={() => { toggleFavorite({ id: placeId, name: placeName, station, stationName }); setSaved(true); }}>
            <span className="fav-star" aria-hidden="true">☆</span>このお店を保存しておく
          </button>
        )}
      </section>
    );
  }

  return (
    <section className="visit panel" aria-labelledby="visit-h">
      <header className="visit-head">
        <h2 id="visit-h">行った報告</h2>
        <span className="visit-badge">約10秒・登録なし</span>
      </header>
      <p className="visit-lead">行ったことがあれば、当てはまるものを押してください。</p>
      {qs.map((q) => (
        <fieldset key={q.key} className="visit-q">
          <legend><QIcon name={q.icon} />{q.label}</legend>
          <div className={`visit-opts n${q.options.length}`}>
            {q.options.map((o) => {
              const on = ans[q.key] === o.label;
              return (
                <button key={o.label} type="button" className={`visit-opt tone-${o.tone}${on ? " on" : ""}`} aria-pressed={on}
                  onClick={() => setAns((a) => ({ ...a, [q.key]: a[q.key] === o.label ? "" : o.label }))}>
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
      {state === "error" && <p className="form-error" role="alert">送信できませんでした。時間をおいて、もう一度お試しください。</p>}
      <div className="visit-foot">
        <button type="button" className="btn visit-send" disabled={!picked || state === "sending"} onClick={send}>
          {state === "sending" ? "送信中…" : picked ? `報告を送る（${picked}/${qs.length}）` : "どれか1つ選んでください"}
        </button>
        <span className="visit-note">名前やメールアドレスは送られません。<Link href="/privacy/">プライバシーポリシー</Link></span>
      </div>
    </section>
  );
}
