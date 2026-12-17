// 構造化データ（JSON-LD）など、絶対URLが必要なところで使う。layout.tsx の metadataBase と同じ値にそろえる
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://thirdplace-japan.com").replace(/\/$/, "");

// openGraph をページで上書きするときの共通部分（Next はページの openGraph でレイアウトの分を丸ごと置き換えるため）
export const OG_BASE = {
  siteName: "Third place",
  locale: "ja_JP",
  images: [{ url: "/og.png", width: 1200, height: 630, alt: "Third place｜東京の作業カフェと犬と入れるお店" }],
};
