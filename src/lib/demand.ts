"use client";

import { useEffect, useRef } from "react";
import { track } from "./track";

/**
 * 「探された条件」の計測（店・企業向けの指標2）。
 * 絞り込みや検索を止めてから1.5秒たったら、その条件と件数を GA4 の finder_search で1回送る。同じページで同じ条件は1回だけ。
 * 条件は短い英字のキー（例：st=ebisu,size=3,seat=inside）。個人を特定する情報は送らない。
 */
export type Conds = Record<string, string | number | boolean | undefined | null>;

export const condKey = (c: Conds) =>
  Object.entries(c)
    .filter(([, v]) => v !== undefined && v !== null && v !== "" && v !== false && v !== 0)
    .map(([k, v]) => (v === true ? k : `${k}=${String(v).slice(0, 30)}`))
    .sort()
    .join(",");

export function useDemandTrack(finder: string, conds: Conds, hits: number, total: number) {
  const sent = useRef<Set<string>>(new Set());
  const key = condKey(conds);
  useEffect(() => {
    if (!key) return;
    const t = window.setTimeout(() => {
      if (sent.current.has(key)) return;
      sent.current.add(key);
      track("finder_search", { finder, page: window.location.pathname.slice(0, 90), conds: key.slice(0, 100), hits, total, zero: hits === 0 ? 1 : 0 });
    }, 1500);
    return () => window.clearTimeout(t);
  }, [finder, key, hits, total]);
  return key;
}

/** 0件のときの「この条件で探していることを残す」。/api/form の "demand" に送る（KV に残る） */
export async function sendDemand(finder: string, conds: string, summary: string) {
  const body = new URLSearchParams({ "form-name": "demand", "bot-field": "", finder, page: window.location.pathname.slice(0, 90), conds: conds.slice(0, 200), summary: summary.slice(0, 120) });
  const res = await fetch("/api/form", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() });
  if (!res.ok) throw new Error(String(res.status));
  track("finder_zero_want", { finder, conds: conds.slice(0, 100) });
}
