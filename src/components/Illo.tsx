/**
 * 絵の差し込み口。絵ができたら ILLOS にファイル名を書くだけで全ページに出る。
 * まだ絵がないものは、斜線の面（入口）か何も出さない（小さな絵）
 */
export const ILLOS: Partial<Record<IlloName, string>> = {
  "work-door": "/illo/work-door.webp",
  "dog-door": "/illo/dog-door.webp",
  "work-head": "/illo/work-head.webp",
  "dog-head": "/illo/dog-head.webp",
  "street-work": "/illo/street-work.webp",
  "street-dog": "/illo/street-dog.webp",
};
export type IlloName = "work-door" | "dog-door" | "work-head" | "dog-head" | "street-work" | "street-dog";

export function Illo({ name, className, alt = "" }: { name: IlloName; className?: string; alt?: string }) {
  const src = ILLOS[name];
  if (!src) return name.endsWith("-door") ? <span className={`illo-ph ${className ?? ""}`} aria-hidden /> : null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} loading={name.endsWith("-door") ? "eager" : "lazy"} decoding="async" width={name.endsWith("-door") ? 960 : undefined} height={name.endsWith("-door") ? 430 : undefined} />;
}
