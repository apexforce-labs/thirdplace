"use client";
import { useState } from "react";
import { indoorMapUrl, type IndoorRun } from "@/data/indoorDogRuns";

type Pick = "all" | "big";

/** 室内ドッグランのカード。犬の大きさで1回押して絞る */
export function IndoorRunFinder({ runs }: { runs: IndoorRun[] }) {
  const [pick, setPick] = useState<Pick>("all");
  const shown = pick === "big" ? runs.filter((r) => r.size === "all") : runs;
  const bigCount = runs.filter((r) => r.size === "all").length;
  return (
    <div className="mall-finder" id="find">
      <div className="mall-choose run-choose" role="group" aria-label="犬の大きさで選ぶ">
        <button type="button" className={pick === "all" ? "on" : undefined} aria-pressed={pick === "all"} onClick={() => setPick("all")}><i aria-hidden>🏠</i>すべて<small>{runs.length}</small></button>
        <button type="button" className={pick === "big" ? "on" : undefined} aria-pressed={pick === "big"} onClick={() => setPick("big")}><i aria-hidden>🐕</i>中・大型犬も<small>{bigCount}</small></button>
      </div>
      <ul className="mall-cards">
        {shown.map((r) => (
          <li key={r.id} id={`run-${r.id}`} className={`mall-card${r.size === "all" ? " how-walk" : ""}`}>
            <div className="mall-head">
              <span className={`mall-how ${r.size === "all" ? "how-walk" : "how-cart"}`}><i aria-hidden>{r.size === "all" ? "🐕" : "🐩"}</i>{r.sizeText}</span>
              <span className="mall-area">{r.area}</span>
            </div>
            <h3>{r.name}</h3>
            <p className="mall-pitch">{r.pitch}</p>
            <ul className="mall-facts">
              <li><i aria-hidden>💴</i><span>{r.price}</span></li>
              <li><i aria-hidden>🕒</i><span>{r.hours}</span></li>
              <li><i aria-hidden>🚉</i><span>{r.access}</span></li>
            </ul>
            <details className="mall-more">
              <summary>初回に要るもの・注意</summary>
              <ul className="mall-rules">
                <li>{r.join}</li>
                {r.note && <li>{r.note}</li>}
              </ul>
            </details>
            <p className="mall-links">
              <a className="btn-main" href={r.url} target="_blank" rel="noopener noreferrer">公式の料金・時間</a>
              <a href={indoorMapUrl(r)} target="_blank" rel="noopener noreferrer">地図で開く</a>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
