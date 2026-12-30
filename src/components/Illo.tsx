/**
 * 絵の差し込み口。絵ができたら ILLOS にファイル名を書くだけで全ページに出る。
 * まだ絵がないものは、斜線の面（入口）か何も出さない（小さな絵）
 */
export const ILLOS: Partial<Record<IlloName, string>> = {};
export type IlloName = "work-door" | "dog-door" | "work-head" | "dog-head" | "street-work" | "street-dog";

export function Illo({ name, className, alt = "" }: { name: IlloName; className?: string; alt?: string }) {
  const src = ILLOS[name];
  if (!src) return name.endsWith("-door") ? <span className={`illo-ph ${className ?? ""}`} aria-hidden /> : null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} loading="lazy" decoding="async" />;
}
