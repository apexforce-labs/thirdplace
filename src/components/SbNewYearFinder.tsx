"use client";

// スタバの年末年始の営業時間を、店名・駅名・区で探して、日付を選んで見る部品。
// 全店の時間は最初のHTMLに入れておき（折りたたみの中も含む）、検索と日付の切り替えはブラウザ側で行う。
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { SB_NY_CHECKED, SB_NY_DATES, sbNewYear } from "@/data/starbucksNewYear";

/** スタバ・コメダなどチェーンの年末年始の1店。v は 12/30・12/31・1/1・1/2・1/3 */
export type ChainNyRow = { id: string; name: string; ward: string; pref?: string; power?: boolean; wifi?: boolean; v: (string | null | undefined)[] };

const DAYS = [
  { i: 1, label: "12/31", long: "大晦日" },
  { i: 2, label: "1/1", long: "元日" },
  { i: 3, label: "1/2", long: "1/2" },
  { i: 4, label: "1/3", long: "1/3" },
];

const TOKYO_23 = ["千代田区", "中央区", "港区", "新宿区", "文京区", "台東区", "墨田区", "江東区", "品川区", "目黒区", "大田区", "世田谷区", "渋谷区", "中野区", "杉並区", "豊島区", "北区", "荒川区", "板橋区", "練馬区", "足立区", "葛飾区", "江戸川区"];
const REGIONS = ["東京23区", "東京都（多摩）", "横浜・川崎・相模原", "神奈川（そのほか）", "埼玉", "千葉"] as const;
const regionOf = (w: string, pref?: string) =>
  TOKYO_23.includes(w) ? REGIONS[0] : /^(横浜市|川崎市|相模原市)/.test(w) ? REGIONS[2] : pref === "神奈川県" ? REGIONS[3] : /^さいたま市/.test(w) || pref === "埼玉県" ? REGIONS[4] : /^(千葉市|船橋市)/.test(w) || pref === "千葉県" ? REGIONS[5] : REGIONS[1];

const fmt = (v: string) => v.replace(/:00/g, "").replace("\u2013", "〜");
const norm = (s: string) => s.normalize("NFKC").toLowerCase().replace(/\s/g, "");

function Hours({ v }: { v: string | null | undefined }) {
  if (v === null) return <span className="sbf-h off">休み</span>;
  if (v === undefined) return <span className="sbf-h none">案内なし</span>;
  return <span className="sbf-h on">{fmt(v)}</span>;
}

function Row({ r, day, href, ask, askBrand }: { r: ChainNyRow; day: number; href: string; ask: string; askBrand: string }) {
  return (
    <li className="sbf-row" data-ask-id={`${ask}-${r.id}`.toLowerCase()} data-ask-name={r.name.startsWith(askBrand) ? r.name : `${askBrand} ${r.name}`} data-ask-q="open">
      <div className="sbf-main">
        <a className="sbf-name" href={href.replace("{id}", r.id)} target="_blank" rel="noopener noreferrer">{r.name}{(r.power || r.wifi) && <small className="sbf-pw">{r.power && <i>電源</i>}{r.wifi && <i>Wi-Fi</i>}</small>}</a>
        <Hours v={r.v[day]} />
      </div>
      <div className="sbf-days" aria-label="12/31〜1/3の時間">
        {DAYS.map((d) => (
          <span key={d.i} className={d.i === day ? "cur" : undefined}>
            <b>{d.label}</b>
            {r.v[d.i] === null ? "休" : r.v[d.i] === undefined ? "—" : fmt(r.v[d.i] as string)}
          </span>
        ))}
      </div>
    </li>
  );
}

