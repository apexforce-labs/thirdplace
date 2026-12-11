import type { DogRun } from "@/data/dogruns";

/** ドッグランのカード。カフェのカードと混ざらないよう、緑の枠と「ドッグラン」の札をつける。
 *  いちばん知りたい「体重の区分」と「連れて入れる数」を上に大きく出し、残りは1行ずつ */
export function DogRunCards({ items }: { items: { run: DogRun; km?: number }[] }) {
  return (
    <ul className="dogrun-cards">
      {items.map(({ run: r, km }) => (
        <li key={r.id} id={`dogrun-${r.id}`} tabIndex={-1} className="dogrun-card">
          <div className="dogrun-card-head">
            <span className="dogrun-tag">🐾 ドッグラン</span>
            {km !== undefined && <span className="dogrun-km">駅から約{km.toFixed(1)}km</span>}
          </div>
          <h3>{r.park}</h3>
          <p className="dogrun-addr">{r.address}</p>
          <p className={`dogrun-reg${r.registration.required ? " need" : ""}`}>
            <b>{r.registration.required ? "事前登録 必要" : "事前登録 不要"}</b>
            <span>{r.registration.how}</span>
          </p>
          <div className="dogrun-zones" aria-label="エリアと体重の区分">
            {r.zones.map((z) => (
              <span key={z.label} className="zone"><small>{z.label}</small><b>{z.rule}</b></span>
            ))}
            <span className="zone zone-per"><small>1人で</small><b>{r.perPerson}</b></span>
          </div>
          <ul className="dogrun-facts">
            <li><i aria-hidden>🕒</i><span>{r.hours}</span></li>
            <li><i aria-hidden className="p">P</i><span>{r.parking}</span></li>
            <li><i aria-hidden>🚃</i><span>{r.access}</span></li>
          </ul>
          {r.note && <p className="dogrun-note">{r.note}</p>}
          {r.approx && <p className="dogrun-approx">地図のピンは公園のおおよその位置です。</p>}
          <p className="dogrun-links">
            <a className="btn-main" href={r.url} target="_blank" rel="noopener noreferrer">公式ページ・登録</a>
            <a href={r.rulesUrl} target="_blank" rel="noopener noreferrer">利用規約（PDF）</a>
          </p>
        </li>
      ))}
    </ul>
  );
}
