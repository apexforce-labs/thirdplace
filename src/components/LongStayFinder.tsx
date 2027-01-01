"use client";

// 時間制限なしで長居できる作業場所を、公式のルールの種類（ドリンク1杯で制限なし／長居歓迎／時間で払う／混雑時だけ制限）で見せる部品。
// 全部のカードを最初のHTMLに入れておき、種類と時間帯の絞り込みはブラウザ側で行う。
import Link from "next/link";
import { useEffect, useState } from "react";
import { LS_CHECKED, longStays, type LongStayGroup, type LongStayRow } from "@/data/longStay";

const GROUPS: { key: LongStayGroup; label: string; sub: string }[] = [
  { key: "free", label: "ドリンク1杯で時間制限なし", sub: "公式に「席の時間制限なし」と書いている" },
  { key: "welcome", label: "長居歓迎のカフェ", sub: "公式に「長時間OK・長居歓迎」と書いている" },
  { key: "paid", label: "時間で払う（1日の上限あり）", sub: "通話OK・ドリンク込みの有料スペース" },
  { key: "busy", label: "混雑時だけ時間制", sub: "空いていればゆっくりできる" },
];

/** 日本時間のいま：曜日（0＝日）・0時からの分・月日（MMDD） */
type Now = { dow: number; min: number; md: number };
function jstNow(): Now {
  const d = new Date(Date.now() + 9 * 3600 * 1000);
  return { dow: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes(), md: (d.getUTCMonth() + 1) * 100 + d.getUTCDate() };
}
/** 営業時間内なら true、時間外なら false、毎日同じでない・年末年始の休みがある店は null（判断しない） */
export function openNow(r: LongStayRow, n: Now): boolean | null {
  if (!r.t) return null;
  if ((n.md >= 1229 || n.md <= 103) && /年末年始|12\/30/.test(r.hours)) return null;
  const [o, c] = r.t;
  const today = !r.off?.includes(n.dow) && n.min >= o && n.min < c;
  const yest = (n.dow + 6) % 7;
  const fromYesterday = c > 1440 && !r.off?.includes(yest) && n.min < c - 1440;
  return today || fromYesterday;
}
const mapHref = (r: LongStayRow) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${r.name.replace(/（.*?）/g, "")} ${r.addr}`)}`;

function Card({ r, work, now }: { r: LongStayRow; work: Record<string, string>; now: Now | null }) {
  const ext = r.url.startsWith("http");
  const open = now ? openNow(r, now) : null;
  return (
    <li id={`ls-${r.id}`} className="slf-card">
      <div className="slf-head">
        <span className="slf-area">{r.area}</span>
        {open !== null && <span className={open ? "lsf-open" : "lsf-closed"}>{open ? "いま営業時間内" : "いまは時間外"}</span>}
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
        {r.addr && <a className="lsf-map" href={mapHref(r)} target="_blank" rel="noopener noreferrer">地図で行き方 ↗</a>}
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
  const [openOnly, setOpenOnly] = useState(false);
  const [now, setNow] = useState<Now | null>(null);
  useEffect(() => {
    setNow(jstNow());
    const id = setInterval(() => setNow(jstNow()), 60_000);
    return () => clearInterval(id);
  }, []);
  const rows = longStays.filter((r) => (!late || r.late) && (!early || r.early) && (!openOnly || (now && openNow(r, now))));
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
          <label className="slf-only"><input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} />いま営業時間内</label>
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
            <ul className="slf-list">{rs.map((r) => <Card key={r.id} r={r} work={work} now={now} />)}</ul>
          </div>
        );
      })}
      {!rows.length && <p className="slf-count">条件に合う場所がありません。チェックを外してください。</p>}
      <p className="slf-legend">{LS_CHECKED.slice(5).replace("-", "/")}に各店の公式サイトで確認。席の時間のルールは公式に書かれているものだけを載せています。「いま営業時間内」は公式の営業時間から出した目安で、臨時休業や満席はわかりません。店名から公式ページへ。</p>
    </section>
  );
}
