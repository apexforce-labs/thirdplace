"use client";

// コメダ珈琲店の「電源（コンセント）・Wi-Fi・営業時間・禁煙」を、区・市ごとに見る部品。
// 区・市のページ（area を渡す）ではその区の店を全部カードで並べ、まとめ記事では検索と区・市の一覧（折りたたみ）を出す。
// 全店の情報は最初のHTMLに入れておき、検索と絞り込みはブラウザ側で行う。
import { useMemo, useState } from "react";
import type { KomedaStore } from "@/data/komedaStores";

const TOKYO_23 = ["千代田区", "中央区", "港区", "新宿区", "文京区", "台東区", "墨田区", "江東区", "品川区", "目黒区", "大田区", "世田谷区", "渋谷区", "中野区", "杉並区", "豊島区", "北区", "荒川区", "板橋区", "練馬区", "足立区", "葛飾区", "江戸川区"];
const REGIONS = ["東京23区", "東京都（多摩）", "神奈川", "埼玉", "千葉"] as const;
const regionOf = (s: KomedaStore) => (TOKYO_23.includes(s.area) ? REGIONS[0] : s.pref === "東京都" ? REGIONS[1] : s.pref === "神奈川県" ? REGIONS[2] : s.pref === "埼玉県" ? REGIONS[3] : REGIONS[4]);
const norm = (s: string) => s.normalize("NFKC").toLowerCase().replace(/\s/g, "");
const hm = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h < 6 ? `翌${h}:${String(m).padStart(2, "0")}` : `${h}:${String(m).padStart(2, "0")}`;
};

/** 公式の但し書き（「当面の間、店舗都合により営業時間を変更いたします 07:00～21:00」など）があれば、そちらを見せる */
export function komedaHours(s: KomedaStore): { main: string; note?: string } {
  const base = `${hm(s.open)}〜${hm(s.close)}`;
  if (!s.note) return { main: base };
  const t = s.note.replace(/当面の間、?\s*店舗都合により営業時間を?変更(いたします|となります)?。?\s*/, "").replace(/店舗都合により/, "");
  const m = t.match(/^0?(\d{1,2}):(\d{2})\s*[～~〜-]\s*(\d{1,2}):(\d{2})/);
  if (m) return { main: `${Number(m[1])}:${m[2]}〜${Number(m[3])}:${m[4]}`, note: t.slice(m[0].length).trim() || "当面の営業時間" };
  return { main: base, note: t };
}

function Card({ s }: { s: KomedaStore }) {
  const h = komedaHours(s);
  return (
    <li className="kmp-card" data-ask-id={`komeda-${s.id}`} data-ask-name={`コメダ珈琲店 ${s.name}`} data-ask-q="open">
      <div className="kmp-top">
        <a className="kmp-name" href={`https://www.komeda.co.jp/shop/detail.html?id=${s.id}`} target="_blank" rel="noopener noreferrer">{s.name}</a>
        <span className="kmp-hours num">{h.main}</span>
      </div>
      <p className="kmp-badges">
        <i className={s.power ? "on" : "off"}>{s.power ? "コンセントあり" : "電源の記載なし"}</i>
        {s.wifi && <i className="on">Wi-Fi{s.passport ? "2種" : ""}</i>}
        {s.smoking && <i className={s.smoking === "全席禁煙" ? "on" : ""}>{s.smoking}</i>}
        {s.parking && <i>駐車場</i>}
      </p>
      {s.access && <p className="kmp-access">{s.access}</p>}
      {(h.note || s.closed) && <p className="kmp-note">{[h.note, s.closed ? `休み：${s.closed}` : ""].filter(Boolean).join("／")}</p>}
    </li>
  );
}

