"use client";
import { useEffect, useState, type ReactNode } from "react";

/** 見る人の日付（日本時間）が until を過ぎたら中身を消す。静的書き出しで古いページが残っても、期限切れの案内を出さない */
export function ShowUntil({ until, children }: { until: string; children: ReactNode }) {
  const [show, setShow] = useState(true);
  useEffect(() => {
    const today = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
    if (today > until) setShow(false);
  }, [until]);
  return show ? <>{children}</> : null;
}
