"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { DOG_AXIS_ARTICLES, DOG_WARD_ARTICLES, DOG_EXTRAS, EMPTY_QUERY, dogQueryString, matchDog, parseDogQuery, type DogExtra, type DogItem, type DogQuery, type DogSize } from "@/lib/dogFinder";
import "./dogfinder.css";
import { useDemandTrack } from "@/lib/demand";
import { ZeroWant } from "./ZeroWant";

/**
 * 犬と行くのまとめページの「条件でえらぶ」。
 * 上は4つの質問（駅・犬の大きさ・座りたい席・あるとうれしいもの）、下は同じ条件をボタンで切りかえられる一覧。
 * 一覧はサーバーで全店ぶんHTMLに出し（最初は条件なし）、選んだ条件はURLの ?st=&size=&seat=&x= に残して共有できるようにする。
 */
type Size = DogSize;
type Extra = DogExtra;
type State = DogQuery;
const EXTRAS = DOG_EXTRAS;
const EMPTY = EMPTY_QUERY;
const match = matchDog;
const SIZES: { v: Size; label: string; sub: string; w: number }[] = [
  { v: 1, label: "小型犬", sub: "〜10kgくらい", w: 24 },
  { v: 2, label: "中型犬", sub: "10〜25kgくらい", w: 31 },
  { v: 3, label: "大型犬", sub: "25kgくらい〜", w: 38 },
];
const SIZE_TEXT = { 1: "小型犬まで", 2: "中型犬まで", 3: "大型犬まで" } as const;
const WHERE_ORDER = { inside: 0, terrace: 1, ask: 2 } as const;
const byFit = (a: DogItem, b: DogItem) =>
  WHERE_ORDER[a.where] - WHERE_ORDER[b.where] || Number(b.menu) - Number(a.menu) || (a.walk ?? 99) - (b.walk ?? 99);
const readUrl = () => parseDogQuery(window.location.search);
function writeUrl(s: State) {
  const qs = dogQueryString(s);
  window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
}

function DogSvg({ w, on }: { w: number; on: boolean }) {
  return (
    <svg width={w} height={w * 0.72} viewBox="0 0 38 28" aria-hidden className={on ? "on" : ""}>
      <path d="M5 18c0-6 5-9 12-9s9 3 9 9v7h-3v-7H11v7H8v-7zM26 11l5-5 4 1-1 6z" />
    </svg>
  );
}

