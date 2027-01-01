"use client";

import { useState } from "react";
import Link from "next/link";
import { sendDemand } from "@/lib/demand";
import "./visitask.css";

/**
 * 絞り込みが0件のとき、「この条件で探していることを残す」1タップ（店・企業向けの指標2「見つからなかった条件」）。
 * 押さなくても、条件と件数は finder_search で数えている。押した分は /api/form の "demand" に残す。
 */
export function ZeroWant({ finder, conds, summary }: { finder: string; conds: string; summary: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  if (!conds) return null;
  return (
    <div className="zw">
      {state === "sent" ? (
        <p className="zw-done" role="status">✓ 残しました。{summary ? `「${summary}」の` : "この条件の"}お店が見つかったら、このページに載せます。</p>
      ) : (
        <>
          <p className="zw-lead">{summary ? `「${summary}」` : "この条件"}で探している人の数として記録し、見つかったらこのページに載せます。</p>
          <button type="button" className="zw-btn" disabled={state === "sending"} onClick={async () => {
            setState("sending");
            try { await sendDemand(finder, conds, summary); setState("sent"); } catch { setState("error"); }
          }}>{state === "sending" ? "送信中…" : "この条件で探していることを残す"}</button>
          {state === "error" && <p className="form-error" role="alert">送信できませんでした。時間をおいて、もう一度お試しください。</p>}
        </>
      )}
      <Link href="/submit/" className="zw-link">知っているお店を教える</Link>
    </div>
  );
}
