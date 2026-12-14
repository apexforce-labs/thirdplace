"use client";

import { memo, useState } from "react";
import { ArticleMap } from "./ArticleMap";

/** 表の1行。サーバー側で店舗データから作って渡す（公式に書かれていることだけ） */
export type TableRow = {
  id: string;
  name: string;
  station: string;
  stationName: string;
  access: string;
  hours?: string;
  hoursMore: boolean;
  seats?: number;
  power: "yes" | "some" | "no" | "unknown";
  wifi: "yes" | "some" | "no" | "unknown";
  dog?: { where: "inside" | "terrace" | "ask"; menu: boolean; parking: boolean; whereNote: string; parkingText: string };
  lat: number;
  lng: number;
  /** お店の紹介（店舗データの note。公式情報の範囲で書いたもの） */
  note: string;
  /** 定休日（公式に書かれていれば） */
  closed?: string;
  /** 営業時間の全文 */
  hoursFull: string;
  pick?: { label: string; why: string };
  photo: boolean;
};
export type TableGroup = { h?: string; rows: TableRow[] };

const SHOW = 8;
const SHOW_DOG = 12;
const ic = { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
const Ico = {
  clock: <svg {...ic}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>,
  seat: <svg {...ic}><path d="M7 4v8h10M5 12h14M7 12v8M17 12v8" /></svg>,
  park: <svg {...ic}><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M9 17V7h4a3 3 0 0 1 0 6H9" /></svg>,
  food: <svg {...ic}><path d="M4 12h16a8 8 0 0 1-16 0z" /><path d="M9 8c0-2 1.5-2 1.5-4M14 8c0-2 1.5-2 1.5-4" /></svg>,
  pin: <svg {...ic}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.3" /></svg>,
};
const DOG_SHORT = { inside: "店内", terrace: "テラス", ask: "要確認" } as const;

function Dot({ level }: { level: TableRow["power"] }) {
  if (level === "yes") return <span className="at-dot at-yes" role="img" aria-label="あり">●</span>;
  if (level === "some") return <span className="at-dot at-some" role="img" aria-label="一部">一部</span>;
  if (level === "no") return <span className="at-dot at-no" role="img" aria-label="なし">×</span>;
  return <span className="at-dot at-unk" role="img" aria-label="記載なし">—</span>;
}

/**
 * 記事の冒頭に置く「ひと目表」。全店を1行ずつ、電源・Wi-Fi・席数・営業時間（犬の記事は犬の場所・犬ごはん・駐車場）で比べる。
 * 駅のチップで絞れる。結論カード・駅の早見表・店カードの3回くり返しをこの表1つにまとめている。
 */
export function ArticleTable({ groups, mode }: { groups: TableGroup[]; mode: "work" | "dog" }) {
  const all = groups.flatMap((g) => g.rows);
  const stations = [...new Map(all.map((r) => [r.station, r.stationName])).entries()].map(([slug, name]) => ({
    slug, name, n: new Set(all.filter((r) => r.station === slug).map((r) => r.id)).size,
  }));
  const total = new Set(all.map((r) => r.id)).size;
  const [st, setSt] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const hasSeats = all.some((r) => r.seats !== undefined);
  // 犬の記事で全店が同じ（全店テラスのみなど）なら、行ごとには出さず表の上に一度だけ書く
  const wheres = new Set(all.map((r) => r.dog?.where));
  const sameWhere = mode === "dog" && wheres.size === 1 ? all[0]?.dog?.where : undefined;
  // 「あと◯店」で畳む行を先に決める（すべて表示のときだけ、上からSHOW店まで出す）
  let count = 0;
  const visible = groups.map((g) => g.rows.filter((r) => !st || r.station === st).map((r) => {
    count += 1;
    return { r, over: !st && !open && count > (mode === "dog" ? SHOW_DOG : SHOW) };
  }));
  const hidden = visible.flat().filter((x) => x.over).length;
  // 地図のピンと一覧で同じ番号を使う（表に出る順）
  const numOf = new Map<string, number>();
  for (const r of all) if (!numOf.has(r.id)) numOf.set(r.id, numOf.size + 1);
  const points = mode === "dog" ? [...numOf.entries()].map(([id, n]) => {
    const r = all.find((x) => x.id === id)!;
    return { id, n, name: r.name, lat: r.lat, lng: r.lng, pick: !!r.pick };
  }) : [];
  const seen = new Set<string>();

  return (
    <section className={`at${mode === "dog" ? " at-ed" : ""}`} aria-label="お店の一覧">
      {mode === "dog" && <ArticleMapMemo points={points} />}
      {mode !== "dog" && stations.length > 1 && (
        <div className="at-chips" role="group" aria-label="駅でしぼる">
          <button type="button" className={`at-chip${st === null ? " on" : ""}`} aria-pressed={st === null} onClick={() => setSt(null)}>すべて <span className="num">{total}</span></button>
          {stations.map((s) => (
            <button key={s.slug} type="button" className={`at-chip${st === s.slug ? " on" : ""}`} aria-pressed={st === s.slug} onClick={() => setSt(s.slug)}>
              {s.name} <span className="num">{s.n}</span>
            </button>
          ))}
        </div>
      )}
      {groups.map((g, gi) => {
        const rows = visible[gi];
        if (rows.length === 0) return null;
        const allOver = rows.every((x) => x.over);
        return (
          <div key={gi} className={`at-group${allOver ? " at-more" : ""}`}>
            {g.h && groups.length > 1 && <h2 className="at-h">{g.h}</h2>}
            {mode === "dog" ? (
              <ol className="ed">
                {rows.map(({ r, over }) => {
                  const first = !seen.has(r.id);
                  seen.add(r.id);
                  const n = numOf.get(r.id)!;
                  return (
                    <li key={r.id} id={first ? `listing-${r.id}` : undefined} className={`ed-item${r.pick ? " ed-pick" : ""}${over ? " at-more" : ""}`}>
                      <span className="ed-no" aria-hidden>{n}</span>
                      <div className="ed-body">
                        <a href={`/place/${r.id}/`} className="ed-name">{r.name}</a>
                        {r.pick && <span className="ed-label">{r.pick.label}</span>}
                        <span className="ed-loc">{Ico.pin}{r.access}</span>
                        <p className="ed-note">{r.note}</p>
                        <ul className="ed-icons">
                          <li>{Ico.clock}{r.hours ?? "—"}{r.hoursMore && <small>ほか</small>}</li>
                          {r.seats !== undefined && <li>{Ico.seat}{r.seats}席</li>}
                          <li className={r.dog?.parking ? "" : "off"}>{Ico.park}駐車場</li>
                          <li className={r.dog?.menu ? "" : "off"}>{Ico.food}犬ごはん</li>
                        </ul>
                        <dl className="ed-dl">
                          {r.dog && <div><dt>犬と座れる席</dt><dd>{!sameWhere && <span className={`at-dog at-dog-${r.dog.where}`}>{DOG_SHORT[r.dog.where]}</span>}{r.dog.whereNote}</dd></div>}
                          <div><dt>営業時間</dt><dd>{r.hoursFull}{r.closed ? `（定休日：${r.closed}）` : ""}</dd></div>
                          {r.dog && <div><dt>駐車場</dt><dd>{r.dog.parkingText}</dd></div>}
                        </dl>
                        {r.pick && <p className="ed-why"><b>ここを選んだ理由</b>{r.pick.why}</p>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            ) : (
            <table>
              <thead>
                <tr><th scope="col">お店</th><th scope="col">電源</th><th scope="col">Wi-Fi</th>{hasSeats && <th scope="col">席</th>}<th scope="col">営業</th></tr>
              </thead>
              <tbody>
                {rows.map(({ r, over }) => {
                  const first = !seen.has(r.id);
                  seen.add(r.id);
                  return (
                    <tr key={r.id} id={first ? `listing-${r.id}` : undefined} className={`${r.pick ? "at-pick" : ""}${over ? " at-more" : ""}`}>
                      <th scope="row">
                        {r.pick && <span className="at-label">{r.pick.label}</span>}
                        <a href={`/place/${r.id}/`} className="at-name">{r.name}</a>
                        <span className="at-sub">{r.access}</span>
                        {r.pick && <span className="at-why">{r.pick.why}</span>}
                      </th>
                      <td><Dot level={r.power} /></td>
                      <td><Dot level={r.wifi} /></td>
                      {hasSeats && <td className="num">{r.seats ?? <span className="at-unk">—</span>}</td>}
                      <td className="at-hours num">{r.hours ?? "—"}{r.hoursMore && <small>ほか</small>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            )}
          </div>
        );
      })}
      {hidden > 0 && (
        <button type="button" className="at-open" onClick={() => setOpen(true)}>あと{hidden}店を表示</button>
      )}
      <p className="at-legend">
        {mode === "dog"
          ? `${sameWhere ? `${total}店とも${sameWhere === "inside" ? "犬と店内OK" : sameWhere === "terrace" ? "犬はテラス席のみ" : "犬連れは事前に確認"}。` : ""}犬ごはん・駐車場は、お店の公式サイトや予約サイトに書かれている店だけに表示`
          : "●＝公式ページに記載あり　—＝記載なし（店で確認）"}
        。営業時間は代表的な時間帯{mode === "dog" ? "" : "で、曜日で変わる店は「ほか」"}。店名を押すと詳しい情報へ。
      </p>
    </section>
  );
}

/** 地図は points が変わらない限り作り直さない */
const ArticleMapMemo = memo(ArticleMap, (a, b) => a.points.map((p) => p.id).join() === b.points.map((p) => p.id).join());