export default function KomedaPowerFinder({ stores, area, areaHref = {}, checked }: { stores: KomedaStore[]; area?: string; areaHref?: Record<string, string>; checked: string }) {
  const all = useMemo(() => (area ? stores.filter((s) => s.area === area) : stores), [area, stores]);
  const [q, setQ] = useState("");
  const [powerOnly, setPowerOnly] = useState(true);
  const [smokeFree, setSmokeFree] = useState(false);
  const nq = norm(q);
  const hit = (s: KomedaStore) => (!nq || norm(s.name + s.ward + s.area + s.access + s.address).includes(nq)) && (!powerOnly || s.power) && (!smokeFree || s.smoking === "全席禁煙");
  const rows = all.filter(hit).sort((a, b) => Number(b.power) - Number(a.power) || a.ward.localeCompare(b.ward, "ja"));
  const searching = !!nq;
  const areas = [...new Set(all.map((s) => s.area))];
  const md = `${Number(checked.slice(5, 7))}/${Number(checked.slice(8))}`;

  return (
    <section className="sbf kmp" aria-label="コンセントがあるコメダを探す">
      <div className="sbf-ctrl">
        {!area && (
          <input className="sbf-q" type="search" inputMode="search" placeholder="駅名・区・市で探す（例：蒲田、横浜）" value={q} onChange={(e) => setQ(e.target.value)} aria-label="駅名・区・市で探す" />
        )}
        <label className="sbf-only">
          <input type="checkbox" checked={powerOnly} onChange={(e) => setPowerOnly(e.target.checked)} />
          コンセントがある店だけ
        </label>
        <label className="sbf-only">
          <input type="checkbox" checked={smokeFree} onChange={(e) => setSmokeFree(e.target.checked)} />
          全席禁煙（喫煙ブースなし）の店だけ
        </label>
        <p className="sbf-legend">{md}にコメダ公式の店舗ページで確認。時間はいつもの営業時間（公式に「当面の間」の時間が出ている店はそちら）。店名から公式ページへ</p>
      </div>

      {(searching || area) && (
        <div className="sbf-result">
          <p className="sbf-count">
            {area ? `${area}のコメダ${all.length}店` : `「${q}」`}：コンセントあり<b>{rows.filter((s) => s.power).length}店</b>
            {!powerOnly && `／${rows.length}店を表示`}
          </p>
          {rows.length > 0 ? (
            <ul className="kmp-list">{rows.slice(0, 40).map((s) => <Card key={s.id} s={s} />)}</ul>
          ) : (
            <p className="sbf-empty">見つかりませんでした。駅名の一部（例：「蒲田」）や区・市の名前で探してみてください。</p>
          )}
          {!area && rows.length > 40 && <p className="sbf-empty">ほかに{rows.length - 40}店。区・市の名前で絞りこむと見やすくなります。</p>}
        </div>
      )}

      {!area && (
        <div className={searching ? "sbf-regions dim" : "sbf-regions"}>
          {REGIONS.map((rg) => {
            const as = areas.filter((a) => regionOf(all.find((s) => s.area === a)!) === rg).sort((a, b) => all.filter((s) => s.area === b && s.power).length - all.filter((s) => s.area === a && s.power).length);
            if (!as.length) return null;
            return (
              <details key={rg} className="kmp-region">
                <summary><b>{rg}</b><span>コンセントあり{all.filter((s) => regionOf(s) === rg && s.power).length}店・{as.length}区市</span></summary>
                {as.map((a) => {
                  const list = all.filter((s) => s.area === a && (!powerOnly || s.power) && (!smokeFree || s.smoking === "全席禁煙"));
                  const total = all.filter((s) => s.area === a);
                  if (!list.length) return null;
                  return (
                    <details key={a} className="sbf-ward">
                      <summary>
                        <span className="w">{a}</span>
                        <span className="n">コンセントあり<b>{total.filter((s) => s.power).length}店</b><small>／{total.length}店</small></span>
                      </summary>
                      <ul className="kmp-list in">{list.map((s) => <Card key={s.id} s={s} />)}</ul>
                      {areaHref[a] && <p className="sbf-more"><a href={areaHref[a]}>{a}のコメダだけを見る →</a></p>}
                    </details>
                  );
                })}
              </details>
            );
          })}
        </div>
      )}
    </section>
  );
}
