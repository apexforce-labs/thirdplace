"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { decodeWeek, holidayToday, inNewYearSeason, jstNow, nextOpen, openUntil } from "@/lib/hours";

/**
 * AIの答えや検索から来た人が「どの店に行くか」をその場で決めるための絞り込み。
 * 目的（作業／犬と）→ 駅 → 条件で、公式情報に書かれている店だけを出す。いま営業中の店を先に並べる。
 */
export type FinderItem = {
  id: string; name: string; station: string; stationName: string; access: string;
  week: string; hol?: string; work: boolean; power: boolean; wifi: boolean; late: boolean; indie: boolean;
  dog?: { where: "inside" | "terrace" | "ask"; big: boolean; parking: boolean; menu: boolean };
};
type Mode = "work" | "dog";
const CONDS: Record<Mode, { key: string; label: string; test: (i: FinderItem) => boolean }[]> = {
  work: [
    { key: "both", label: "電源＋Wi-Fi", test: (i) => i.power && i.wifi },
    { key: "power", label: "電源あり", test: (i) => i.power },
    { key: "wifi", label: "Wi-Fiあり", test: (i) => i.wifi },
    { key: "late", label: "22時以降も営業", test: (i) => i.late },
    { key: "indie", label: "チェーン以外", test: (i) => i.indie },
  ],
  dog: [
    { key: "inside", label: "店内OK", test: (i) => i.dog?.where === "inside" },
    { key: "big", label: "大型犬OK", test: (i) => !!i.dog?.big },
    { key: "parking", label: "駐車場あり", test: (i) => !!i.dog?.parking },
    { key: "menu", label: "犬用メニュー", test: (i) => !!i.dog?.menu },
  ],
};
const WHERE = { inside: "店内OK", terrace: "テラスのみ", ask: "要相談" } as const;
const SHOW = 10;
const PICKS = 3;

type Now = ReturnType<typeof jstNow>;
function status(i: FinderItem, now: Now | null): { open: boolean; text: string; rank: number } | null {
  if (!now) return null;
  const h = holidayToday(i.hol, now);
  if (h) return { open: !!h.until, rank: h.until ? 0 : 2, text: h.until ? `営業中・${h.until}まで` : h.dayOff ? "今日は休み" : `今日は${h.hours}` };
  const w = decodeWeek(i.week);
  if (!w) return null;
  const until = openUntil(w, now);
  if (until && inNewYearSeason(now)) return { open: false, rank: 1, text: `通常なら${until}まで・年末年始は要確認` };
  if (until) return { open: true, rank: 0, text: `営業中・${until}まで` };
  const next = nextOpen(w, now);
  return { open: false, rank: 2, text: next ? `時間外・${next}〜` : "営業時間外" };
}

