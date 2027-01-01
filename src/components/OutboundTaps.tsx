"use client";

import { useEffect } from "react";
import { track } from "@/lib/track";

/**
 * お店ページで、店へ送るリンク（data-out の付いた a）が押されたら GA4 に送る。
 * イベント名は outbound_route / outbound_tel / outbound_official / outbound_reserve / outbound_source。
 * 1か所でまとめて拾うので、リンクを足すときは data-out と data-out-link を付けるだけでよい
 */
export function OutboundTaps({ place, part }: { place: string; part: "work" | "dog" }) {
  useEffect(() => {
    const h = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[data-out]");
      if (!a) return;
      let host = "";
      try { host = new URL(a.href).hostname; } catch { /* tel: など */ }
      track(`outbound_${a.dataset.out}`, { place, part, link: a.dataset.outLink ?? "", host });
    };
    // 中クリック（新しいタブで開く）も数える
    document.addEventListener("click", h, true);
    document.addEventListener("auxclick", h, true);
    return () => { document.removeEventListener("click", h, true); document.removeEventListener("auxclick", h, true); };
  }, [place, part]);
  return null;
}
