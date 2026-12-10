#!/usr/bin/env node
/**
 * 駅（出口）からお店までの徒歩ルートを前もって計算し、src/data/walkRoutes.json に保存する。
 * ページを開くたびに経路APIを呼ばないので、APIキー・料金・表示の遅れがない。
 *
 * 1. Overpass API で各駅のまわりの出入口（OSMの railway=subway_entrance / train_station_entrance など）を集める
 * 2. お店の「アクセス」に書かれた出口名（東口・40番出口・南改札…）に合う出入口を選ぶ。
 *    書かれていなければ、お店に一番近い出入口を使う
 * 3. FOSSGIS の OSRM（徒歩プロファイル）で経路を引き、点を間引いて保存する
 *
 * Overpass が使えないときは NO_EXITS=1 を付けると、出口を探さずに駅の中心から引く。
 * 使い方: npm run build:routes              （まだ経路のないお店だけ）
 *        npm run build:routes -- --all      （全店を引き直す）
 *        npm run build:routes -- <店のid>   （1店だけ引き直す）
 * データのライセンス: ODbL（© OpenStreetMap contributors の表記が必要）
 */
import { readFile, writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";

const OUT = new URL("../src/data/walkRoutes.json", import.meta.url);
const OVERPASS = process.env.OVERPASS_URL ?? "https://overpass-api.de/api/interpreter";
const OSRM = process.env.OSRM_URL ?? "https://routing.openstreetmap.de/routed-foot";
const UA = "thirdplace-routes/0.1";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** curl で JSON を取る（プロキシ・証明書の設定を curl に任せる）。失敗したら null */
const getJson = (url, form, sec = 30) =>
  new Promise((resolve) => {
    const args = ["-s", "-m", String(sec), "-A", UA, ...(form ? ["--data-urlencode", form] : []), url];
    execFile("curl", args, { maxBuffer: 32 * 1024 * 1024 }, (err, out) => {
      if (err) return resolve(null);
      try { resolve(JSON.parse(out)); } catch { resolve(null); }
    });
  });

// --- TSのデータファイルから必要な値だけ取り出す（ビルドなしで動かすため） ---
const stationSrc = await readFile(new URL("../src/data/stations.ts", import.meta.url), "utf8");
const stations = new Map();
for (const m of stationSrc.matchAll(/slug: "([^"]+)"[^\n]*?name: "([^"]+)"[^\n]*?lat: ([\d.]+), lng: ([\d.]+)/g)) {
  stations.set(m[1], { slug: m[1], name: m[2], lat: +m[3], lng: +m[4] });
}
const listingSrc = await readFile(new URL("../src/data/listings.ts", import.meta.url), "utf8");
const listings = [];
for (const block of listingSrc.split(/\n  \{\n?\s*id: /).slice(1)) {
  const id = block.match(/^"([^"]+)"/)?.[1];
  const station = block.match(/station: "([^"]+)"/)?.[1];
  const lat = block.match(/\blat: ([\d.]+)/)?.[1];
  const lng = block.match(/\blng: ([\d.]+)/)?.[1];
  const access = block.match(/access: "([^"]*)"/)?.[1] ?? "";
  if (id && station && lat && lng) listings.push({ id, station, lat: +lat, lng: +lng, access });
}
if (listings.length === 0) throw new Error("listings.ts からお店を読み取れませんでした");

const args = process.argv.slice(2);
const all = args.includes("--all");
const onlyId = args.find((a) => !a.startsWith("--"));
let saved = {};
try { saved = JSON.parse(await readFile(OUT, "utf8")); } catch { /* 初回 */ }

