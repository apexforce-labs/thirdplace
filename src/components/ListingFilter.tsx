"use client";
import { useState, type ReactNode } from "react";

type Key = "power" | "wifi" | "indie";
const LABEL: Record<Key, string> = { power: "電源あり", wifi: "Wi-Fiあり", indie: "チェーン以外" };

/** 作業カフェの一覧を「電源あり」「Wi-Fiあり」「チェーン以外」で絞り込む。カードは全件HTMLに出したまま、CSSで隠す */
export function ListingFilter({ flags, children }: { flags: Record<Key, boolean>[]; children: ReactNode }) {
  const counts = { power: 0, wifi: 0, indie: 0 } as Record<Key, number>;
  for (const f of flags) for (const k of Object.keys(counts) as Key[]) if (f[k]) counts[k]++;
  const [on, setOn] = useState<Record<Key, boolean>>({ power: false, wifi: false, indie: false });
  const visible = flags.filter((f) => (Object.keys(on) as Key[]).every((k) => !on[k] || f[k])).length;
  const keys = (Object.keys(LABEL) as Key[]).filter((k) => counts[k] > 0);
  return (
    <div className={`listing-filter${on.power ? " f-power" : ""}${on.wifi ? " f-wifi" : ""}${on.indie ? " f-indie" : ""}`}>
      {keys.length > 0 && (
        <div className="filter-row" role="group" aria-label="絞り込み">
          {keys.map((k) => (
            <button key={k} type="button" className={`fchip${on[k] ? " on" : ""}`} aria-pressed={on[k]} onClick={() => setOn((s) => ({ ...s, [k]: !s[k] }))}>
              {LABEL[k]}<span className="num">{counts[k]}</span>
            </button>
          ))}
        </div>
      )}
      {children}
      {visible === 0 && <p className="filter-empty">条件に合うお店がありません。条件を外してみてください。</p>}
    </div>
  );
}
