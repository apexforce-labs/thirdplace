import { DOG_IN, GOODS, isFar, mapUrl, reachLabel, type PetShop } from "@/data/petShops";

/** 犬の用品・フードの店のカード。カフェやドッグランと混ざらないよう、オレンジの枠と「用品の店」の札をつける。
 *  行く人が先に知りたい順：何を買う店か → 犬を連れて行けるか → 買えるもの・ブランド → この店ならでは → 時間・場所 */
export function PetShopCards({ items }: { items: PetShop[] }) {
  return (
    <ul className="goods-cards">
      {items.map((s, i) => {
        const reach = reachLabel(s);
        return (
          <li key={s.id} id={`shop-${s.id}`} className={`goods-card${s.photo ? " has-photo" : ""}`}>
            {s.photo && (
              <figure className="goods-photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.photo.src} alt={s.photo.caption} loading="lazy" width={960} height={540} />
                <figcaption>
                  <b>{s.photo.caption}</b>
                  <small>写真：<a href={s.photo.fileUrl} target="_blank" rel="noopener noreferrer">{s.photo.credit}</a>（<a href={s.photo.licenseUrl} target="_blank" rel="noopener noreferrer">{s.photo.license}</a>）・店内の写真ではありません</small>
                </figcaption>
              </figure>
            )}
            <div className="goods-card-head">
              <span className="goods-tag"><b>{i + 1}</b>用品の店</span>
              {reach && <span className={`goods-walk${isFar(s) ? " far" : ""}`}>{isFar(s) ? "🚗 " : ""}{reach}</span>}
            </div>
            <h3>{s.name}</h3>
            <p className="goods-pitch">{s.pitch}</p>
            <p className={`goods-dog goods-dog-${s.dogIn.level}`}>
              <b>🐕 {DOG_IN[s.dogIn.level]}</b>
              <small>{s.dogIn.text}{s.dogIn.src && <> <a href={s.dogIn.src} target="_blank" rel="noopener noreferrer">案内を見る</a></>}</small>
            </p>
            <div className="goods-chips" aria-label="買えるもの">
              {s.goods.map((g) => (
                <span key={g}><i aria-hidden>{GOODS[g].icon}</i>{GOODS[g].label}</span>
              ))}
            </div>
            {s.brands && (
              <div className="goods-brands" aria-label="扱いブランド">
                <small>扱いブランド</small>
                {s.brands.map((b) => <span key={b}>{b}</span>)}
              </div>
            )}
            <ul className="goods-points" aria-label="この店ならでは">
              {s.points.map((t) => <li key={t}>{t}</li>)}
            </ul>
            <ul className="goods-facts">
              <li><i aria-hidden>🕒</i><span>{s.hours}<small>{s.closed}</small></span></li>
              <li><i aria-hidden>📍</i><span>{s.address}{s.access && <small>{s.access}</small>}</span></li>
              {s.services && <li><i aria-hidden>✂️</i><span>{s.services.join("・")}</span></li>}
              {s.perks && <li><i aria-hidden>💳</i><span>{s.perks}</span></li>}
              {s.parking && <li><i aria-hidden className="p">P</i><span>{s.parking}</span></li>}
            </ul>
            {s.livePets && <p className="goods-live">子犬・子猫の販売もある店です</p>}
            <p className="goods-links">
              <a className="btn-main" href={mapUrl(s)} target="_blank" rel="noopener noreferrer">地図で開く</a>
              <a href={s.url} target="_blank" rel="noopener noreferrer">公式の店舗情報</a>
            </p>
          </li>
        );
      })}
    </ul>
  );
}
