import type { Listing } from "@/data/listings";
import { DOG_WHERE } from "@/lib/dog";
import { Dog, INK } from "./People";

type Where = NonNullable<Listing["dog"]>["where"];

const s = { stroke: "currentColor", strokeWidth: 2.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const, fill: "none" };

/** 店内OK＝家、テラス＝パラソル、要確認＝電話 */
export function DogWhereIcon({ where }: { where: Where }) {
  if (where === "inside")
    return (
      <svg viewBox="0 0 24 24" aria-hidden>
        <path d="M3 11 L12 3.5 L21 11" {...s} />
        <path d="M5.5 9.5 V20 H18.5 V9.5" {...s} />
        <path d="M9.2 16.2 c0-1.6 1.2-2.6 2.8-2.6 s2.8 1 2.8 2.6 c0 1-.8 1.6-1.6 1.6 h-2.4 c-.8 0-1.6-.6-1.6-1.6z" fill="currentColor" stroke="none" />
        <circle cx="9.3" cy="12.2" r="1.1" fill="currentColor" />
        <circle cx="11.2" cy="11" r="1.1" fill="currentColor" />
        <circle cx="12.9" cy="11" r="1.1" fill="currentColor" />
        <circle cx="14.7" cy="12.2" r="1.1" fill="currentColor" />
      </svg>
    );
  if (where === "terrace")
    return (
      <svg viewBox="0 0 24 24" aria-hidden>
        <path d="M3 10 C4 5 8 3 12 3 C16 3 20 5 21 10 Z" {...s} />
        <path d="M7.5 10 C8 6.5 10 4 12 3 C14 4 16 6.5 16.5 10" {...s} />
        <path d="M12 10 V20 M7 20 H17" {...s} />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path d="M6.5 3.5 h3 l1.5 4 -2 1.3 c.9 2 2.4 3.6 4.4 4.5 l1.3 -2 4 1.5 v3 c0 1.2-1 2.2-2.2 2.1 C9.8 17.4 6.6 14.2 4.4 5.7 4.3 4.5 5.3 3.5 6.5 3.5z" {...s} />
    </svg>
  );
}

/** 「店内OK」「テラスのみ」「要確認」の大きなバッジ */
export function DogWhereBadge({ where, size = "md" }: { where: Where; size?: "sm" | "md" | "lg" }) {
  return (
    <span className={`dog-badge dog-badge-${where} dog-badge-${size}`}>
      <span className="dog-badge-ic"><DogWhereIcon where={where} /></span>
      {DOG_WHERE[where]}
    </span>
  );
}

/** グループ見出しの横に置く小さな絵（家の中の犬／パラソルの下の犬／電話と犬） */
export function DogGroupArt({ where }: { where: Where }) {
  const fill = where === "inside" ? "#ffffff" : where === "terrace" ? "#ffe3c4" : "#e8ecf4";
  return (
    <span className={`dog-group-art dog-group-art-${where}`} aria-hidden>
      <svg viewBox="0 0 120 90" className="dga-scene">
        {where === "inside" && (
          <>
            <path d="M8 44 L60 8 L112 44" fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
            <path d="M18 38 V86 H102 V38" fill="var(--dga-bg)" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <rect x="74" y="50" width="18" height="16" rx="2" fill="#ffffff" stroke={INK} strokeWidth="2.4" />
          </>
        )}
        {where === "terrace" && (
          <>
            <path d="M12 34 C18 12 40 4 60 4 C80 4 102 12 108 34 Z" fill="var(--dga-bg)" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <path d="M36 34 C38 18 48 8 60 4 C72 8 82 18 84 34" fill="none" stroke={INK} strokeWidth="2.4" />
            <path d="M60 34 V86 M44 86 H76" stroke={INK} strokeWidth="3" strokeLinecap="round" />
            <circle cx="96" cy="16" r="7" fill="#ffc93c" stroke={INK} strokeWidth="2.4" />
          </>
        )}
        {where === "ask" && (
          <>
            <rect x="16" y="14" width="88" height="54" rx="14" fill="var(--dga-bg)" stroke={INK} strokeWidth="3" />
            <path d="M40 68 L34 84 L56 68" fill="var(--dga-bg)" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <text x="60" y="51" textAnchor="middle" fontSize="30" fontWeight="800" fill={INK}>?</text>
          </>
        )}
      </svg>
      <Dog className="dga-dog" fill={fill} />
    </span>
  );
}
