"use client";

// 時間制限なしで長居できる作業場所を、公式のルールの種類（ドリンク1杯で制限なし／長居歓迎／時間で払う／混雑時だけ制限）で見せる部品。
// 全部のカードを最初のHTMLに入れておき、種類と時間帯の絞り込みはブラウザ側で行う。
import Link from "next/link";
import { useState } from "react";
import { LS_CHECKED, longStays, type LongStayGroup, type LongStayRow } from "@/data/longStay";

const GROUPS: { key: LongStayGroup; label: string; sub: string }[] = [
  { key: "free", label: "ドリンク1杯で時間制限なし", sub: "公式に「席の時間制限なし」と書いている" },
  { key: "welcome", label: "長居歓迎のカフェ", sub: "公式に「長時間OK・長居歓迎」と書いている" },
  { key: "paid", label: "時間で払う（1日の上限あり）", sub: "通話OK・ドリンク込みの有料スペース" },
  { key: "busy", label: "混雑時だけ時間制", sub: "空いていればゆっくりできる" },
];

function Card({ r, work }: { r: LongStayRow; work: Record<string, string> }) {
  const ext = r.url.startsWith("http");
  return (
    <li id={`ls-${r.id}`} className="slf-card">
      <div className="slf-head">
        <span className="slf-area">{r.area}</span>
        {ext ? <a className="slf-name" href={r.url} target="_blank" rel="noopener noreferrer">{r.name}</a> : <Link className="slf-name" href={r.url}>{r.name}</Link>}
      </div>
      <p className="slf-access">{r.access}</p>
      <dl className="lsf-nums">
        <div><dt>電源</dt><dd>{r.power}</dd></div>
        <div><dt>Wi-Fi</dt><dd>{r.wifi}</dd></div>
        <div><dt>席数</dt><dd>{r.seats}</dd></div>
        <div><dt>営業時間</dt><dd>{r.hours}</dd></div>
      </dl>
      <p className="lsf-rule"><b>{r.price}</b>{r.rule}</p>
      <p className="lsf-call">{r.call}</p>
      <p className="slf-near">
        {r.place && <Link href={`/place/${r.place}/`}>お店のページ →</Link>}
        {r.near && work[r.near] && <Link href={`/work/${r.near}/`}>満席のときは：{work[r.near]}の作業カフェ →</Link>}
        {!ext && <Link href={r.url}>店ごとに比べる →</Link>}
      </p>
    </li>
  );
}

export default function LongStayFinder({ work }: { work: Record<string, string> }) {
  const [group, setGroup] = useState<LongStayGroup | "">("");
  const [late, setLate] = useState(false);
  const [early, setEarly] = useState(false);
  const rows = longStays.filter((r) => (!late || r.late) && (!early || r.early));
  const shown = GROUPS.filter((g) => !group || g.key === group);
  return (
    <section className="slf lsf" aria-label="時間制限なしで長居できる場所">
      <div className="slf-ctrl">
        <div className="slf-groups" role="group" aria-label="ルールの種類">
          <button type="button" aria-pressed={!group} onClick={() => setGroup("")}>すべて<small>{rows.length}</small></button>
          {GROUPS.map((g) => (
            <button key={g.key} type="button" aria-pressed={group === g.key} onClick={() => setGroup(g.key)}>
              {g.label}<small>{rows.filter((r) => r.group === g.key).length}</small>
            </button>
          ))}
        </div>
        <div className="slf-opts">
          <label className="slf-only"><input type="checkbox" checked={early} onChange={(e) => setEarly(e.target.checked)} />朝6時台までに開く</label>
          <label className="slf-only"><input type="checkbox" checked={late} onChange={(e) => setLate(e.target.checked)} />23時以降も開いている</label>
        </div>
      </div>
      {shown.map((g) => {
        const rs = rows.filter((r) => r.group === g.key);
        if (!rs.length) return null;
        return (
          <div key={g.key} className="lsf-group">
            <h2 className="lsf-h">{g.label}<small>{g.sub}・{rs.length}件</small></h2>
            <ul className="slf-list">{rs.map((r) => <Card key={r.id} r={r} work={work} />)}</ul>
          </div>
        );
      })}
      {!rows.length && <p className="slf-count">条件に合う場所がありません。チェックを外してください。</p>}
      <p className="slf-legend">{LS_CHECKED.slice(5).replace("-", "/")}に各店の公式サイトで確認。席の時間のルールは公式に書かれているものだけを載せています。店名から公式ページへ。</p>
    </section>
  );
}
