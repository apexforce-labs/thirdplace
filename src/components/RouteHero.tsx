import type { CSSProperties } from "react";
import Link from "next/link";
import { listings } from "@/data/listings";
import { stations } from "@/data/stations";
import { RouteVideo, StationSearch } from "./RouteHeroClient";
import "./route-hero.css";

/** 動画に出てくるお店。動画を差し替えるときはここと public/video/ を合わせて変える */
const FEATURE = {
  id: "renoir-shibuya-miyashita-park",
  video: "/video/route-shibuya-renoir.mp4",
  poster: "/video/route-shibuya-renoir.webp",
  from: "渋谷駅 東口",
  walk: 6,
  meters: 420,
};

const QUICK = ["shibuya", "shinjuku", "ikebukuro", "tokyo", "ebisu"];

/**
 * トップのヒーロー（B案）：駅から歩くルート動画と、そのお店の電源・Wi-Fi・席数・営業時間。
 * 文字と店の情報はすべてHTMLで出す（SEO）。動画は表示されてから読み込み、LCPはポスター画像にする。
 */
export function RouteHero({ workCount, dogCount }: { workCount: number; dogCount: number }) {
  const l = listings.find((x) => x.id === FEATURE.id)!;
  const st = stations.find((s) => s.slug === l.station)!;
  const fact = (k: string) => l.facts.find((f) => f.label === k)?.value ?? "";
  const seats = fact("席数").match(/(\d+)席/)?.[1];
  const close = l.hours.match(/–\s*(\d{1,2}:\d{2})/)?.[1];
  const options = stations.map((s) => ({ slug: s.slug, name: s.name, kana: s.kana }));
  return (
    <section className="rh">
      {/* LCPになるポスター画像を先に読み込む（React 19 が head へ移す） */}
      <link rel="preload" as="image" href={FEATURE.poster} fetchPriority="high" />
      <div className="wrap rh-in">
        <div className="rh-copy">
          <p className="rh-eyebrow">東京の作業カフェ{workCount}店・犬と入れるお店{dogCount}店</p>
          <h1>駅から<em>歩いて{FEATURE.walk}分</em>、<br />電源とWi-Fiのある席。</h1>
          <p className="rh-lead">駅を選ぶと、電源・Wi-Fi・席数・営業時間がひと目で分かる一覧が出ます。どの店も公式情報で確かめて載せています。</p>
          <StationSearch options={options} />
          <nav className="rh-quick" aria-label="よく見られる駅">
            {QUICK.map((s) => {
              const q = stations.find((x) => x.slug === s)!;
              return <Link key={s} href={`/work/${s}/`}>{q.name}</Link>;
            })}
            <Link href="/dog/" className="dog">犬と行く</Link>
          </nav>
          <div className="rh-now">
            <p className="rh-now-lbl">動画のお店<span className="rh-bar" aria-hidden><i /></span></p>
            <Link href={`/place/${l.id}/`} className="rh-card" style={{ "--line": st.lineColor } as CSSProperties}>
              <span className="rh-card-top"><span className="rh-st">{st.name}駅</span><span>{FEATURE.from}から徒歩{FEATURE.walk}分</span></span>
              <b>{l.name}</b>
              <span className="rh-spec">
                <span className="ok"><strong>あり</strong>電源</span>
                <span className="ok"><strong>あり</strong>Wi-Fi</span>
                <span><strong>{seats ? `${seats}席` : "—"}</strong>{seats ? "禁煙席" : "席数"}</span>
                <span><strong>{close ?? "—"}</strong>まで</span>
              </span>
            </Link>
          </div>
        </div>
        <div className="rh-stage">
          <div className="rh-phone">
            <RouteVideo src={FEATURE.video} poster={FEATURE.poster} label={`${FEATURE.from}から${l.name}までの道のり（徒歩約${FEATURE.walk}分）`} />
          </div>
          <span className="rh-float f1" aria-hidden>徒歩{FEATURE.walk}分<small>{FEATURE.meters}m・{FEATURE.from}から</small></span>
          <span className="rh-float f2" aria-hidden>電源あり<small>公式に記載</small></span>
          <span className="rh-float f3" aria-hidden>Wi-Fi無料<small>1日3時間まで</small></span>
        </div>
      </div>
    </section>
  );
}
