import Link from "next/link";
import type { Article } from "@/lib/types";
import { listingById } from "@/data/listings";
import { seatsOf } from "@/components/ArticleParts";
import { powerInfo, smokeInfo } from "@/lib/keyinfo";

type Venue = NonNullable<Article["examVenues"]>[number];

/** 試験会場ごとに、近くで待てる・朝に寄れる掲載店を、開く時間・席・たばこ・電源が並んだカードで見せる */
export function ExamVenues({ venues }: { venues: Venue[] }) {
  return (
    <ul className="exv" aria-label="会場ごとの近くの店">
      {venues.map((v) => (
        <li key={v.name} className="exv-card">
          <div className="exv-head">
            <h2>{v.name}</h2>
            <p>{v.area}・最寄り {v.station}</p>
          </div>
          {v.note && <p className="exv-note">{v.note}</p>}
          <ol className="exv-shops">
            {v.near.map((n) => {
              const l = listingById(n.id);
              if (!l) return null;
              // 分煙の店は「禁煙56席」のように禁煙席の数を出す（喫煙席まで足した数だと、座れる席が多く見える）
              const seatText = l.facts.find((f) => f.label === "席数")?.value ?? "";
              const nonSmoking = seatText.match(/^禁煙\s*(\d+)\s*席/);
              const seats = nonSmoking ? `禁煙${nonSmoking[1]}席` : seatsOf(l) ? `${seatsOf(l)}席` : undefined;
              const pw = powerInfo(l);
              const sm = smokeInfo(l);
              return (
                <li key={n.id} className="exv-shop">
                  <div className="exv-shop-top">
                    <span className="exv-walk num">徒歩<b>{n.walk}</b>分</span>
                    <Link href={`/place/${l.id}/`} className="exv-name">{l.name}</Link>
                  </div>
                  <p className="exv-why">{n.why}</p>
                  <ul className="exv-chips">
                    <li className="is-open"><span>試験の日（土日）</span><b>{n.open}</b></li>
                    <li className={seats ? "" : "is-unk"}><span>席</span><b>{seats ?? "記載なし"}</b></li>
                    <li className={sm?.level === "yes" ? "is-good" : sm ? "" : "is-unk"}><span>たばこ</span><b>{sm?.short ?? "記載なし"}</b></li>
                    <li className={pw.level === "unknown" ? "is-unk" : pw.level === "no" ? "" : "is-good"}><span>電源</span><b>{pw.short}</b></li>
                  </ul>
                </li>
              );
            })}
          </ol>
          <p className="exv-src"><a href={v.src.url} rel="noopener" target="_blank">会場の出典：{v.src.label}</a></p>
        </li>
      ))}
    </ul>
  );
}
