import { RouteVideo } from "./RouteHeroClient";
import { PickSentence } from "./PickSentence";
import { TOP_PURPOSES, picksFor, topStations } from "@/lib/topPicks";
import "./route-hero.css";

/** 動画に出てくるお店。動画を差し替えるときはここと public/video/ を合わせて変える */
const FEATURE = {
  name: "喫茶室ルノアール 渋谷宮下公園店",
  video: "/video/route-shibuya-renoir.mp4",
  poster: "/video/route-shibuya-renoir.webp",
  from: "渋谷駅 東口",
  walk: 6,
  meters: 420,
};

/** 最初に開く組み合わせ（前回の選択があればブラウザ側でそちらに切り替える） */
const START = { station: "shibuya", purpose: "work" };

/**
 * トップのヒーロー：「渋谷で作業・勉強したい。」の駅と目的を選ぶと、その場で店のカードが変わる。
 * 最初の組み合わせの店はHTMLに出す（SEO）。ほかの組み合わせは /top-picks.json を読む。
 * 右側は駅から歩くルート動画。表示されてから読み込み、LCPはポスター画像。
 */
export function RouteHero({ workCount, dogCount }: { workCount: number; dogCount: number }) {
  const purposes = TOP_PURPOSES.map(({ key, label, verb, icon, dog }) => ({ key, label, verb, icon, dog }));
  return (
    <section className="rh">
      {/* LCPになるポスター画像を先に読み込む（React 19 が head へ移す） */}
      <link rel="preload" as="image" href={FEATURE.poster} fetchPriority="high" />
      <div className="wrap rh-in">
        <div className="rh-copy">
          <h1 className="rh-h1">東京の作業カフェ{workCount}店と犬と入れるお店{dogCount}店を、駅と目的から</h1>
          <PickSentence stations={topStations()} purposes={purposes} start={START} initial={picksFor(START.station, START.purpose)} />
        </div>
        <div className="rh-stage">
          <div className="rh-phone">
            <RouteVideo src={FEATURE.video} poster={FEATURE.poster} label={`${FEATURE.from}から${FEATURE.name}までの道のり（徒歩約${FEATURE.walk}分）`} />
          </div>
          <span className="rh-float f1" aria-hidden>徒歩{FEATURE.walk}分<small>{FEATURE.meters}m・{FEATURE.from}から</small></span>
          <span className="rh-float f2" aria-hidden>電源あり<small>公式に記載</small></span>
          <span className="rh-float f3" aria-hidden>Wi-Fi無料<small>1日3時間まで</small></span>
        </div>
      </div>
    </section>
  );
}