// --- 距離と間引き ---
const R = 6371000;
const rad = (d) => (d * Math.PI) / 180;
const dist = (a, b) => {
  const dLat = rad(b[1] - a[1]), dLng = rad(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
function simplify(pts, tolM = 4) {
  if (pts.length < 3) return pts;
  const k = Math.cos(rad(pts[0][1])) * 111320, j = 110540;
  const xy = pts.map(([x, y]) => [x * k, y * j]);
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop();
    let max = 0, idx = -1;
    const [ax, ay] = xy[s], [bx, by] = xy[e];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    for (let i = s + 1; i < e; i++) {
      const d = Math.abs((bx - ax) * (ay - xy[i][1]) - (ax - xy[i][0]) * (by - ay)) / len;
      if (d > max) { max = d; idx = i; }
    }
    if (max > tolM) { keep[idx] = 1; stack.push([s, idx], [idx, e]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const r5 = (n) => Math.round(n * 1e5) / 1e5;

// --- 駅の出入口：全駅ぶんを1回の Overpass 問い合わせでまとめて取る ---
const entranceCache = new Map();
async function loadEntrances(slugs) {
  if (process.env.NO_EXITS) return;
  const around = (st, f) => `node(around:700,${st.lat},${st.lng})${f};`;
  const parts = slugs.map((slug) => stations.get(slug)).filter(Boolean).flatMap((st) => [
    around(st, '["railway"~"^(subway_entrance|train_station_entrance)$"]'),
    around(st, '["entrance"]["name"~"口|出口|改札"]'),
  ]);
  const q = `[out:json][timeout:120];\n(\n${parts.join("\n")}\n);\nout body;`;
  // Overpass が混んでいるときは数回待ってやり直す。だめなら駅の中心から引く（あとで npm run build:routes -- --all で引き直せる）
  for (let attempt = 0; attempt < 6; attempt++) {
    const json = await getJson(OVERPASS, `data=${q}`, 150);
    if (json?.elements) {
      const all = json.elements.map((e) => ({ lat: e.lat, lng: e.lon, name: e.tags?.name ?? "", ref: e.tags?.ref ?? "", local: e.tags?.["local_ref"] ?? "" }));
      for (const slug of slugs) {
        const st = stations.get(slug);
        if (st) entranceCache.set(slug, all.filter((e) => dist([st.lng, st.lat], [e.lng, e.lat]) <= 720));
      }
      console.log(`駅の出入口: ${all.length}か所`);
      return;
    }
    await sleep(5000 * (attempt + 1));
  }
  console.warn("Overpass に接続できませんでした。駅の中心から経路を引きます。");
}
const entrances = async (st) => entranceCache.get(st.slug) ?? [];

/** アクセス文から出口の手がかりを取り出す：「40番出口」「八重洲北口」「南改札」「昭和通り口」など */
function exitHint(access) {
  const num = access.match(/([A-Z]?\d+[a-z]?)\s*番?出口/);
  if (num) return { ref: num[1] };
  const name = access.match(/([^\s　、。（）()0-9]{1,8}?)(口|改札)/);
  if (!name) return null;
  const word = name[1].replace(/^(JR|東京メトロ|都営|京王|小田急|東急|西武|東武|相鉄|京急|駅)+/, "").replace(/^.*駅/, "");
  if (!word || /^(出|入|改)$/.test(word)) return null;
  return { word, suffix: name[2] };
}

async function startFor(l, st) {
  const list = await entrances(st);
  const shop = [l.lng, l.lat];
  const near = (a, b) => dist(shop, [a.lng, a.lat]) - dist(shop, [b.lng, b.lat]);
  const hint = exitHint(l.access);
  let pick = null;
  if (hint?.ref) pick = list.filter((e) => e.ref === hint.ref || e.local === hint.ref || e.name.includes(`${hint.ref}番`) || e.name.endsWith(` ${hint.ref}`)).sort(near)[0];
  if (!pick && hint?.word) {
    const exact = list.filter((e) => e.name.includes(`${hint.word}口`) || e.name.includes(`${hint.word}改札`));
    pick = (exact.length ? exact : list.filter((e) => e.name.includes(hint.word))).sort(near)[0];
  }
  if (pick) {
    const label = hint.ref ? `${hint.ref}番出口` : `${hint.word}${hint.suffix}`;
    return { lng: pick.lng, lat: pick.lat, label, matched: true };
  }
  const closest = list.sort(near)[0];
  if (closest) return { lng: closest.lng, lat: closest.lat, label: "", matched: false };
  return { lng: st.lng, lat: st.lat, label: "", matched: false };
}

async function route(a, b) {
  const url = `${OSRM}/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`;
  for (let attempt = 0; attempt < 3; attempt++) {
    const json = await getJson(url);
    if (json?.code === "Ok") return json.routes?.[0] ?? null;
    if (json) return null;
    await sleep(3000 * (attempt + 1));
  }
  return null;
}

const targets = listings.filter((l) => (onlyId ? l.id === onlyId : all || !(l.id in saved)));
console.log(`経路を引くお店: ${targets.length}店（全${listings.length}店）`);
await loadEntrances([...new Set(targets.map((l) => l.station))]);
let ok = 0, skipped = 0;
for (const l of targets) {
  const st = stations.get(l.station);
  if (!st) { console.warn(`駅が見つかりません: ${l.id} (${l.station})`); continue; }
  const from = await startFor(l, st);
  const straight = dist([from.lng, from.lat], [l.lng, l.lat]);
  // 駅構内・駅直結のお店は経路を描かない
  if (straight < 40 || /構内|改札内|駅ナカ|直結/.test(l.access)) { saved[l.id] = null; skipped++; continue; }
  const r = await route(from, l);
  await sleep(1100);
  // 遠回りしすぎ・遠すぎる経路は信用しない（地図データの欠けで大回りになることがある）
  if (!r || r.distance > 2500 || r.distance > straight * 3.2 + 150) { saved[l.id] = null; skipped++; console.warn(`経路なし: ${l.id}`); continue; }
  const coords = simplify(r.geometry.coordinates).map(([x, y]) => [r5(x), r5(y)]);
  coords[0] = [r5(from.lng), r5(from.lat)];
  coords.push([r5(l.lng), r5(l.lat)]);
  saved[l.id] = { from: from.label, m: Math.round(r.distance / 10) * 10, coords };
  ok++;
  if (ok % 20 === 0) { await writeFile(OUT, JSON.stringify(saved)); console.log(`  ${ok}店まで保存`); }
}
const sorted = Object.fromEntries(Object.keys(saved).sort().map((k) => [k, saved[k]]));
await writeFile(OUT, JSON.stringify(sorted));
console.log(`完了: 経路あり ${ok}店、描かない ${skipped}店 → src/data/walkRoutes.json`);
