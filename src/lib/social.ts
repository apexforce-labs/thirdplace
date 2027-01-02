/**
 * thirdplace の公式SNS。live を true にしたものだけ、フッターと構造化データ（sameAs）に出す。
 * SNSからサイトへ貼るリンクには、必ず snsLink() の UTM を付ける（GA4 で Instagram / Threads / X を見分けるため）。
 *   utm_source = instagram | threads | x
 *   utm_medium = social（GA4 の既定チャネルで「Organic Social」に入る）
 *   utm_campaign = profile（プロフィールのリンク） | post（投稿） | story（ストーリーズ）
 *   utm_content = 投稿の識別（例: 2027-01-05_dog-terrace）
 */
export type SocialId = "instagram" | "threads" | "x";

export const SOCIAL: { id: SocialId; label: string; handle: string; url: string; live: boolean }[] = [
  { id: "instagram", label: "Instagram", handle: "thirdplace_jpn", url: "https://www.instagram.com/thirdplace_jpn/", live: true },
  { id: "threads", label: "Threads", handle: "thirdplace_jpn", url: "https://www.threads.com/@thirdplace_jpn", live: true },
  { id: "x", label: "X", handle: "thirdplace_jpn", url: "https://x.com/thirdplace_jpn", live: true },
];

export const LIVE_SOCIAL = SOCIAL.filter((s) => s.live);

/** SNSに貼るサイトのURLを作る。例: snsLink("/articles/dog-terrace/", "instagram", "post", "2027-01-05_dog-terrace") */
export function snsLink(path: string, source: SocialId, campaign: "profile" | "post" | "story", content?: string) {
  const u = new URL(path, "https://thirdplace-japan.com");
  u.searchParams.set("utm_source", source);
  u.searchParams.set("utm_medium", "social");
  u.searchParams.set("utm_campaign", campaign);
  if (content) u.searchParams.set("utm_content", content);
  return u.toString();
}
