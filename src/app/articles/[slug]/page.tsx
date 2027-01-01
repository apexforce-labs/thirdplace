import SbNewYearFinder from "@/components/SbNewYearFinder";
import NyDayFinder from "@/components/NyDayFinder";
import ShareLoungeFinder from "@/components/ShareLoungeFinder";
import LongStayFinder from "@/components/LongStayFinder";
import { KOMEDA_NY_CHECKED, komedaNewYear } from "@/data/komedaNewYear";
import type { Metadata } from "next";
import type { Article } from "@/lib/types";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articleBySlug, articles } from "@/data/articles";
import { listingById, stationSlugsFor } from "@/data/listings";
import type { Listing } from "@/data/listings";
import { ArticleBox, seatsOf, shortHours } from "@/components/ArticleParts";
import { ArticleTable, type TableGroup, type TableRow } from "@/components/ArticleTable";
import { ArticleChooser, type ChooserOption } from "@/components/ArticleChooser";
import { powerInfo, wifiInfo } from "@/lib/keyinfo";
import { dogParkingText } from "@/lib/dog";
import { stationBySlug } from "@/data/stations";
import { buildFaq, chainName } from "@/lib/articleFaq";
import { OG_BASE, SITE_URL } from "@/lib/site";
import { articleModified } from "@/lib/aiSummary";
import { DOG_EXTRAS, parseDogQuery } from "@/lib/dogFinder";
import { placeItemListLd } from "@/lib/placeLd";
import { holidayActive, holidayFor } from "@/data/holidayHours";
import { clusterOf } from "@/lib/clusters";
import { ClusterMap, ClusterNav } from "@/components/ClusterMap";
import { ChainNearby } from "@/components/ChainNearby";
import { ExamVenues } from "@/components/ExamVenues";
import { StationSave } from "@/components/MyStation";
import { stationOptions } from "@/lib/stationOptions";

