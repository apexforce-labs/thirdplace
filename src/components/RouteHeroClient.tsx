"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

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

/** 駅名で探す。駅のページ（/work/駅/）へ移動する */
export function StationSearch({ options }: { options: { slug: string; name: string; kana: string }[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [err, setErr] = useState(false);
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const t = q.trim().replace(/駅$/, "");
    const hit = options.find((o) => o.name === t || o.kana === t) ?? options.find((o) => t && (o.name.includes(t) || o.kana.startsWith(t)));
    if (hit) router.push(`/work/${hit.slug}/`);
    else setErr(true);
  };
  return (
    <form className="rh-search" onSubmit={go} role="search">
      <label htmlFor="rh-q" className="sr-only">駅名</label>
      <input id="rh-q" list="rh-stations" value={q} onChange={(e) => { setQ(e.target.value); setErr(false); }} placeholder="駅名を入れる（例：渋谷）" autoComplete="off" enterKeyHint="search" />
      <datalist id="rh-stations">{options.map((o) => <option key={o.slug} value={o.name} />)}</datalist>
      <button type="submit">さがす</button>
      {err && <p className="rh-err" role="status">その駅はまだ載っていません。<a href="/work/">駅の一覧から選ぶ</a></p>}
    </form>
  );
}
