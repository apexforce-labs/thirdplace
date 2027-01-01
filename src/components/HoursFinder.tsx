"use client";

// チェーンのいつもの営業時間を、店名・駅名・区で探して、曜日を選んで見る部品（スタバ・コメダの営業時間の記事）。
// 全店の時間は最初のHTMLに入れておき（折りたたみの中も含む）、検索と曜日・条件の切り替えはブラウザ側で行う。
import { type ReactNode, useEffect, useMemo, useState } from "react";

export type HoursRow = { id: string; name: string; ward: string; pref?: string; wifi?: boolean; power?: boolean; h: (string | undefined)[]; note?: string };
export type HoursDay = { label: string; long: string };

const TOKYO_23 = ["千代田区", "中央区", "港区", "新宿区", "文京区", "台東区", "墨田区", "江東区", "品川区", "目黒区", "大田区", "世田谷区", "渋谷区", "中野区", "杉並区", "豊島区", "北区", "荒川区", "板橋区", "練馬区", "足立区", "葛飾区", "江戸川区"];
const REGIONS = ["東京23区", "東京都（多摩）", "横浜・川崎・相模原", "神奈川（そのほか）", "埼玉", "千葉"] as const;
const regionOf = (w: string, pref?: string) =>
  TOKYO_23.includes(w) ? REGIONS[0] : /^(横浜市|川崎市|相模原市)/.test(w) ? REGIONS[2] : pref === "神奈川県" ? REGIONS[3] : pref === "埼玉県" || /^さいたま市/.test(w) ? REGIONS[4] : pref === "千葉県" || /^(千葉市|船橋市)/.test(w) ? REGIONS[5] : REGIONS[1];

const fmt = (v: string) => v.replace(/:00/g, "").replace("\u2013", "〜");
const norm = (s: string) => s.normalize("NFKC").toLowerCase().replace(/\s/g, "");
const openH = (v?: string) => (v ? Number(v.split("\u2013")[0].split(":")[0]) : 99);
const lateClose = (v?: string) => {
  if (!v) return false;
  const c = v.split("\u2013")[1] ?? "";
  return c.startsWith("翌") || Number(c.split(":")[0]) >= 22;
};

function Row({ r, day, days, href, tagWifi }: { r: HoursRow; day: number; days: HoursDay[]; href: string; tagWifi: boolean }) {
  const v = r.h[day];
  return (
    <li className="sbf-row">
      <div className="sbf-main">
        <a className="sbf-name" href={href.replace("{id}", r.id)} target="_blank" rel="noopener noreferrer">
          {r.name}
          {(r.power || (tagWifi && r.wifi)) && <small className="sbf-pw">{r.power && <i>電源</i>}{tagWifi && r.wifi && <i>Wi-Fi</i>}</small>}
        </a>
        {v ? <span className="sbf-h on">{fmt(v)}</span> : <span className="sbf-h none">記載なし</span>}
      </div>
      {days.length > 1 && (
        <div className="sbf-days" aria-label="曜日ごとの時間">
          {days.map((d, i) => (
            <span key={d.label} className={i === day ? "cur" : undefined}>
              <b>{d.label}</b>
              {r.h[i] ? fmt(r.h[i] as string) : "—"}
            </span>
          ))}
        </div>
      )}
      {r.note && <p className="sbf-sum">{r.note}</p>}
    </li>
  );
}

