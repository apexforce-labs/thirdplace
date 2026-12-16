"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { dayName, decodeWeek, jstNow, nextOpen, nextOpenAt, openUntil } from "@/lib/hours";

/**
 * 「いま営業中か」は見る人の時刻で変わるので、ページは静的なまま、ブラウザで営業時間の文から判定する。
 * 判定に使うのは公式情報の営業時間だけ。祝日・臨時休業は見分けられないので「目安」と書く。
 */

type Item = { id: string; name: string; week: string };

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
    document.querySelectorAll<HTMLElement>("[data-week]").forEach((el) => {
      const w = decodeWeek(el.dataset.week ?? "");
      if (!w) return;
      const until = openUntil(w, now);
      el.dataset.open = until ? "1" : "0";
      const pill = el.querySelector<HTMLElement>(".open-pill");
      if (pill) {
        const next = until ? null : nextOpen(w, now);
        pill.textContent = until ? `営業中・${until}まで` : next ? `時間外・${next}〜` : "営業時間外";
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
  const rows = items.map((it) => ({ ...it, w: decodeWeek(it.week) })).filter((x) => x.w);
  const open = rows.map((x) => ({ ...x, until: openUntil(x.w!, now) })).filter((x) => x.until);
  const time = `${now.month}/${now.date}（${dayName(now.day)}）${Math.floor(now.min / 60)}:${String(now.min % 60).padStart(2, "0")}`;
  const showAll = () => {
    window.dispatchEvent(new Event("tp:open-only"));
    document.querySelector(".listing-filter")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  if (open.length === 0) {
    const soon = rows
      .map((x) => ({ ...x, n: nextOpenAt(x.w!, now) }))
      .filter((x) => x.n)
      .sort((a, b) => a.n!.at - b.n!.at)
      .slice(0, 2);
    return (
      <div className="open-now is-closed" aria-live="polite">
        <p className="open-now-h"><span className="open-dot off" aria-hidden />{time}現在、営業中の店はありません</p>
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
      <p className="open-now-note">公式の営業時間からの目安です。祝日・臨時休業は各店のページで確認を。</p>
    </div>
  );
}

