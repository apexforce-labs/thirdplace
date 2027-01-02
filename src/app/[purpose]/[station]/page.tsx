import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { stationBySlug, stations } from "@/data/stations";
import { purposeBySlug, readyPurposes } from "@/lib/purposes";
import type { PurposeSlug } from "@/lib/types";
import { DogGroupArt, DogHeroArt, DogWhereBadge } from "@/components/DogWhere";
import { ListingList } from "@/components/ListingList";
import { ListingMap } from "@/components/ListingMap";
import { walkRouteFor } from "@/lib/walkRoutes";
import { ListingFilter } from "@/components/ListingFilter";
import { OpenMarks, OpenNowSummary } from "@/components/OpenNow";
import { encodeWeek, listingWeek } from "@/lib/hours";
import { encodeHoliday, holidayActive, holidayFor } from "@/data/holidayHours";
import { isIndie, powerInfo, wifiInfo } from "@/lib/keyinfo";
import { DOG_GROUPS } from "@/lib/dog";
import { listingsByStation, stationSlugsFor } from "@/data/listings";
import { articles } from "@/data/articles";
import { ShowUntil } from "@/components/ShowUntil";
import { QUICK_PICK_STATIONS, sortByPowerWifi, WorkPicks, WorkCountLine, WorkQuickPicks, WorkStats, WorkTable, WorkTopicChips } from "@/components/WorkStationGuide";
import { topicItems, topicsForStation } from "@/data/workTopics";
import { workDescription, WORK_KW_TEST_STATIONS } from "@/lib/workSeo";
import { stationWorkFaq } from "@/lib/workFaq";
import { dogStationDescription, dogStationTitle, stationDogFaq } from "@/lib/dogSeo";
import { placeItemListLd } from "@/lib/placeLd";
import { SITE_URL } from "@/lib/site";
import { dogRunsNear } from "@/data/dogruns";
import { petShopPath, petShopsAt, stationKm } from "@/data/petShops";
import { MALL_HOW, dogMallsNear } from "@/data/dogMalls";
import { DogRunMap } from "@/components/DogRunMap";
import { DogRunCards } from "@/components/DogRunCards";
import { checkedMonth, fmtDate, latestChecked, stationDogAnswer, stationWorkAnswer } from "@/lib/aiSummary";

type Params = Promise<{ purpose: string; station: string }>;

const CONDITION_ARTICLES: Record<string, { slug: string; label: string; stations?: string[] }[]> = {
  work: [
    // 長居できる店がある駅だけに出す（記事側のカードから各駅の /work/ に戻れる）
    { slug: "long-stay-work-cafe-tokyo", label: "時間制限なしで長居できるカフェ", stations: ["shibuya", "shinjuku", "akihabara", "kichijoji", "sangenjaya", "takadanobaba", "ikebukuro"] },
    { slug: "early-morning-work-cafe-tokyo", label: "朝早くから作業できるカフェ" },
    { slug: "late-night-work-cafe-tokyo", label: "夜おそくまで作業できるカフェ" },
    { slug: "non-smoking-work-cafe-tokyo", label: "全席禁煙で作業できるカフェ" },
    { slug: "komeda-wifi-power", label: "コメダ珈琲のWi-Fiとコンセント" },
    { slug: "chain-cafe-wifi-power", label: "カフェチェーンのWi-Fi・電源比較" },
  ],
  dog: [
    { slug: "dog-lunch-tokyo", label: "犬連れでランチできる店（東京）" },
    { slug: "rainy-day-dog-cafe-tokyo", label: "雨の日も犬と店内で過ごせる店" },
    { slug: "dog-terrace-cafe-tokyo", label: "犬とテラス席で過ごせる店" },
    { slug: "large-dog-cafe-tokyo", label: "大型犬と店内に入れる店" },
    { slug: "dog-cafe-parking-tokyo", label: "駐車場がある犬連れOKの店" },
    { slug: "dog-menu-cafe-tokyo", label: "犬用メニューがある店" },
    { slug: "night-dog-cafe-tokyo", label: "夜22時以降も犬と店内に入れる店" },
    { slug: "dog-cafe-wifi-tokyo", label: "Wi-Fiがあって犬連れで作業できる店" },
  ],
};

