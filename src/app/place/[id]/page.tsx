import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isSponsored, listingById, listings } from "@/data/listings";
import { stationBySlug } from "@/data/stations";
import { SITE_URL } from "@/lib/site";
import { PlacePhotos } from "@/components/PlacePhotos";
import { GoogleMapEmbed } from "@/components/GoogleMapEmbed";
import { WalkRouteMap } from "@/components/WalkRouteMap";
import { googleWalkUrl, walkRouteFor } from "@/lib/walkRoutes";
import { ScoreRadar } from "@/components/ScoreRadar";
import { IndieTag, KeyTiles } from "@/components/KeyInfo";
import { DOG_WELCOME_LEGEND, DOG_WHERE, dogMenuText, dogParkingText, nearbyParkingUrl } from "@/lib/dog";
import { DogGroupArt, DogWelcomePaws, DogWhereBadge } from "@/components/DogWhere";
import { articlesWith, placeAnswer } from "@/lib/aiSummary";
import { placeLd } from "@/lib/placeLd";
import { FavoriteButton } from "@/components/Favorites";
import { VisitReport } from "@/components/VisitReport";
import { NearbyPlaces } from "@/components/NearbyPlaces";
import { OpenMarks } from "@/components/OpenNow";
import { ShopConfirmedBadge } from "@/components/ShopConfirmed";
import { OutboundTaps } from "@/components/OutboundTaps";
import { outType } from "@/lib/outbound";
import { encodeWeek, listingWeek } from "@/lib/hours";
import { encodeHoliday, groupDays, holidayFor } from "@/data/holidayHours";
import { workHubLabel } from "@/lib/workSeo";

export const dynamicParams = false;
export function generateStaticParams() {
  return listings.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const l = listingById((await params).id);
  if (!l) return {};
  const st = stationBySlug(l.station)!;
  const isDog = !l.purposes.includes("work") && l.purposes.includes("dog");
  return {
    title: isDog && l.dog ? `${l.name}（${st.name}）は犬連れ${DOG_WHERE[l.dog.where]}｜犬と入れる席・営業時間${l.dog.menu ? "・犬用メニュー" : ""}` : isDog ? `${l.name}（${st.name}）｜犬連れのルール・営業時間` : `${l.name}（${st.name}）｜電源・Wi-Fi・営業時間`,
    description: isDog
      ? `${l.name}は犬連れ${l.dog ? DOG_WHERE[l.dog.where] : "要確認"}${l.dog?.whereNote ? `（${l.dog.whereNote}）` : ""}。犬と入れる席の条件、営業時間、アクセス（${l.access}）を、お店が出している情報で確かめて載せています。`
      : `${l.name}の電源・Wi-Fi・営業時間・アクセス。${l.access}。`,
    alternates: { canonical: `/place/${l.id}/` },
  };
}

