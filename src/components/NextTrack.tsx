"use client";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { track } from "@/lib/track";

type P = { where: string; from: string };

/** 次の記事への導線のリンク。押されたら next_click を送る */
export function NextLink({ href, where, from, axis, pos, className, children }: P & { href: string; axis: string; pos: number; className?: string; children: ReactNode }) {
  const to = href.match(/^\/articles\/([^/?#]+)/)?.[1] ?? href;
  return <Link href={href} className={className} onClick={() => track("next_click", { where, from, to, axis, pos })}>{children}</Link>;
}

/** 導線のかたまりが画面に入ったら next_view を1回送る（押された割合の分母） */
export function NextView({ where, from, children, className, label }: P & { children: ReactNode; className?: string; label: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { track("next_view", { where, from }); io.disconnect(); }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [where, from]);
  return <nav ref={ref} className={className} aria-label={label}>{children}</nav>;
}
