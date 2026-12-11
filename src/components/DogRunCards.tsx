import type { DogRun } from "@/data/dogruns";

/** ドッグランのカード。カフェのカードと混ざらないよう、緑の枠と「ドッグラン」の札をつける */
export function DogRunCards({ items }: { items: { run: DogRun; km?: number }[] }) {
  return (
    <ul className="dogrun-cards">
      {items.map(({ run: r, km }) => (
        <li key={r.id} id={`dogrun-${r.id}`} tabIndex={-1} className="dogrun-card">
          <div className="dogrun-card-head">
            <span className="dogrun-tag">🐾 ドッグラン</span>
            <h3>{r.park}</h3>
            {km !== undefined && <span className="dogrun-km">駅から約{km.toFixed(1)}km（直線）</span>}
          </div>
          <dl>
            <div><dt>エリア</dt><dd>{r.areas}</dd></div>
            <div><dt>連れて入れる数</dt><dd>1人{r.perPerson}</dd></div>
            <div><dt>利用時間</dt><dd>{r.hours}</dd></div>
            <div><dt>駐車場</dt><dd>{r.parking}</dd></div>
            <div><dt>行き方</dt><dd>{r.access}</dd></div>
            <div><dt>場所</dt><dd>{r.address}{r.approx && "（地図のピンは公園のおおよその位置）"}</dd></div>
          </dl>
          {r.note && <p className="dogrun-note">{r.note}</p>}
          <p className="dogrun-links">
            <a href={r.url} target="_blank" rel="noopener noreferrer">公園の公式ページ（登録はここから）</a>
            <a href={r.rulesUrl} target="_blank" rel="noopener noreferrer">利用規約（PDF）</a>
          </p>
        </li>
      ))}
    </ul>
  );
}
