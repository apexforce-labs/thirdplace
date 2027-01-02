"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export type Section = "work" | "dog" | null;

/** ページの場所から、作業側・犬側のどちらかを決める。どちらでもないページ（トップ・運営情報など）は null */
export function sectionOf(path: string, dogArticles: string[], dogPlaces: string[]): Section {
  const seg = path.split("/").filter(Boolean);
  const [a, b] = seg;
  if (!a) return null;
  if (a === "work" || a === "scene") return "work";
  if (a === "dog" || a === "dogrun" || a === "dog-goods" || a === "dog-mall") return "dog";
  if (a === "articles" && b) return dogArticles.includes(decodeURIComponent(b)) ? "dog" : "work";
  if (a === "place" && b) return dogPlaces.includes(decodeURIComponent(b)) ? "dog" : "work";
  return null;
}

type Item = { href: string; label: string };
const SUB: Record<"work" | "dog", Item[]> = {
  work: [
    { href: "/work/#stations", label: "駅から" },
    { href: "/articles/study-cafe-tokyo/", label: "勉強" },
    { href: "/articles/chain-cafe-wifi-power/", label: "チェーン" },
    { href: "/articles/?t=work", label: "記事" },
  ],
  dog: [
    { href: "/dog/#find", label: "区・駅から" },
    { href: "/articles/dog-cafe-tokyo/", label: "条件から" },
    { href: "/dog/#dogrun", label: "ドッグラン" },
    { href: "/articles/?t=dog", label: "記事" },
  ],
};

/**
 * ヘッダーの下の帯：「カフェ作業｜犬と行く」の切り替えと、いる側だけのメニュー。
 * いる側は <html data-section> にも書き、ヘッダーの色（青・オレンジ）を変える
 */
export function SectionBar({ dogArticles, dogPlaces }: { dogArticles: string[]; dogPlaces: string[] }) {
  const path = usePathname() ?? "/";
  const sec = sectionOf(path, dogArticles, dogPlaces);
  useEffect(() => {
    if (sec) document.documentElement.dataset.section = sec;
    else delete document.documentElement.dataset.section;
  }, [sec]);
  return (
    <nav className={`sect-bar${sec ? ` is-${sec}` : ""}`} aria-label="作業カフェ・犬と行くの切り替え">
      <div className="wrap">
        <div className="sect-sw">
          <Link href="/work/" className={sec === "work" ? "on" : undefined} aria-current={sec === "work" ? "true" : undefined}>カフェ作業</Link>
          <Link href="/dog/" className={sec === "dog" ? "on" : undefined} aria-current={sec === "dog" ? "true" : undefined}>犬と行く</Link>
        </div>
        {sec && (
          <ul className="sect-sub">
            {SUB[sec].map((i) => <li key={i.href}><Link href={i.href}>{i.label}</Link></li>)}
          </ul>
        )}
      </div>
    </nav>
  );
}
