"use client";

// 「ファミレス 勉強」の記事の本体：使い方別の4つ → 比較表 → 店を探す。
// 店の一覧は最初から並べない。駅名を入れるか地名を押したときだけ、名前の合う順に4店ずつ出す。
import { useState } from "react";
import type { FamiresChain } from "@/data/famiresArticle";
import type { FamiresFilter, FamiresFindRow } from "@/data/famiresFind";

const norm = (s: string) => s.normalize("NFKC").toLowerCase().replace(/[\sヶケが]/g, "");
const FILTERS: [FamiresFilter, string][] = [["power", "電源あり"], ["solo", "1人席"], ["big", "100席以上"], ["late", "夜中も"]];
const AREAS = ["新宿", "渋谷", "池袋", "秋葉原", "町田", "横浜"];
const STEP = 4;
const chainOf = (r: FamiresFindRow) => r.n.split(" ")[0];

type Pick = { want: string; go: string; why: string; filter?: FamiresFilter; href: string };
type Glance = { name: string; cells?: [string, string, boolean][]; line?: string };

export default function FamiresGuide({ picks, glance, rows }: { picks: Pick[]; glance: Glance[]; rows: FamiresFindRow[] }) {
  const [q, setQ] = useState("");
  const [f, setF] = useState<FamiresFilter | null>(null);
  const [n, setN] = useState(STEP);
  const search = (v: string) => { setQ(v); setN(STEP); };
  const filter = (v: FamiresFilter | null) => { setF(v); setN(STEP); };
  const pick = (p: Pick) => {
    if (p.filter) return filter(p.filter);
    const e = document.querySelector(p.href);
    if (e instanceof HTMLDetailsElement) e.open = true;
  };
  const nq = norm(q).replace(/駅$/, "");
  // 店名が合う店を先に、次に最寄り駅、最後に区・市。同じ合い方なら、1つのチェーンに偏らないよう順番に出す
  const score = (r: FamiresFindRow) => (norm(r.n.split(" ").slice(1).join("")).startsWith(nq) ? 0 : norm(r.n).includes(nq) ? 1 : norm(r.k ?? "").includes(nq) ? 2 : norm(r.a).includes(nq) ? 3 : 9);
  const hits = nq ? rows.map((r) => [score(r), r] as const).filter(([s, r]) => s < 9 && (!f || r.f.includes(f))).map(([s, r], _, all) => [s, all.filter(([s2, r2]) => s2 === s && chainOf(r2) === chainOf(r)).findIndex(([, r2]) => r2 === r), r] as const).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([, , r]) => r) : [];
  return (
    <>
      <ul className="fam-picks" aria-label="使い方で選ぶ">
        {picks.map((p) => <li key={p.want}><a href={p.href} onClick={() => pick(p)}><small>{p.want}</small><b>{p.go}</b><span>{p.why}</span></a></li>)}
      </ul>

      <h2 className="ny-h">広さ・静かさ・電源を比べる</h2>
      <table className="fam-glance">
        <thead><tr><th scope="col">店</th>{["長居", "広さ", "静かさ", "電源"].map((k) => <th key={k} scope="col">{k}</th>)}</tr></thead>
        <tbody>
          {glance.map((c) => (
            <tr key={c.name}>
              <th scope="row">{c.name}</th>
              {c.cells?.map(([t, s, good], i) => <td key={i} className={good ? "good" : t === "案内なし" ? "none" : "ok"}>{t}{s && <small>{s}</small>}</td>)}
              {c.line && <td colSpan={4} className="line">{c.line}</td>}
            </tr>
          ))}
        </tbody>
      </table>

      <section id="find" className="fam-find" aria-label="店を探す">
        <h2 className="ny-h">近くの店を探す</h2>
        <input className="sbf-q" type="search" inputMode="search" placeholder="駅名・区・市（例：北千住）" value={q} onChange={(e) => search(e.target.value)} aria-label="駅名・区・市で探す" />
        <div className="fam-chips" role="group" aria-label="条件">
          {FILTERS.map(([k, l]) => <button key={k} type="button" aria-pressed={f === k} onClick={() => filter(f === k ? null : k)}>{l}</button>)}
        </div>
        {!nq && <p className="fam-areas">{f ? "どこで使う？" : "よく使う駅："}{AREAS.map((a) => <button key={a} type="button" onClick={() => search(a)}>{a}</button>)}</p>}
        {nq && (
          <div aria-live="polite">
            <p className="sbf-count">{hits.length > 0 ? <>「{q}」で <b>{hits.length}店</b></> : <>「{q}」で合う店は見つかりませんでした。{f ? "条件を外すか、" : ""}区・市の名前でも探せます。</>}</p>
            <ul className="fam-list">
              {hits.slice(0, n).map((r) => (
                <li key={r.u} data-ask-id={`famires-${r.u.split("/").pop()}`} data-ask-name={r.n} data-ask-q="open">
                  <div className="kmp-top"><a className="kmp-name" href={r.u} target="_blank" rel="noopener noreferrer">{r.n}</a><span className="kmp-hours num">{r.h}</span></div>
                  <p>{r.w ?? r.a}{r.t.map((t) => <i key={t} className={t === "電源は店で確認" ? "q" : ""}>{t}</i>)}</p>
                  {r.o && <p className="o">{r.o}</p>}
                </li>
              ))}
            </ul>
            {hits.length > n && <button type="button" className="fam-more" onClick={() => setN(n + 8)}>あと{hits.length - n}店を見る</button>}
          </div>
        )}
        <p className="fam-findnote">デニーズは1都3県、ガスト・ジョナサン・マクドナルドは東京の条件に合う店だけ。時間は平日。</p>
      </section>
    </>
  );
}

export function FamiresChains({ chains }: { chains: FamiresChain[] }) {
  return (
    <>
      <p className="fam-key"><i className="k1">公式</i>各社のサイト・発表<i className="k2">報道</i>広報が取材に答えたもの<i className="k3">要確認</i>公式を調べても出てこない</p>
      <ul className="fam-chains">
        {chains.map((c) => (
          <li key={c.name} className="fam-card">
            <details>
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