export default function SbNewYearFinder({ ward, wardHref, rows: given, brand = "スタバ", href = "https://store.starbucks.co.jp/detail-{id}/", legend, slot }: { ward?: string; wardHref?: Record<string, string>; rows?: ChainNyRow[]; brand?: string; href?: string; legend?: string; slot?: ReactNode }) {
  const src: ChainNyRow[] = given ?? sbNewYear;
  // 地図・公式を開いた人に「開いてた？」を聞くときのID（VisitAsk）。チェーンの店番号の頭に付ける
  const ask = brand === "スタバ" ? "sb" : brand === "コメダ" ? "komeda" : "chain";
  const askBrand = brand === "スタバ" ? "スターバックス" : brand === "コメダ" ? "コメダ珈琲店" : brand;
  const all = useMemo(() => (ward ? src.filter((r) => r.ward === ward) : src), [ward, src]);
  const hasPw = src.some((r) => r.power);
  const [powerOnly, setPowerOnly] = useState(false);
  const [q, setQ] = useState("");
  const [day, setDay] = useState(2);
  const [openOnly, setOpenOnly] = useState(false);

  // 12/31〜1/3に開いたら、その日を最初から選んでおく（最初のHTMLは元日）
  useEffect(() => {
    const now = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
    const i = SB_NY_DATES.indexOf(now as (typeof SB_NY_DATES)[number]);
    if (i >= 1) setDay(i);
  }, []);

  // 記事の下の「よく使う駅を登録」に、探した駅名を渡す
  useEffect(() => { window.dispatchEvent(new CustomEvent("tp:sb-query", { detail: q })); }, [q]);

  const nq = norm(q);
  // 店名と区だけで探す（エリアの見出しに入る駅名で、別の区の店が混ざらないように）
  const hit = (r: ChainNyRow) => (!nq || norm(r.name + r.ward).includes(nq)) && (!openOnly || !!r.v[day]) && (!powerOnly || !!r.power);
  // 店名に入っている店 → 区の名前で当たった店。それぞれ、選んだ日に開く店を先に
  const rank = (r: ChainNyRow) => (nq && norm(r.name).includes(nq) ? 0 : 2) + (r.v[day] ? 0 : 1);
  const rows = all.filter(hit).sort((a, b) => rank(a) - rank(b));
  const searching = !!nq || openOnly || powerOnly;

  const wards = [...new Set(all.map((r) => r.ward))];
  const prefOf = (w: string) => all.find((r) => r.ward === w)?.pref;
  const byCount = (w: string) => all.filter((r) => r.ward === w).length;
  const dayLabel = DAYS.find((d) => d.i === day)!.long;

  return (
    <section className="sbf" aria-label={`${brand}の年末年始の営業時間を探す`}>
      <div className="sbf-ctrl">
        {!ward && (
          <input
            className="sbf-q"
            type="search"
            inputMode="search"
            placeholder="店名・駅名・区で探す（例：新宿）"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="店名・駅名・区で探す"
          />
        )}
        <div className="sbf-day" role="group" aria-label="日付">
          {DAYS.map((d) => (
            <button key={d.i} type="button" aria-pressed={day === d.i} onClick={() => setDay(d.i)}>
              {d.label}
              <small>{d.long === d.label ? "" : d.long}</small>
            </button>
          ))}
        </div>
        <label className="sbf-only">
          <input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} />
          {dayLabel}に開いている店だけ
        </label>
        {hasPw && (
          <label className="sbf-only">
            <input type="checkbox" checked={powerOnly} onChange={(e) => setPowerOnly(e.target.checked)} />
            電源のある店だけ
          </label>
        )}
        <p className="sbf-legend">
          <span className="sbf-h on">8〜21</span>＝8:00〜21:00 <span className="sbf-h off">休み</span>{legend ? <>＝休業。{legend}</> : <>＝臨時休業 <span className="sbf-h none">案内なし</span>＝公式に臨時の案内がない日。{SB_NY_CHECKED.slice(5).replace("-", "/")}に公式の店舗検索で確認、店名から公式ページへ</>}
        </p>
      </div>

      {(searching || ward) && (
        <div className="sbf-result">
          <p className="sbf-count">
            {ward ? `${ward}の${all.length}店` : `「${q || "すべて"}」`}：{dayLabel}に開く<b>{rows.filter((r) => r.v[day]).length}店</b>
            {searching && `／${rows.length}店が該当`}
          </p>
          {rows.length > 0 ? (
            <ul className="sbf-list">{rows.slice(0, ward ? rows.length : 60).map((r) => <Row key={r.id} r={r} day={day} href={href} ask={ask} askBrand={askBrand} />)}</ul>
          ) : (
            <p className="sbf-empty">見つかりませんでした。駅名の一部（例：「新宿」「横浜」）や区の名前で探してみてください。</p>
          )}
          {!ward && rows.length > 60 && <p className="sbf-empty">ほかに{rows.length - 60}店。区の名前で絞りこむと見やすくなります。</p>}
        </div>
      )}

      {slot}

      {!ward && (
        <div className={searching ? "sbf-regions dim" : "sbf-regions"}>
          {REGIONS.map((rg) => {
            const ws = wards.filter((w) => regionOf(w, prefOf(w)) === rg).sort((a, b) => byCount(b) - byCount(a));
            if (!ws.length) return null;
            return (
              <div key={rg} className="sbf-region">
                <h3>{rg}</h3>
                {ws.map((w) => {
                  const list = all.filter((r) => r.ward === w).sort((a, b) => (a.v[day] ? 0 : 1) - (b.v[day] ? 0 : 1));
                  const open = list.filter((r) => r.v[day]).length;
                  return (
                    <details key={w} className="sbf-ward">
                      <summary>
                        <span className="w">{w}</span>
                        <span className="n">{dayLabel}<b>{open}店</b>営業<small>／{list.length}店</small></span>
                      </summary>
                      <ul className="sbf-list">{list.map((r) => <Row key={r.id} r={r} day={day} href={href} ask={ask} askBrand={askBrand} />)}</ul>
                      {wardHref?.[w] && <p className="sbf-more"><a href={wardHref[w]}>{w}の{brand}だけを見る →</a></p>}
                    </details>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
