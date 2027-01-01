"use client";

import { useEffect, useRef, useState } from "react";

type Shop = { id: string; short: string; lat: number; lng: number };
type Station = { name: string; lat: number; lng: number };
type Props = { shops: Shop[]; stations?: Station[]; center?: { lat: number; lng: number }; zoom?: number };

const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

/** 犬の用品・フードの店の地図。カフェ（番号）・ドッグラン（緑）と分けてオレンジのピン。押すとその店のカードへ */
export function PetShopMap({ shops, stations = [], center, zoom = 15 }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let map: import("maplibre-gl").Map | undefined;
    let cancelled = false;
    let loaded = false;
    const timer = window.setTimeout(() => { if (!loaded) setFailed(true); }, 7000);
    (async () => {
      try {
        const maplibregl = (await import("maplibre-gl")).default;
        if (cancelled || !box.current) return;
        const c = center ?? shops[0];
        map = new maplibregl.Map({ container: box.current, style: STYLE_URL, center: [c.lng, c.lat], zoom, attributionControl: { compact: true } });
        map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
        map.on("error", () => { if (!loaded) setFailed(true); });
        map.on("load", () => {
          loaded = true;
          // 出典表示は畳んでおく（ピンに重ならないように）。タップで開ける
          box.current?.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
        });
        const bounds = new maplibregl.LngLatBounds([c.lng, c.lat], [c.lng, c.lat]);
        stations.forEach((s) => {
          const el = document.createElement("div");
          el.className = "pin station";
          el.textContent = `${s.name}駅`;
          new maplibregl.Marker({ element: el }).setLngLat([s.lng, s.lat]).addTo(map!);
          bounds.extend([s.lng, s.lat]);
        });
        shops.forEach((r, i) => {
          const el = document.createElement("button");
          el.type = "button";
          el.className = "pin goods-pin";
          el.innerHTML = `<b>${i + 1}</b>`;
          el.append(document.createTextNode(r.short));
          el.setAttribute("aria-label", `${r.short}のカードへ`);
          el.addEventListener("click", () => {
            const card = document.getElementById(`shop-${r.id}`);
            if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
          });
          new maplibregl.Marker({ element: el }).setLngLat([r.lng, r.lat]).addTo(map!);
          bounds.extend([r.lng, r.lat]);
        });
        if (shops.length + stations.length > 1) map.fitBounds(bounds, { padding: { top: 40, bottom: 60, left: 100, right: 120 }, maxZoom: 16, duration: 0 });
      } catch {
        setFailed(true);
      }
    })();
    return () => { cancelled = true; window.clearTimeout(timer); map?.remove(); };
  }, [shops, stations, center, zoom]);

  if (failed) return <div className="goods-map map-failed">地図を読み込めませんでした。下の一覧から探してください。</div>;
  return <div ref={box} className="goods-map" aria-label="店の地図" />;
}
