"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

type Key = "open" | "power" | "wifi" | "indie";
const LABEL: Record<Key, string> = { open: "いま営業中", power: "電源あり", wifi: "Wi-Fiあり", indie: "チェーン以外" };
type Flags = Record<Exclude<Key, "open">, boolean>;

/**
 * 作業カフェの一覧を「いま営業中」「電源あり」「Wi-Fiあり」「チェーン以外」で絞り込む。カードは全件HTMLに出したまま、CSSで隠す。
 * 「いま営業中」は OpenMarks がカードに付ける data-open を数える（見る人の時刻で決まるのでブラウザで判定）
 */
export function ListingFilter({ flags, children, shortCount }: { flags: Flags[]; children: ReactNode; shortCount?: number }) {
  const [all, setAll] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<boolean[] | null>(null);
  const [on, setOn] = useState<Record<Key, boolean>>({ open: false, power: false, wifi: false, indie: false });
  useEffect(() => {
    const read = () => setOpen([...(box.current?.querySelectorAll<HTMLElement>("li[data-indie]") ?? [])].map((li) => li.dataset.open === "1"));
    const only = () => setOn((s) => ({ ...s, open: true }));
    read();
    window.addEventListener("tp:open-marked", read);
    window.addEventListener("tp:open-only", only);
    return () => { window.removeEventListener("tp:open-marked", read); window.removeEventListener("tp:open-only", only); };
  }, []);
  const rows = flags.map((f, i) => ({ ...f, open: !!open?.[i] }));
  const counts = { open: 0, power: 0, wifi: 0, indie: 0 } as Record<Key, number>;
  for (const f of rows) for (const k of Object.keys(counts) as Key[]) if (f[k]) counts[k]++;
  const visible = rows.filter((f) => (Object.keys(on) as Key[]).every((k) => !on[k] || f[k])).length;
  const keys = (Object.keys(LABEL) as Key[]).filter((k) => counts[k] > 0 || (k === "open" && on.open));
  const anyOn = (Object.keys(on) as Key[]).some((k) => on[k]);
  const short = !!shortCount && !all && !anyOn && flags.length > shortCount;
  return (
    <div ref={box} style={short ? ({ "--short": shortCount } as CSSProperties) : undefined} className={`listing-filter${short ? ` is-short short-${shortCount}` : ""}${(Object.keys(on) as Key[]).filter((k) => on[k]).map((k) => ` f-${k}`).join("")}`}>
      {keys.length > 0 && (
        <div className="filter-row" role="group" aria-label="絞り込み">
          {keys.map((k) => (
            <button key={k} type="button" className={`fchip${k === "open" ? " fchip-open" : ""}${on[k] ? " on" : ""}`} aria-pressed={on[k]} onClick={() => setOn((s) => ({ ...s, [k]: !s[k] }))}>
              {LABEL[k]}<span className="num">{counts[k]}</span>
            </button>
          ))}
        </div>
      )}
      {children}
      {short && <button type="button" className="show-all" onClick={() => setAll(true)}>残り{flags.length - shortCount!}店も見る</button>}
      {visible === 0 && <p className="filter-empty">条件に合うお店がありません。条件を外してみてください。</p>}
    </div>
  );
}
