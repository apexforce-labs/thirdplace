"use client";

import { useState } from "react";
import type { TableRow } from "./ArticleTable";
import "./chooser.css";

/** 選ぶ1つ：ボタンの言葉と、答えの店（なければ、その駅の電源カフェへの案内） */
export type ChooserOption = {
  key: string;
  label: string;
  /** ボタンの横の小さな印（例：電源ありの駅） */
  mark?: boolean;
  /** 答えの店の見出しの上の一言（例：「朝早くからなら、この1店」） */
  kicker: string;
  best?: TableRow;
  why?: string;
  next?: { row: TableRow; note: string };
  /** 答えの店がないときの案内 */
  empty?: { text: string; href: string; link: string };
};

/**
 * 記事の最初の画面：「どう使う？」「どの駅？」を選ぶと、答えの1店を大きく出す。
 * 全店の一覧と地図は、この下の「すべて見る」から（ページの中にそのまま残す）。
 */
export function ArticleChooser({ question, options, total, mode }: { question: string; options: ChooserOption[]; total: number; mode: "work" | "dog" }) {
  const [k, setK] = useState(options[0]?.key);
  const o = options.find((x) => x.key === k) ?? options[0];
  if (!o) return null;
  const r = o.best;
  const route = r ? `https://www.google.com/maps/dir/?api=1&destination=${r.lat},${r.lng}&travelmode=walking` : "";
  return (
    <section className="ch" aria-label={question}>
      <p className="ch-q">{question}</p>
      <div className={`ch-opts${options.length > 4 ? " is-chips" : ""}`} role="tablist">
        {options.map((x) => (
          <button key={x.key} type="button" role="tab" aria-selected={x.key === o.key} className={x.key === o.key ? "on" : undefined} onClick={() => setK(x.key)}>
            {x.label}{x.mark && <i aria-label="電源あり" />}
          </button>
        ))}
      </div>
      <div className="ch-best" role="tabpanel">
        <p className="ch-k">{o.kicker}</p>
        {r ? (
          <>
            <h2 className="ch-name"><a href={`/place/${r.id}/`}>{r.name}</a></h2>
            <p className="ch-acc">{r.access}{r.seats ? `・${r.seats}席` : ""}</p>
            {o.why && <p className="ch-why">{o.why}</p>}
            <ul className="ch-icons">
              <li>{r.hours ?? "—"}{r.hoursMore && <small>ほか</small>}</li>
              {mode === "dog" && r.dog ? (
                <>
                  <li>{r.dog.where === "inside" ? "店内OK" : r.dog.where === "terrace" ? "テラス席" : "要確認"}</li>
                  <li className={r.dog.parking ? "" : "off"}>駐車場</li>
                  <li className={r.dog.menu ? "" : "off"}>犬ごはん</li>
                </>
              ) : (
                <>
                  <li className={r.power === "yes" || r.power === "some" ? "" : "off"}>電源{r.power === "some" ? "（一部）" : ""}</li>
                  <li className={r.wifi === "yes" || r.wifi === "some" ? "" : "off"}>Wi-Fi</li>
                </>
              )}
            </ul>
            <div className="ch-bt">
              <a href={`/place/${r.id}/`}>お店を見る</a>
              <a href={route} target="_blank" rel="noopener" className="g">道順</a>
            </div>
          </>
        ) : o.empty ? (
          <>
            <p className="ch-why">{o.empty.text}</p>
            <div className="ch-bt"><a href={o.empty.href}>{o.empty.link}</a></div>
          </>
        ) : null}
      </div>
      {o.next && <p className="ch-next">{o.next.note}<a href={`/place/${o.next.row.id}/`}>{o.next.row.name}</a></p>}
      <a href="#shops" className="ch-all">{total}店すべてを見る（地図・一覧）</a>
    </section>
  );
}
