"use client";

import { memo, useMemo, useState } from "react";
import { ArticleMap } from "./ArticleMap";
import { DogWelcomePaws } from "./DogWhere";
import type { TableGroup, TableRow } from "./ArticleTable";
import "./finder.css";
import { OwnerVisit } from "./OwnerVisit";
import { ownerVisitOf } from "@/data/ownerVisits";
import { useDemandTrack } from "@/lib/demand";
import { GapAsk, GapResult, useVisitTotals } from "./GapAsk";
import { ZeroWant } from "./ZeroWant";
import { FavoriteStar } from "./Favorites";
import { ShopConfirmedBadge } from "./ShopConfirmed";

/*
  記事の店一覧（最初の画面から候補が見える形）。
  ・上に「まず候補」3店（目的別のおすすめ、なければ一覧の上から）
  ・その下に条件ボタンと駅名・店名の検索。押すと、その下の全店の一覧がその場で絞られる
  ・地図はボタンで開く（番号は一覧と同じ）
  一覧はページの中にすべて書き出すので、検索やAIにも全店が読める
*/

const ic = { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
const Ico = {
  clock: <svg {...ic}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>,
  seat: <svg {...ic}><path d="M7 4v8h10M5 12h14M7 12v8M17 12v8" /></svg>,
  power: <svg {...ic}><path d="M9 3v5M15 3v5" /><path d="M6 8h12v3a6 6 0 0 1-12 0z" /><path d="M12 17v4" /></svg>,
  wifi: <svg {...ic}><path d="M2.5 9a14 14 0 0 1 19 0" /><path d="M5.5 12.5a9.5 9.5 0 0 1 13 0" /><path d="M8.7 16a5 5 0 0 1 6.6 0" /><circle cx="12" cy="19.3" r="1.2" fill="currentColor" /></svg>,
  park: <svg {...ic}><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M9 17V7h4a3 3 0 0 1 0 6H9" /></svg>,
  food: <svg {...ic}><path d="M4 12h16a8 8 0 0 1-16 0z" /><path d="M9 8c0-2 1.5-2 1.5-4M14 8c0-2 1.5-2 1.5-4" /></svg>,
  pin: <svg {...ic}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.3" /></svg>,
  search: <svg {...ic}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>,
};

const toMin = (t?: string) => {
  const m = t?.match(/(\d{1,2}):(\d{2})/);
  return m ? Number(m[1]) * 60 + Number(m[2]) : undefined;
};
const openOf = (r: TableRow) => toMin(r.hours?.split(/[–-]/)[0]);
const closeOf = (r: TableRow) => {
  const c = toMin(r.hours?.split(/[–-]/)[1]);
  const o = openOf(r);
  return c !== undefined && o !== undefined && c <= o ? c + 24 * 60 : c;
};
const powered = (r: TableRow) => r.power === "yes" || r.power === "some";
const norm = (s: string) => s.normalize("NFKC").toLowerCase().replace(/\s/g, "");

type Filter = { key: string; label: string; test: (r: TableRow) => boolean };

function filtersFor(rows: TableRow[], mode: "work" | "dog"): Filter[] {
  const f: Filter[] = mode === "dog"
    ? [
        { key: "inside", label: "店内OK", test: (r) => r.dog?.where === "inside" },
        { key: "terrace", label: "テラス席", test: (r) => r.dog?.where === "terrace" },
        { key: "parking", label: "駐車場あり", test: (r) => !!r.dog?.parking },
        { key: "menu", label: "犬ごはん", test: (r) => !!r.dog?.menu },
      ]
    : [
        { key: "power", label: "電源あり", test: powered },
        { key: "wifi", label: "Wi-Fiあり", test: (r) => r.wifi === "yes" || r.wifi === "some" },
        { key: "early", label: "朝7時前から", test: (r) => (openOf(r) ?? 999) < 7 * 60 },
        { key: "late", label: "22時以降も", test: (r) => (closeOf(r) ?? 0) > 22 * 60 },
        { key: "big", label: "100席以上", test: (r) => (r.seats ?? 0) >= 100 },
      ];
  // 全店に当てはまる・1店もない条件は、押しても変わらないので出さない
  return f.filter((x) => {
    const n = rows.filter(x.test).length;
    return n > 0 && n < rows.length;
  });
}

export function ArticleFinder({ groups, mode, picks, plain = false }: { groups: TableGroup[]; mode: "work" | "dog"; picks: number; plain?: boolean }) {
  const rows = useMemo(() => [...new Map(groups.flatMap((g) => g.rows).map((r) => [r.id, r])).values()], [groups]);
  const filters = useMemo(() => filtersFor(rows, mode), [rows, mode]);
  const stations = useMemo(() => [...new Set(rows.map((r) => r.stationName).filter(Boolean))], [rows]);
  const [on, setOn] = useState<string[]>([]);
  const [st, setSt] = useState<string>("");
  const [q, setQ] = useState("");
  const [map, setMap] = useState(false);
  const numOf = useMemo(() => new Map(rows.map((r, i) => [r.id, i + 1])), [rows]);
  // まず候補：目的別のおすすめ（なければ上から3店）
  const top = rows.filter((r) => r.pick).slice(0, 3);
  // 6店以下なら、一覧そのものが候補なので分けて出さない。記事に専用の検索がある（plain）ときも出さない
  const cands = plain || rows.length <= 6 ? [] : top.length >= 2 ? top : rows.slice(0, Math.min(3, picks || 3));
  const shown = rows.filter((r) =>
    on.every((k) => filters.find((f) => f.key === k)?.test(r) ?? true)
    && (!st || r.stationName === st)
    && (!q || norm(r.name + r.stationName + r.access).includes(norm(q))),
  );
  // 行った人の回答（公式に書かれていないことだけ聞く）。記事の店の件数を1回だけ読む
  const visits = useVisitTotals(useMemo(() => rows.map((r) => r.id), [rows]));
  const gapOf = (r: TableRow): "outlet" | "dog" | null => (mode === "dog" ? (r.dog?.where === "ask" ? "dog" : null) : r.power === "unknown" ? "outlet" : null);
  // 探された条件（店・企業向けの指標）。条件ボタン・駅・検索語
  const demand = useDemandTrack(mode === "dog" ? "article_dog" : "article_work", { c: [...on].sort().join("+"), st, q: q.trim() }, shown.length, rows.length);
  const summary = [st, ...on.map((k) => filters.find((f) => f.key === k)?.label), q.trim()].filter(Boolean).join("・");
  const points = shown.map((r) => ({ id: r.id, n: numOf.get(r.id)!, name: r.name, lat: r.lat, lng: r.lng, pick: !!r.pick }));
  const toggle = (k: string) => setOn((xs) => (xs.includes(k) ? xs.filter((x) => x !== k) : [...xs, k]));
  const icons = (r: TableRow) => (
    <ul className="af-icons">
      <li>{Ico.clock}{r.hours ?? "—"}{r.hoursMore && <small>ほか</small>}</li>
      {r.seats !== undefined && <li>{Ico.seat}{r.seats}席</li>}
      {mode === "dog" && r.dog ? (
        <>
          <li className="ed-welcome"><span className={`af-dog is-${r.dog.where}`}>{r.dog.where === "inside" ? "店内OK" : r.dog.where === "terrace" ? "テラス" : "要確認"}</span>{r.dog.where !== "ask" && <DogWelcomePaws dog={r.dog} />}</li>
          {r.dog.parking && <li>{Ico.park}駐車場</li>}
          {r.dog.menu && <li>{Ico.food}犬ごはん</li>}
        </>
      ) : (
        <>
          <li className={powered(r) ? "" : "off"}>{Ico.power}電源{r.power === "some" ? "（一部）" : ""}{!powered(r) && <span className="visually-hidden">（記載なし）</span>}</li>
          <li className={r.wifi === "yes" || r.wifi === "some" ? "" : "off"}>{Ico.wifi}Wi-Fi{!(r.wifi === "yes" || r.wifi === "some") && <span className="visually-hidden">（記載なし）</span>}</li>
        </>
      )}
    </ul>
  );
  const line = (r: TableRow) => r.pick?.why ?? (r.fit ? `向いている人：${r.fit}` : r.note?.split("。")[0] ? `${r.note.split("。")[0]}。` : "");

  return (
    <section id="shops" className="af" aria-label="お店の一覧">
      {cands.length > 0 && (
        <div className="af-cands">
          <p className="af-h">まず候補はこの{cands.length}店</p>
          <ol>
            {cands.map((r) => (
              <li key={r.id}>
                <a href={`/place/${r.id}/`} className="af-cand">
                  {r.pick && <span className="af-label">{r.pick.label}</span>}
                  <b>{r.name}</b>
                  <span className="af-acc">{Ico.pin}{r.access}</span>
                  {icons(r)}
                </a>
              </li>
            ))}
          </ol>
        </div>
      )}
      {!plain && <div className="af-bar" role="search">
        <p className="af-h">条件を足して、{rows.length}店から探す</p>
        {(stations.length > 2 || rows.length > 6) && (
          <label className="af-q">{Ico.search}<input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={stations.length > 1 ? "駅名・店名で探す（例：新宿）" : "店名で探す"} aria-label="駅名・店名で探す" /></label>
        )}
        <div className="af-chips">
          {filters.map((f) => (
            <button key={f.key} type="button" aria-pressed={on.includes(f.key)} onClick={() => toggle(f.key)}>{f.label}<small>{rows.filter(f.test).length}</small></button>
          ))}
        </div>
        {stations.length > 2 && stations.length <= 14 && (
          <div className="af-chips af-st">
            {stations.map((s) => (
              <button key={s} type="button" aria-pressed={st === s} onClick={() => setSt(st === s ? "" : s)}>{s}<small>{rows.filter((r) => r.stationName === s).length}</small></button>
            ))}
          </div>
        )}
      </div>}
      <div className="af-head">
        <span><b className="num">{shown.length}</b>店{shown.length < rows.length && <button type="button" onClick={() => { setOn([]); setSt(""); setQ(""); }}>条件を外す</button>}</span>
        <button type="button" className="af-mapbtn" aria-expanded={map} onClick={() => setMap((m) => !m)}>{map ? "地図を閉じる" : "地図で見る"}</button>
      </div>
      {map && <MapMemo points={points} />}
      <ol className="af-list">
        {rows.map((r) => (
          <li key={r.id} id={`listing-${r.id}`} hidden={!shown.includes(r)} className="af-row">
            <span className="af-no num" aria-hidden>{numOf.get(r.id)}</span>
            <div>
              {r.pick && <span className="af-label">{r.pick.label}</span>}
              <h3 className="af-name"><a href={`/place/${r.id}/`}>{r.name}</a><FavoriteStar id={r.id} name={r.fullName ?? r.name} station={r.station} stationName={r.stationName} hours={r.hoursFull} /></h3>
              {r.shopOk && <ShopConfirmedBadge at={r.shopOk} small />}
              <span className="af-acc">{Ico.pin}{r.access}</span>
              {line(r) && <p className="af-note">{line(r)}</p>}
              {r.holiday && <p className="af-hol">年末年始：{r.holiday}</p>}
              {icons(r)}
              {ownerVisitOf(r.id) && <OwnerVisit v={ownerVisitOf(r.id)!} compact />}
              {gapOf(r) ? <GapAsk id={r.id} kind={gapOf(r)!} agg={visits[r.id]} /> : <GapResult kind={mode === "dog" ? "dog" : "outlet"} agg={visits[r.id]} />}
            </div>
          </li>
        ))}
      </ol>
      {shown.length === 0 && <div className="af-none"><p>この条件に合う店はありません。条件を外してください。</p><ZeroWant finder={mode === "dog" ? "article_dog" : "article_work"} conds={demand} summary={summary} /></div>}
      <p className="af-legend">{mode === "dog" ? "肉球の数は犬の歓迎度（3つ＝店内OKで大型犬OKか犬ごはんあり／2つ＝店内OK／1つ＝テラス席のみ）。駐車場・犬ごはんは、あるお店だけ表示。店名から詳しい情報へ。" : "薄い文字＝公式に記載なし。店名から、席・電源の場所など詳しい情報へ。"}</p>
    </section>
  );
}

const MapMemo = memo(ArticleMap, (a, b) => a.points.map((p) => p.id).join() === b.points.map((p) => p.id).join());
