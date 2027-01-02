"use client";

// 「ファミレス 勉強」の記事の本体。検索して来た人の導線：答え → 自分の店のボタン（押すと1枚の答え） → 近くの店を探す。
// 「マック 勉強」「ガスト 勉強」のようにチェーン名で来る人が多いので、ボタンを最初の画面に置く。押す前は比較表を出す。
// 店の一覧は最初から並べない。駅名を入れるか地名を押したときだけ、名前の合う順に4店ずつ出す。
import { useEffect, useRef, useState } from "react";
import { useDemandTrack } from "@/lib/demand";
import { track } from "@/lib/track";
import { NextLink } from "./NextTrack";
import { OutboundTaps } from "./OutboundTaps";
import type { FamiresChain } from "@/data/famiresArticle";
import type { FamiresFilter, FamiresFindRow } from "@/data/famiresFind";

const norm = (s: string) => s.normalize("NFKC").toLowerCase().replace(/[\sヶケが]/g, "");
const FILTERS: [FamiresFilter, string][] = [["power", "電源あり"], ["solo", "1人席"], ["big", "100席以上"], ["late", "夜中も"]];
const AREAS = ["新宿", "渋谷", "池袋", "秋葉原", "町田", "横浜"];
const STEP = 4;
const chainOf = (r: FamiresFindRow) => r.n.split(" ")[0];

type Glance = { name: string; cells?: [string, string, boolean][]; line?: string };