export const dynamicParams = false;
const NEW_YEAR_SLUGS = ["new-year-cafe-hours-tokyo", "renoir-new-year-hours", "starbucks-new-year-hours"];
export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = articleBySlug((await params).slug);
  if (!a) return {};
  const shops = [...new Set(a.body.flatMap((b) => b.listings ?? []))].map(listingById).filter((l) => l !== undefined);
  return {
    title: a.title, description: a.lead, alternates: { canonical: `/articles/${a.slug}/` },
    openGraph: {
      ...OG_BASE, type: "article", title: a.title, description: a.lead, url: `/articles/${a.slug}/`,
      publishedTime: a.publishedAt, modifiedTime: articleModified(a, shops),
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = articleBySlug((await params).slug);
  if (!a) notFound();
  const station = a.station ? stationBySlug(a.station) : undefined;
  const purpose = a.purpose ?? "work";
  const shopIds = [...new Set(a.body.flatMap((b) => b.listings ?? []))];
  const shops = shopIds.map((id) => listingById(id)).filter((l) => l !== undefined);
  // よくある質問は質問だけを見せて、答えは開くと出る（検索語を含む質問は全部残す）
  const faq = buildFaq(a, shops);
  const chain = chainName(a);
  const pickOf = new Map((a.picks ?? []).map((p) => [p.id, p]));
  // 「1. 店名」の見出しは、下の店カードと中身が重なる。「向いている人」だけカードに移して、見出しは出さない
  const fitOf = new Map<string, string>();
  const shopSections = new Set<number>();
  a.body.forEach((b, i) => {
    const m = b.h?.match(/^\d+\.\s*(.+)$/);
    if (!m || b.listings) return;
    const l = shops.find((x) => x.name === m[1] || x.name.includes(m[1]) || m[1].includes(x.name));
    if (!l) return;
    shopSections.add(i);
    const fit = b.points?.find((t) => t.startsWith("向いている人："))?.slice(7);
    if (fit && !fitOf.has(l.id)) fitOf.set(l.id, fit);
  });
  const toRow = (l: Listing): TableRow => {
    const h = shortHours(l.hours);
    const pk = pickOf.get(l.id);
    return {
      id: l.id,
      fullName: l.name,
      // チェーンの記事では「コメダ珈琲店」などの共通の頭を省いて短くする
      name: chain && l.name.includes(chain) ? l.name.slice(l.name.indexOf(" ") + 1) || l.name : l.name,
      station: l.station,
      stationName: stationBySlug(l.station)?.name ?? "",
      access: shortAccess(l.access),
      hours: h?.replace(/ ほか$/, ""),
      hoursMore: !!h?.endsWith(" ほか"),
      seats: seatsOf(l),
      power: powerInfo(l).level,
      wifi: wifiInfo(l).level,
      dog: l.dog ? { where: l.dog.where, menu: !!l.dog.menu, parking: l.dog.parking === "own", whereNote: l.dog.whereNote, parkingText: dogParkingText(l.dog) } : undefined,
      lat: l.lat,
      lng: l.lng,
      note: l.note,
      closed: l.facts.find((f) => f.label === "定休日")?.value,
      hoursFull: l.hours,
      pick: pk ? { label: pk.label, why: pk.why } : undefined,
      fit: fitOf.get(l.id),
      photo: !!l.photos?.length,
      holiday: holidayFor(l.id)?.summary,
    };
  };
  const groups: TableGroup[] = a.body
    .filter((b) => b.listings)
    .map((b) => ({ h: b.h, rows: b.listings!.map((id) => listingById(id)).filter((l) => l !== undefined).map(toRow) }));
  // 結論に選んだ店は、表の中でも上に出す
  for (const g of groups) g.rows.sort((x, y) => (y.pick ? 1 : 0) - (x.pick ? 1 : 0));
  // 日にち別の一覧表（1列目が店名）。表そのものが記事の中身なので、たたまずに出す。top の表は店の一覧より前に出す
  const dtable = (b: (typeof body)[number], i: number) => {
    const t = b.table!;
    return (
      <section key={i} className="art-dtable">
                {b.h && <h2>{b.h}</h2>}
                {b.p && <p>{b.p}</p>}
                <div className="art-dtable-scroll">
                  <table>
                    <thead><tr>{t.cols.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
                    <tbody>
                      {t.rows.map((r) => (
                        <tr key={r[0]}>
                          <th scope="row">{r[0]}</th>
                          {r.slice(1).map((v, j) => <td key={j} className={v === "休" ? "off" : ["メモ", "年明けに開く日"].includes(t.cols[j + 1]) ? "memo" : undefined}>{v}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {t.note && <p className="art-dtable-note">{t.note}</p>}
        {b.more && <p className="art-dtable-more"><Link href={b.more.href}>{b.more.label} →</Link></p>}
              </section>);
  };
  // 「よく使う駅を登録」。スタバの検索の下、なければ店の一覧の下に出す
  const opts = purpose === "work" || purpose === "dog" ? stationOptions(purpose) : [];
  const oneStation = shops.length > 0 && shops.every((l) => l.station === shops[0].station) ? shops[0].station : undefined;
  const stationBox = (purpose === "work" || purpose === "dog") && opts.length > 0
    ? <StationSave options={opts} purpose={purpose} suggest={[a.station, oneStation].find((s) => s && opts.some((o) => o.slug === s))} />
    : null;
  const answer = a.answer ?? autoAnswer(a.purpose === "dog", shops, chain);
  const chooser = buildChooser(a, groups, chain, purpose === "dog" ? "dog" : "work");
  // タイトルは「｜」の前を大きく、後ろを小さく（h1 の文字はそのまま）
  const [titleMain, ...titleRest] = a.title.split("｜");
  const last = a.body[a.body.length - 1];
  const foot = last && !last.h && !last.listings && !last.links ? last : undefined;
  // 店の一覧は表にまとめるので、本文の店リストと「駅ごとの店」の箇条書き（表の駅チップと同じ内容）は出さない
  const body = (foot ? a.body.slice(0, -1) : a.body).filter((b, i) => !b.listings && !(groups.length > 0 && shopSections.has(i)) && !(b.points && b.h && /^(駅ごとの\d*店|エリアで探す)$/.test(b.h)));
  // 同じ駅の、目的が違う記事（例：恵比寿の作業カフェ ⇄ 恵比寿の犬と行けるお店）
  const sameStation = a.station ? articles.filter((x) => x.station === a.station && x.slug !== a.slug && (x.purpose ?? "work") !== purpose) : [];
  const url = `${SITE_URL}/articles/${a.slug}/`;
  // トピッククラスター：パンくずを「トップ / 犬と行く / まとめ記事 / この記事」にする
  const cl = clusterOf(a.slug);
  // まとめの地図・ページ下の案内に出る記事。本文の「あわせて見る」から同じリンクを外して、重ねて出さない
  const covered = new Set<string>(
    !cl || cl.cluster.nav === false ? []
      : cl.group ? [cl.cluster.pillar, ...cl.group.items.map((i) => i.slug)]
      : cl.cluster.groups.flatMap((g) => g.items.map((i) => i.slug)),
  );
  const isCovered = (href: string) => covered.has(href.match(/^\/articles\/([^/?#]+)\/?$/)?.[1] ?? "");
  const pillar = cl?.group ? articleBySlug(cl.cluster.pillar) : undefined;
  const crumbs = cl
    ? [{ name: cl.cluster.hub.label, href: cl.cluster.hub.href }, ...(pillar ? [{ name: cl.cluster.name, href: `/articles/${pillar.slug}/` }] : [])]
    : [{ name: "読みもの", href: "/articles/" }];
  const ld = [
    {
      "@context": "https://schema.org", "@type": "Article",
      headline: a.title, description: a.lead, url, mainEntityOfPage: url, inLanguage: "ja",
      datePublished: a.publishedAt, dateModified: articleModified(a, shops),
      author: { "@type": "Organization", name: "Third place", url: `${SITE_URL}/about/` },
      publisher: { "@type": "Organization", name: "Third place", url: `${SITE_URL}/` },
      image: `${SITE_URL}/og.png`,
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "トップ", item: `${SITE_URL}/` },
        ...crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 2, name: c.name, item: `${SITE_URL}${c.href}` })),
        { "@type": "ListItem", position: crumbs.length + 2, name: a.title, item: url },
      ],
    },
    ...(shops.length ? [placeItemListLd(a.title, shops)] : []),
    ...(faq.length ? [{
      "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    }] : []),
  ];
  return (
    <div className="wrap">
      <article className="article">
        <nav className="crumbs" aria-label="パンくず">
          <Link href="/">トップ</Link>
          {crumbs.map((c) => <span key={c.href} style={{ display: "contents" }}><span>/</span><Link href={c.href}>{c.name}</Link></span>)}
        </nav>
        <h1 className="art-h1">{titleMain}{titleRest.length > 0 && <small className="art-sub">{titleRest.join("｜")}</small>}</h1>
        {answer && (
          <div className="art-lede">
            <p className="art-answer">{answer}</p>
            {a.dogStats && a.dogStats.length > 0 && (
              <ul className="art-stats" aria-label="内訳">
                {a.dogStats.filter((x) => (x.n ?? 0) > 0).map((x) => (
                  <li key={x.q}>
                    <Link href={`/dog/?${x.q}`}><b className="num">{x.n}<span>店</span></b><small>{x.label}</small></Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {a.spots && a.spots.length > 0 && (
          <ul className="art-spots" aria-label="場所ごとのルール">
            {a.spots.map((sp) => (
              <li key={sp.name} className={`art-spot is-${sp.status}`}>
                <div className="art-spot-head">
                  <span className="art-spot-badge">{sp.badge}</span>
                  <h2>{sp.name}<small>{sp.area}</small></h2>
                </div>
                {sp.newyear && <p className={`art-spot-ny${sp.nyWarn ? " is-warn" : ""}`}><b>三が日</b><span>{sp.newyear}</span></p>}
                <ul className="art-spot-rules">{sp.rules.map((r) => <li key={r}>{r}</li>)}</ul>
                <p className="art-spot-foot">
                  <a href={sp.src.url} rel="noopener" target="_blank">出典：{sp.src.label}</a>
                  {sp.near?.map((id) => {
                    const l = listingById(id);
                    return l ? <a key={id} href={`#listing-${id}`} className="art-spot-near">帰りに → {l.name}</a> : null;
                  })}
                </p>
              </li>
            ))}
          </ul>
        )}
        {a.examVenues && a.examVenues.length > 0 && <ExamVenues venues={a.examVenues} />}
        {chooser && !a.spots?.length && !a.examVenues?.length && <ArticleChooser {...chooser} total={new Set(groups.flatMap((g) => g.rows.map((r) => r.id))).size} mode={purpose === "dog" ? "dog" : "work"} />}
        {groups.length > 0 && <p className="art-dek">{a.lead}</p>}
        <p className="art-date num">{articleModified(a, shops).replaceAll("-", ".")} 更新<span>各店の公式ページで確認</span></p>
        {a.dogQuery !== undefined && (
          <Link href={`/dog/${a.dogQuery ? `?${a.dogQuery}` : ""}`} className="art-finder">
            <span className="k">条件を足して探す</span>
            <b>駅や犬の大きさも選んで、この中から絞り込む</b>
            <span className="d">{dogQueryLabel(a.dogQuery)}を選んだ状態で開きます</span>
          </Link>
        )}
        {body.map((b, i) =>
          b.navCards ? (
            <nav key={i} className="ny-nav" aria-label={b.h ?? "チェーンから探す"}>
              {b.h && <h2>{b.h}</h2>}
              <ul>{b.navCards.map((c) => <li key={c.href}><Link href={c.href}><b>{c.title}</b><span>{c.sub}</span></Link></li>)}</ul>
            </nav>
          ) : b.nyHub ? (
            <section key={i}>{b.h && <h2 className="ny-h">{b.h}</h2>}<NyDayFinder rows={b.nyHub.rows} checked={b.nyHub.checked} note={b.nyHub.note} placeholder={b.nyHub.placeholder} /></section>
          ) : b.sbFinder ? <SbNewYearFinder key={i} ward={b.sbFinder.ward} wardHref={b.sbFinder.wardHref} slot={stationBox} /> : b.komedaFinder ? (
            <SbNewYearFinder key={i} slot={stationBox} rows={komedaNewYear} brand="コメダ" href="https://www.komeda.co.jp/shop/detail.html?id={id}" legend={`${KOMEDA_NY_CHECKED.slice(5).replace("-", "/")}にコメダ公式の店舗ページで確認。電源・Wi-Fiも公式の表示。店名から公式ページへ`} />
          ) : b.longStay ? (
            <LongStayFinder key={i} work={Object.fromEntries(stationSlugsFor("work").map((s) => [s, stationBySlug(s)?.name ?? s]))} />
          ) : b.shareLounge ? (
            <ShareLoungeFinder key={i} work={Object.fromEntries(stationSlugsFor("work").map((s) => [s, stationBySlug(s)?.name ?? s]))} />
          ) : b.table && b.top ? dtable(b, i) : null,
        )}
        {groups.length > 0 && <ArticleTable groups={groups} mode={purpose === "dog" ? "dog" : "work"} detail={!!chain} />}
        {chain && <ChainNearby chain={chain} shops={shops} />}
        {!body.some((b) => b.sbFinder || b.komedaFinder) && (groups.length > 0 || body.some((b) => b.nyHub)) && stationBox}
        {a.voices && a.voices.length > 0 && (
          <section className="art-voices" aria-label="行ってみたひとこと">
            {a.voices.map((v, i) => {
              const l = v.id ? listingById(v.id) : undefined;
              return (
                <figure key={i} className="art-voice">
                  <figcaption><span className="art-voice-av" aria-hidden>{(v.by ?? "kohh").slice(0, 1)}</span>{v.by ?? "kohh"}<span>{v.when}{l ? `・${l.name}` : ""}</span></figcaption>
                  <blockquote>{v.text}</blockquote>
                </figure>
              );
            })}
          </section>
        )}
        {groups.length === 0 && <p className="lead">{a.lead}</p>}
        {cl && !cl.group && cl.cluster.nav !== false && <ClusterMap cluster={cl.cluster} />}
        {body.map((b, i) => {
          if (b.links) {
            const items = b.links.filter((l) => !isCovered(l.href));
            if (!items.length) return null;
            return (
              <section key={i} className="art-links">
                {b.h && <h2>{b.h}</h2>}
                <ul>{items.map((l) => <li key={l.href}><Link href={l.href}>{l.label} →</Link></li>)}</ul>
              </section>
            );
          }
          if (b.sbFinder || b.komedaFinder || b.nyHub || b.navCards || b.shareLounge || b.longStay) return null;
          if (b.table) return b.top ? null : dtable(b, i);
          if (!b.h) return <p key={i} className="art-foot">{b.p}</p>;
          // 店の一覧がある記事では、見出しだけを見せて中身は開くと出る（検索語を含む見出しと本文は残す）
          if (groups.length > 0) {
            return (
              <details key={i} className="art-fold">
                <summary><h2>{b.h}</h2></summary>
                {b.points && <ul>{b.points.map((t, j) => <li key={j}>{t}</li>)}</ul>}
                {b.p && <p>{b.p}</p>}
              </details>
            );
          }
          return <ArticleBox key={i} h={b.h} icon={b.icon} points={b.points} p={b.p} />;
        })}
        {a.station && station && (
          <nav className="art-next" aria-label={`${station.name}駅でもっと探す`}>
            <h2>{station.name}駅でもっと探す</h2>
            <Link href={`/${purpose}/${a.station}/`} className="art-next-main">
              <b>{purpose === "dog" ? `${station.name}駅で犬と入れるお店をすべて見る` : `${station.name}駅の作業カフェをすべて見る`}</b>
              <span>地図と条件（{purpose === "dog" ? "店内OK・駐車場など" : "電源・Wi-Fi・営業時間など"}）で絞り込めます</span>
            </Link>
            {sameStation.length > 0 && (
              <ul>
                {sameStation.map((x) => (
                  <li key={x.slug}>
                    <Link href={`/articles/${x.slug}/`}><small>{x.purpose === "dog" ? "犬と行く" : "作業・勉強"}</small>{x.title.split("｜")[0]}</Link>
                  </li>
                ))}
              </ul>
            )}
          </nav>
        )}
        {cl?.group && <ClusterNav slug={a.slug} />}
        {holidayActive() && !NEW_YEAR_SLUGS.includes(a.slug) && shops.some((l) => holidayFor(l.id)) && (
          <section className="art-links">
            <h2>年末年始（12/29〜1/3）に行くなら</h2>
            <ul>
              <li><Link href="/articles/new-year-cafe-hours-tokyo/">元日に開いているカフェ・休む店 →</Link></li>
              {shops.some((l) => l.id.startsWith("starbucks-")) && <li><Link href="/articles/starbucks-new-year-hours/">スタバの年末年始（掲載店の日別一覧） →</Link></li>}
              {shops.some((l) => /^(renoir|nyc)-/.test(l.id)) && <li><Link href="/articles/renoir-new-year-hours/">ルノアールの年末年始（全店の日別一覧） →</Link></li>}
            </ul>
          </section>
        )}
        {faq.length > 0 && (
          <section className="art-faq" aria-label="よくある質問">
            <h2>よくある質問</h2>
            {faq.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </section>
        )}
        {foot && <p className="art-foot">{foot.p}</p>}
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </div>
  );
}

/** 「東京メトロ東西線 神楽坂駅から徒歩3分」→「神楽坂駅 徒歩3分」。読み取れなければ最初の区切りまで */
function shortAccess(access: string) {
  const m = access.match(/([^\s、・／]+駅)[^、／]*?(徒歩約?[\d〜~]+分|すぐ|直結)/);
  return m ? `${m[1]} ${m[2]}` : access.split(/[、。／]/)[0];
}

/** 答えの一文を店舗データから数えて作る（公式に書かれている数だけ） */
function autoAnswer(dog: boolean, shops: Listing[], chain?: string) {
  const n = shops.length;
  if (n === 0) return undefined;
  if (dog) {
    const inside = shops.filter((l) => l.dog?.where === "inside").length;
    const terrace = shops.filter((l) => l.dog?.where === "terrace").length;
    const menu = shops.filter((l) => l.dog?.menu).length;
    const parking = shops.filter((l) => l.dog?.parking === "own").length;
    const where = inside === n ? `${n}店すべて犬と店内に入れる。`
      : terrace === n ? `${n}店すべてテラス席で犬と過ごせる。`
      : `${n}店のうち、犬と店内に入れるのは${inside}店${terrace ? `、テラス席のみは${terrace}店` : ""}。`;
    const extra = [menu ? `犬ごはんあり${menu}店` : "", parking ? `お店の駐車場あり${parking}店` : ""].filter(Boolean).join("、");
    return where + (extra ? `${extra}。` : "");
  }
  const power = shops.filter((l) => powerInfo(l).level === "yes" || powerInfo(l).level === "some").length;
  const wifi = shops.filter((l) => wifiInfo(l).level === "yes").length;
  const wifiText = `Wi-Fiは${wifi === n ? `${n}店すべて` : `${n}店中${wifi}店`}で公式に記載あり。`;
  // チェーンの記事は「〜にコンセントはある？」と聞かれるので、はい・いいえを先に言う
  if (chain) {
    if (power === 0) return `${chain}の公式の店舗ページには、コンセントの記載がありません（${n}店で確認）。${wifiText}`;
    if (power === n) return `${chain}は、公式情報で確認した${n}店すべてにコンセントの記載があります。${wifiText}`;
    return `${chain}のコンセントは店によって違います。公式情報で確認した${n}店中${power}店に電源の記載あり。${wifiText}`;
  }
  return `${n}店中${power}店に電源あり。Wi-Fiは${wifi === n ? "全店" : `${wifi}店`}。`;
}

/** 「seat=inside&x=menu」→「店内OK・犬用メニュー」 */
function dogQueryLabel(qs: string) {
  const q = parseDogQuery(qs);
  const parts = [
    q.w ?? "",
    q.size ? ["", "小型犬", "中型犬", "大型犬"][q.size] : "",
    q.seat === "inside" ? "店内OK" : q.seat === "terrace" ? "テラス席" : "",
    ...q.x.map((k) => DOG_EXTRAS.find((e) => e.k === k)!.label),
  ].filter(Boolean);
  return parts.length ? `「${parts.join("・")}」` : "条件なし";
}

/** 最初の画面の「選んで1店に絞る」。チェーンの記事は駅で、目的別のおすすめがある記事はおすすめの理由で選ぶ */
function buildChooser(a: Article, groups: TableGroup[], chain: string | undefined, mode: "work" | "dog"): { question: string; options: ChooserOption[] } | undefined {
  const rows = [...new Map(groups.flatMap((g) => g.rows).map((r) => [r.id, r])).values()];
  if (rows.length < 3) return undefined;
  const powered = (r: TableRow) => r.power === "yes" || r.power === "some";
  const stations = [...new Set(rows.map((r) => r.stationName).filter(Boolean))];
  if (chain && mode === "work" && stations.length >= 3) {
    const byStation = stations
      .map((st) => ({ st, slug: rows.find((r) => r.stationName === st)!.station, rs: rows.filter((r) => r.stationName === st) }))
      .sort((x, y) => Number(y.rs.some(powered)) - Number(x.rs.some(powered)) || y.rs.length - x.rs.length)
      .slice(0, 8);
    return {
      question: "どの駅で使いますか？",
      options: byStation.map(({ st, slug, rs }) => {
        const on = rs.filter(powered);
        return {
          key: st, label: st, mark: on.length > 0,
          kicker: on.length ? `${st}で電源が使える${chain}` : `${st}の${chain}`,
          best: on[0],
          why: on.length ? `${st}の${chain}${rs.length}店のうち、公式にコンセントの記載があるのは${on.length === 1 ? (rs.length === 1 ? "この店" : "この店だけ") : `${on.length}店`}。` : undefined,
          next: on[1] ? { row: on[1], note: "もう1店：" } : undefined,
          empty: on.length ? undefined : { text: `${st}の${chain}${rs.length}店は、公式の店舗ページにコンセントの記載がありません。`, href: `/work/${slug}/`, link: `${st}駅で電源があるカフェを見る` },
        };
      }),
    };
  }
  const picks = (a.picks ?? []).filter((p) => rows.some((r) => r.id === p.id));
  if (picks.length >= 2) {
    const row = (id: string) => rows.find((r) => r.id === id)!;
    return {
      question: mode === "dog" ? "どんなふうに行きますか？" : "どう使いますか？",
      options: picks.slice(0, 6).map((p, i) => {
        const nx = picks[(i + 1) % picks.length];
        return { key: p.id + i, label: p.label, kicker: `${p.label}なら、この1店`, best: row(p.id), why: p.why, next: picks.length > 2 ? { row: row(nx.id), note: "ほかの候補：" } : undefined };
      }),
    };
  }
  return undefined;
}
