import type React from "react";
import type { ArticleIcon } from "@/lib/types";
import type { Listing } from "@/data/listings";
import { DOG_WELCOME_LEGEND, DOG_WHERE } from "@/lib/dog";
import { DogWelcomePaws, DogWhereBadge } from "./DogWhere";

const fact = (l: Listing, label: string) => l.facts.find((f) => f.label === label)?.value;
/** 公式に「ある」と書かれているか（記載なし・紹介記事だけの情報は数えない） */
const officialYes = (v?: string) => !!v && !/記載なし|紹介記事/.test(v);
/** 席数。「全N席」があればそれ、なければ「禁煙64席・加熱式たばこ専用30席」のような内訳を合計する */
export const seatsOf = (l: Listing) => {
  const v = fact(l, "席数");
  if (!v) return undefined;
  const all = v.match(/全\s*(\d+)\s*席/);
  if (all) return Number(all[1]);
  const parts = [...v.replace(/（[^）]*）/g, "").matchAll(/(\d+)\s*席/g)].map((m) => Number(m[1]));
  return parts.length ? parts.reduce((a, b) => a + b, 0) : undefined;
};

const ic = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
export function ArtIcon({ name }: { name: ArticleIcon | "store" }) {
  switch (name) {
    case "power":
      return <svg {...ic}><path d="M9 3v5M15 3v5" /><path d="M6 8h12v3a6 6 0 0 1-12 0z" /><path d="M12 17v4" /></svg>;
    case "wifi":
      return <svg {...ic}><path d="M2.5 9a14 14 0 0 1 19 0" /><path d="M5.5 12.5a9.5 9.5 0 0 1 13 0" /><path d="M8.7 16a5 5 0 0 1 6.6 0" /><circle cx="12" cy="19.3" r="1.2" fill="currentColor" /></svg>;
    case "clock":
      return <svg {...ic}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></svg>;
    case "seat":
      return <svg {...ic}><path d="M7 4v8h10" /><path d="M5 12h14" /><path d="M7 12v8M17 12v8" /></svg>;
    case "smoke":
      return <svg {...ic}><rect x="2.5" y="13" width="15" height="4" rx="1" /><path d="M20 13v4M21.5 9c0-2-1.5-2.5-1.5-4" /></svg>;
    case "dog":
      return <svg {...ic}><path d="M5 9.5 4 5l4 2h6l4-2-1 4.5" /><path d="M5 9.5C5 15 8 19 12 19s7-4 7-9.5" /><circle cx="9.5" cy="12" r=".9" fill="currentColor" /><circle cx="14.5" cy="12" r=".9" fill="currentColor" /><path d="M11 15.5h2" /></svg>;
    case "terrace":
      return <svg {...ic}><path d="M3 9 12 4l9 5z" /><path d="M12 9v11" /><path d="M7 20v-5h10v5" /></svg>;
    case "food":
      return <svg {...ic}><path d="M4 12h16a8 8 0 0 1-16 0z" /><path d="M9 8c0-2 1.5-2 1.5-4M14 8c0-2 1.5-2 1.5-4" /></svg>;
    case "store":
      return <svg {...ic}><path d="M4 9.5 5.5 4h13L20 9.5" /><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0" /><path d="M5.5 11.5V20h13v-8.5" /><path d="M10 20v-4.5h4V20" /></svg>;
    default:
      return <svg {...ic}><circle cx="12" cy="12" r="9" /><path d="M12 11v6" /><circle cx="12" cy="7.5" r="1.1" fill="currentColor" /></svg>;
  }
}