export default function FamiresGuide({ chains, glance, rows }: { chains: FamiresChain[]; glance: Glance[]; rows: FamiresFindRow[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [f, setF] = useState<FamiresFilter | null>(null);
  const [only, setOnly] = useState<string | null>(null);
  const [n, setN] = useState(STEP);
  const top = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  // #mac などで来たら、そのチェーンを開いておく
  useEffect(() => {
    const id = location.hash.slice(1);
    if (chains.some((c) => c.id === id)) setOpen(id);
  }, [chains]);
  const tap = (chain: string, action: string) => track("chain_tap", { page: window.location.pathname.slice(0, 90), chain, action });
  const show = (id: string | null) => {
    tap(id ?? "all", id ? "open" : "compare");
    setOpen(id);
    setOnly(chains.find((c) => c.id === id)?.find ?? null);
    setN(STEP);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const search = (v: string) => { setQ(v); setN(STEP); };
  const nq = norm(q).replace(/駅$/, "");
  // 店名が合う店を先に、次に最寄り駅、最後に区・市。同じ合い方なら、1つのチェーンに偏らないよう順番に出す
  const score = (r: FamiresFindRow) => (norm(r.n.split(" ").slice(1).join("")).startsWith(nq) ? 0 : norm(r.n).includes(nq) ? 1 : norm(r.k ?? "").includes(nq) ? 2 : norm(r.a).includes(nq) ? 3 : 9);
  const hits = nq ? rows.filter((r) => (!f || r.f.includes(f)) && (!only || chainOf(r) === only)).map((r) => [score(r), r] as const).filter(([s]) => s < 9).map(([s, r], _, all) => [s, all.filter(([s2, r2]) => s2 === s && chainOf(r2) === chainOf(r)).findIndex(([, r2]) => r2 === r), r] as const).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([, , r]) => r) : [];
  useDemandTrack("famires", nq ? { q: nq, f, chain: only ? chains.find((c) => c.find === only)?.id : "" } : {}, hits.length, rows.length);
  const onlyChain = chains.find((c) => c.find && c.find === only);
  return (
    <>
      <OutboundTaps place="famires-study-power-wifi" part="work" />
      <p className="fam-ask">行きたい店を押すと、電源・広さ・値段が出ます</p>
      <div ref={top} className="fam-tabs" role="group" aria-label="チェーンを選ぶ">
        {chains.map((c) => <button key={c.id} type="button" aria-pressed={open === c.id} aria-controls={c.id} onClick={() => show(open === c.id ? null : c.id)}><b>{c.short}</b><small>{c.tag}</small></button>)}
      </div>

      {chains.map((c) => (
        <section key={c.id} id={c.id} className="fam-one" hidden={open !== c.id}>
          <h2>{c.name}で勉強するなら</h2>
          <p className="v">{c.verdict}</p>
          <dl>{c.rows.map(([k, a, s]) => <div key={k}><dt>{k}</dt><dd><b className={/^(案内なし|店で確認|店ごとに違う)$/.test(a) ? "q" : ""}>{a}</b><small>{s}</small></dd></div>)}</dl>
          <div className="go">
            {c.find
              ? <button type="button" className="main" onClick={() => { tap(c.id, "find"); setOnly(c.find!); input.current?.scrollIntoView({ behavior: "smooth", block: "center" }); input.current?.focus({ preventScroll: true }); }}>近くの{c.short}を探す</button>
              : <a className="main" href={c.shop} data-out="official" data-out-link={`search_${c.id}`} target="_blank" rel="noopener noreferrer">公式で近くの{c.short}を探す ↗</a>}
            <button type="button" onClick={() => show(null)}>6つを比べる</button>
          </div>
          {c.more && <p className="fam-moreart"><NextLink href={`/articles/${c.more.slug}/`} where="article_body" from="famires-study-power-wifi" axis="chain" pos={1}>{c.short}をもっと詳しく：{c.more.label} →</NextLink></p>}
          <p className="fam-src">出典：{c.src.map((x) => <a key={x.url} href={x.url} data-out="source" data-out-link={c.id} target="_blank" rel="noopener noreferrer">{x.label}</a>)}</p>
        </section>
      ))}

      <section hidden={open !== null}>
        <h2 className="ny-h">6つを比べる</h2>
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
      </section>

      <section id="find" className="fam-find" aria-label="店を探す">
        <h2 className="ny-h">近くの{onlyChain ? onlyChain.short : "店"}を探す</h2>
        <input ref={input} className="sbf-q" type="search" inputMode="search" placeholder="駅名・区・市（例：北千住）" value={q} onChange={(e) => search(e.target.value)} aria-label="駅名・区・市で探す" />
        <div className="fam-chips" role="group" aria-label="条件">
          {onlyChain
            ? <button type="button" aria-pressed="true" onClick={() => { setOnly(null); setN(STEP); }}>{onlyChain.short}だけ ×</button>
            : FILTERS.map(([k, l]) => <button key={k} type="button" aria-pressed={f === k} onClick={() => { setF(f === k ? null : k); setN(STEP); }}>{l}</button>)}
        </div>
        {!nq && <p className="fam-areas">よく使う駅：{AREAS.map((a) => <button key={a} type="button" onClick={() => search(a)}>{a}</button>)}</p>}
        {nq && (
          <div aria-live="polite">
            <p className="sbf-count">{hits.length > 0 ? <>「{q}」で <b>{hits.length}店</b></> : <>「{q}」で条件に合う店は、ここには載っていません。</>}</p>
            <ul className="fam-list">
              {hits.slice(0, n).map((r) => (
                <li key={r.u} data-ask-id={`famires-${r.u.split("/").pop()}`} data-ask-name={r.n} data-ask-q="open">
                  <div className="kmp-top"><a className="kmp-name" href={r.u} data-out="official" data-out-link="store" target="_blank" rel="noopener noreferrer">{r.n}</a><span className="kmp-hours num">{r.h}</span></div>
                  <p>{r.w ?? r.a}{r.t.map((t) => <i key={t} className={t === "電源は店で確認" ? "q" : ""}>{t}</i>)}</p>
                  {r.o && <p className="o">{r.o}</p>}
                </li>
              ))}
            </ul>
            {hits.length > n && <button type="button" className="fam-more" onClick={() => setN(n + 8)}>あと{hits.length - n}店を見る</button>}
            {hits.length === 0 && !onlyChain && (only || f) && <button type="button" className="fam-more" onClick={() => { setOnly(null); setF(null); }}>条件を外して探す</button>}
            {hits.length === 0 && onlyChain && <button type="button" className="fam-more" onClick={() => setOnly(null)}>ほかのチェーンも入れて探す</button>}
          </div>
        )}
        <p className="fam-findnote">
          {onlyChain && onlyChain.id !== "dennys"
            ? <>ここに出るのは、東京の{onlyChain.id === "mac" ? "100席以上・Wi-Fi・24時間がそろう店" : "カウンター席がある店と、朝5時まで開いている店"}だけ。<a href={onlyChain.shop} data-out="official" data-out-link={`search_${onlyChain.id}`} target="_blank" rel="noopener noreferrer">ほかの{onlyChain.short}は公式で探す ↗</a></>
            : "デニーズは1都3県の全店。ガスト・ジョナサン・マックは、東京の席や時間の条件に合う店だけ。時間は平日。"}
        </p>
      </section>
    </>
  );
}
