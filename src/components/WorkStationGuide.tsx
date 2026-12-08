import Link from "next/link";
import type { Listing } from "@/data/listings";
import { hasPower, hasWifi, isBigChain, latestHour, opensLate, workStats } from "@/lib/workSeo";

/** 作業カフェの駅ページ上部の数字の箱（電源・Wi-Fi・夜） */
export function WorkStats({ items }: { items: Listing[] }) {
  const s = workStats(items);
  const boxes = [
    { label: "電源あり", n: s.power, note: "公式に記載" },
    { label: "Wi-Fiあり", n: s.wifi, note: "公式に記載" },
    { label: "夜遅くまで", n: s.late, note: "22時以降に閉店" },
  ];
  return (
    <ul className="work-stats" aria-label="この駅の店の内訳">
      {boxes.map((b) => (
        <li key={b.label}><b>{b.n}<small>店</small></b><span>{b.label}</span><em>{b.note}</em></li>
      ))}
    </ul>
  );
}

/** 「電源とWi-Fiがある店」「夜遅くまで開いている店」を名前で引けるようにする（検索の言葉と内部リンク） */
export function WorkPicks({ stationName, items }: { stationName: string; items: Listing[] }) {
  const indieFirst = (a: Listing, b: Listing) => Number(isBigChain(a)) - Number(isBigChain(b));
  const both = items.filter((l) => hasPower(l) && hasWifi(l)).sort(indieFirst);
  const late = items.filter(opensLate).sort((a, b) => indieFirst(a, b) || (latestHour(b) ?? 0) - (latestHour(a) ?? 0));
  const groups = [
    { h: `${stationName}駅で電源とWi-Fiの両方があるカフェ`, items: both, show: (l: Listing) => l.hours },
    { h: `${stationName}駅で夜遅くまで（22時以降）開いているカフェ`, items: late, show: (l: Listing) => l.hours },
  ].filter((g) => g.items.length > 0);
  if (groups.length === 0) return null;
  return (
    <section className="work-picks" aria-label="目的別に探す">
      {groups.map((g) => (
        <div key={g.h} className="work-pick">
          <h2>{g.h}<span className="num">{g.items.length}店</span></h2>
          <ul>
            {g.items.map((l) => (
              <li key={l.id}><Link href={`/place/${l.id}/`}>{l.name}</Link><span>{g.show(l)}</span></li>
            ))}
          </ul>
        </div>
      ))}
      <p className="muted">電源・Wi-Fi・営業時間は各店の公式情報に書かれているものだけで分けています。書かれていない店も、店舗で確かめると使える場合があります。</p>
    </section>
  );
}
