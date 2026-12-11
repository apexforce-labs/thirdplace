"use client";

import { useEffect, useRef, useState } from "react";

type Run = { id: string; park: string; lat: number; lng: number };
type Station = { name: string; lat: number; lng: number };
type Props = { runs: Run[]; stations?: Station[]; center?: { lat: number; lng: number }; zoom?: number };

const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

/** ドッグランだけの地図。カフェのピン（番号）とは見た目を分け、緑の足あとのピンにする */
export function DogRunMap({ runs, stations = [], center, zoom = 10 }: Props) {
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
        const c = center ?? runs[0];
        map = new maplibregl.Map({ container: box.current, style: STYLE_URL, center: [c.lng, c.lat], zoom, attributionControl: { compact: true } });
        map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
        map.on("error", () => { if (!loaded) setFailed(true); });
        map.on("load", () => { loaded = true; });
        const bounds = new maplibregl.LngLatBounds([c.lng, c.lat], [c.lng, c.lat]);
        stations.forEach((s) => {
          const el = document.createElement("div");
          el.className = "pin station";
          el.textContent = `${s.name}駅`;
          new maplibregl.Marker({ element: el }).setLngLat([s.lng, s.lat]).addTo(map!);
          bounds.extend([s.lng, s.lat]);
        });
        runs.forEach((r) => {
          const el = document.createElement("button");
          el.type = "button";
          el.className = "pin dogrun-pin";
          el.innerHTML = `<span aria-hidden="true">🐾</span>${r.park.replace(/公園$|園$/, "")}`;
          el.setAttribute("aria-label", `${r.park}のドッグラン`);
          el.addEventListener("click", () => {
            const card = document.getElementById(`dogrun-${r.id}`);
            if (card) { card.scrollIntoView({ behavior: "smooth", block: "center" }); card.focus({ preventScroll: true }); }
            else window.location.href = `/dogrun/#dogrun-${r.id}`;
          });
          new maplibregl.Marker({ element: el }).setLngLat([r.lng, r.lat]).addTo(map!);
          bounds.extend([r.lng, r.lat]);
        });
        if (runs.length + stations.length > 1) map.fitBounds(bounds, { padding: { top: 40, bottom: 70, left: 50, right: 50 }, maxZoom: 14, duration: 0 });
      } catch {
        setFailed(true);
      }
    })();
    return () => { cancelled = true; window.clearTimeout(timer); map?.remove(); };
  }, [runs, stations, center, zoom]);

  if (failed) return <div className="dogrun-map map-failed">地図を読み込めませんでした。下の一覧から探してください。</div>;
  return <div ref={box} className="dogrun-map" aria-label="ドッグランの地図" />;
}
