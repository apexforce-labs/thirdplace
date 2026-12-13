"use client";
import { useEffect, useRef, useState } from "react";

/** 表示されてから読み込むループ動画。動きを減らす設定の人にはポスター画像だけ見せる */
export function RouteVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver((e) => {
      if (e[0].isIntersecting) { setOn(true); io.disconnect(); }
    });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (on) ref.current?.play().catch(() => {});
  }, [on]);
  return (
    <video ref={ref} muted playsInline loop preload="none" poster={poster} aria-label={label} width={320} height={568}>
      {on && <source src={src} type="video/mp4" />}
    </video>
  );
}
