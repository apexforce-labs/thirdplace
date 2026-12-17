import type { MetadataRoute } from "next";

export const dynamic = "force-static";

// 公開中。検索エンジンから隠したいときだけ NEXT_PUBLIC_ALLOW_INDEX=0 にする。
// AI の検索・回答に使うクローラーも明示して許可する（Cloudflare などで既定のブロックが入っても、こちらの意図が読めるように）
const AI_BOTS = [
  "OAI-SearchBot", "ChatGPT-User", "GPTBot", // ChatGPT
  "PerplexityBot", "Perplexity-User", // Perplexity
  "Claude-SearchBot", "Claude-User", "ClaudeBot", // Claude
  "Google-Extended", "Applebot", "Applebot-Extended", "Bingbot", "DuckAssistBot", "Amazonbot", "meta-externalagent",
];

export default function robots(): MetadataRoute.Robots {
  const allow = process.env.NEXT_PUBLIC_ALLOW_INDEX !== "0";
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://thirdplace-japan.com";
  return allow
    ? { rules: [{ userAgent: "*", allow: "/" }, { userAgent: AI_BOTS, allow: "/" }], sitemap: `${base}/sitemap.xml`, host: base }
    : { rules: { userAgent: "*", disallow: "/" } };
}