/** 記事冒頭の「ひと目でわかる」ボックス。数字は掲載店の公式情報から自動で数える */
export function ArticleSummary({ items }: { items: Listing[] }) {
  if (items.length === 0) return null;
  const power = items.filter((l) => officialYes(fact(l, "電源"))).length;
  const wifi = items.filter((l) => officialYes(fact(l, "Wi-Fi"))).length;
  const withSeats = items.filter((l) => seatsOf(l) !== undefined);
  const biggest = withSeats.sort((a, b) => (seatsOf(b) ?? 0) - (seatsOf(a) ?? 0))[0];
  const tiles = [
    { icon: "store" as const, tone: "lav", label: "掲載店", value: `${items.length}`, unit: "店" },
    { icon: "power" as const, tone: "sand", label: "電源が公式に記載", value: `${power}`, unit: "店" },
    { icon: "wifi" as const, tone: "mint", label: "Wi-Fiあり", value: `${wifi}`, unit: "店" },
    ...(biggest ? [{ icon: "seat" as const, tone: "rose", label: "いちばん席が多い", value: `${seatsOf(biggest)}`, unit: "席", sub: biggest.name }] : []),
  ];
  return (
    <section className="art-summary" aria-label="ひと目でわかるまとめ">
      <p className="art-summary-title">ひと目でわかる</p>
      <ul>
        {tiles.map((t) => (
          <li key={t.label} className={`tone-${t.tone}`}>
            <span className="art-ic"><ArtIcon name={t.icon} /></span>
            <span className="art-tile-label">{t.label}</span>
            <span className="art-tile-value num">{t.value}<small>{t.unit}</small></span>
            {"sub" in t && t.sub && <span className="art-tile-sub">{t.sub}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

const Mark = ({ ok, unknown }: { ok: boolean; unknown?: string }) =>
  ok ? <span className="mk mk-yes" role="img" aria-label="あり"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span> : <span className="mk mk-no" aria-label={unknown ?? "記載なし"}>—</span>;

/** 掲載店の比較表（電源・Wi-Fi・席数） */
export function ArticleCompare({ items }: { items: Listing[] }) {
  if (items.length === 0) return null;
  return (
    <section className="art-compare" aria-label="お店の比較">
      <p className="art-summary-title">お店をくらべる</p>
      <div className="art-table-wrap">
        <table>
          <thead>
            <tr><th scope="col">お店</th><th scope="col">電源</th><th scope="col">Wi-Fi</th><th scope="col">席数</th></tr>
          </thead>
          <tbody>
            {items.map((l, i) => (
              <tr key={l.id}>
                <th scope="row"><a href={`#listing-${l.id}`}><span className="art-no num">{i + 1}</span>{l.name}</a></th>
                <td><Mark ok={officialYes(fact(l, "電源"))} /></td>
                <td><Mark ok={officialYes(fact(l, "Wi-Fi"))} /></td>
                <td className="num">{seatsOf(l) ?? <span className="mk mk-no" aria-label="記載なし">—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="art-note">✓＝公式ページに記載あり　—＝公式ページに記載なし（店舗で確認）</p>
    </section>
  );
}

/** 見出し＋箇条書きを四角の枠で */
export function ArticleBox({ h, icon = "info", points, p }: { h?: string; icon?: ArticleIcon; points?: string[]; p?: string }) {
  return (
    <section className={`art-box ic-${icon}`}>
      {h && (
        <h2>
          <span className="art-ic"><ArtIcon name={icon} /></span>
          {h}
        </h2>
      )}
      {points && points.length > 0 && (
        <ul>{points.map((t, i) => <li key={i}>{t}</li>)}</ul>
      )}
      {p && <p>{p}</p>}
    </section>
  );
}


/** 犬と行く記事の「ひと目でわかる」。公式サイトに書かれている犬連れのルールから数える */
export function DogSummary({ items }: { items: Listing[] }) {
  if (items.length === 0) return null;
  const count = (w: keyof typeof DOG_WHERE) => items.filter((l) => l.dog?.where === w).length;
  const parking = items.filter((l) => l.dog?.parking === "own").length;
  const tiles = [
    { icon: "store" as const, tone: "lav", label: "掲載店", value: items.length },
    { icon: "dog" as const, tone: "rose", label: "店内OK", value: count("inside") },
    { icon: "terrace" as const, tone: "mint", label: "テラスのみ", value: count("terrace") },
    { icon: "food" as const, tone: "sand", label: "犬ごはんあり", value: items.filter((l) => l.dog?.menu).length },
    { icon: "info" as const, tone: "lav", label: "お店の駐車場あり", value: parking },
  ];
  return (
    <section className="art-summary" aria-label="ひと目でわかるまとめ">
      <p className="art-summary-title">ひと目でわかる</p>
      <ul>
        {tiles.map((t) => (
          <li key={t.label} className={`tone-${t.tone}`}>
            <span className="art-ic"><ArtIcon name={t.icon} /></span>
            <span className="art-tile-label">{t.label}</span>
            <span className="art-tile-value num">{t.value}<small>店</small></span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** 犬と行く記事の比較表（犬が入れる場所・犬用メニュー・席数） */
export function DogCompare({ items }: { items: Listing[] }) {
  if (items.length === 0) return null;
  return (
    <section className="art-compare" aria-label="お店の比較">
      <p className="art-summary-title">お店をくらべる</p>
      <div className="art-table-wrap">
        <table>
          <thead>
            <tr><th scope="col">お店</th><th scope="col">犬が入れる場所</th><th scope="col">歓迎度</th><th scope="col">犬ごはん</th><th scope="col">駐車場</th></tr>
          </thead>
          <tbody>
            {items.map((l, i) => (
              <tr key={l.id}>
                <th scope="row"><a href={`#listing-${l.id}`}><span className="art-no num">{i + 1}</span>{l.name}</a></th>
                <td>{l.dog ? <DogWhereBadge where={l.dog.where} size="sm" /> : <span className="mk mk-no" aria-label="記載なし">—</span>}</td>
                <td>{l.dog && l.dog.where !== "ask" ? <DogWelcomePaws dog={l.dog} /> : <span className="mk mk-no" aria-label="要確認">—</span>}</td>
                <td><Mark ok={!!l.dog?.menu} /></td>
                <td>{l.dog?.parking === "own" ? "あり" : l.dog?.parking === "none" ? "なし" : <span className="mk mk-no" aria-label="記載なし">—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="art-note">お店の公式サイトや、お店が予約サイトに載せている店舗情報に書かれている内容です。✓＝あり　—＝記載なし。「要確認」は、犬と座れる席が書かれていないなど、行く前にお店へ確認したいお店です。{DOG_WELCOME_LEGEND}近くのコインパーキングは各店のページの地図から探せます。</p>
    </section>
  );
}

/** 営業時間の短い表記。最初の時間帯だけを出し、曜日などで変わるときは「ほか」をつける */
export const shortHours = (h: string) => {
  const ranges = [...h.matchAll(/(\d{1,2}:\d{2})\s*[–\-〜～~]\s*(翌?\d{1,2}:\d{2})/g)];
  if (ranges.length === 0) return undefined;
  return `${ranges[0][1]}–${ranges[0][2]}${ranges.length > 1 ? " ほか" : ""}`;
};

type StationGroup = { slug: string; name: string; color: string; items: Listing[] };

/** 記事冒頭の「駅ごとの早見表」。どの駅にどのお店があるかを一目で */
export function StationGlance({ groups, purpose }: { groups: StationGroup[]; purpose: "work" | "dog" }) {
  if (groups.length === 0) return null;
  let n = 0;
  return (
    <section className="art-glance" aria-label="駅ごとのお店">
      <p className="art-summary-title">駅ごとのお店</p>
      {groups.map((g) => (
        <div key={g.slug} className="glance-station">
          <p className="glance-name" style={{ "--line": g.color } as React.CSSProperties}>
            <span className="glance-line" aria-hidden />{g.name}駅<small>{g.items.length}店</small>
          </p>
          <ul>
            {g.items.map((l) => {
              n += 1;
              const hours = shortHours(l.hours);
              const seats = seatsOf(l);
              return (
                <li key={l.id}>
                  <a href={`#listing-${l.id}`} className="glance-shop"><span className="art-no num">{n}</span>{l.name}</a>
                  <span className="glance-tags">
                    {purpose === "dog" ? (
                      <>
                        {l.dog && <DogWhereBadge where={l.dog.where} size="sm" />}
                        {l.dog && <DogWelcomePaws dog={l.dog} />}
                        {l.dog?.menu && <span className="gt gt-on">犬ごはん</span>}
                        {l.dog?.parking === "own" && <span className="gt gt-on">駐車場</span>}
                      </>
                    ) : (
                      <>
                        <span className={`gt ${officialYes(fact(l, "電源")) ? "gt-on" : "gt-off"}`}>電源{officialYes(fact(l, "電源")) ? "あり" : "—"}</span>
                        <span className={`gt ${officialYes(fact(l, "Wi-Fi")) ? "gt-on" : "gt-off"}`}>Wi-Fi{officialYes(fact(l, "Wi-Fi")) ? "あり" : "—"}</span>
                        {seats && <span className="gt num">{seats}席</span>}
                      </>
                    )}
                    {hours && <span className="gt num">{hours}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <p className="art-note">{purpose === "dog" ? "犬連れのルールは、お店の公式サイトや予約サイトの店舗情報に書かれている内容です。" : "電源・Wi-Fiは公式ページに記載があるもの。「—」は記載なし（店舗で確認）。営業時間は代表的な時間帯で、曜日で変わる店は「ほか」。"}お店の名前を押すと、くわしい情報へ移動します。</p>
    </section>
  );
}

/** 記事の冒頭の「結論」。目的ごとに1店ずつ、理由と確かめた設備をカードで見せる（目次は置かない） */
export function ArticlePicks({ title, picks }: { title: string; picks: { label: string; why: string; l: Listing; station: string }[] }) {
  if (picks.length === 0) return null;
  const oneStation = new Set(picks.map((p) => p.station)).size === 1;
  return (
    <section className="art-picks" aria-label="結論">
      <p className="picks-head"><span className="picks-badge">結論</span>{title}</p>
      <ol className="picks-grid">
        {picks.map(({ label, why, l, station }) => {
          const hours = shortHours(l.hours);
          const seats = seatsOf(l);
          return (
            <li key={l.id} className="pick-card">
              <span className="pick-label">{label}</span>
              <a href={`#listing-${l.id}`} className="pick-name">{l.name}</a>
              <span className="pick-why">{why}</span>
              <span className="glance-tags pick-tags">
                {l.dog ? (
                  <>
                    <DogWhereBadge where={l.dog.where} size="sm" />
                    <DogWelcomePaws dog={l.dog} />
                    {l.dog.menu && <span className="gt gt-on">犬ごはん</span>}
                    {l.dog.parking === "own" && <span className="gt gt-on">駐車場</span>}
                  </>
                ) : (
                  <>
                    <span className={`gt ${officialYes(fact(l, "電源")) ? "gt-on" : "gt-off"}`}>電源{officialYes(fact(l, "電源")) ? "あり" : "—"}</span>
                    <span className={`gt ${officialYes(fact(l, "Wi-Fi")) ? "gt-on" : "gt-off"}`}>Wi-Fi{officialYes(fact(l, "Wi-Fi")) ? "あり" : "—"}</span>
                    {seats && <span className="gt num">{seats}席</span>}
                  </>
                )}
                {hours && <span className="gt num">{hours}</span>}
                {!oneStation && <span className="gt">{station}駅</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
