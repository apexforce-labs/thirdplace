import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";
import { SiteFooter, SiteHeader } from "@/components/Chrome";
import { LIVE_SOCIAL } from "@/lib/social";
import { BRAND } from "@/lib/brand";
import { VisitAsk } from "@/components/VisitAsk";

// Webフォントはブラウザで Google Fonts から読み込む（ビルド時に取りに行くと、
// Google Fonts の応答しだいでビルドが落ちることがあるため）
const FONTS_CSS =
  "https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,700;0,900;1,700;1,900&family=Shippori+Mincho+B1:wght@700;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&family=Archivo+Black&display=swap";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://thirdplace-japan.com";
// GA4 測定ID（例: G-XXXXXXXXXX）と、Search Console の確認コード。未設定なら何も出力しない
const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "G-K3XLTN167W";
const GSC_VERIFICATION = process.env.NEXT_PUBLIC_GSC_VERIFICATION || "k_1_g5rvHpklxTjgnVf6uTAUCRs2sLnIfrzbelse5bc";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${BRAND.name}｜東京の作業カフェと犬と入れるお店を、駅ごとに公式情報で確認`, template: `%s｜${BRAND.name}` },
  description: "電源・Wi-Fiのある作業カフェと、犬と入れるカフェ・ごはんのお店を、各店の公式情報で確かめて東京の駅ごとにまとめた案内です。",
  alternates: { canonical: "/" },
  openGraph: { siteName: BRAND.name, locale: "ja_JP", type: "website", images: [{ url: "/og.png", width: 1200, height: 630, alt: `${BRAND.name}｜東京の作業カフェと犬と入れるお店` }] },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
  ...(GSC_VERIFICATION ? { verification: { google: GSC_VERIFICATION } } : {}),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#11151d" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={FONTS_CSS} />
      </head>
      <body>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <VisitAsk />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify([
            {
              "@context": "https://schema.org", "@type": "Organization", "@id": `${SITE_URL}/#org`,
              name: BRAND.name, url: `${SITE_URL}/`, logo: `${SITE_URL}/apple-icon.png`,
              parentOrganization: { "@type": "Organization", name: "apexforce", url: "https://apexforce.co" },
              ...(LIVE_SOCIAL.length ? { sameAs: LIVE_SOCIAL.map((x) => x.url) } : {}),
            },
            {
              "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE_URL}/#website`,
              name: BRAND.name, url: `${SITE_URL}/`, inLanguage: "ja",
              description: "東京の駅ごとに、電源・Wi-Fiのある作業カフェと、犬と入れるカフェを、各店の公式情報で確かめてまとめた案内。",
              publisher: { "@id": `${SITE_URL}/#org` },
              publishingPrinciples: `${SITE_URL}/about/`,
            },
          ]) }}
        />
        {GA_ID ? (
          <>
            {/* 運営者本人の閲覧は GA4 に送らない。
                どのページでも URL の末尾に ?ga_owner=1 を付けて一度開くと、その端末・ブラウザでは
                GA4 を読み込まなくなる（?ga_owner=0 で元に戻す）。IP が変わるスマホでも効く。 */}
            <Script id="ga4" strategy="afterInteractive">
              {`(function(){var owner=false;try{var q=location.search;if(/[?&]ga_owner=1(&|$)/.test(q)){localStorage.setItem('tp_ga_owner','1');document.cookie='tp_ga_owner=1;path=/;max-age=63072000;SameSite=Lax';showNote('この端末の閲覧はアクセス解析に記録しません');}else if(/[?&]ga_owner=0(&|$)/.test(q)){localStorage.removeItem('tp_ga_owner');document.cookie='tp_ga_owner=;path=/;max-age=0';showNote('この端末の閲覧をアクセス解析に記録します');}owner=localStorage.getItem('tp_ga_owner')==='1'||/(^|; )tp_ga_owner=1/.test(document.cookie);}catch(e){}function showNote(t){try{var d=document.createElement('div');d.textContent=t;d.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;background:#222;color:#fff;padding:10px 16px;border-radius:999px;font-size:13px';document.body.appendChild(d);setTimeout(function(){d.remove();},4000);}catch(e){}}if(owner)return;var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${GA_ID}';document.head.appendChild(s);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments);};gtag('js',new Date());gtag('config','${GA_ID}');})();`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
