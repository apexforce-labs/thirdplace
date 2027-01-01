"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { PickShop } from "@/lib/topPicks";
import { Illo } from "./Illo";

type Picks = { n: number; shops: PickShop[] };
type St = { slug: string; name: string; n: number };

/**
 * 作業側・犬側のページの上：駅を選ぶと、その駅のおすすめ3店が変わる。
 * 最初の駅の店はHTMLに出す（SEO）。ほかの駅は /top-picks.json を読む
 */
export function StationPicks({ purpose, stations, initial }: { purpose: "work" | "dog"; stations: St[]; initial: Picks }) {
  const [station, setStation] = useState(stations[0].slug);
  const [picks, setPicks] = useState<Picks>(initial);
  const all = useRef<Record<string, Picks> | null>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    let live = true;
    (async () => {
      if (!all.current) all.current = await fetch("/top-picks.json").then((r) => r.json()).catch(() => ({}));
      if (live) setPicks(all.current![`${station}|${purpose}`] ?? { n: 0, shops: [] });
    })();
    return () => { live = false; };
  }, [station, purpose]);
  const st = stations.find((s) => s.slug === station)!;
  const dog = purpose === "dog";
  const [l1, l2] = dog ? [`${st.name}で犬と`, "入れるお店"] : [`${st.name}で作業`, "できるカフェ"];
  return (
    <div className={`pp-picks${dog ? " is-dog" : ""}`}>
      <div className="pp-head">
        <span className="pp-big num" aria-hidden>{picks.n}</span>
        <h2>{l1}<br />{l2}<small>{dog ? "お店が出している犬連れのルールで確認" : "電源・Wi-Fi・席数・営業時間を公式情報で確認"}</small></h2>
        <Illo name={dog ? "dog-head" : "work-head"} className="pp-head-illo" />
      </div>
      <div className="pp-stn" role="group" aria-label="駅">
        {stations.map((s) => <button key={s.slug} type="button" aria-pressed={s.slug === station} onClick={() => setStation(s.slug)}>{s.name}</button>)}
      </div>
      <ol className="pp-cards">
        {picks.shops.map((s, i) => (
          <li key={s.id}>
            <Link href={`/place/${s.id}/`} className="pp-card">
              <span className="pp-card-top"><span className="pp-ix num">{String(i + 1).padStart(2, "0")}</span><b>{s.name}<small>{s.st}駅</small></b></span>
              {dog ? (
                <span className="pp-facts">
                  <span className={s.where === "店内OK" ? "ok" : ""}><strong>{s.where}</strong>犬の席</span>
                  <span className={s.menu ? "ok" : "no"}><strong>{s.menu ? "あり" : "なし"}</strong>犬メニュー</span>
                  <span><strong className="num">{s.seats.replace("席", "")}</strong>席</span>
                  <span><strong className="num">{s.close}</strong>閉店</span>
                </span>
              ) : (
                <span className="pp-facts">
                  <span className={s.power ? "ok" : "no"}><strong>{s.power ? "あり" : "—"}</strong>電源</span>
                  <span className={s.wifi ? "ok" : "no"}><strong>{s.wifi ? "あり" : "—"}</strong>Wi-Fi</span>
                  <span><strong className="num">{s.seats.replace("席", "")}</strong>席</span>
                  <span><strong className="num">{s.close}</strong>閉店</span>
                </span>
              )}
            </Link>
          </li>
        ))}
      </ol>
      {picks.n > 0 && <Link href={`/${purpose}/${station}/`} className="pp-all">{st.name}の{picks.n}店をすべて見る <span aria-hidden>→</span></Link>}
    </div>
  );
}
