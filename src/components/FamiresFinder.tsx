"use client";

// ファミレスの比較カードと、コンセントがあるデニーズを駅名・区市で探す部品。
// 見た目はコメダの電源検索（.kmp-* / .sbf-*）とそろえる。
import { useState } from "react";
import type { DennysStore } from "@/data/dennysStores";
import type { FamiresChain } from "@/data/famiresArticle";
import type { FamiresStoreRow } from "@/data/famiresStores";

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

export function FamiresPicks({ picks }: { picks: { want: string; go: string; why: string; href: string }[] }) {
  return (
    <ul className="fam-picks">
      {picks.map((p) => <li key={p.want}><a href={p.href} onClick={() => { const e = document.querySelector(p.href); if (e instanceof HTMLDetailsElement) e.open = true; }}><small>{p.want}</small><b>{p.go}</b><span>{p.why}</span></a></li>)}
    </ul>
  );
}

export function FamiresChains({ chains }: { chains: FamiresChain[] }) {
  return (
    <>
      <table className="fam-glance">
        <thead><tr><th scope="col">店</th>{["長居", "広さ", "静かさ", "電源"].map((k) => <th key={k} scope="col">{k}</th>)}</tr></thead>
        <tbody>{chains.map((c) => <tr key={c.name}><th scope="row">{c.name}</th>{c.glance.map(([t, g], i) => <td key={i} className={g}>{t.split("|")[0]}{t.includes("|") && <small>{t.split("|")[1]}</small>}</td>)}</tr>)}</tbody>
      </table>
      <p className="sbf-legend fam-glnote">店数は東京。緑は、はっきりした手がかりがあるもの。「案内なし」は公式を調べても書かれていなかったもの。年のついたものは、今の扱いを店で確認</p>
      <p className="fam-key"><i className="k1">公式</i>各社のサイト・発表<i className="k2">報道</i>広報が取材に答えたもの<i className="k3">要確認</i>公式を調べても出てこない</p>
      <ul className="fam-chains">
        {chains.map((c, i) => (
          <li key={c.name} className={i === 0 ? "fam-card top" : "fam-card"}>
            <details open={i === 0}>
            <summary className="fam-head"><h3>{c.name}</h3><span>{c.best}</span></summary>
            <dl className="fam-rows">
              {c.rows.map(([k, v, b]) => <div key={k}><dt>{k}</dt><dd>{v}<i className={b === "公式" ? "k1" : b === "報道" ? "k2" : "k3"}>{b}</i></dd></div>)}
            </dl>
            <p className="fam-src">出典：{c.src.map((x) => <a key={x.url} href={x.url} target="_blank" rel="noopener noreferrer">{x.label}</a>)}</p>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}

function Fold({ id, title, sub, note, rows }: { id: string; title: string; sub: string; note: string; rows: FamiresStoreRow[] }) {
  return (
    <details id={id} className="sbf-ward fam-fold">
      <summary><span className="w">{title}</span><span className="n"><b>{sub}</b></span></summary>
      <p className="sbf-legend fam-foldnote">{note}</p>
      <ul className="fam-list">
        {rows.map(([n, a, h, u]) => <li key={u}><a href={u} target="_blank" rel="noopener noreferrer">{n}</a><small>{a}</small><span className="num">{h}</span></li>)}
      </ul>
    </details>
  );
}
export function FamiresStores({ counter, mac }: { counter: FamiresStoreRow[]; mac: FamiresStoreRow[] }) {
  return (
    <div className="fam-folds">
      <Fold id="counter" title="カウンター席のあるガスト・ジョナサン" sub={`${counter.length}店`} note="公式の店舗検索で「カウンター席あり」の店。時間は平日。席のコンセントが今も使えるかは店で確認" rows={counter} />
      <Fold id="mac" title="100席以上・Wi-Fi・24時間のマック" sub={`${mac.length}店`} note="公式の店舗検索で3つがそろう店。夜中に客席が使えるかは店で確認" rows={mac} />
    </div>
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
      {s.tags && <p className="kmp-badges">{s.tags.map((t) => <i key={t} className="on">{t}</i>)}</p>}
      {other && <p className="kmp-access"><b>{other}</b></p>}
      {s.access && <p className="kmp-access">{s.access}</p>}
      {s.note && <p className="kmp-note">{s.note}</p>}
    </li>
  );
}

export default function DennysFinder({ stores, checked }: { stores: DennysStore[]; checked: string }) {
  const [q, setQ] = useState("");
  const [lateOnly, setLateOnly] = useState(false);
  const [calm, setCalm] = useState(false);
  const nq = norm(q);
  const ok = (s: DennysStore) => (!lateOnly || min(s.wd[1]) >= 24 * 60) && (!calm || !!s.tags);
  const rows = nq ? stores.filter((s) => ok(s) && norm(s.name + s.area + s.ward + s.access + s.address).includes(nq)) : [];
  const md = `${Number(checked.slice(5, 7))}/${Number(checked.slice(8))}`;
  return (
    <section id="dennys" className="sbf kmp" aria-label="デニーズを探す">
      <div className="sbf-ctrl">
        <input className="sbf-q" type="search" inputMode="search" placeholder="駅名・区・市で探す（例：北千住、横浜）" value={q} onChange={(e) => setQ(e.target.value)} aria-label="駅名・区・市で探す" />
        <label className="sbf-only">
          <input type="checkbox" checked={calm} onChange={(e) => setCalm(e.target.checked)} />
          広さ・席・落ち着きが公式の紹介にある店だけ（{stores.filter((s) => s.tags).length}店）
        </label>
        <label className="sbf-only">
          <input type="checkbox" checked={lateOnly} onChange={(e) => setLateOnly(e.target.checked)} />
          平日も24時以降まで開いている店だけ
        </label>
        <p className="sbf-legend">青い札は、公式の店舗紹介に書かれていること。全店がコンセントあり・Wi-Fiあり・全席禁煙。{md}にデニーズ公式の店舗検索で確認した、いつもの営業時間（右上は平日）。店名から公式ページへ</p>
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
