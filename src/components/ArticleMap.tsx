"use client";

import { useEffect, useRef, useState } from "react";

export type MapPoint = { id: string; n: number; name: string; lat: number; lng: number; pick: boolean };

const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

/** 記事の冒頭の地図。一覧と同じ番号のピンを立て、押すとその店へ移る */
export function ArticleMap({ points }: { points: MapPoint[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let map: import("maplibre-gl").Map | undefined;
    let cancelled = false;
    const start = async () => {
      try {
        const maplibregl = (await import("maplibre-gl")).default;
        if (cancelled || !box.current || points.length === 0) return;
        map = new maplibregl.Map({
          container: box.current,
          style: STYLE_URL,
          center: [points[0].lng, points[0].lat],
          zoom: 11,
          attributionControl: { compact: true },
          cooperativeGestures: true,
        });
        map.on("error", () => setFailed(true));
        // 出典表示は小さな「i」にたたんでおく（押すと開く）
        map.once("load", () => box.current?.querySelector(".maplibregl-compact-show")?.classList.remove("maplibregl-compact-show"));
        const bounds = new maplibregl.LngLatBounds();
        // 番号の大きい順に置いて、小さい番号が上に重なるようにする
        [...points].reverse().forEach((p) => {
          const el = document.createElement("button");
          el.type = "button";
          el.className = `am-pin${p.pick ? " am-pick" : ""}`;
          el.textContent = String(p.n);
          el.setAttribute("aria-label", `${p.n}. ${p.name}`);
          el.addEventListener("click", () => {
            document.getElementById(`listing-${p.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
          });
          new maplibregl.Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(map!);
          bounds.extend([p.lng, p.lat]);
        });
        map.fitBounds(bounds, { padding: 36, maxZoom: 15, duration: 0 });
      } catch {
        setFailed(true);
      }
    };
    // 地図は画面に入りそうになってから読み込む（本文の表示を遅らせない）
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { io.disconnect(); start(); }
    }, { rootMargin: "200px" });
    if (box.current) io.observe(box.current);
    return () => {
      io.disconnect();
      cancelled = true;
      map?.remove();
    };
  }, [points]);

  if (failed || points.length === 0) return null;
  return <div ref={box} className="am" role="region" aria-label="お店の地図（番号は下の一覧と同じ）" />;
}
