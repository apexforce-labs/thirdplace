"use client";
import { useState } from "react";
import Link from "next/link";

export type DogAreaData = {
  key: string; name: string; x: number; y: number; total: number; parking: number;
  stations: { slug: string; name: string; kana: string; total: number; inside: number; terrace: number; parking: number }[];
};

/** 犬と行くのまとめページの駅えらび：エリアの丸をタップすると、そのエリアの駅が下に出る。
 *  どのエリアの駅リンクもHTMLには全部入れておき、選んでいないものは hidden にする */
export function DogAreaMap({ areas, initial }: { areas: DogAreaData[]; initial: string }) {
  const [sel, setSel] = useState(initial);
  return (
    <div className="area-map">
      <svg viewBox="0 0 390 400" className="area-svg" role="group" aria-label="エリアをえらぶ">
        <path d="M335 400 L335 330 Q350 300 390 292 L390 400 Z" className="bay" />
        <path d="M55 232 Q150 280 215 322 T335 352" className="river" />
        <text x={352} y={385} className="geo">東京湾</text>
        <text x={120} y={262} className="geo" transform="rotate(24 120 262)">多摩川</text>
        {areas.map((a) => {
          const rr = 18 + Math.sqrt(a.total) * 2.4;
          const on = a.key === sel;
          return (
            <g key={a.key} className={`bubble${on ? " on" : ""}`} role="button" tabIndex={0} aria-pressed={on}
              aria-label={`${a.name}（${a.total}店）`}
              onClick={() => setSel(a.key)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSel(a.key); } }}>
              <circle cx={a.x} cy={a.y} r={rr} />
              <text x={a.x} y={a.y + 6} textAnchor="middle" className="bubble-num">{a.total}</text>
              <text x={a.x} y={a.y + rr + 16} textAnchor="middle" className="bubble-label">{a.name}</text>
            </g>
          );
        })}
      </svg>
      <p className="area-hint">丸の数字はエリアの掲載店数。タップすると駅が出ます。<span className="pk"><i aria-hidden>P</i>駐車場あり</span>は、お店に駐車場がある店の数です。</p>
      {areas.map((a) => (
        <section key={a.key} className="area-sheet" hidden={a.key !== sel} aria-label={a.name}>
          <h3>{a.name}<small>{a.stations.length}駅・{a.total}店{a.parking > 0 && `・駐車場あり${a.parking}店`}</small></h3>
          <ul>
            {a.stations.map((s) => (
              <li key={s.slug}>
                <Link href={`/dog/${s.slug}/`}>
                  <b>{s.name}</b>
                  <span className="kana">{s.kana}</span>
                  <span className="cnt">
                    {s.inside > 0 && <span className="in">店内OK {s.inside}</span>}
                    {s.terrace > 0 && <span className="te">テラス {s.terrace}</span>}
                    {s.total - s.inside - s.terrace > 0 && <span>要確認 {s.total - s.inside - s.terrace}</span>}
                    {s.parking > 0 && <span className="pk"><i aria-hidden>P</i>駐車場あり {s.parking}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
