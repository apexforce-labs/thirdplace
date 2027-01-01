import type { Listing } from "@/data/listings";
import { DOG_WHERE, DOG_WELCOME_TEXT, dogWelcome } from "@/lib/dog";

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

function Paw({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={on ? "paw paw-on" : "paw"}>
      <ellipse cx="12" cy="16" rx="5.2" ry="4.4" />
      <ellipse cx="5.6" cy="10.4" rx="2.2" ry="2.7" />
      <ellipse cx="9.6" cy="6.6" rx="2.2" ry="2.8" />
      <ellipse cx="14.4" cy="6.6" rx="2.2" ry="2.8" />
      <ellipse cx="18.4" cy="10.4" rx="2.2" ry="2.7" />
    </svg>
  );
}

/** 犬の歓迎度（肉球1〜3）。要確認の店には出さない */
export function DogWelcomePaws({ dog, withText = false }: { dog: Pick<NonNullable<Listing["dog"]>, "where" | "whereNote" | "menu">; withText?: boolean }) {
  const n = dogWelcome(dog);
  if (n === 0) return null;
  const text = DOG_WELCOME_TEXT[n];
  return (
    <span className={`dog-welcome dog-welcome-${n}`} role="img" aria-label={`犬の歓迎度 ${n}（${text}）`} title={`犬の歓迎度 ${n}：${text}`}>
      <span className="dog-welcome-paws">{[1, 2, 3].map((i) => <Paw key={i} on={i <= n} />)}</span>
      {withText && <span className="dog-welcome-text">{text}</span>}
    </span>
  );
}

/** 柴犬風のフラットなイラスト（viewBox 0 0 120 120 の中に座った犬） */
export function ChicDog({ scarf = "#2f6f5e" }: { scarf?: string }) {
  const fur = "#e39a5f", furDark = "#d98a4e", cream = "#fbf1e4", ink = "#2b2a33";
  return (
    <g>
      <ellipse cx="60" cy="112" rx="34" ry="4.5" fill="#000" opacity=".08" />
      <path d="M84 96 C100 96 104 80 96 74 C90 70 84 76 88 82" fill="none" stroke={furDark} strokeWidth="9" strokeLinecap="round" />
      <path d="M40 106 C36 90 40 70 52 60 L70 60 C82 70 86 90 82 106 C82 110 78 112 74 112 L48 112 C44 112 40 110 40 106 Z" fill={fur} />
      <path d="M50 62 C46 76 50 92 61 98 C72 92 76 76 72 62 Z" fill={cream} />
      <rect x="48" y="90" width="11" height="22" rx="5.5" fill={cream} />
      <rect x="63" y="90" width="11" height="22" rx="5.5" fill={cream} />
      <path d="M45 60 Q61 71 77 60 L77 67 Q61 78 45 67 Z" fill={scarf} />
      <path d="M65 68 L73 82 L60 75 Z" fill={scarf} />
      <path d="M37 30 L42 8 L56 20 Z" fill={furDark} />
      <path d="M85 30 L80 8 L66 20 Z" fill={furDark} />
      <path d="M41 24 L43.5 13 L50 19 Z" fill={cream} />
      <path d="M81 24 L78.5 13 L72 19 Z" fill={cream} />
      <ellipse cx="61" cy="38" rx="26" ry="23" fill={fur} />
      <path d="M42 44 C46 57 54 61 61 61 C68 61 76 57 80 44 C74 48 68 46 61 46 C54 46 48 48 42 44 Z" fill={cream} />
      <ellipse cx="51" cy="36" rx="2.5" ry="2.9" fill={ink} />
      <ellipse cx="71" cy="36" rx="2.5" ry="2.9" fill={ink} />
      <ellipse cx="61" cy="46.5" rx="3.8" ry="2.8" fill={ink} />
      <path d="M57.5 51.5 Q61 54.5 64.5 51.5" fill="none" stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="45.5" cy="44" rx="3.8" ry="2.3" fill="#f2a7a0" opacity=".75" />
      <ellipse cx="76.5" cy="44" rx="3.8" ry="2.3" fill="#f2a7a0" opacity=".75" />
    </g>
  );
}

