"use client";

// 「マック 勉強」の記事の本体：答えの8マス → 条件を選んで公式の地図で探す → 3つそろう東京の店（畳む）。
// 店の全件は持たず、条件を入れた状態で公式の店舗検索を開く（?f=1,4 のように番号で指定。1=FREE WiFi 2=24時間 4=100席以上）。
import { useState } from "react";
import Link from "next/link";
import { track } from "@/lib/track";
import { OutboundTaps } from "./OutboundTaps";
import type { FamiresStoreRow } from "@/data/famiresStores";

const CONDS: [number, string, string][] = [[4, "席が多い", "100席以上"], [1, "Wi-Fi", "無料・60分"], [2, "夜中も", "24時間営業"]];

export default function MacStudy({ slug, rows, src, search, stores }: { slug: string; rows: [string, string, string][]; src: { label: string; url: string }[]; search: string; stores: FamiresStoreRow[] }) {
  const [on, setOn] = useState<number[]>([4, 1]);
  const href = on.length ? `${search}?f=${[...on].sort().join(",")}` : search;
  const areas = [...new Set(stores.map((s) => s[1]))];
  return (
    <>
      <OutboundTaps place={slug} part="work" />
      <section className="fam-one mac-one" aria-label="マックで勉強するときの早見表">
        <dl>{rows.map(([k, a, s]) => <div key={k}><dt>{k}</dt><dd><b className={/案内なし$|^店で確認$/.test(a) ? "q" : ""}>{a}</b><small>{s}</small></dd></div>)}</dl>
        <p className="fam-src">出典：{src.map((x) => <a key={x.url} href={x.url} data-out="source" data-out-link="mac" target="_blank" rel="noopener noreferrer">{x.label}</a>)}</p>
      </section>

      <section id="find" className="fam-find" aria-label="勉強しやすいマックを探す">
        <h2 className="ny-h">勉強しやすいマックを探す</h2>
        <div className="fam-tabs" role="group" aria-label="条件">
          {CONDS.map(([n, l, s]) => (
            <button key={n} type="button" aria-pressed={on.includes(n)} onClick={() => { setOn(on.includes(n) ? on.filter((x) => x !== n) : [...on, n]); track("chain_tap", { page: window.location.pathname.slice(0, 90), chain: "mac", action: `cond_${n}` }); }}><b>{l}</b><small>{s}</small></button>
          ))}
        </div>
        <a className="mac-go" href={href} data-out="official" data-out-link={`search_mac_${[...on].sort().join("-") || "all"}`} target="_blank" rel="noopener noreferrer">{on.length ? "この条件で" : ""}近くのマックを地図で見る ↗</a>
        <p className="fam-findnote">選んだ条件が入った状態で、公式の店舗検索が開きます。駅名を入れるか、現在地のボタンで近くの店が出ます。全国で使えます。</p>
        <details className="mac-list" onToggle={(e) => { if (e.currentTarget.open) track("chain_tap", { page: window.location.pathname.slice(0, 90), chain: "mac", action: "list" }); }}>
          <summary>3つそろう東京の{stores.length}店を見る</summary>
          <dl>{areas.map((a) => <div key={a}><dt>{a}</dt><dd>{stores.filter((s) => s[1] === a).map((s) => <a key={s[3]} href={s[3]} data-out="official" data-out-link="store" target="_blank" rel="noopener noreferrer">{s[0]}</a>)}</dd></div>)}</dl>
        </details>
        <p className="mac-other">ほかの店とも比べるなら：<Link href="/articles/famires-study-power-wifi/" onClick={() => track("next_click", { where: "article_body", from: slug, to: "famires-study-power-wifi", axis: "compare", pos: 1 })}>ガスト・サイゼリヤなど6つの比較 →</Link></p>
      </section>
    </>
  );
}
