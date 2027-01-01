import { GOODS, mapUrl, walkMin, type PetShop } from "@/data/petShops";

/** 犬の用品・フードの店のカード。カフェやドッグランと混ざらないよう、オレンジの枠と「用品の店」の札をつける。
 *  いちばん知りたい「何が買えるか」を上に大きく出し、時間・場所・犬連れは1行ずつ */
export function PetShopCards({ items }: { items: PetShop[] }) {
  return (
    <ul className="goods-cards">
      {items.map((s) => {
        const min = walkMin(s);
        return (
          <li key={s.id} id={`shop-${s.id}`} className="goods-card">
            <div className="goods-card-head">
              <span className="goods-tag">🛍 用品の店</span>
              {min !== undefined && <span className="goods-walk">駅から徒歩{min}分ほど</span>}
            </div>
            <h3>{s.name}</h3>
            <p className="goods-pitch">{s.pitch}</p>
            <div className="goods-chips" aria-label="買えるもの">
              {s.goods.map((g) => (
                <span key={g}><i aria-hidden>{GOODS[g].icon}</i>{GOODS[g].label}</span>
              ))}
            </div>
            <ul className="goods-facts">
              <li><i aria-hidden>🕒</i><span>{s.hours}<small>{s.closed}</small></span></li>
              <li><i aria-hidden>📍</i><span>{s.address}{s.access && <small>{s.access}</small>}</span></li>
              <li className={s.dogIn.ok ? "ok" : "ask"}><i aria-hidden>🐕</i><span><b>{s.dogIn.ok ? "犬連れで来店OK" : "犬連れは要確認"}</b><small>{s.dogIn.text}</small></span></li>
              {s.services && <li><i aria-hidden>✂️</i><span>{s.services.join("・")}</span></li>}
              {s.parking && <li><i aria-hidden className="p">P</i><span>{s.parking}</span></li>}
            </ul>
            {s.brands && <p className="goods-brands">扱いの例：{s.brands}</p>}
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
