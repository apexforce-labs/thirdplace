"use client";

// TSUTAYA の SHARE LOUNGE（シェアラウンジ）を、目的別のおすすめ → エリア・条件で絞れる一覧の順に見せる部品。
// 全店のカードを最初のHTMLに入れておき、エリアの切り替えと並べ替えはブラウザ側で行う。
import Link from "next/link";
import { useState } from "react";
import { SL_CHECKED, shareLounges, type ShareLoungeRow } from "@/data/shareLounge";

const GROUPS: { label: string; areas: string[] }[] = [
  { label: "渋谷・新宿・池袋", areas: ["渋谷", "代官山", "恵比寿", "新宿", "池袋"] },
  { label: "東京駅・銀座・港区", areas: ["東京駅・丸の内", "東京駅・八重洲", "銀座", "六本木", "神谷町", "田町", "晴海", "水道橋", "神田小川町", "大井町"] },
  { label: "世田谷・目黒・杉並", areas: ["都立大学", "自由が丘", "二子玉川", "駒沢大学", "馬事公苑", "下北沢", "下高井戸", "高円寺"] },
  { label: "東側・北側", areas: ["亀戸", "押上", "町屋", "成増"] },
  { label: "吉祥寺・多摩", areas: ["吉祥寺", "仙川"] },
  { label: "神奈川", areas: ["みなとみらい", "鶴見", "新綱島", "川崎", "海老名", "辻堂"] },
];

const yen = (n: number) => `${n.toLocaleString("ja-JP")}円`;
const hm = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
const short = (name: string) => name.replace(/^SHARE LOUNGE Olive LOUNGE /, "Olive ").replace(/^SHARE LOUNGE /, "").replace(/^TSUTAYA BOOKSTORE /, "");
const href = (id: string) => `https://www.sharelounge.jp/store/${id}`;

type Sort = "area" | "cheap" | "late";

function Card({ r, work }: { r: ShareLoungeRow; work: Record<string, string> }) {
  const tags = [
    r.close >= 23 * 60 && "23時まで",
    r.open <= 7 * 60 && "朝7時から",
    r.solo && "1名個室",
    r.web && "WEB会議席",
    r.room && "会議室（別料金）",
  ].filter(Boolean) as string[];
  return (
    <li id={`sl-${r.id}`} className="slf-card">
      <div className="slf-head">
        <span className="slf-area">{r.area}</span>
        <a className="slf-name" href={href(r.id)} target="_blank" rel="noopener noreferrer">{r.name}</a>
      </div>
      <p className="slf-access">{r.access}</p>
      <dl className="slf-nums">
        <div><dt>60分</dt><dd className="num">{yen(r.p60)}</dd></div>
        <div><dt>{r.dayFlat ? "1日利用" : "1日最大"}</dt><dd className="num">{yen(r.day)}</dd></div>
        <div><dt>営業</dt><dd className="num">{hm(r.open)}〜{hm(r.close)}</dd></div>
      </dl>
      {tags.length > 0 && <ul className="slf-tags">{tags.map((t) => <li key={t}>{t}</li>)}</ul>}
      {r.station && work[r.station] && (
        <p className="slf-near"><Link href={`/work/${r.station}/`}>満席のときは：{work[r.station]}の無料で使える作業カフェ →</Link></p>
      )}
    </li>
  );
}

export default function ShareLoungeFinder({ work }: { work: Record<string, string> }) {
  const [group, setGroup] = useState<string>("");
  const [sort, setSort] = useState<Sort>("area");
  const [soloOnly, setSoloOnly] = useState(false);
  const [lateOnly, setLateOnly] = useState(false);

  const all = shareLounges;
  const cheapest = Math.min(...all.map((r) => r.p60));
  const picks = [
    { k: "安く使う", d: `60分${yen(cheapest)}から`, rows: all.filter((r) => r.p60 === cheapest) },
    { k: "夜23時まで", d: "仕事帰りに寄れる", rows: all.filter((r) => r.close >= 23 * 60).sort((a, b) => a.p60 - b.p60) },
    { k: "朝7時台から", d: "出勤前に使える", rows: all.filter((r) => r.open <= 7 * 60 + 30).sort((a, b) => a.open - b.open) },
    { k: "1人の個室・WEB会議席", d: "声を出す打ち合わせに", rows: all.filter((r) => r.solo || r.web) },
  ];

  const inGroup = (r: ShareLoungeRow) => !group || GROUPS.find((g) => g.label === group)?.areas.includes(r.area);
  const rows = all
    .filter((r) => inGroup(r) && (!soloOnly || r.solo || r.web) && (!lateOnly || r.close >= 23 * 60))
    .slice()
    .sort((a, b) => (sort === "cheap" ? a.p60 - b.p60 || a.day - b.day : sort === "late" ? b.close - a.close || a.p60 - b.p60 : 0));

  return (
    <section className="slf" aria-label="シェアラウンジを探す">
      <div className="slf-picks">
        {picks.map((p) => (
          <div key={p.k} className="slf-pick">
            <p className="slf-pick-k">{p.k}<small>{p.d}</small></p>
            <ul>
              {p.rows.slice(0, 4).map((r) => (
                <li key={r.id}>
                  <a href={`#sl-${r.id}`}>{short(r.name)}</a>
                  <span className="num">{p.k === "夜23時まで" ? `〜${hm(r.close)}` : p.k === "朝7時台から" ? `${hm(r.open)}〜` : p.k === "安く使う" ? `1日${yen(r.day)}` : r.solo ? "1名個室" : "WEB会議席"}</span>
                </li>
              ))}
              {p.rows.length > 4 && <li className="slf-pick-more">ほか{p.rows.length - 4}店</li>}
            </ul>
          </div>
        ))}
      </div>

      <h2 className="slf-h">東京・神奈川の{all.length}店を比べる</h2>
      <div className="slf-ctrl">
        <div className="slf-groups" role="group" aria-label="エリア">
          <button type="button" aria-pressed={!group} onClick={() => setGroup("")}>すべて<small>{all.length}</small></button>
          {GROUPS.map((g) => (
            <button key={g.label} type="button" aria-pressed={group === g.label} onClick={() => setGroup(g.label)}>
              {g.label}<small>{all.filter((r) => g.areas.includes(r.area)).length}</small>
            </button>
          ))}
        </div>
        <div className="slf-opts">
          <label className="slf-sort">
            並べ方
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="area">エリア順</option>
              <option value="cheap">安い順</option>
              <option value="late">遅くまで開く順</option>
            </select>
          </label>
          <label className="slf-only"><input type="checkbox" checked={soloOnly} onChange={(e) => setSoloOnly(e.target.checked)} />1名個室・WEB会議席あり</label>
          <label className="slf-only"><input type="checkbox" checked={lateOnly} onChange={(e) => setLateOnly(e.target.checked)} />23時まで</label>
        </div>
      </div>
      <p className="slf-count">{rows.length}店</p>
      <ul className="slf-list">{rows.map((r) => <Card key={r.id} r={r} work={work} />)}</ul>
      <p className="slf-legend">料金はソフトドリンクプラン（税込）。アプリで予約・決済すると10%OFF（1日利用などは対象外）。{SL_CHECKED.slice(5).replace("-", "/")}に公式の店舗ページで確認、店名から公式ページへ。</p>
    </section>
  );
}
