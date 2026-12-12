/** 地図の上で線を「描いていく」アニメーションの共通部品（MapLibre の GeoJSON 線に使う） */

type Pt = [number, number];

/** 各点までの累積距離（だいたいのm） */
export function cumulative(coords: Pt[]): number[] {
  const k = Math.cos(((coords[0]?.[1] ?? 35) * Math.PI) / 180) * 111320;
  const out = [0];
  for (let i = 1; i < coords.length; i++) {
    const [ax, ay] = coords[i - 1], [bx, by] = coords[i];
    out.push(out[i - 1] + Math.hypot((bx - ax) * k, (by - ay) * 110540));
  }
  return out;
}

/** 線の先頭から t（0〜1）の割合までを切り出す。最後の点は線の途中を補間する */
export function sliceLine(coords: Pt[], cum: number[], t: number): Pt[] {
  const total = cum[cum.length - 1];
  const d = total * Math.min(1, Math.max(0, t));
  const out: Pt[] = [coords[0]];
  for (let i = 1; i < coords.length; i++) {
    if (cum[i] <= d) { out.push(coords[i]); continue; }
    const seg = cum[i] - cum[i - 1] || 1;
    const f = (d - cum[i - 1]) / seg;
    const [ax, ay] = coords[i - 1], [bx, by] = coords[i];
    out.push([ax + (bx - ax) * f, ay + (by - ay) * f]);
    break;
  }
  if (out.length === 1) out.push(coords[0]);
  return out;
}

export const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * requestAnimationFrame で 0→1 を流す。戻り値を呼ぶと止まる。
 * 動きを減らす設定のときは、すぐに 1 を渡して終わる。
 */
export function animate(durationMs: number, onFrame: (t: number) => void, onDone?: () => void): () => void {
  if (prefersReducedMotion()) { onFrame(1); onDone?.(); return () => {}; }
  let raf = 0;
  let start = 0;
  const step = (now: number) => {
    if (!start) start = now;
    const t = Math.min(1, (now - start) / durationMs);
    onFrame(easeInOut(t));
    if (t < 1) raf = requestAnimationFrame(step);
    else onDone?.();
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}

/** 経路の長さに合わせたアニメーションの長さ（短い道でも一瞬で終わらない、長い道でも待たせない） */
export const drawDuration = (m: number) => Math.round(Math.min(2600, Math.max(1100, m * 3.2)));

/** CSS変数の色を読む（MapLibre の paint は CSS 変数を使えないため） */
export function cssColor(el: Element, name: string, fallback: string) {
  const v = getComputedStyle(el).getPropertyValue(name).trim();
  return v || fallback;
}
