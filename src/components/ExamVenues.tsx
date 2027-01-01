import Link from "next/link";
import type { Article } from "@/lib/types";
import { listingById } from "@/data/listings";
import type { Listing } from "@/data/listings";
import { seatsOf } from "@/components/ArticleParts";
import { powerInfo, smokeInfo } from "@/lib/keyinfo";

type Venue = NonNullable<Article["examVenues"]>[number];

// 分煙の店は「禁煙56席」のように禁煙席の数を出す（喫煙席まで足した数だと、座れる席が多く見える）
const seatLabel = (l: Listing) => {
  const v = l.facts.find((f) => f.label === "席数")?.value ?? "";
  const ns = v.match(/^禁煙\s*(\d+)\s*席/);
  if (ns) return `禁煙${ns[1]}席`;
  const n = seatsOf(l);
  return n ? `${n}席` : undefined;
};

/**
 * 試験会場ごとの「待つならこの店」。先頭の店を大きく1つだけ見せ、残りは「満席なら」として名前と時間だけにする。
 * 上に会場のボタンを並べて、自分の会場だけを読めば済むようにする
 */
export function ExamVenues({ venues }: { venues: Venue[] }) {
  const anchor = (i: number) => `venue-${i + 1}`;
  return (
    <section className="exv-wrap" aria-label="会場ごとの待てる店">
      <p className="exv-pick-h">会場をえらぶ</p>
      <ul className="exv-jump">
        {venues.map((v, i) => <li key={v.name}><a href={`#${anchor(i)}`}>{v.name.replace(/（.*）/, "")}</a></li>)}
      </ul>
      <ul className="exv">
        {venues.map((v, i) => {
          const [main, ...rest] = v.near;
          const l = listingById(main.id);
          if (!l) return null;
          const seats = seatLabel(l);
          const sm = smokeInfo(l);
          const pw = powerInfo(l);
          return (
            <li key={v.name} id={anchor(i)} className="exv-card">
              <div className="exv-head">
                <h2>{v.name}</h2>
                <p>{v.area}・最寄り {v.station}</p>
              </div>
              <div className="exv-main">
                <span className="exv-tag">待つならここ</span>
                <Link href={`/place/${l.id}/`} className="exv-name">{l.name}</Link>
                <p className="exv-why">会場から徒歩{main.walk}分。{main.why}</p>
                <ul className="exv-chips">
                  <li><span>試験の日</span><b>{main.open}</b></li>
                  <li className={seats ? "" : "is-unk"}><span>席</span><b>{seats ?? "記載なし"}</b></li>
                  <li className={sm?.level === "yes" ? "is-good" : sm ? "" : "is-unk"}><span>たばこ</span><b>{sm?.short ?? "記載なし"}</b></li>
                  <li className={pw.level === "unknown" ? "is-unk" : pw.level === "no" ? "" : "is-good"}><span>電源</span><b>{pw.short}</b></li>
                </ul>
              </div>
              {rest.length > 0 && (
                <div className="exv-alt">
                  <p>満席なら</p>
                  <ul>
                    {rest.map((n) => {
                      const b = listingById(n.id);
                      return b ? <li key={n.id}><Link href={`/place/${b.id}/`}>{b.name}</Link><span>徒歩{n.walk}分・{n.open}</span></li> : null;
                    })}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <p className="exv-src"><a href={venues[0].src.url} rel="noopener" target="_blank">会場の出典：{venues[0].src.label}</a></p>
    </section>
  );
}