export function CafeFinder({ items, stations }: { items: FinderItem[]; stations: { slug: string; name: string; work: number; dog: number }[] }) {
  const [mode, setMode] = useState<Mode>("work");
  const [st, setSt] = useState("");
  const [cond, setCond] = useState<string[]>(["both"]);
  const [openOnly, setOpenOnly] = useState(false);
  const [more, setMore] = useState(false);
  const [now, setNow] = useState<Now | null>(null);
  useEffect(() => { setNow(jstNow()); const t = setInterval(() => setNow(jstNow()), 60_000); return () => clearInterval(t); }, []);
  // 下の数字（#find-work-both など）から条件をそろえて開く
  useEffect(() => {
    const apply = () => {
      const m = location.hash.match(/^#find-(work|dog)-(\w+)$/);
      if (!m) return;
      setMode(m[1] as Mode); setCond([m[2]]); setSt(""); setOpenOnly(false); setMore(false);
      document.getElementById("find")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  const pool = useMemo(() => items.filter((i) => (mode === "work" ? i.work : !!i.dog)), [items, mode]);
  const tests = CONDS[mode].filter((c) => cond.includes(c.key));
  const hits = pool.filter((i) => (!st || i.station === st) && tests.every((c) => c.test(i)));
  const withState = hits.map((i) => ({ i, s: status(i, now) }));
  const openCount = withState.filter((x) => x.s?.open).length;
  const shown = withState.filter((x) => !openOnly || x.s?.open).sort((a, b) => (a.s?.rank ?? 3) - (b.s?.rank ?? 3));
  const stList = stations.filter((s) => (mode === "work" ? s.work : s.dog) > 0).sort((a, b) => (mode === "work" ? b.work - a.work : b.dog - a.dog));
  const stName = stations.find((s) => s.slug === st)?.name;

  const Card = ({ i, s: st2, big }: { i: FinderItem; s: ReturnType<typeof status>; big?: boolean }) => (
    <Link href={`/place/${i.id}/`} className={`cf-card${big ? " cf-big" : ""}`}>
      <span className="cf-name">{i.name}</span>
      <span className="cf-where">{i.stationName}・{i.access}</span>
      <span className="cf-tags">
        {st2 && <span className={`cf-tag ${st2.open ? "is-open" : "is-closed"}`}>{st2.text}</span>}
        {mode === "work" ? (
          <>
            <span className={`cf-tag${i.power ? " yes" : " no"}`}>電源{i.power ? "あり" : "記載なし"}</span>
            <span className={`cf-tag${i.wifi ? " yes" : " no"}`}>Wi-Fi{i.wifi ? "あり" : "記載なし"}</span>
          </>
        ) : (
          i.dog && (
            <>
              <span className={`cf-tag${i.dog.where === "inside" ? " yes" : ""}`}>{WHERE[i.dog.where]}</span>
              {i.dog.big && <span className="cf-tag yes">大型犬OK</span>}
              {i.dog.parking && <span className="cf-tag yes">駐車場</span>}
            </>
          )
        )}
      </span>
    </Link>
  );
  // 候補の3店は、同じチェーン・同じ駅が並ばないように散らす（足りなければ順に埋める）
  const brand = (n: string) => n.split(/[\s　]/)[0];
  const top: typeof shown = [];
  for (const x of shown) { if (top.length >= PICKS) break; if (!top.some((t) => brand(t.i.name) === brand(x.i.name) || (!st && t.i.station === x.i.station))) top.push(x); }
  for (const x of shown) { if (top.length >= PICKS) break; if (!top.includes(x)) top.push(x); }
  const others = shown.filter((x) => !top.includes(x));
  const rest = more ? others : others.slice(0, SHOW - PICKS);

  const switchMode = (m: Mode) => { setMode(m); setCond([m === "work" ? "both" : "inside"]); setSt(""); setMore(false); };
  const toggle = (k: string) => { setCond((c) => (c.includes(k) ? c.filter((x) => x !== k) : [...c, k])); setMore(false); };

  return (
    <section className="cf" id="find" aria-label="条件と駅で探す">
      <div className="cf-mode" role="tablist">
        <button type="button" role="tab" aria-selected={mode === "work"} className={mode === "work" ? "on" : ""} onClick={() => switchMode("work")}>作業・勉強したい</button>
        <button type="button" role="tab" aria-selected={mode === "dog"} className={mode === "dog" ? "on" : ""} onClick={() => switchMode("dog")}>犬と行きたい</button>
      </div>

      <p className="cf-picks-h">まず候補はこの{Math.min(PICKS, shown.length)}店</p>
      <p className="cf-count"><b>{shown.length}</b>店{stName ? `（${stName}）` : ""}{now && !openOnly && hits.length > 0 ? <span>いま営業中 {openCount}店</span> : null}</p>
      {top.length === 0 ? (
        <p className="cf-empty">条件に合うお店がありません。条件を1つ外すか、駅を「すべて」にしてみてください。</p>
      ) : (
        <ol className="cf-picks">
          {top.map(({ i, s }) => <li key={i.id}>{Card({ i, s, big: true })}</li>)}
        </ol>
      )}

      <div className="cf-refine">
        <p className="cf-refine-h">条件を足して探す</p>
        <div className="cf-step">
          <span className="cf-label">条件</span>
          <div className="cf-chips">
            {CONDS[mode].map((c) => (
              <button key={c.key} type="button" aria-pressed={cond.includes(c.key)} className={`cf-chip${cond.includes(c.key) ? " on" : ""}`} onClick={() => toggle(c.key)}>{c.label}</button>
            ))}
            <button type="button" aria-pressed={openOnly} className={`cf-chip cf-open${openOnly ? " on" : ""}`} onClick={() => setOpenOnly((v) => !v)}>いま営業中{now ? ` ${openCount}` : ""}</button>
          </div>
        </div>
        <div className="cf-step">
          <span className="cf-label">駅</span>
          <div className="cf-chips cf-scroll">
            <button type="button" className={`cf-chip${st === "" ? " on" : ""}`} onClick={() => { setSt(""); setMore(false); }}>すべて</button>
            {stList.map((s) => (
              <button key={s.slug} type="button" className={`cf-chip${st === s.slug ? " on" : ""}`} onClick={() => { setSt(s.slug); setMore(false); }}>{s.name}</button>
            ))}
          </div>
        </div>
      </div>

      {rest.length > 0 && (
        <ol className="cf-list">
          {rest.map(({ i, s }, k) => <li key={i.id} className="cf-row"><span className="cf-no">{k + PICKS + 1}</span>{Card({ i, s })}</li>)}
        </ol>
      )}
      {!more && others.length > SHOW - PICKS && <button type="button" className="cf-more" onClick={() => setMore(true)}>残り{shown.length - SHOW}店を見る</button>}
      {st && stName && <p className="cf-map"><Link href={`/${mode}/${st}/`}>{stName}駅のページで地図と出口別に見る →</Link></p>}
    </section>
  );
}
