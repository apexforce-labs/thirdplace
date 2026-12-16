"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { dayName, decodeWeek, holidayToday, inNewYearSeason, jstNow, nextOpen, nextOpenAt, openUntil, type Week } from "@/lib/hours";

/**
 * 「いま営業中か」は見る人の時刻で変わるので、ページは静的なまま、ブラウザで営業時間の文から判定する。
 * 判定に使うのは公式情報の営業時間だけ。祝日・臨時休業は見分けられないので「目安」と書く。
 */

type Item = { id: string; name: string; week: string; hol?: string };
type Now = ReturnType<typeof jstNow>;

/**
 * いまの状態。年末年始（12/28〜1/5）は、公式に出ている年末年始の営業があればそれを使う。
 * 出ていない店は「通常なら営業中」でも言い切らず unsure にする（元日に開いていると誤って案内しないため）
 */
function stateOf(w: Week | null, hol: string | undefined, now: Now): { state: "open" | "closed" | "unsure"; until: string | null; holiday: boolean; dayOff?: boolean; hours?: string } {
  const h = holidayToday(hol, now);
  if (h) return { state: h.until ? "open" : "closed", until: h.until, holiday: true, dayOff: h.dayOff, hours: h.hours };
  if (!w) return { state: "closed", until: null, holiday: false };
  const until = openUntil(w, now);
  if (inNewYearSeason(now)) return { state: until ? "unsure" : "closed", until, holiday: false };
  return { state: until ? "open" : "closed", until, holiday: false };
}

/** 1分ごとに今の時刻を返す（最初の描画では null＝サーバーの HTML と揃える） */
function useNow() {
  const [now, setNow] = useState<ReturnType<typeof jstNow> | null>(null);
  useEffect(() => {
    setNow(jstNow());
    const t = setInterval(() => setNow(jstNow()), 60_000);
    return () => clearInterval(t);
  }, []);
  return now;
}

/** ページ内の [data-week] を持つ要素に data-open を付け、中の .open-pill に「営業中・22:00まで」などを入れる */
export function OpenMarks() {
  const now = useNow();
  useEffect(() => {
    if (!now) return;
    document.querySelectorAll<HTMLElement>("[data-week], [data-hol]").forEach((el) => {
      const w = decodeWeek(el.dataset.week ?? "");
      const st = stateOf(w, el.dataset.hol, now);
      if (!w && !st.holiday) return;
      el.dataset.open = st.state === "open" ? "1" : st.state === "unsure" ? "?" : "0";
      const pill = el.querySelector<HTMLElement>(".open-pill");
      if (pill) {
        if (st.holiday) pill.textContent = st.until ? `年末年始の営業中・${st.until}まで` : st.dayOff ? "今日は休み（年末年始）" : `今日は${st.hours}（年末年始）`;
        else if (st.state === "unsure") pill.textContent = `通常なら${st.until}まで・年末年始は未発表`;
        else {
          const next = st.until || !w ? null : nextOpen(w, now);
          pill.textContent = st.until ? `営業中・${st.until}まで` : next ? `時間外・${next}〜` : "営業時間外";
        }
      }
    });
    window.dispatchEvent(new Event("tp:open-marked"));
  }, [now]);
  return null;
}

/** 駅ページの上に出す「いま開いている店」。まとめのすぐ下に置き、答えを先に見せる */
export function OpenNowSummary({ items, filterable = false }: { items: Item[]; filterable?: boolean }) {
  const now = useNow();
  if (!now) return <div className="open-now is-loading" aria-hidden />;
  const rows = items.map((it) => ({ ...it, w: decodeWeek(it.week) })).filter((x) => x.w || x.hol);
  const states = rows.map((x) => ({ ...x, ...stateOf(x.w, x.hol, now) }));
  const open = states.filter((x) => x.state === "open");
  const unsure = states.filter((x) => x.state === "unsure").length;
  const season = inNewYearSeason(now);
  const time = `${now.month}/${now.date}（${dayName(now.day)}）${Math.floor(now.min / 60)}:${String(now.min % 60).padStart(2, "0")}`;
  const showAll = () => {
    window.dispatchEvent(new Event("tp:open-only"));
    document.querySelector(".listing-filter")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  if (open.length === 0) {
    const soon = rows
      .filter((x) => x.w && !season)
      .map((x) => ({ ...x, n: nextOpenAt(x.w!, now) }))
      .filter((x) => x.n)
      .sort((a, b) => a.n!.at - b.n!.at)
      .slice(0, 2);
    return (
      <div className="open-now is-closed" aria-live="polite">
        <p className="open-now-h"><span className="open-dot off" aria-hidden />{time}現在、{season ? "年末年始の営業が公式に出ていて開いている店はありません" : "営業中の店はありません"}</p>
        {season && unsure > 0 && <p className="open-now-next">ほかの{unsure}店は、通常なら営業中の時間です。年末年始の営業は未発表なので、お店で確認してください。<Link href="/articles/new-year-cafe-hours-tokyo/">年末年始の営業まとめ</Link></p>}
        {soon.length > 0 && (
          <p className="open-now-next">次に開くのは{soon.map((x, i) => <span key={x.id}>{i > 0 && "、"}<Link href={`/place/${x.id}/`}>{x.name}</Link>（{x.n!.label}）</span>)}</p>
        )}
      </div>
    );
  }
  const top = open.slice(0, 3);
  return (
    <div className="open-now" aria-live="polite">
      <p className="open-now-h"><span className="open-dot" aria-hidden />{time}現在、営業中 <b>{open.length}</b><small>店</small><span className="open-now-of">／{items.length}店中</span></p>
      <ul>
        {top.map((x) => (
          <li key={x.id}><Link href={`/place/${x.id}/`}>{x.name}</Link><span>{x.until}まで</span></li>
        ))}
      </ul>
      {filterable && open.length > top.length && (
        <button type="button" className="open-now-more" onClick={showAll}>営業中の{open.length}店を一覧で見る</button>
      )}
      {season ? (
        <p className="open-now-note">年末年始の営業が公式に出ている店だけを数えています{unsure > 0 ? `（ほか${unsure}店は未発表で、通常なら営業中の時間）` : ""}。<Link href="/articles/new-year-cafe-hours-tokyo/">年末年始の営業まとめ</Link></p>
      ) : (
        <p className="open-now-note">公式の営業時間からの目安です。祝日・臨時休業は各店のページで確認を。</p>
      )}
    </div>
  );
}