/** グループ見出しの横に置く絵（店内：窓と観葉植物／テラス：パラソル／要確認：吹き出し） */
export function DogGroupArt({ where }: { where: Where }) {
  return (
    <svg viewBox="0 0 160 120" className={`dog-group-art dog-group-art-${where}`} aria-hidden>
      {where === "inside" && (
        <>
          <rect width="160" height="120" fill="#d3f0e0" />
          <rect x="96" y="14" width="44" height="48" rx="22" fill="#ffffff" opacity=".9" />
          <path d="M118 14 V62 M96 40 H140" stroke="#b9ebd1" strokeWidth="3" />
          <path d="M28 112 C26 92 28 80 30 74" stroke="#2f6f5e" strokeWidth="2.4" fill="none" />
          <ellipse cx="22" cy="80" rx="9" ry="5" fill="#5fae8a" transform="rotate(-30 22 80)" />
          <ellipse cx="36" cy="88" rx="9" ry="5" fill="#2f6f5e" transform="rotate(30 36 88)" />
          <rect x="20" y="100" width="18" height="14" rx="3" fill="#e8c9a8" />
          <ellipse cx="80" cy="112" rx="46" ry="7" fill="#b9ebd1" />
          <g transform="translate(22 2)"><ChicDog scarf="#2f6f5e" /></g>
        </>
      )}
      {where === "terrace" && (
        <>
          <rect width="160" height="120" fill="#fde3c8" />
          <circle cx="134" cy="22" r="10" fill="#ffc93c" />
          <path d="M8 46 C14 20 40 10 62 10 C84 10 110 20 116 46 Z" fill="#f08a4b" />
          <path d="M33 46 C35 26 47 14 62 10 C77 14 89 26 91 46 Z" fill="#fff6ec" />
          <path d="M50 46 C51 30 55 18 62 10 C69 18 73 30 74 46 Z" fill="#f08a4b" />
          <path d="M62 46 V114" stroke="#7a4a2a" strokeWidth="3" strokeLinecap="round" />
          <rect y="112" width="160" height="8" fill="#f5d3b0" />
          <g transform="translate(52 0) scale(.95)"><ChicDog scarf="#c4601a" /></g>
        </>
      )}
      {where === "ask" && (
        <>
          <rect width="160" height="120" fill="#dde3ef" />
          <rect x="96" y="12" width="52" height="38" rx="14" fill="#ffffff" />
          <path d="M106 50 L100 62 L118 50 Z" fill="#ffffff" />
          <text x="122" y="41" textAnchor="middle" fontSize="26" fontWeight="800" fill="#4f5d7e">?</text>
          <ellipse cx="70" cy="112" rx="46" ry="7" fill="#cfd8ea" />
          <g transform="translate(10 0) rotate(-6 60 60)"><ChicDog scarf="#4f5d7e" /></g>
        </>
      )}
    </svg>
  );
}

/** 駅ページの見出しに置く、座った犬と足あと */
export function DogHeroArt() {
  return (
    <svg viewBox="0 0 200 130" className="dog-hero-art" aria-hidden>
      <circle cx="120" cy="66" r="56" fill="var(--dog-te-bg)" />
      {[[18, 112], [34, 98], [22, 80], [40, 66]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(-25)`} fill="#e39a5f" opacity=".55">
          <ellipse cx="0" cy="3" rx="4.6" ry="3.8" />
          <circle cx="-4.4" cy="-3" r="1.7" /><circle cx="-1.4" cy="-5" r="1.7" /><circle cx="1.8" cy="-5" r="1.7" /><circle cx="4.6" cy="-3" r="1.7" />
        </g>
      ))}
      <g transform="translate(58 6)"><ChicDog scarf="#2f6f5e" /></g>
    </svg>
  );
}