export function DogFinder({ items }: { items: DogItem[] }) {
  const [s, setS] = useState<State>(EMPTY);
  const [more, setMore] = useState(false);
  const ready = useRef(false);
  const results = useRef<HTMLDivElement>(null);
  useEffect(() => { setS(readUrl()); ready.current = true; }, []);
  useEffect(() => { if (ready.current) writeUrl(s); setMore(false); }, [s]);

  const stations = useMemo(() => {
    const m = new Map<string, { slug: string; name: string; n: number }>();
    for (const d of items) {
      const v = m.get(d.station) ?? { slug: d.station, name: d.stationName, n: 0 };
      v.n++;
      m.set(d.station, v);
    }
    return [...m.values()].sort((a, b) => b.n - a.n || a.name.localeCompare(b.name, "ja"));
  }, [items]);
  const top = stations.slice(0, 6);
  const stName = stations.find((x) => x.slug === s.st)?.name ?? "";

  const count = (t: State) => items.reduce((n, d) => n + (match(d, t) ? 1 : 0), 0);
  const hits = items.filter((d) => match(d, s)).sort(s.st ? (a, b) => (a.walk ?? 99) - (b.walk ?? 99) || byFit(a, b) : byFit);
  const any = s.st !== "" || !!s.w || s.size !== 0 || s.seat !== "any" || s.x.length > 0;
  const toggleX = (k: Extra) => setS((p) => ({ ...p, x: p.x.includes(k) ? p.x.filter((y) => y !== k) : [...p.x, k] }));
  const withX = (k: Extra) => ({ ...s, x: s.x.includes(k) ? s.x : [...s.x, k] });

  // 0店のとき・条件を減らすと何店になるか
  const loosen: { label: string; next: State }[] = [];
  if (s.w) loosen.push({ label: `「${s.w}」を外す（東京ぜんぶ）`, next: { ...s, w: "" } });
  if (s.st) loosen.push({ label: `「${stName}」を外す（東京ぜんぶ）`, next: { ...s, st: "" } });
  if (s.size) loosen.push({ label: `「${SIZES[s.size - 1].label}」を外す`, next: { ...s, size: 0 } });
  if (s.seat !== "any") loosen.push({ label: s.seat === "inside" ? "店内でなくてもいいことにする" : "テラスでなくてもいいことにする", next: { ...s, seat: "any" } });
  for (const k of s.x) loosen.push({ label: `「${EXTRAS.find((e) => e.k === k)!.label}」を外す`, next: { ...s, x: s.x.filter((y) => y !== k) } });

  const summary = [s.w ?? "", stName && `${stName}駅`, s.size && SIZES[s.size - 1].label, s.seat === "inside" ? "店内" : s.seat === "terrace" ? "テラス席" : "", ...s.x.map((k) => EXTRAS.find((e) => e.k === k)!.label)].filter(Boolean).join("・");
  const axisQ = dogQueryString({ ...s, st: "", w: "" });
  const axis = s.w && DOG_WARD_ARTICLES[s.w] && !s.st && !axisQ
    ? { slug: DOG_WARD_ARTICLES[s.w], label: `${s.w}で犬と入れるカフェ` }
    : DOG_AXIS_ARTICLES.find((a) => a.q === axisQ);
  const shown = more ? hits : hits.slice(0, 12);
  // 探された条件（店・企業向けの指標）。駅・区・大きさ・席・あるとうれしいもの
  const demand = useDemandTrack("dog", { st: s.st, w: s.w, size: s.size, seat: s.seat === "any" ? "" : s.seat, x: [...s.x].sort().join("+") }, hits.length, items.length);
  const go = () => results.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="dogf">
      <div className="dogf-qs">
        <div className="dogf-q">
          <div className="n">Q1</div>
          <h3>どの駅の近く？</h3>
          <div className="dogf-chips">
            <button type="button" className={`fchip${s.st === "" ? " on dog" : ""}`} aria-pressed={s.st === ""} onClick={() => setS({ ...s, st: "" })}>どこでも</button>
            {top.map((x) => (
              <button key={x.slug} type="button" className={`fchip${s.st === x.slug ? " on dog" : ""}`} aria-pressed={s.st === x.slug} onClick={() => setS({ ...s, st: s.st === x.slug ? "" : x.slug })}>
                {x.name}<span className="num">{x.n}</span>
              </button>
            ))}
            <select className="dogf-select" aria-label="ほかの駅をえらぶ" value={top.some((x) => x.slug === s.st) ? "" : s.st} onChange={(e) => setS({ ...s, st: e.target.value })}>
              <option value="">ほかの駅（{stations.length}駅）</option>
              {stations.map((x) => <option key={x.slug} value={x.slug}>{x.name}（{x.n}）</option>)}
            </select>
          </div>
        </div>
        <div className="dogf-q">
          <div className="n">Q2</div>
          <h3>わんちゃんの大きさは？</h3>
          <div className="dogf-seg three">
            {SIZES.map((z) => (
              <button key={z.v} type="button" className={`dogf-opt${s.size === z.v ? " on" : ""}`} aria-pressed={s.size === z.v} onClick={() => setS({ ...s, size: s.size === z.v ? 0 : z.v })}>
                <DogSvg w={z.w} on={s.size === z.v} />
                {z.label}<small>{z.sub}</small>
              </button>
            ))}
          </div>
        </div>
        <div className="dogf-q">
          <div className="n">Q3</div>
          <h3>どこに座りたい？</h3>
          <div className="dogf-seg">
            <button type="button" className={`dogf-opt${s.seat === "inside" ? " on" : ""}`} aria-pressed={s.seat === "inside"} onClick={() => setS({ ...s, seat: s.seat === "inside" ? "any" : "inside" })}>店内がいい<small>雨・寒い日も平気</small></button>
            <button type="button" className={`dogf-opt${s.seat === "terrace" ? " on" : ""}`} aria-pressed={s.seat === "terrace"} onClick={() => setS({ ...s, seat: s.seat === "terrace" ? "any" : "terrace" })}>テラス席がいい<small>大きな犬・暑くない日に</small></button>
          </div>
        </div>
        <div className="dogf-q">
          <div className="n">Q4</div>
          <h3>あるとうれしいもの（いくつでも）</h3>
          <div className="dogf-chips">
            {EXTRAS.map((e) => (
              <button key={e.k} type="button" className={`fchip${s.x.includes(e.k) ? " on dog" : ""}`} aria-pressed={s.x.includes(e.k)} onClick={() => toggleX(e.k)}>{e.label}</button>
            ))}
          </div>
        </div>
        <button type="button" className="dogf-cta" onClick={go}>
          この条件で {hits.length}店 を見る
          {summary && <small>{summary}</small>}
        </button>
      </div>

      <div className="dogf-results" ref={results}>
        <div className="dogf-bar" role="group" aria-label="条件をかえる">
          {s.w && <button type="button" className="fchip on" onClick={() => setS({ ...s, w: "" })} aria-label={`${s.w}を外す`}>{s.w} ×</button>}
          {s.st && <button type="button" className="fchip on" onClick={() => setS({ ...s, st: "" })} aria-label={`${stName}を外す`}>{stName} ×</button>}
          <button type="button" className={`fchip${s.seat === "inside" ? " on dog" : ""}`} aria-pressed={s.seat === "inside"} onClick={() => setS({ ...s, seat: s.seat === "inside" ? "any" : "inside" })}>
            店内OK<span className="num">{count({ ...s, seat: "inside" })}</span>
          </button>
          <button type="button" className={`fchip${s.size === 3 ? " on dog" : ""}`} aria-pressed={s.size === 3} onClick={() => setS({ ...s, size: s.size === 3 ? 0 : 3 })}>
            大型犬OK<span className="num">{count({ ...s, size: 3 })}</span>
          </button>
          {EXTRAS.map((e) => (
            <button key={e.k} type="button" className={`fchip${s.x.includes(e.k) ? " on dog" : ""}`} aria-pressed={s.x.includes(e.k)} onClick={() => toggleX(e.k)}>
              {e.label}<span className="num">{count(withX(e.k))}</span>
            </button>
          ))}
        </div>
        <div className="dogf-count" aria-live="polite">
          <b className="num">{hits.length}</b>店
          <span>{summary || `東京の${stations.length}駅・すべてのお店`}</span>
          {any && <button type="button" className="dogf-reset" onClick={() => setS(EMPTY)}>条件をリセット</button>}
        </div>

        {axis && (
          <Link href={`/articles/${axis.slug}/`} className="dogf-axis">
            <span>この条件のまとめ記事</span>
            <b>{axis.label}</b>
          </Link>
        )}
        {hits.length === 0 && (
          <div className="dogf-zero">
            <b>この条件に合うお店は、いま載せているなかにはありません。</b>
            <ul>
              {loosen.map((l) => {
                const n = count(l.next);
                return n > 0 ? <li key={l.label}><button type="button" onClick={() => setS(l.next)}>{l.label} → <b>{n}店</b></button></li> : null;
              })}
            </ul>
            <ZeroWant finder="dog" conds={demand} summary={summary} />
          </div>
        )}

        <ol className="dogf-list">
          {shown.map((d, i) => (
            <li key={d.id} className={`dogf-card w-${d.where}`}>
              <div className="top">
                <span className={`tag t-${d.where}`}>{d.where === "inside" ? "店内OK" : d.where === "terrace" ? "テラスのみ" : "要確認"}</span>
                <Link href={`/dog/${d.station}/`} className="st">{d.stationName}{d.walk !== null ? ` 徒歩${d.walk}分` : ""}</Link>
              </div>
              <h3>
                {any && i < 3 && <span className="rank num">{i + 1}</span>}
                <Link href={`/place/${d.id}/`}>{d.name}</Link>
              </h3>
              <p className="note">{d.whereNote}</p>
              <dl className="spec">
                <div><dt>席</dt><dd className={d.where === "inside" ? "ok" : ""}>{d.where === "inside" ? "店内" : d.where === "terrace" ? "テラス" : "要確認"}</dd></div>
                <div><dt>犬用メニュー</dt><dd className={d.menu ? "ok" : "ng"}>{d.menu ? "あり" : "記載なし"}</dd></div>
                <div><dt>大きさ</dt><dd className={d.size ? "" : "ng"}>{d.size ? SIZE_TEXT[d.size] : "記載なし"}</dd></div>
                <div><dt>駐車場</dt><dd className={d.parking === "own" ? "ok" : "ng"}>{d.parking === "own" ? "あり" : d.parking === "none" ? "なし" : "記載なし"}</dd></div>
              </dl>
              <p className="hours">{d.hours}</p>
            </li>
          ))}
        </ol>
        {!more && hits.length > shown.length && (
          <button type="button" className="dogf-more" onClick={() => setMore(true)}>のこり{hits.length - shown.length}店も見る</button>
        )}
        {(s.size === 1 || s.size === 2) && <p className="dogf-foot">大きさの書かれていないお店も出しています。行く前にお店に確認してください。</p>}
      </div>
    </div>
  );
}
