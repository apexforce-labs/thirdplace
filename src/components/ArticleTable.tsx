"use client";

import { memo, useState } from "react";
import { ArticleMap } from "./ArticleMap";
import { DogWelcomePaws } from "./DogWhere";
import { FavoriteStar } from "./Favorites";
import { ShopConfirmedBadge } from "./ShopConfirmed";
import { OwnerVisit } from "./OwnerVisit";
import { ownerVisitOf } from "@/data/ownerVisits";

/** 表の1行。サーバー側で店舗データから作って渡す（公式に書かれていることだけ） */
export type TableRow = {
  id: string;
  name: string;
  /** お店の方が掲載内容を確かめた日 */
  shopOk?: string;
  /** 省略しない店名（保存に使う） */
  fullName?: string;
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
  /** 記事に書いた「向いている人」（例：西口側で、長めに勉強したい人） */
  fit?: string;
  photo: boolean;
  /** 年末年始の営業（公式に出ている分だけ。ひと言） */
  holiday?: string;
};
export type TableGroup = { h?: string; rows: TableRow[] };

const SHOW = 12;
const ic = { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
const Ico = {
  clock: <svg {...ic}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>,
  seat: <svg {...ic}><path d="M7 4v8h10M5 12h14M7 12v8M17 12v8" /></svg>,
  park: <svg {...ic}><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M9 17V7h4a3 3 0 0 1 0 6H9" /></svg>,
  food: <svg {...ic}><path d="M4 12h16a8 8 0 0 1-16 0z" /><path d="M9 8c0-2 1.5-2 1.5-4M14 8c0-2 1.5-2 1.5-4" /></svg>,
  power: <svg {...ic}><path d="M9 3v5M15 3v5" /><path d="M6 8h12v3a6 6 0 0 1-12 0z" /><path d="M12 17v4" /></svg>,
  wifi: <svg {...ic}><path d="M2.5 9a14 14 0 0 1 19 0" /><path d="M5.5 12.5a9.5 9.5 0 0 1 13 0" /><path d="M8.7 16a5 5 0 0 1 6.6 0" /><circle cx="12" cy="19.3" r="1.2" fill="currentColor" /></svg>,
  pin: <svg {...ic}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.3" /></svg>,
};
const DOG_SHORT = { inside: "店内", terrace: "テラス", ask: "要確認" } as const;


/**
 * 記事の店一覧（参考：Eater のマップ記事）。上に番号ピンの地図、下に同じ番号で1店2行。
 * 設備はアイコンで見せ、文章は1文だけ（結論に選んだ店は選んだ理由、ほかは店の紹介の1文目）。
 */
export function ArticleTable({ groups, mode, detail = false }: { groups: TableGroup[]; mode: "work" | "dog"; detail?: boolean }) {
  const all = groups.flatMap((g) => g.rows);
  const total = new Set(all.map((r) => r.id)).size;
  const [open, setOpen] = useState(false);
  // 犬の記事で全店が同じ（全店テラスのみなど）なら、行ごとには出さず表の上に一度だけ書く
  const wheres = new Set(all.map((r) => r.dog?.where));
  const sameWhere = mode === "dog" && wheres.size === 1 ? all[0]?.dog?.where : undefined;
  // 「あと◯店」で畳む行を先に決める（上からSHOW店まで出す）
  let count = 0;
  const visible = groups.map((g) => g.rows.map((r) => {
    count += 1;
    return { r, over: !open && count > SHOW };
  }));
  const hidden = visible.flat().filter((x) => x.over).length;
  // 地図のピンと一覧で同じ番号を使う（表に出る順）
  const numOf = new Map<string, number>();
  for (const r of all) if (!numOf.has(r.id)) numOf.set(r.id, numOf.size + 1);
  const points = [...numOf.entries()].map(([id, n]) => {
    const r = all.find((x) => x.id === id)!;
    return { id, n, name: r.name, lat: r.lat, lng: r.lng, pick: !!r.pick };
  });
  const seen = new Set<string>();

  return (
    <section id="shops" className="at at-ed" aria-label="お店の一覧">
      {/* 犬の記事はスマホの最初の画面に店を出したいので、地図は一覧の下に置く */}
      {mode !== "dog" && <ArticleMapMemo points={points} />}
      {groups.map((g, gi) => {
        const rows = visible[gi];
        if (rows.length === 0) return null;
        const allOver = rows.every((x) => x.over);
        return (
          <div key={gi} className={`at-group${allOver ? " at-more" : ""}`}>
            {g.h && groups.length > 1 && <h2 className="at-h">{g.h}</h2>}
            <ol className="ed">
              {rows.map(({ r, over }) => {
                const first = !seen.has(r.id);
                seen.add(r.id);
                const n = numOf.get(r.id)!;
                const line = oneLine(r.pick?.why ?? r.note);
                return (
                  <li key={r.id} id={first ? `listing-${r.id}` : undefined} className={`ed-item${r.pick ? " ed-pick" : ""}${over ? " at-more" : ""}`}>
                    <span className="ed-no" aria-hidden>{n}</span>
                    <div className="ed-body">
                      {r.pick && <span className="ed-label">{r.pick.label}</span>}
                      <h3 className="ed-h"><a href={`/place/${r.id}/`} className="ed-name">{r.name}</a><FavoriteStar id={r.id} name={r.fullName ?? r.name} station={r.station} stationName={r.stationName} hours={r.hoursFull} /></h3>
                      {r.shopOk && <ShopConfirmedBadge at={r.shopOk} small />}
                      <span className="ed-loc">{Ico.pin}{r.access}</span>
                      {!r.pick && r.fit ? <p className="ed-note ed-fit"><span>向いている人</span>{r.fit}</p> : line && <p className="ed-note">{line}</p>}
                      {r.holiday && <p className="ed-hol">年末年始：{r.holiday}</p>}
                      <ul className="ed-icons">
                        <li>{Ico.clock}{r.hours ?? "—"}{r.hoursMore && <small>ほか</small>}</li>
                        {r.seats !== undefined && <li>{Ico.seat}{r.seats}席</li>}
                        {mode === "dog" && r.dog ? (
                          <>
                            <li className="ed-welcome">{!sameWhere && <span className={`at-dog at-dog-${r.dog.where}`}>{DOG_SHORT[r.dog.where]}</span>}{r.dog.where !== "ask" && <DogWelcomePaws dog={r.dog} />}</li>
                            {r.dog.parking && <li>{Ico.park}駐車場</li>}
                            {r.dog.menu && <li>{Ico.food}犬ごはん</li>}
                          </>
                        ) : (
                          <>
                            <li className={r.power === "yes" || r.power === "some" ? "" : "off"}>{Ico.power}電源{r.power === "some" ? "（一部）" : r.power === "yes" ? "" : <span className="visually-hidden">（記載なし）</span>}</li>
                            <li className={r.wifi === "yes" || r.wifi === "some" ? "" : "off"}>{Ico.wifi}Wi-Fi{r.wifi === "yes" || r.wifi === "some" ? "" : <span className="visually-hidden">（記載なし）</span>}</li>
                          </>
                        )}
                      </ul>
                      {first && ownerVisitOf(r.id) && <OwnerVisit v={ownerVisitOf(r.id)!} compact />}
                      {detail && <a href={`/place/${r.id}/`} className="ed-more">席・コンセントの詳しい情報 →</a>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        );
      })}
      {hidden > 0 && (
        <button type="button" className="at-open" onClick={() => setOpen(true)}>あと{hidden}店を表示</button>
      )}
      {mode === "dog" && (
        <>
          <h2 className="at-h">地図で見る</h2>
          <ArticleMapMemo points={points} />
        </>
      )}
      <p className="at-legend">
        {mode === "dog" && sameWhere ? `${total}店とも${sameWhere === "inside" ? "犬と店内OK" : sameWhere === "terrace" ? "犬はテラス席のみ" : "犬連れは事前に確認"}。` : ""}
        {mode === "dog" ? "肉球の数は犬の歓迎度（3つ＝店内OKで大型犬OKか犬ごはんあり／2つ＝店内OK／1つ＝テラス席のみ）。駐車場・犬ごはんは、あるお店だけ表示。" : "薄い文字＝公式に記載なし。"}店名から詳しい情報へ。
      </p>
    </section>
  );
}

/** 「神楽坂駅から歩いて3分の、ホステルに併設されたカフェ。朝8時から…」→「ホステルに併設されたカフェ。」。駅からの距離は上の行に出すので省く */
function oneLine(text?: string) {
  if (!text) return "";
  const t = text.replace(/^[^。]*?駅から(?:歩いて|徒歩)約?[\d〜~]+分(?:の、?|。|、)?/, "").trim();
  const first = t.split("。").filter(Boolean)[0];
  // 「コメダ珈琲店。」のような、店名をくり返すだけの短い文は出さない
  return first && first.length >= 10 ? `${first}。` : "";
}

/** 地図は points が変わらない限り作り直さない */
const ArticleMapMemo = memo(ArticleMap, (a, b) => a.points.map((p) => p.id).join() === b.points.map((p) => p.id).join());
