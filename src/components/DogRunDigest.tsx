import Link from "next/link";
import { DOGRUN_REGIONS, dogRunPath, dogRuns } from "@/data/dogruns";
import { DogRunMap } from "@/components/DogRunMap";

/** 犬と行くのまとめページの下に置く、ドッグランの地図と地域別の短い一覧（くわしくは /dogrun/） */
export function DogRunDigest() {
  return (
    <section className="dogrun-section dogrun-digest" aria-label="都立公園のドッグラン">
      <h2>都立公園のドッグラン 12か所</h2>
      <p>カフェの前後に犬を走らせられる都立公園のドッグラン12か所。1回の登録（WEB申請）で全部使えます。</p>
      <DogRunMap runs={dogRuns.map(({ id, park, lat, lng }) => ({ id, park, lat, lng }))} center={{ lat: 35.69, lng: 139.62 }} />
      <div className="dogrun-digest-grid">
        {DOGRUN_REGIONS.map((g) => (
          <div key={g.key} className="dogrun-digest-region">
            <h3>{g.name}</h3>
            <ul>
              {dogRuns.filter((r) => r.region === g.key).map((r) => (
                <li key={r.id}>
                  <Link href={dogRunPath(r.id)}>
                    <b>{r.park}</b>
                    <span>{r.zones[0].label} {r.zones[0].rule}・1人{r.perPerson.replace(/（.*）/, "")}</span>
                    <em className={r.registration.required ? "need" : ""}>{r.registration.required ? "事前登録 必要" : "事前登録 不要"}</em>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Link className="dogrun-more" href="/dogrun/">登録のしかた・駐車場・行き方をくわしく見る</Link>
      <Link className="run-banner" href="/dogrun/indoor/"><i aria-hidden>🏠</i><span><b>雨・寒い日は室内ドッグラン</b><small>東京の6か所・料金と犬の大きさの条件</small></span></Link>
    </section>
  );
}
