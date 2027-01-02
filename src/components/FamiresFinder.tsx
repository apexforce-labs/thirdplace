"use client";

// ファミレスの比較カードと、コンセントがあるデニーズを駅名・区市で探す部品。
// 見た目はコメダの電源検索（.kmp-* / .sbf-*）とそろえる。
import { useState } from "react";
import type { DennysStore } from "@/data/dennysStores";
import type { FamiresChain } from "@/data/famiresArticle";

const REGIONS = ["東京23区", "東京都（多摩）", "神奈川", "埼玉", "千葉"] as const;
const regionOf = (s: DennysStore) => (s.pref === "東京都" ? (s.area.endsWith("区") ? REGIONS[0] : REGIONS[1]) : s.pref === "神奈川県" ? REGIONS[2] : s.pref === "埼玉県" ? REGIONS[3] : REGIONS[4]);
const norm = (s: string) => s.normalize("NFKC").toLowerCase().replace(/[\sヶケが]/g, "");
const min = (t: string) => Number(t.split(":")[0]) * 60 + Number(t.split(":")[1]);
const show = (t: string) => {
  const [h, m] = t.split(":");
  return Number(h) > 24 ? `翌${Number(h) - 24}:${m}` : `${h}:${m}`;
};
const range = (r: string[]) => `${show(r[0])}〜${show(r[1])}`;

/** 平日と違う曜日だけを短く書く（例：金・土 7:00〜翌5:00） */
function otherDays(s: DennysStore): string {
  const base = s.wd.join();
  const days: [string, string[]][] = [["金", s.fri ?? s.wd], ["土", s.sat], ["日", s.sun]];
  const g = new Map<string, string[]>();
  for (const [d, r] of days) if (r.join() !== base) g.set(range(r), [...(g.get(range(r)) ?? []), d]);
  return [...g].map(([r, ds]) => `${ds.join("・")} ${r}`).join("／");
}

export function FamiresChains({ chains }: { chains: FamiresChain[] }) {
  return (
    <ul className="fam-chains">
      {chains.map((c) => (
        <li key={c.name} className={c.power[1] === "on" ? "fam-card top" : "fam-card"}>
          <div className="fam-head"><h3>{c.name}</h3>{c.best && <span>{c.best}</span>}</div>
          <dl className="fam-facts">
            <div className={c.power[1]}><dt>コンセント</dt><dd>{c.power[0]}</dd></div>
            <div className={c.wifi[1]}><dt>Wi-Fi</dt><dd>{c.wifi[0]}</dd></div>
            <div><dt>夜</dt><dd>{c.night}</dd></div>
          </dl>
          <p>{c.note}</p>
          <p className="fam-src">公式：{c.src.map((x) => <a key={x.url} href={x.url} target="_blank" rel="noopener noreferrer">{x.label}</a>)}</p>
        </li>
      ))}
    </ul>
  );
}

function Card({ s }: { s: DennysStore }) {
  const other = otherDays(s);
  return (
    <li className="kmp-card" data-ask-id={`dennys-${s.id}`} data-ask-name={`デニーズ ${s.name}`} data-ask-q="open">
      <div className="kmp-top">
        <a className="kmp-name" href={`https://shop.dennys.jp/map/${s.id}`} target="_blank" rel="noopener noreferrer">{s.name}</a>
        <span className="kmp-hours num">{range(s.wd)}</span>
      </div>
      {other && <p className="kmp-access"><b>{other}</b></p>}
      {s.access && <p className="kmp-access">{s.access}</p>}
      {s.note && <p className="kmp-note">{s.note}</p>}
    </li>
  );
}

export default function DennysFinder({ stores, checked }: { stores: DennysStore[]; checked: string }) {
  const [q, setQ] = useState("");
  const [lateOnly, setLateOnly] = useState(false);
  const nq = norm(q);
  const ok = (s: DennysStore) => !lateOnly || min(s.wd[1]) >= 24 * 60;
  const rows = nq ? stores.filter((s) => ok(s) && norm(s.name + s.area + s.ward + s.access + s.address).includes(nq)) : [];
  const md = `${Number(checked.slice(5, 7))}/${Number(checked.slice(8))}`;
  return (
    <section className="sbf kmp" aria-label="コンセントがあるデニーズを探す">
      <div className="sbf-ctrl">
        <input className="sbf-q" type="search" inputMode="search" placeholder="駅名・区・市で探す（例：北千住、横浜）" value={q} onChange={(e) => setQ(e.target.value)} aria-label="駅名・区・市で探す" />
        <label className="sbf-only">
          <input type="checkbox" checked={lateOnly} onChange={(e) => setLateOnly(e.target.checked)} />
          平日も24時以降まで開いている店だけ
        </label>
        <p className="sbf-legend">全店がコンセントあり・Wi-Fiあり・全席禁煙。{md}にデニーズ公式の店舗検索で確認した、いつもの営業時間（右上は平日）。店名から公式ページへ</p>
      </div>
      {nq && (
        <div className="sbf-result">
          <p className="sbf-count">「{q}」：<b>{rows.length}店</b></p>
          {rows.length > 0 ? <ul className="kmp-list">{rows.slice(0, 40).map((s) => <Card key={s.id} s={s} />)}</ul> : <p className="sbf-empty">見つかりませんでした。駅名の一部や、区・市の名前で探してみてください。</p>}
        </div>
      )}
      <div className={nq ? "sbf-regions dim" : "sbf-regions"}>
        {REGIONS.map((rg) => {
          const list = stores.filter((s) => regionOf(s) === rg && ok(s));
          if (!list.length) return null;
          const areas = [...new Set(list.map((s) => s.area))].sort((a, b) => list.filter((s) => s.area === b).length - list.filter((s) => s.area === a).length);
          return (
            <details key={rg} className="kmp-region">
              <summary><b>{rg}</b><span>{list.length}店・{areas.length}{rg === "東京23区" ? "区" : "市町"}</span></summary>
              {areas.map((a) => {
                const xs = list.filter((s) => s.area === a);
                return (
                  <details key={a} className="sbf-ward">
                    <summary><span className="w">{a}</span><span className="n"><b>{xs.length}店</b></span></summary>
                    <ul className="kmp-list in">{xs.map((s) => <Card key={s.id} s={s} />)}</ul>
                  </details>
                );
              })}
            </details>
          );
        })}
      </div>
    </section>
  );
}
