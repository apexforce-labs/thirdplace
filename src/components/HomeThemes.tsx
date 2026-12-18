import Link from "next/link";
import { articles } from "@/data/articles";
import { DOG_CLUSTER, groupCards, shopCount } from "@/lib/clusters";
import { SceneIcon } from "@/components/SceneParts";
import type { Scene } from "@/lib/scenes";
import "./cluster.css";

type Tile = { slug: string; label: string; sub: string; icon: Scene["icon"] };

/** トップの「テーマで選ぶ」タイル。犬はトピッククラスターの子記事、作業は条件別の記事へ */
export const DOG_TILES: Tile[] = [
  { slug: "large-dog-cafe-tokyo", label: "大型犬OK", sub: "店内に入れる", icon: "house" },
  { slug: "dog-inside-cafe-tokyo", label: "店内OK", sub: "大きさ別", icon: "house" },
  { slug: "dog-terrace-cafe-tokyo", label: "テラス席", sub: "散歩のあとに", icon: "terrace" },
  { slug: "rainy-day-dog-cafe-tokyo", label: "雨の日", sub: "駅近・店内だけ", icon: "house" },
  { slug: "morning-dog-cafe-tokyo", label: "朝から", sub: "9時までに開く", icon: "sun" },
  { slug: "night-dog-cafe-tokyo", label: "夜まで", sub: "22時以降も", icon: "moon" },
  { slug: "dog-cafe-parking-tokyo", label: "駐車場あり", sub: "車で行く", icon: "car" },
  { slug: "dog-menu-cafe-tokyo", label: "犬ごはん", sub: "犬用メニュー", icon: "bone" },
];
export const WORK_TILES: Tile[] = [
  { slug: "early-morning-work-cafe-tokyo", label: "朝7時前", sub: "出勤前に作業", icon: "sun" },
  { slug: "late-night-work-cafe-tokyo", label: "22時以降", sub: "夜も作業", icon: "moon" },
  { slug: "non-smoking-work-cafe-tokyo", label: "全席禁煙", sub: "においが苦手", icon: "house" },
  { slug: "chain-cafe-wifi-power", label: "チェーン比較", sub: "電源・Wi-Fi", icon: "plug" },
  { slug: "study-cafe-tokyo", label: "勉強", sub: "長めに座れる", icon: "dish" },
  { slug: "exam-study-cafe-by-station", label: "受験前", sub: "駅ごとの自習", icon: "sun" },
];

export function ThemeTiles({ tiles, tone }: { tiles: Tile[]; tone: "dog" | "work" }) {
  return (
    <ul className={`th-tiles th-${tone}`}>
      {tiles.map((t) => {
        const a = articles.find((x) => x.slug === t.slug);
        if (!a) return null;
        const n = shopCount(a);
        return (
          <li key={t.slug}>
            <Link href={`/articles/${t.slug}/`}>
              <SceneIcon icon={t.icon} />
              <b>{t.label}</b>
              <small>{t.sub}</small>
              {n ? <span className="num">{n}店</span> : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** 区・駅の記事をチップで並べる（犬のクラスター） */
export function DogPlaceChips({ max = 99 }: { max?: number }) {
  const ward = DOG_CLUSTER.groups.find((g) => g.key === "ward");
  const st = DOG_CLUSTER.groups.find((g) => g.key === "station");
  const cards = [...(ward ? groupCards(ward) : []), ...(st ? groupCards(st) : [])].slice(0, max);
  return (
    <ul className="cl-chips th-place">
      {cards.map((c) => <li key={c.slug}><Link href={`/articles/${c.slug}/`}>{c.short}</Link></li>)}
    </ul>
  );
}
