import Link from "next/link";
import { CupMark, SkylineStrip } from "./Illustrations";
import { BRAND } from "@/lib/brand";
import { LIVE_SOCIAL } from "@/lib/social";
import { FavoritesNavLink } from "./Favorites";
import { SectionBar } from "./SectionBar";
import { articles } from "@/data/articles";
import { listings } from "@/data/listings";

// 犬側に入れるページ：犬の記事と、犬向けにしか載せていないお店
const DOG_ARTICLES = articles.filter((a) => a.purpose === "dog").map((a) => a.slug);
const DOG_PLACES = listings.filter((l) => l.purposes.includes("dog") && !l.purposes.includes("work")).map((l) => l.id);

export function SiteHeader() {
  return (
    <>
      <header className="site-header">
        <div className="wrap">
          <Link href="/" className="logo" aria-label={`${BRAND.name} トップへ`}>
            <CupMark size={32} />
            <span className="wordmark">Third <em>place</em></span>
            <small>{BRAND.tagline}</small>
          </Link>
          <nav className="nav" aria-label="メイン">
            <Link href="/articles/" className="hide-sm">読みもの</Link>
            <FavoritesNavLink />
            <Link href="/submit/" className="btn">お店を教える</Link>
          </nav>
        </div>
      </header>
      <SectionBar dogArticles={DOG_ARTICLES} dogPlaces={DOG_PLACES} />
    </>
  );
}

export function SiteFooter() {
  return (
    <>
    <SkylineStrip />
    <footer className="site-footer">
      <div className="wrap">
        <div className="links">
          <Link href="/about/">このサイトについて</Link>
          <Link href="/submit/">情報の追加・修正</Link>
          <Link href="/articles/">読みもの</Link>
          <Link href="/terms/">利用規約</Link>
          <Link href="/privacy/">プライバシーポリシー</Link>
          <Link href="/operator/">運営者情報</Link>
          <Link href="/disclaimer/">免責事項</Link>
          <Link href="/contact/">お問い合わせ</Link>
        </div>
        <p>地図データ © OpenStreetMap contributors。人物イラスト：Open Peeps by Pablo Stanley（CC0）。店舗情報は各店の公式情報をもとに運営が確認しています。営業時間などは変わることがあるので、お出かけ前に公式情報をご確認ください。</p>
        {LIVE_SOCIAL.length ? (
          <p className="footer-social">公式SNS：{LIVE_SOCIAL.map((x, i) => (
            <span key={x.id}>{i ? "・" : ""}<a href={x.url} target="_blank" rel="noopener noreferrer me">{x.label}</a></span>
          ))}</p>
        ) : null}
        <p>運営：apexforce（<a href="https://apexforce.co" target="_blank" rel="noopener noreferrer">apexforce.co</a>）</p>
        <p className="footer-shops">お店・運営会社の方へ：<Link href="/for-shops/">掲載情報の更新・掲載のご相談</Link>・<Link href="/ad-policy/">広告・掲載ポリシー</Link></p>
        <p>© 2026 {BRAND.name}</p>
      </div>
    </footer>
    </>
  );
}
