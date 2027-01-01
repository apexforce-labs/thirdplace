import type { OwnerVisit as V } from "@/data/ownerVisits";
import "./visitask.css";

const WD = ["日", "月", "火", "水", "木", "金", "土"];
const tone = (v?: string) => (v === "すいてた" || v === "座れた" || v === "店内" ? "good" : v === "ふつう" || v === "テラス" ? "mid" : "bad");

/**
 * 運営が行ったときの記録（src/data/ownerVisits.ts）。記録がある店だけに出す。
 * compact は記事の店カード用（写真を小さく、1〜2行）。
 */
export function OwnerVisit({ v, compact = false }: { v: V; compact?: boolean }) {
  const d = new Date(`${v.date}T00:00:00+09:00`);
  const when = `${d.getMonth() + 1}/${d.getDate()}（${WD[d.getDay()]}）${v.hour}時`;
  const tags = [v.power && `電源の席 ${v.power}`, v.dog && `犬 ${v.dog}`, v.crowd].filter(Boolean) as string[];
  const vals = [v.power, v.dog, v.crowd].filter(Boolean) as string[];
  return (
    <div className={`ov${compact ? " ov-compact" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {v.photo && <img className="ov-ph" src={v.photo} alt="" loading="lazy" width={compact ? 48 : 72} height={compact ? 48 : 72} />}
      <div className="ov-body">
        <p className="ov-h"><span className="ov-lb">行った記録</span>運営が{when}に行きました</p>
        <p className="ov-tags">{tags.map((t, i) => <span key={t} className={`ov-tag tone-${tone(vals[i])}`}>{t}</span>)}</p>
        {v.note && <p className="ov-note">{v.note}</p>}
      </div>
    </div>
  );
}