export default async function PlacePage({ params }: { params: Promise<{ id: string }> }) {
  const l = listingById((await params).id);
  if (!l) notFound();
  const st = stationBySlug(l.station)!;
  const purpose = l.purposes[0] ?? "work";
  const isWork = l.purposes.includes("work");
  const route = walkRouteFor(l.id);
  const answer = placeAnswer(l);
  const inArticles = articlesWith(l.id);
  const hol = holidayFor(l.id);
  const pageUrl = `${SITE_URL}/place/${l.id}/`;
  return (
    // data-ask-*：このページから地図・公式・予約を開いた人に、あとで1問だけ聞く（src/components/VisitAsk.tsx）
    <div className="wrap place" data-ask-id={l.id} data-ask-name={l.name} data-ask-q={isWork ? "power" : l.dog ? "dog" : "crowd"} data-ask-station={st.slug} data-ask-station-name={st.name}>
      <nav className="crumbs" aria-label="パンくず">
        <Link href="/">トップ</Link><span>/</span>
        <Link href={`/${purpose}/${st.slug}/`}>{st.name}駅</Link><span>/</span>
        <span>{l.name}</span>
      </nav>
      <header className="spot-head">
        <p className="eyebrow">{st.name}駅・{l.access}</p>
        <h1>{isSponsored(l) && <span className="pr-label">PR</span>}{l.name}</h1>
        {isSponsored(l) && (
          <p className="pr-note">このページは、お店から掲載料をいただいています。電源・Wi-Fi・犬の同伴ルールなどは公式情報のとおりに載せています（<Link href="/ad-policy/">広告・掲載ポリシー</Link>）。</p>
        )}
        <p className="sub">
          <IndieTag l={l} />
          <span>公開情報の確認 {l.checkedAt.replaceAll("-", ".")}</span>
          {l.shopConfirmed && <ShopConfirmedBadge at={l.shopConfirmed.at} role={l.shopConfirmed.role} />}
          <FavoriteButton id={l.id} name={l.name} station={st.slug} stationName={st.name} hours={l.hours} />
        </p>
        <p className="answer-box"><b>まとめ</b>{answer}</p>
      </header>
      <KeyTiles l={l} mode={!isWork && l.dog ? "dog" : "work"} />

      <div className="spot-layout">
        <div>
          <PlacePhotos l={l} />
          {isWork && <ScoreRadar scores={l.scores} />}
          {l.dog && (
            <section className="detail panel dog-panel" aria-labelledby="dog-h">
              <div className="dog-panel-head">
                <h2 id="dog-h">犬と行く前に</h2>
                <DogGroupArt where={l.dog.where} />
              </div>
              <dl>
                <dt>犬が入れる場所</dt><dd className="dog-where-dd"><DogWhereBadge where={l.dog.where} size="lg" /><span className="dog-where-note">{l.dog.whereNote}</span></dd>
                {l.dog.where !== "ask" && (<><dt>犬の歓迎度</dt><dd><DogWelcomePaws dog={l.dog} withText /><br /><small className="dog-welcome-legend">{DOG_WELCOME_LEGEND}</small></dd></>)}
                <dt>犬ごはん</dt><dd>{dogMenuText(l.dog)}</dd>
                <dt>駐車場</dt>
                <dd>
                  {dogParkingText(l.dog)}
                  <br />
                  <a href={nearbyParkingUrl(l)} data-out="route" data-out-link="parking" target="_blank" rel="noopener noreferrer">近くのコインパーキングを地図で見る</a>
                </dd>
              </dl>
            </section>
          )}
          <section className="detail panel" aria-label="確認できた情報">
            <dl>
              <dt>住所</dt><dd>{l.address}</dd>
              <dt>アクセス</dt><dd>{l.access}</dd>
              <dt>営業時間</dt><dd data-week={encodeWeek(listingWeek(l)) || undefined} data-hol={encodeHoliday(l.id)}>{l.hours}<span className="open-pill" /></dd>
              {hol && (
                <>
                  <dt>年末年始</dt>
                  <dd className="hol-dd">
                    <b>{hol.summary}</b>
                    {hol.days && hol.days.length > 1 && (
                      <ul className="hol-days">
                        {groupDays(hol.days).map((g) => <li key={g.label}><span className="num">{g.label}</span>{g.hours}</li>)}
                      </ul>
                    )}
                    {hol.rule && <span className="hol-rule">お店の記載：「{hol.rule}」</span>}
                    <span className="hol-src"><a href={hol.src.url} data-out={outType(hol.src.url, true)} data-out-link="holiday" target="_blank" rel="noopener noreferrer">{hol.src.label}</a>・{hol.checkedAt.replaceAll("-", ".")} 確認</span>
                  </dd>
                </>
              )}
              {l.facts.map((f) => (
                <FactRow key={f.label} label={f.label} value={f.value} n={f.src + 1} />
              ))}
            </dl>
          </section>
          <NearbyPlaces l={l} />
          <OpenMarks />
          <OutboundTaps place={l.id} part={!isWork && l.dog ? "dog" : "work"} />
          <VisitReport placeId={l.id} placeName={l.name} station={st.slug} stationName={st.name} isWork={isWork} hasDog={!!l.dog} />
          <section className="note-box">
            <h2>編集部メモ</h2>
            <p>{l.note}</p>
          </section>
          <section className="sources" aria-labelledby="src-h">
            <h2 id="src-h">出典</h2>
            <ol>
              {l.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} data-out={outType(s.url, !!s.official)} data-out-link="source" target="_blank" rel="noopener noreferrer">{s.label}</a>
                  {s.official && <span className="official">公式</span>}
                </li>
              ))}
            </ol>
            <p className="muted">営業時間や料金は変わることがあります。お出かけ前に公式情報を確認してください。</p>
          </section>
          <section className="place-related" aria-labelledby="rel-h">
            <h2 id="rel-h">あわせて見る</h2>
            <ul>
              <li><Link href={`/${purpose}/${st.slug}/`}>{purpose === "dog" ? `${st.name}駅で犬と入れるお店の一覧` : workHubLabel(st.slug, st.name)}</Link></li>
              {inArticles.map((a) => <li key={a.slug}><Link href={`/articles/${a.slug}/`}>{a.title}</Link></li>)}
            </ul>
          </section>
        </div>
        <aside>
          {route ? (
            <WalkRouteMap
              station={{ name: st.name, lat: st.lat, lng: st.lng }}
              shop={{ name: l.name, lat: l.lat, lng: l.lng }}
              route={route}
              googleUrl={googleWalkUrl(l, { lat: route.coords[0][1], lng: route.coords[0][0] })}
            />
          ) : (
            <GoogleMapEmbed name={l.name} address={l.address} />
          )}
          <div className="side-card panel">
            <b>行ってみた方へ</b>
            <span>{isWork ? "電源の場所やWi-Fiの速さ、混み具合を教えてください。確認してページに反映します。" : "犬連れのルールが変わっていたら教えてください。公式サイトで確かめて直します。"}</span>
            <Link href="/submit/" className="btn white">情報を送る</Link>
          </div>
          <div className="side-card panel">
            <b>このお店の方へ</b>
            <span>{l.shopConfirmed ? `お店の方に確認していただきました（${l.shopConfirmed.at.replaceAll("-", ".")}）。変わった点があれば教えてください。` : "載っている内容が合っているか、2分で確かめられます。確認が済むと「お店が確認済み」と表示します（無料）。"}</span>
            <Link href={`/for-shops/confirm/${l.id}/`} className="btn white">掲載内容を確認する</Link>
            {l.dog && <Link href={`/for-shops/dog/?place=${l.id}`} className="side-sub">犬の条件・写真を送る →</Link>}
          </div>
        </aside>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org", "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "トップ", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: `${st.name}駅`, item: `${SITE_URL}/${purpose}/${st.slug}/` },
            { "@type": "ListItem", position: 3, name: l.name, item: pageUrl },
          ],
        }) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            placeLd(l),
            {
              "@type": "WebPage", "@id": pageUrl, url: pageUrl, inLanguage: "ja",
              mainEntity: { "@id": `${pageUrl}#place` },
              dateModified: l.checkedAt,
              isPartOf: { "@id": `${SITE_URL}/#website` },
            },
          ],
        }) }}
      />
    </div>
  );
}

function FactRow({ label, value, n }: { label: string; value: string; n: number }) {
  return (
    <>
      <dt>{label}</dt>
      <dd>{value}<sup className="ref">[{n}]</sup></dd>
    </>
  );
}
