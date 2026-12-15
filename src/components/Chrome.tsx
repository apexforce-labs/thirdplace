import Link from "next/link";
import { CupMark, SkylineStrip } from "./Illustrations";
import { BRAND } from "@/lib/brand";
import { FavoritesNavLink } from "./Favorites";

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
            <Link href="/work/" className="hide-sm">カフェ作業</Link>
            <Link href="/dog/" className="hide-sm">犬と行く</Link>
            <Link href="/articles/" className="hide-sm">読みもの</Link>
            <FavoritesNavLink />
            <Link href="/submit/" className="btn">お店を教える</Link>
          </nav>
        </div>
      </header>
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
          <Link href="/privacy/">プライバシーポリシー</Link>
          <Link href="/operator/">運営者情報</Link>
          <Link href="/disclaimer/">免責事項</Link>
          <Link href="/contact/">お問い合わせ</Link>
        </div>
        <p>地図データ © OpenStreetMap contributors。人物イラスト：Open Peeps by Pablo Stanley（CC0）。店舗情報は各店の公式情報をもとに運営が確認しています。営業時間などは変わることがあるので、お出かけ前に公式情報をご確認ください。</p>
        <p>運営：apexforce（<a href="https://apexforce.co" target="_blank" rel="noopener noreferrer">apexforce.co</a>）</p>
        <p className="footer-shops">お店・運営会社の方へ：<Link href="/for-shops/">掲載情報の更新・掲載のご相談</Link>・<Link href="/ad-policy/">広告・掲載ポリシー</Link></p>
        <p>© 2026 {BRAND.name}</p>
      </div>
    </footer>
    </>
  );
}
