"use client";
import { useState } from "react";
import { MALL_HOW, mapUrlOf, type DogMall, type MallHow } from "@/data/dogMalls";

type Pick = "all" | MallHow;

/**
 * 犬と入れるモールの選び方。最初の画面で「歩かせたいか、カートでいいか」を1回押すだけで絞れる。
 * 東京都内だけにする切り替えもつける（神奈川まで車で行く人と、都内で済ませたい人で分かれる）
 */
export function DogMallFinder({ malls }: { malls: DogMall[] }) {
  const [pick, setPick] = useState<Pick>("all");
  const [tokyoOnly, setTokyoOnly] = useState(false);
  const base = tokyoOnly ? malls.filter((m) => m.tokyo) : malls;
  const shown = pick === "all" ? base : base.filter((m) => m.how === pick);
  const count = (h: Pick) => (h === "all" ? base.length : base.filter((m) => m.how === h).length);
  const choices: Pick[] = ["all", "walk", "cart", "outdoor"];
  return (
    <div className="mall-finder" id="find">
      <div className="mall-choose" role="group" aria-label="犬の入り方で選ぶ">
        {choices.map((h) => (
          <button key={h} type="button" className={pick === h ? "on" : undefined} aria-pressed={pick === h} onClick={() => setPick(h)}>
            {h === "all" ? <><i aria-hidden>🛍️</i>すべて</> : <><i aria-hidden>{MALL_HOW[h].icon}</i>{MALL_HOW[h].short}</>}
            <small>{count(h)}</small>
          </button>
        ))}
      </div>
      <label className="mall-tokyo">
        <input type="checkbox" checked={tokyoOnly} onChange={(e) => setTokyoOnly(e.target.checked)} />
        東京都内だけ
      </label>
      <ul className="mall-cards">
        {shown.map((m) => (
          <li key={m.id} id={`mall-${m.id}`} className={`mall-card how-${m.how}`}>
            <div className="mall-head">
              <span className={`mall-how how-${m.how}`}><i aria-hidden>{MALL_HOW[m.how].icon}</i>{MALL_HOW[m.how].label}</span>
              <span className="mall-area">{m.tokyo ? "" : "神奈川・"}{m.area}</span>
            </div>
            <h3>{m.name}</h3>
            <p className="mall-pitch">{m.pitch}</p>
            <details className="mall-more">
              <summary>犬連れのルールと設備を見る</summary>
              <ul className="mall-rules">
                {m.rules.map((r) => <li key={r}>{r}</li>)}
              </ul>
              {m.extras && (
                <div className="mall-extras" aria-label="犬のための設備">
                  {m.extras.map((x) => <span key={x}>{x}</span>)}
                </div>
              )}
            </details>
            <ul className="mall-facts">
              <li><i aria-hidden>🍽️</i><span>{m.food}</span></li>
              {m.size && <li><i aria-hidden>📏</i><span>{m.size}</span></li>}
              <li><i aria-hidden>🚉</i><span>{m.access}</span></li>
              {m.parking && <li><i aria-hidden className="p">P</i><span>{m.parking}</span></li>}
            </ul>
            <p className="mall-links">
              <a className="btn-main" href={m.petUrl} target="_blank" rel="noopener noreferrer">公式のペットのルール</a>
              <a href={mapUrlOf(m)} target="_blank" rel="noopener noreferrer">地図で開く</a>
            </p>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="mall-none">この条件の施設は、東京都内にはありません。「東京都内だけ」を外すと神奈川の施設も出ます。</p>}
    </div>
  );
}
