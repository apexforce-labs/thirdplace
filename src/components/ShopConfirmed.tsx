import Link from "next/link";

/** 「お店が確認済み」の印。お店の方が掲載内容を確かめた日を出す */
export function ShopConfirmedBadge({ at, role, small = false }: { at: string; role?: string; small?: boolean }) {
  return (
    <Link href="/for-shops/" className={`shop-ok${small ? " is-sm" : ""}`} title={`${role ? `${role}が` : "お店の方が"}${at.replaceAll("-", ".")}に掲載内容を確認`}>
      <span aria-hidden="true">✓</span>お店が確認済み{!small && <small>{at.replaceAll("-", ".")}</small>}
    </Link>
  );
}