export default function HoursFinder({ rows: src, days, brand, href, legend, ward, wardHref, slot }: { slot?: ReactNode; rows: HoursRow[]; days: HoursDay[]; brand: string; href: string; legend: string; ward?: string; wardHref?: Record<string, string> }) {
  const all = useMemo(() => (ward ? src.filter((r) => r.ward === ward) : src), [ward, src]);
  const hasPw = src.some((r) => r.power);
  const hasMissing = src.some((r) => r.h.some((x) => !x));
  // ほぼ全店にWi-Fiがあるチェーン（スタバ）では、Wi-Fiの札は出さない
  const tagWifi = src.filter((r) => r.wifi).length < src.length * 0.95;
  const [q, setQ] = useState("");
  const [day, setDay] = useState(0);
  const [early, setEarly] = useState(false);
  const [late, setLate] = useState(false);
  const [powerOnly, setPowerOnly] = useState(false);

  // 開いた日の曜日を最初から選んでおく（月〜木・金・土・日。最初のHTMLは月〜木）
  useEffect(() => {
    if (days.length < 4) return;
    const wd = new Date(Date.now() + 9 * 3600 * 1000).getUTCDay();
    setDay(wd === 0 ? 3 : wd === 6 ? 2 : wd === 5 ? 1 : 0);
    const q0 = new URLSearchParams(window.location.search).get("q");
    if (q0) setQ(q0.slice(0, 20));
  }, [days.length]);

  // 記事の下の「よく使う駅を登録」に、探した駅名を渡す
  useEffect(() => { window.dispatchEvent(new CustomEvent("tp:sb-query", { detail: q })); }, [q]);

  const nq = norm(q);
  const hit = (r: HoursRow) =>
    (!nq || norm(r.name + r.ward).includes(nq)) && (!early || openH(r.h[day]) < 7) && (!late || lateClose(r.h[day])) && (!powerOnly || !!r.power);
  const rank = (r: HoursRow) => (nq && norm(r.name).includes(nq) ? 0 : 1);
  const rows = all.filter(hit).sort((a, b) => rank(a) - rank(b));
  const searching = !!nq || early || late || powerOnly;
  const wards = [...new Set(all.map((r) => r.ward))];
  const prefOf = (w: string) => all.find((r) => r.ward === w)?.pref;
  const byCount = (w: string) => all.filter((r) => r.ward === w).length;
  const dayLabel = days[day].long;
  const cond = [early && "朝7時前から", late && "22時以降まで", powerOnly && "電源あり"].filter(Boolean).join("・");

  return (
    <section className="sbf" id="finder" aria-label={`${brand}の営業時間を探す`}>
      <div className="sbf-ctrl">
        {!ward && (
          <input className="sbf-q" type="search" inputMode="search" placeholder="店名・駅名・区で探す（例：新宿）" value={q} onChange={(e) => setQ(e.target.value)} aria-label="店名・駅名・区で探す" />
        )}
        {days.length > 1 && (
          <div className="sbf-day" role="group" aria-label="曜日" style={{ gridTemplateColumns: `repeat(${days.length}, 1fr)` }}>
            {days.map((d, i) => (
              <button key={d.label} type="button" aria-pressed={day === i} onClick={() => setDay(i)}>
                {d.label}
                <small>{d.long === d.label ? "" : d.long}</small>
              </button>
            ))}
          </div>
        )}
        <div className="hf-conds">
          <label className="sbf-only"><input type="checkbox" checked={early} onChange={(e) => setEarly(e.target.checked)} />朝7時前から</label>
          <label className="sbf-only"><input type="checkbox" checked={late} onChange={(e) => setLate(e.target.checked)} />22時以降まで</label>
          {hasPw && <label className="sbf-only"><input type="checkbox" checked={powerOnly} onChange={(e) => setPowerOnly(e.target.checked)} />電源あり</label>}
        </div>
        <p className="sbf-legend">
          <span className="sbf-h on">7〜21</span>＝7:00〜21:00{hasMissing && <> <span className="sbf-h none">記載なし</span>＝公式にその曜日の時間が出ていない</>}。{legend}
        </p>
      </div>

      {(searching || ward) && (
        <div className="sbf-result">
          <p className="sbf-count">
            {ward && !searching ? <>{ward}の<b>{all.length}店</b></> : <>{ward ? `${ward}の${all.length}店` : q ? `「${q}」` : "条件に合う店"}{cond && `（${days.length > 1 ? `${dayLabel}・` : ""}${cond}）`}：<b>{rows.length}店</b></>}
          </p>
          {rows.length > 0 ? (
            <ul className="sbf-list">{rows.slice(0, ward ? rows.length : 80).map((r) => <Row key={r.id} r={r} day={day} days={days} href={href} tagWifi={tagWifi} />)}</ul>
          ) : (
            <p className="sbf-empty">見つかりませんでした。駅名の一部（例：「新宿」「横浜」）や区の名前で探してみてください。</p>
          )}
          {!ward && rows.length > 80 && <p className="sbf-empty">ほかに{rows.length - 80}店。区の名前で絞りこむと見やすくなります。</p>}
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
                  const list = all.filter((r) => r.ward === w);
                  const e7 = list.filter((r) => openH(r.h[day]) < 7).length;
                  const l22 = list.filter((r) => lateClose(r.h[day])).length;
                  return (
                    <details key={w} className="sbf-ward">
                      <summary>
                        <span className="w">{w}</span>
                        <span className="n"><b>{list.length}店</b><small>{e7 ? `／7時前${e7}` : ""}{l22 ? `／22時以降${l22}` : ""}</small></span>
                      </summary>
                      <ul className="sbf-list">{list.map((r) => <Row key={r.id} r={r} day={day} days={days} href={href} tagWifi={tagWifi} />)}</ul>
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
