"use client";

// 年末年始の営業を、日付を選んで店名・駅名で探す部品（元日に開いているカフェの記事）。
// 行は記事のデータから作って渡す。全店の時間は最初のHTMLに入る。
import { useEffect, useState } from "react";

export type NyDayRow = { id: string; name: string; station: string; href: string; summary: string; v: (string | null | undefined)[] };

const DAYS = [
  { label: "12/31", long: "大晦日", date: "2026-12-31" },
  { label: "1/1", long: "元日", date: "2027-01-01" },
  { label: "1/2", long: "1/2", date: "2027-01-02" },
  { label: "1/3", long: "1/3", date: "2027-01-03" },
];
const fmt = (v: string) => v.replace(/:00/g, "").replace(/[\u2013-]/, "〜");
const norm = (s: string) => s.normalize("NFKC").toLowerCase().replace(/\s/g, "");

export default function NyDayFinder({ rows, checked, note, placeholder }: { rows: NyDayRow[]; checked: string; note?: string; placeholder?: string }) {
  const [q, setQ] = useState("");
  const [day, setDay] = useState(1);
  const [openOnly, setOpenOnly] = useState(false);
  useEffect(() => {
    const now = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
    const i = DAYS.findIndex((d) => d.date === now);
    if (i >= 0) setDay(i);
    // ほかのページから「?q=新宿」で来たら、その駅で絞った状態で開く
    const q0 = new URLSearchParams(window.location.search).get("q");
    if (q0) setQ(q0.slice(0, 20));
  }, []);
  const nq = norm(q);
  const hasNone = rows.some((r) => r.v.some((x) => x === undefined));
  const list = rows
    .filter((r) => (!nq || norm(r.name + r.station).includes(nq)) && (!openOnly || !!r.v[day]))
    .sort((a, b) => (a.v[day] ? 0 : a.v[day] === undefined ? 1 : 2) - (b.v[day] ? 0 : b.v[day] === undefined ? 1 : 2));
  const label = DAYS[day].long;
  return (
    <section className="sbf" id="finder" aria-label="年末年始に開いている店を日付で探す">
      <div className="sbf-ctrl">
        <input className="sbf-q" type="search" inputMode="search" placeholder={placeholder ?? "店名・駅名で探す（例：新宿）"} value={q} onChange={(e) => setQ(e.target.value)} aria-label="店名・駅名で探す" />
        <div className="sbf-day" role="group" aria-label="日付">
          {DAYS.map((d, i) => (
            <button key={d.date} type="button" aria-pressed={day === i} onClick={() => setDay(i)}>
              {d.label}
              <small>{d.long === d.label ? "" : d.long}</small>
            </button>
          ))}
        </div>
        <label className="sbf-only">
          <input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} />
          {label}に開いている店だけ
        </label>
        <p className="sbf-legend">
          <span className="sbf-h on">8〜21</span>＝営業時間 <span className="sbf-h off">休み</span>＝休業{hasNone && <> <span className="sbf-h none">案内なし</span>＝その日の案内が公式に出ていない</>}。{note ?? `${checked}までに各店の公式の案内で確認`}
        </p>
      </div>
      <p className="sbf-count">{label}に開く<b>{list.filter((r) => r.v[day]).length}店</b>／{list.length}店</p>
      <ul className="sbf-list">
        {list.map((r) => (
          <li key={r.id} className="sbf-row">
            <div className="sbf-main">
              {r.href ? <a className="sbf-name" href={r.href}>{r.name}{r.station && <small className="sbf-st">{r.station}</small>}</a> : <span className="sbf-name">{r.name}{r.station && <small className="sbf-st">{r.station}</small>}</span>}
              {r.v[day] === null ? <span className="sbf-h off">休み</span> : r.v[day] === undefined ? <span className="sbf-h none">案内なし</span> : <span className="sbf-h on">{fmt(r.v[day] as string)}</span>}
            </div>
            <p className="sbf-sum">{r.summary}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
