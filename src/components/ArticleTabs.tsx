"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

/** 読みもの一覧の「すべて｜作業｜犬」。?t=work / ?t=dog で片方だけ見せる（HTMLには全部ある） */
export function ArticleTabs() {
  const [t, setT] = useState<"all" | "work" | "dog">("all");
  useEffect(() => {
    const read = () => { const v = new URLSearchParams(location.search).get("t"); setT(v === "work" || v === "dog" ? v : "all"); };
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  useEffect(() => {
    const el = document.querySelector<HTMLElement>(".art-index");
    if (el) el.dataset.t = t;
  }, [t]);
  const tab = (k: typeof t, label: string, href: string) => (
    <Link href={href} className={t === k ? "on" : undefined} aria-current={t === k ? "true" : undefined} onClick={() => setT(k)} scroll={false}>{label}</Link>
  );
  return <nav className="art-tabs" aria-label="作業・犬で絞る">{tab("all", "すべて", "/articles/")}{tab("work", "カフェ作業", "/articles/?t=work")}{tab("dog", "犬と行く", "/articles/?t=dog")}</nav>;
}