export const dynamicParams = false;
export function generateStaticParams() {
  return readyPurposes.flatMap((p) => stationSlugsFor(p.slug).map((station) => ({ purpose: p.slug, station })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { purpose, station } = await params;
  const p = purposeBySlug(purpose); const st = stationBySlug(station);
  if (!p || !st) return {};
  const n = listingsByStation(st.slug, p.slug as PurposeSlug).length;
  if (p.slug === "dog") {
    return {
      title: dogStationTitle(st.name, n),
      description: dogStationDescription(st.name, listingsByStation(st.slug, "dog")),
      alternates: { canonical: `/${p.slug}/${st.slug}/` },
    };
  }
  // 検索結果で「件数」と「いつ確かめたか」が見えるように、確認した年月を title の末尾に入れる（海外ガイドの Updated 表記にならう）
  const ym = checkedMonth(latestChecked(listingsByStation(st.slug, p.slug as PurposeSlug)));
  return {
    // 渋谷・新宿は「渋谷 作業カフェ」の言い方に合わせる検証中（WORK_KW_TEST_STATIONS）
    title: WORK_KW_TEST_STATIONS.has(st.slug)
      ? `${st.name}の作業カフェ${n > 0 ? `${n}選` : ""}｜電源・Wi-Fi・閉店時刻で比較${ym ? `【${ym}確認】` : ""}`
      : `${st.name}駅の作業・電源カフェ${n > 0 ? `${n}選` : ""}｜Wi-Fi・営業時間を比較${ym ? `【${ym}確認】` : ""}`,
    description: workDescription(st.name, listingsByStation(st.slug, p.slug as PurposeSlug), st.slug),
    alternates: { canonical: `/${p.slug}/${st.slug}/` },
  };
}

/** 駅ページの年末年始の案内は三が日まで（店ページの年末年始の営業時間は SHOW_UNTIL まで） */
const NEW_YEAR_STRIP_UNTIL = "2027-01-03";

export default async function Page({ params }: { params: Params }) {
  const { purpose, station } = await params;
  const p = purposeBySlug(purpose); const st = stationBySlug(station);
  if (!p?.ready || !st || !stationSlugsFor(p.slug).includes(st.slug)) notFound();
  const raw = listingsByStation(st.slug, p.slug as PurposeSlug);
  // 犬と行くは「店内OK → テラスのみ → 要確認」の順に並べ、見出しで分ける
  const groups = p.slug === "dog"
    ? DOG_GROUPS.map((g) => ({ ...g, items: raw.filter((l) => l.dog?.where === g.where) })).filter((g) => g.items.length > 0)
    : [{ where: null, title: "", lead: "", items: QUICK_PICK_STATIONS.has(st.slug) ? sortByPowerWifi(raw, st) : raw }];
  const items = groups.flatMap((g) => g.items);
  const flags = items.map((l) => ({ power: ["yes", "some"].includes(powerInfo(l).level), wifi: wifiInfo(l).level === "yes", indie: isIndie(l) }));
  const isWork = p.slug === "work";
  const pageUrl = `${SITE_URL}/${p.slug}/${st.slug}/`;
  const answer = isWork ? stationWorkAnswer(st.name, items) : stationDogAnswer(st.name, items);
  const checked = latestChecked(items);
  const jsonLd: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org", "@type": "CollectionPage",
      name: isWork ? `${st.name}駅で作業・勉強できる電源カフェ` : `${st.name}駅で犬と入れるカフェ・犬連れOKのお店`,
      url: pageUrl, inLanguage: "ja", description: answer,
      ...(checked ? { dateModified: checked } : {}),
      isPartOf: { "@type": "WebSite", name: "Third place", url: `${SITE_URL}/` },
      about: { "@type": "TrainStation", name: `${st.name}駅`, geo: { "@type": "GeoCoordinates", latitude: st.lat, longitude: st.lng } },
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "トップ", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: p.name, item: `${SITE_URL}/${p.slug}/` },
        { "@type": "ListItem", position: 3, name: `${st.name}駅`, item: pageUrl },
      ],
    },
    placeItemListLd(isWork ? `${st.name}駅で作業・勉強できるカフェ` : `${st.name}駅で犬と入れるカフェ・犬連れOKのお店`, items),
  ];
  const faq = isWork ? stationWorkFaq(st.name, items) : p.slug === "dog" ? stationDogFaq(st.name, items) : [];
  if (faq.length) jsonLd.push({
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  });
  const otherPurposes = readyPurposes.filter((x) => x.slug !== p.slug && stationSlugsFor(x.slug).includes(st.slug));
  /* 年末年始の記事への入口（表示期間だけ）。この駅の掲載店のうち、元日も開くと公式に出ている店を数える */
  const hol = items.map((l) => holidayFor(l.id)).filter((h) => h !== undefined);
  const newYear = holidayActive() && new Date().toISOString().slice(0, 10) <= NEW_YEAR_STRIP_UNTIL && (hol.length > 0 || items.some((l) => /^(starbucks|renoir|nyc)-/.test(l.id))) ? {
    open: hol.filter((h) => h.newYearsDay === "open").length,
    starbucks: items.some((l) => l.id.startsWith("starbucks-")),
    renoir: items.some((l) => /^(renoir|nyc)-/.test(l.id)),
  } : null;
  const related = articles.filter((a) => a.station === st.slug && (a.purpose ?? "work") === p.slug);
  const quick = isWork && QUICK_PICK_STATIONS.has(st.slug);
  const conditionLinks = (CONDITION_ARTICLES[p.slug] ?? []).filter((c) => !c.stations || c.stations.includes(st.slug));
  return (
    <div className={`wrap station-page${quick ? " station-compact" : ""}`}>
      <nav className="crumbs" aria-label="パンくず">
        <Link href="/">トップ</Link><span>/</span><Link href={`/${p.slug}/`}>{p.name}</Link><span>/</span><span>{st.name}駅</span>
      </nav>
      <header className={`station-head${p.slug === "dog" ? " station-head-dog" : ""}`}>
        {p.slug === "dog" && (
          <div className="station-head-art" aria-hidden><DogHeroArt /></div>
        )}
        <div className="title">
          <span className="dot" style={{ background: st.lineColor } as CSSProperties} aria-hidden />
          <h1>{isWork ? (WORK_KW_TEST_STATIONS.has(st.slug) ? `${st.name}の作業カフェ${items.length > 0 ? `${items.length}選` : ""}（電源・Wi-Fi・閉店時刻）` : `${st.name}駅で作業・勉強できる電源カフェ${items.length > 0 ? `${items.length}選` : ""}`) : `${st.name}駅で犬と入れるカフェ・犬連れOKのお店${items.length >= 3 ? `${items.length}選` : ""}`}</h1>
        </div>
        {quick && <WorkCountLine items={items} />}
        {quick && <WorkQuickPicks stationName={st.name} at={st} items={items} />}
        {quick ? (checked && <p className="answer-date-line">最終確認 {fmtDate(checked)}・電源・Wi-Fi・席数・営業時間は各店の公式情報から</p>) : (<p className="answer-box"><b>まとめ</b>{answer}{checked && <span className="answer-date">最終確認 {fmtDate(checked)}</span>}</p>)}
        <OpenNowSummary items={items.map((l) => ({ id: l.id, name: l.name, week: encodeWeek(listingWeek(l)), hol: encodeHoliday(l.id) }))} filterable={isWork} />
        <OpenMarks />
        {isWork && newYear && (
          <ShowUntil until={NEW_YEAR_STRIP_UNTIL}><aside className="season-strip" aria-label="年末年始のおしらせ">
            <b>年末年始（12/29〜1/3）に{st.name}駅で出かける前に</b>
            <Link href="/articles/new-year-cafe-hours-tokyo/">{newYear.open > 0 ? `元日も開く${st.name}駅の店（${newYear.open}店）と休む店 →` : "元日に開いているカフェ・休む店 →"}</Link>
            {newYear.starbucks && <Link href="/articles/starbucks-new-year-hours/">スタバの年末年始（元日も開く店） →</Link>}
            {newYear.renoir && <Link href="/articles/renoir-new-year-hours/">ルノアールの年末年始（店ごとの営業時間） →</Link>}
          </aside></ShowUntil>
        )}
        {related.length > 0 && (
          <p className="station-reads"><span>この駅の読みもの</span>{related.map((a) => <Link key={a.slug} href={`/articles/${a.slug}/`}>{a.title.split("｜")[0]}</Link>)}</p>
        )}
        <p className="blurb">{st.blurb}</p>
        {!quick && <p className="muted">
          {p.slug === "dog"
            ? `${items.length}店。犬連れのルール（店内OK・テラスのみ・要確認）は、各店の公式サイトやお店の掲載情報で確かめたものです（出典は各店のページに）。`
            : `${items.length}店。電源・Wi-Fi・席数・営業時間は各店の公式情報で確かめたものです。`}
        </p>}
        {isWork && !quick && <WorkStats items={items} />}
        {isWork && <WorkTopicChips station={st.slug} stationName={st.name} topics={topicsForStation(st.slug).map((t) => ({ slug: t.slug, label: t.label, n: topicItems(t).length }))} />}
      </header>
      {quick && <h2 className="all-shops-h" id="all-shops">{st.name}駅の作業カフェ 全{items.length}店（地図と一覧）</h2>}
      <div className="station-layout">
        <ListingMap center={{ lat: st.lat, lng: st.lng, label: st.name }} points={items.map((l, i) => ({ id: l.id, name: l.name, lat: l.lat, lng: l.lng, n: i + 1, route: walkRouteFor(l.id) }))} />
        <div className="listing-groups">
          {groups.map((g, gi) => {
            const start = groups.slice(0, gi).reduce((n, x) => n + x.items.length, 0);
            return g.title ? (
              <section key={g.title} className="listing-group" aria-label={g.title}>
                <div className={`group-head group-head-${g.where}`}>
                  {g.where && <DogGroupArt where={g.where} />}
                  <div>
                    <div className="group-h">{g.where && <DogWhereBadge where={g.where} size="lg" />}<h2 className="group-title">{st.name}駅で{g.title}</h2><span className="num">{g.items.length}店</span></div>
                    <p className="group-lead">{g.lead}</p>
                  </div>
                </div>
                <ListingList items={g.items} start={start} mode={p.slug === "dog" ? "dog" : "work"} />
              </section>
            ) : (
              <ListingFilter key="all" flags={flags} shortCount={quick ? 5 : undefined}>
                <ListingList items={g.items} mode="work" />
              </ListingFilter>
            );
          })}
        </div>
      </div>
      {p.slug === "dog" && (() => {
        const near = dogRunsNear(st, 5).slice(0, 3);
        return (
          <section className="dogrun-section" aria-label={`${st.name}駅の近くのドッグラン`}>
            <span className="dogrun-kicker">カフェとは別の情報</span>
            <h2>{st.name}駅の近くのドッグラン</h2>
            {near.length > 0 ? (
              <>
                <p>駅から直線で5km以内にある都立公園のドッグランです。犬を走らせてからカフェへ、という使い方に。都立12公園は共通の利用登録（WEB申請）が必要です。</p>
                <DogRunMap runs={near.map(({ run: r }) => ({ id: r.id, park: r.park, lat: r.lat, lng: r.lng }))} stations={[{ name: st.name, lat: st.lat, lng: st.lng }]} center={st} zoom={13} />
                <DogRunCards items={near} />
              </>
            ) : (
              <p>駅から直線で5km以内に都立公園のドッグランはありません。</p>
            )}
            <Link className="dogrun-more" href="/dogrun/">都立公園のドッグラン12か所と登録のしかたを見る</Link>
          </section>
        );
      })()}
      {p.slug === "dog" && petShopsAt(st.slug).length > 0 && (
        <section className="goods-strip" aria-label={`${st.name}駅の犬の用品・フードの店`}>
          <span className="goods-kicker">帰りに寄れる</span>
          <h2>{st.name}駅で犬のフード・用品が買える店</h2>
          <ul>
            {[...petShopsAt(st.slug)].sort((a, b) => (stationKm(a) ?? 0) - (stationKm(b) ?? 0)).slice(0, 4).map((s) => (
              <li key={s.id}><Link href={`${petShopPath(st.slug)}#shop-${s.id}`}><b>{s.name}</b><span>{s.pitch.split("。")[0]}</span></Link></li>
            ))}
          </ul>
          <Link className="goods-more" href={petShopPath(st.slug)}>{petShopsAt(st.slug).length > 4 ? `ほか${petShopsAt(st.slug).length - 4}店も。` : ""}営業時間・犬連れで入れるかを見る</Link>
        </section>
      )}
      {p.slug === "dog" && dogMallsNear(st.slug).length > 0 && (
        <section className="goods-strip mall-strip" aria-label={`${st.name}駅の近くの犬と入れるショッピングモール`}>
          <span className="goods-kicker">雨の日にも</span>
          <h2>{st.name}駅の近くの犬と入れるショッピングモール</h2>
          <ul>
            {dogMallsNear(st.slug).slice(0, 2).map(({ m, km }) => (
              <li key={m.id}><Link href={`/dog-mall/#mall-${m.id}`}><b>{m.name}</b><span>{MALL_HOW[m.how].label}・駅から約{km.toFixed(1)}km</span></Link></li>
            ))}
          </ul>
          <Link className="goods-more" href="/dog-mall/">東京と横浜の7か所の犬連れのルールを見る</Link>
        </section>
      )}
      {isWork && !quick && <WorkTable items={items} caption={`${st.name}駅の作業カフェ早見表（電源・Wi-Fi・席数・閉店時刻）`} />}
      {isWork && !quick && <WorkPicks stationName={st.name} items={items} />}
      {quick && (
        <details className="more-box">
          <summary>全{items.length}店の早見表（電源・Wi-Fi・席数・閉店時刻）</summary>
          <WorkTable items={items} caption={`${st.name}駅の作業カフェ早見表（電源・Wi-Fi・席数・閉店時刻）`} />
          <WorkPicks stationName={st.name} items={items} />
        </details>
      )}
      {faq.length > 0 && (
        <section className="station-faq" aria-label="よくある質問">
          <h2>{isWork ? `${st.name}駅のカフェ よくある質問` : `${st.name}駅で犬連れ よくある質問`}</h2>
          {quick ? (
            <div className="faq-fold">
              {faq.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                {f.rows?.length ? (
                  <div className="faq-a">
                    {f.lead}
                    <ul className="faq-rows">
                      {f.rows.map((r) => (
                        <li key={r.id} className={(r.value?.length ?? 0) > 14 ? "faq-long" : undefined}>
                          <Link href={`/place/${r.id}/`}>{r.name}</Link>
                          <span className="faq-meta">
                            {r.value && <span className="faq-val">{r.value}</span>}
                            {r.power && <span className="faq-power">電源</span>}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : <div className="faq-a">{f.a}</div>}
                </details>
              ))}
            </div>
          ) : (
          <dl>
            {faq.map((f) => (
              <div key={f.q}>
                <dt>{f.q}</dt>
                {f.rows?.length ? (
                  <dd>
                    {f.lead}
                    <ul className="faq-rows">
                      {f.rows.map((r) => (
                        <li key={r.id} className={(r.value?.length ?? 0) > 14 ? "faq-long" : undefined}>
                          <Link href={`/place/${r.id}/`}>{r.name}</Link>
                          <span className="faq-meta">
                            {r.value && <span className="faq-val">{r.value}</span>}
                            {r.power && <span className="faq-power">電源</span>}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </dd>
                ) : <dd>{f.a}</dd>}
              </div>
            ))}
          </dl>
          )}
        </section>
      )}
      {otherPurposes.length > 0 && (
        <p className="station-also">
          {otherPurposes.map((x) => (
            <Link key={x.slug} href={`/${x.slug}/${st.slug}/`}>{st.name}駅で{x.verb}カフェ</Link>
          ))}
          もあります。
        </p>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {related.length > 0 && (
        <nav className="station-articles" aria-label={`${st.name}駅の読みもの`}>
          <h2>{st.name}駅の読みもの</h2>
          <ul>
            {related.map((a) => (
              <li key={a.slug}><Link href={`/articles/${a.slug}/`}>{a.title}</Link></li>
            ))}
          </ul>
        </nav>
      )}
      {conditionLinks.length > 0 && (
        <nav className="station-articles" aria-label="条件でさがす">
          <h2>条件でさがす</h2>
          <ul>
            {conditionLinks.map((c) => (
              <li key={c.slug}><Link href={`/articles/${c.slug}/`}>{c.label}</Link></li>
            ))}
          </ul>
        </nav>
      )}
      {stationSlugsFor(p.slug).length > 1 && (
      <nav className="other-stations" aria-label="ほかの駅">
        <h2>ほかの駅</h2>
        <ul>
          {stations.filter((s) => s.slug !== st.slug && stationSlugsFor(p.slug).includes(s.slug)).map((s) => (
            <li key={s.slug}><Link href={`/${p.slug}/${s.slug}/`}>{s.name}<span className="num">{listingsByStation(s.slug, p.slug as PurposeSlug).length}</span></Link></li>
          ))}
        </ul>
      </nav>
      )}
    </div>
  );
}
