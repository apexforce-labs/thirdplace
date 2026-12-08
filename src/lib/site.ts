// 構造化データ（JSON-LD）など、絶対URLが必要なところで使う。layout.tsx の metadataBase と同じ値にそろえる
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://thirdplace.apexforce.co").replace(/\/$/, "");
