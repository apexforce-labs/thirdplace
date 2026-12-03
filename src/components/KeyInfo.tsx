import type { Listing } from "@/data/listings";
import { ArtIcon } from "@/components/ArticleParts";
import { isIndie, smokeInfo, workKeyInfo, type KeyItem } from "@/lib/keyinfo";
import { DOG_WHERE, dogMenuText } from "@/lib/dog";

const ICON = { power: "power", wifi: "wifi", limit: "clock", smoke: "smoke" } as const;

/** 一覧カード用：電源・Wi-Fi・時間制限を小さなチップで並べる */
export function KeyChips({ l }: { l: Listing }) {
  const items = workKeyInfo(l);
  return (
    <ul className="key-chips" aria-label="設備">
      {items.map((it) => (
        <li key={it.key} className={`kc kc-${it.key} lv-${it.level}`} title={it.detail}>
          <ArtIcon name={ICON[it.key]} />
          <span className="kc-l">{it.key === "limit" ? "時間制限" : it.label}</span>
          <b>{it.short}</b>
        </li>
      ))}
    </ul>
  );
}

/** 一覧カード用：犬の入店ルールを大きなバッジで */
export function DogBadge({ d }: { d: NonNullable<Listing["dog"]> }) {
  return (
    <span className={`dog-badge dw-${d.where}`}>
      <ArtIcon name={d.where === "terrace" ? "terrace" : "dog"} />
      {DOG_WHERE[d.where]}
    </span>
  );
}

export function IndieTag({ l }: { l: Listing }) {
  return isIndie(l) ? <span className="indie-tag">チェーン以外</span> : null;
}

/** 店舗ページ上部の「ひと目でわかる」タイル */
export function KeyTiles({ l, mode }: { l: Listing; mode: "work" | "dog" }) {
  const tiles: (KeyItem & { icon: Parameters<typeof ArtIcon>[0]["name"] })[] = [];
  if (mode === "dog" && l.dog) {
    const d = l.dog;
    tiles.push(
      { key: "power", icon: d.where === "terrace" ? "terrace" : "dog", label: "犬の入店", level: d.where === "inside" ? "yes" : d.where === "terrace" ? "some" : "unknown", short: DOG_WHERE[d.where], detail: d.whereNote },
      { key: "wifi", icon: "food", label: "犬ごはん", level: d.menu ? "yes" : "unknown", short: dogMenuText(d) },
      { key: "smoke", icon: "store", label: "お店の駐車場", level: d.parking === "own" ? "yes" : d.parking === "none" ? "no" : "unknown", short: d.parking === "own" ? "あり" : d.parking === "none" ? "なし" : "記載なし", detail: d.parkingNote },
    );
  } else {
    for (const it of workKeyInfo(l)) tiles.push({ ...it, icon: ICON[it.key] });
    const sm = smokeInfo(l);
    if (sm) tiles.push({ ...sm, icon: "smoke" });
  }
  return (
    <section className={`key-tiles mode-${mode}`} aria-label="ひと目でわかる情報">
      <div className="kt kt-hours">
        <span className="kt-h"><ArtIcon name="clock" />営業時間</span>
        <b className="kt-v">{l.hours}</b>
      </div>
      {tiles.map((t) => (
        <div key={t.label} className={`kt lv-${t.level}`}>
          <span className="kt-h"><ArtIcon name={t.icon} />{t.label}</span>
          <b className="kt-v">{t.short}</b>
          {t.detail && t.detail !== t.short && <span className="kt-d">{t.detail}</span>}
        </div>
      ))}
    </section>
  );
}
