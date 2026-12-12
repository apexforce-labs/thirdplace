#!/usr/bin/env node
/**
 * 駅からお店までの道順を、SNS・記事用の縦動画（1080×1920、約9秒のMP4）に書き出す。
 * 経路はサイトと同じ src/data/walkRoutes.json を使う。
 *
 * 1コマずつ地図を動かしてスクリーンショットを撮り、ffmpeg でつなぐ（コマ落ちしない）。
 * 必要なもの: Playwright（Chromium）と ffmpeg。サイトの依存には入れていない。
 *   npm i --no-save playwright && npx playwright install chromium
 *
 * 使い方: npm run video:route -- <店のid> [<店のid> ...] [--out out/videos]
 *        npm run video:route -- --station shibuya   （その駅の全店）
 * 地図: OpenFreeMap（© OpenMapTiles © OpenStreetMap contributors）。動画の右下に表記が入る。
 */
import { readFile, mkdir, rm } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import { createRequire } from "node:module";

const run = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const FPS = 30;
const DURATION = 9.4; // 秒（template.html の setT と合わせる）

const args = process.argv.slice(2);
const outDir = path.resolve(root, args.includes("--out") ? args[args.indexOf("--out") + 1] : "out/videos");
const stationArg = args.includes("--station") ? args[args.indexOf("--station") + 1] : null;
const ids = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--out" && args[i - 1] !== "--station");

let chromium;
try {
  // グローバルに入れた Playwright（NODE_PATH）でも動くよう、require で探す
  ({ chromium } = createRequire(import.meta.url)("playwright"));
} catch {
  console.error("Playwright が見つかりません。先に `npm i --no-save playwright && npx playwright install chromium` を実行してください。");
  process.exit(1);
}

// --- データ（TSをビルドせずに読むため、必要な値だけ取り出す） ---
const routes = JSON.parse(await readFile(path.join(root, "src/data/walkRoutes.json"), "utf8"));
const stationSrc = await readFile(path.join(root, "src/data/stations.ts"), "utf8");
const stationName = new Map([...stationSrc.matchAll(/slug: "([^"]+)"[^\n]*?name: "([^"]+)"/g)].map((m) => [m[1], m[2]]));
const listingSrc = await readFile(path.join(root, "src/data/listings.ts"), "utf8");
const listings = listingSrc.split(/\n  \{\n?\s*id: /).slice(1).map((b) => ({
  id: b.match(/^"([^"]+)"/)?.[1],
  name: b.match(/name: "([^"]+)"/)?.[1],
  station: b.match(/station: "([^"]+)"/)?.[1],
  purposes: [...(b.match(/purposes: \[([^\]]*)\]/)?.[1] ?? "").matchAll(/"(\w+)"/g)].map((m) => m[1]),
}));

const targets = stationArg ? listings.filter((l) => l.station === stationArg).map((l) => l.id) : ids;
if (targets.length === 0) {
  console.error("店のid か --station <駅> を指定してください。");
  process.exit(1);
}

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({
  args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
  ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {}),
});
const template = pathToFileURL(path.join(here, "template.html")).href;

for (const id of targets) {
  const l = listings.find((x) => x.id === id);
  const r = routes[id];
  if (!l || !r) { console.warn(`スキップ: ${id}（${!l ? "お店がない" : "経路がない（駅構内など）"}）`); continue; }
  const st = stationName.get(l.station) ?? l.station;
  const short = l.name.split(/[\s　]/)[0];
  const min = Math.max(1, Math.ceil(r.m / 80));
  const params = {
    coords: r.coords, m: r.m, min,
    from: `${st}駅${r.from ? ` ${r.from}` : ""}`,
    station: `${st}駅${r.from ? ` ${r.from}` : ""}`,
    kicker: l.purposes.includes("work") ? `${st}で作業できるカフェ` : `${st}で犬と行けるカフェ`,
    title: `${st}駅から<br><em>${short}</em><br>までの道`,
    shop: l.name,
    shopShort: short.length > 10 ? `${short.slice(0, 10)}…` : short,
  };
  const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2, ignoreHTTPSErrors: Boolean(process.env.HTTPS_PROXY) });
  await page.goto(`${template}#${encodeURIComponent(JSON.stringify(params))}`);
  await page.waitForFunction(() => window.ready, null, { timeout: 60000 });
  const frames = path.join(outDir, `.frames-${id}`);
  await rm(frames, { recursive: true, force: true });
  await mkdir(frames, { recursive: true });
  const total = Math.round(FPS * DURATION);
  for (let i = 0; i <= total; i++) {
    await page.evaluate((s) => window.setT(s), i / FPS);
    await page.waitForFunction(() => window.map.loaded() && window.map.areTilesLoaded(), null, { timeout: 15000 }).catch(() => {});
    await page.screenshot({ path: path.join(frames, `f${String(i).padStart(4, "0")}.png`) });
  }
  await page.close();
  const out = path.join(outDir, `${id}.mp4`);
  await run("ffmpeg", ["-loglevel", "error", "-y", "-framerate", String(FPS), "-i", path.join(frames, "f%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart", out]);
  await rm(frames, { recursive: true, force: true });
  console.log(`書き出し: ${path.relative(root, out)}`);
}
await browser.close();
