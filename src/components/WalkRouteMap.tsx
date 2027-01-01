"use client";

import { useEffect, useRef, useState } from "react";
import type { WalkRoute } from "@/lib/walkRoutes";
import { walkMinutes } from "@/lib/walkRoutes";
import { animate, cssColor, cumulative, drawDuration, sliceLine } from "@/lib/routeAnim";

type Props = {
  station: { name: string; lat: number; lng: number };
  shop: { name: string; lat: number; lng: number };
  route: WalkRoute;
  googleUrl: string;
};

const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";
const W = 400, H = 300, PAD = 36;

/**
 * 店舗ページの「駅からの道順」。駅の出口からお店まで、線が地図の上を伸びていく。
 * - 最初は地図タイルなしのSVGで道順を描く（JSなしでも見える・レイアウトがずれない）
 * - 画面に近づいたら MapLibre を読み込み、本物の地図の上でもう一度描く
 * 経路は前もって計算した静的データなので、表示のたびに経路APIを呼ばない。
 */
export function WalkRouteMap({ station, shop, route, googleUrl }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const replayRef = useRef<() => void>(() => {});
  const [ready, setReady] = useState(false);
  const [done, setDone] = useState(false);
  const min = walkMinutes(route.m);
  const fromLabel = `${station.name}駅${route.from ? ` ${route.from}` : ""}`;

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let map: import("maplibre-gl").Map | undefined;
    let stop = () => {};
    let cancelled = false;

    const start = async () => {
      try {
        const maplibregl = (await import("maplibre-gl")).default;
        if (cancelled || !box.current) return;
        const coords = route.coords;
        const cum = cumulative(coords);
        const color = cssColor(el, "--pink", "#2f5fae");
        const bounds = coords.reduce((b, c) => b.extend(c), new maplibregl.LngLatBounds(coords[0], coords[0]));
        map = new maplibregl.Map({
          container: box.current,
          style: STYLE_URL,
          bounds,
          fitBoundsOptions: { padding: { top: 96, bottom: 48, left: 48, right: 48 }, maxZoom: 17.5 },
          attributionControl: { compact: true },
          cooperativeGestures: true,
        });
        map.on("load", () => {
          if (!map) return;
          // 小さい地図ではクレジットを折りたたんでおく（ⓘで開ける）
          box.current?.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
          const line = (c: [number, number][]) => ({ type: "Feature" as const, properties: {}, geometry: { type: "LineString" as const, coordinates: c } });
          const point = (c: [number, number]) => ({ type: "Feature" as const, properties: {}, geometry: { type: "Point" as const, coordinates: c } });
          map.addSource("wr-ghost", { type: "geojson", data: line(coords) });
          map.addSource("wr-line", { type: "geojson", data: line([coords[0], coords[0]]) });
          map.addSource("wr-head", { type: "geojson", data: point(coords[0]) });
          map.addLayer({ id: "wr-ghost", type: "line", source: "wr-ghost", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": color, "line-opacity": 0.18, "line-width": 6, "line-dasharray": [0.6, 1.6] } });
          map.addLayer({ id: "wr-casing", type: "line", source: "wr-line", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#ffffff", "line-width": 9 } });
          map.addLayer({ id: "wr-line", type: "line", source: "wr-line", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": color, "line-width": 5 } });
          map.addLayer({ id: "wr-head-halo", type: "circle", source: "wr-head", paint: { "circle-radius": 13, "circle-color": color, "circle-opacity": 0.22 } });
          map.addLayer({ id: "wr-head", type: "circle", source: "wr-head", paint: { "circle-radius": 6, "circle-color": "#ffffff", "circle-stroke-color": color, "circle-stroke-width": 3 } });

          const st = document.createElement("div");
          st.className = "pin station";
          st.textContent = fromLabel;
          new maplibregl.Marker({ element: st, anchor: "bottom", offset: [0, -8] }).setLngLat(coords[0]).addTo(map);
          const shopEl = document.createElement("div");
          shopEl.className = "pin listing-pin wr-shop-pin";
          const short = shop.name.split(/[\s　]/)[0];
          shopEl.textContent = short.length > 10 ? `${short.slice(0, 10)}…` : short;
          new maplibregl.Marker({ element: shopEl, anchor: "bottom", offset: [0, -8] }).setLngLat(coords[coords.length - 1]).addTo(map);

          const lineSrc = map.getSource("wr-line") as import("maplibre-gl").GeoJSONSource;
          const headSrc = map.getSource("wr-head") as import("maplibre-gl").GeoJSONSource;
          const play = () => {
            stop();
            setDone(false);
            shopEl.classList.remove("is-in");
            stop = animate(
              drawDuration(route.m),
              (t) => {
                const part = sliceLine(coords, cum, t);
                lineSrc.setData(line(part));
                headSrc.setData(point(part[part.length - 1]));
              },
              () => { setDone(true); shopEl.classList.add("is-in"); },
            );
          };
          replayRef.current = play;
          setReady(true);
          // 地図が見えてから少し置いて描き始める
          window.setTimeout(play, 250);
        });
      } catch {
        /* 地図が読めないときは SVG の道順をそのまま見せる */
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) { io.disconnect(); start(); }
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      stop();
      map?.remove();
    };
  }, [route, fromLabel, shop.name]);

  return (
    <figure className="walk-route panel">
      <div ref={stage} className={`wr-stage${ready ? " is-map" : ""}`}>
        <RoutePreview route={route} />
        <div ref={box} className="wr-map" aria-hidden={!ready} />
        <p className="wr-chip">
          <WalkIcon />
          <span><b>徒歩約{min}分</b><small>{route.m.toLocaleString("ja-JP")}m</small></span>
        </p>
        {ready && (
          <button type="button" className="wr-replay" onClick={() => replayRef.current()} aria-label="道順をもう一度再生">
            <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden><path d="M4 10a6 6 0 1 0 2-4.5M4 3v3.5h3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            {done ? "もう一度" : "再生中"}
          </button>
        )}
      </div>
      <figcaption>
        <span className="wr-steps"><i className="wr-dot from" />{fromLabel}<span className="wr-arrow" aria-hidden>→</span><span className="wr-to"><i className="wr-dot to" />{shop.name}</span></span>
        <small>道のりは地図データ（OpenStreetMap）から計算した目安です。信号や地下通路で前後します。</small>
      </figcaption>
      <a className="btn white" href={googleUrl} data-out="route" data-out-link="walk" target="_blank" rel="noopener noreferrer">Googleマップで徒歩ルートを開く</a>
    </figure>
  );
}

/** 地図を読み込む前に出す、道順だけのSVG（CSSで線が伸びる） */
function RoutePreview({ route }: { route: WalkRoute }) {
  const c = route.coords;
  const lat0 = c[0][1];
  const k = Math.cos((lat0 * Math.PI) / 180);
  const xs = c.map(([x]) => x * k), ys = c.map(([, y]) => y);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const s = Math.min((W - PAD * 2) / (maxX - minX || 1e-6), (H - PAD * 2 - 24) / (maxY - minY || 1e-6));
  const ox = (W - (maxX - minX) * s) / 2, oy = 24 + (H - 24 - (maxY - minY) * s) / 2;
  const pts = c.map(([x, y]) => [ox + (x * k - minX) * s, oy + (maxY - y) * s] as const);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
  const [sx, sy] = pts[0], [ex, ey] = pts[pts.length - 1];
  return (
    <svg className="wr-preview" viewBox={`0 0 ${W} ${H}`} aria-hidden preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id="wr-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="var(--hair)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="var(--map-block)" />
      <rect width={W} height={H} fill="url(#wr-grid)" />
      <path d={d} className="wr-ghost" pathLength={1} />
      <path d={d} className="wr-path" pathLength={1} />
      <circle cx={sx} cy={sy} r={7} className="wr-start" />
      <circle cx={ex} cy={ey} r={8} className="wr-end" />
    </svg>
  );
}

function WalkIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
      <circle cx="13" cy="4" r="2" fill="currentColor" />
      <path d="M9 21l2.5-6.5L14 17v4M8 11.5l2-4 3.5 1 2 3.5 2.5 1M11.5 14.5l1-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
