/**
 * Dev/CI only. Stills of the street-map zoom: composition "V3-StreetMap-Test", every city, at 0.3 / 0.9 / 1.5 / 2.2 / 3.5 s inside
 * its 4 s slot (slot = durationInFrames / city count; cities in countdown order, as StreetMapTest lays them out).
 *
 *   npx tsx scripts/preview_streetmap.ts                 all ten cities
 *   npx tsx scripts/preview_streetmap.ts --only=chicago,new-york,los-angeles,miami
 *   npx tsx scripts/preview_streetmap.ts --skip-render   tile the PNGs already in docs/previews/streetmap
 *   npx tsx scripts/preview_streetmap.ts --force         re-render frames that already exist
 *
 * Output: docs/previews/streetmap/<cityId>-<time>s.png (960x540), docs/previews/streetmap-sheet.png (rows = cities, columns = the
 * five times, each tile labelled), docs/previews/streetmap/timings.json (ms per frame). Bundles once; renderStill with WORKERS
 * browsers in parallel, 5 minute timeout per frame (the glow layer is heavy). Tiling uses sharp (installed on first run if missing).
 */
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {countdown} from '../src/video3/data';

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'docs', 'previews', 'streetmap');
const SHEET = path.join(ROOT, 'docs', 'previews', 'streetmap-sheet.png');
const COMP = 'V3-StreetMap-Test';
const FPS_RENDER = 60;
const TIMES = [0.3, 0.9, 1.5, 2.2, 3.5];
const WORKERS = 2;
const TIMEOUT_MS = 300_000;
const SCALE = 0.5; // 1920x1080 -> 960x540
const TILE_W = 384;
const GAP = 16;
const BG = '#0b1426';
const TEXT = '#e8eef7';

const args = process.argv.slice(2);
const flag = (n: string) => args.includes(`--${n}`);
const only = args.find((a) => a.startsWith('--only='))?.slice(7).split(',').map((s) => s.trim()).filter(Boolean);
const slug = (n: string) => n.toLowerCase().replace(/\s+/g, '-');
const allCities = countdown.map((m) => slug(m.name));
const cities = allCities.filter((id) => !only || only.includes(id));
if (only) {
  const bad = only.filter((id) => !allCities.includes(id));
  if (bad.length) throw new Error(`unknown city id(s): ${bad.join(', ')}`);
}
const file = (id: string, t: number) => path.join(OUT, `${id}-${t}s.png`);

const render = async () => {
  const {bundle} = await import('@remotion/bundler');
  const R = await import('@remotion/renderer');
  await R.ensureBrowser();
  mkdirSync(OUT, {recursive: true});
  let t0 = Date.now();
  console.log('bundling...');
  const serveUrl = await bundle({entryPoint: path.join(ROOT, 'src', 'index.ts')});
  console.log(`bundled in ${((Date.now() - t0) / 1000).toFixed(1)} s`);

  const chromiumOptions = {gl: 'angle' as const};
  const probe = await R.openBrowser('chrome', {chromiumOptions});
  const comp = await R.selectComposition({serveUrl, id: COMP, puppeteerInstance: probe, timeoutInMilliseconds: TIMEOUT_MS});
  await probe.close({silent: true});
  const slot = comp.durationInFrames / allCities.length;
  console.log(`${COMP}: ${comp.durationInFrames} frames @ ${comp.fps} fps, slot ${slot} frames, ${comp.width}x${comp.height}, scale ${SCALE}`);
  if (comp.fps !== FPS_RENDER) throw new Error(`expected ${FPS_RENDER} fps, got ${comp.fps}`);

  const jobs = cities.flatMap((id) =>
    TIMES.map((t) => ({id, t, frame: allCities.indexOf(id) * slot + Math.round(t * FPS_RENDER), out: file(id, t)})),
  ).filter((j) => flag('force') || !existsSync(j.out));
  console.log(`${jobs.length} frames to render, ${WORKERS} workers`);
  const timings: {city: string; time: number; frame: number; ms: number}[] = [];
  let next = 0;
  const worker = async (w: number) => {
    const browser = await R.openBrowser('chrome', {chromiumOptions});
    try {
      for (;;) {
        const j = jobs[next++];
        if (!j) break;
        const s = Date.now();
        await R.renderStill({
          composition: comp,
          serveUrl,
          output: j.out,
          frame: j.frame,
          scale: SCALE,
          imageFormat: 'png',
          puppeteerInstance: browser,
          chromiumOptions,
          timeoutInMilliseconds: TIMEOUT_MS,
          logLevel: 'error',
        });
        const ms = Date.now() - s;
        timings.push({city: j.id, time: j.t, frame: j.frame, ms});
        console.log(`[w${w}] ${j.id} ${j.t}s frame ${j.frame}: ${(ms / 1000).toFixed(1)} s`);
      }
    } finally {
      await browser.close({silent: true});
    }
  };
  t0 = Date.now();
  await Promise.all(Array.from({length: WORKERS}, (_, w) => worker(w)));
  const total = (Date.now() - t0) / 1000;
  const mean = timings.length ? timings.reduce((a, b) => a + b.ms, 0) / timings.length / 1000 : 0;
  const max = timings.reduce((a, b) => Math.max(a, b.ms), 0) / 1000;
  console.log(`rendered ${timings.length} frames in ${total.toFixed(1)} s wall: mean ${mean.toFixed(1)} s/frame per worker, max ${max.toFixed(1)} s`);
  writeFileSync(path.join(OUT, 'timings.json'), JSON.stringify({workers: WORKERS, wallSeconds: total, meanSecondsPerFrame: mean, maxSecondsPerFrame: max, frames: timings}, null, 1) + '\n');
};

const SHARP: string = 'sharp';
const loadSharp = async (): Promise<any> => {
  try {
    return (await import(SHARP)).default;
  } catch {
    console.log('sharp not found: npm install --no-save sharp');
    const r = spawnSync('npm', ['install', '--no-save', '--no-audit', '--no-fund', 'sharp'], {cwd: ROOT, stdio: 'inherit'});
    if (r.status !== 0) throw new Error('could not install sharp');
    return (await import(SHARP)).default;
  }
};

const tile = async () => {
  const sharp = await loadSharp();
  const lost = cities.flatMap((id) => TIMES.filter((t) => !existsSync(file(id, t))).map((t) => `${id}-${t}s`));
  if (lost.length) throw new Error(`missing frames: ${lost.join(', ')}`);
  const tileH = Math.round((TILE_W * 9) / 16);
  const labelH = Math.round(TILE_W * 0.1);
  const cellH = tileH + labelH;
  const width = GAP + TIMES.length * (TILE_W + GAP);
  const height = GAP + cities.length * (cellH + GAP);
  const parts: {input: Buffer; left: number; top: number}[] = [];
  for (let r = 0; r < cities.length; r++) {
    for (let c = 0; c < TIMES.length; c++) {
      const id = cities[r];
      const left = GAP + c * (TILE_W + GAP);
      const top = GAP + r * (cellH + GAP);
      const img = await sharp(file(id, TIMES[c])).resize({width: TILE_W, height: tileH, fit: 'fill'}).png().toBuffer();
      const fs = Math.round(labelH * 0.62);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_W}" height="${labelH}"><text x="${TILE_W / 2}" y="${Math.round(labelH * 0.74)}" text-anchor="middle" fill="${TEXT}" font-family="Arial, Helvetica, sans-serif" font-size="${fs}" font-weight="700">${id}  ${TIMES[c]} s</text></svg>`;
      parts.push({input: img, left, top}, {input: Buffer.from(svg), left, top: top + tileH});
    }
  }
  mkdirSync(path.dirname(SHEET), {recursive: true});
  await sharp({create: {width, height, channels: 3, background: BG}}).composite(parts).png().toFile(SHEET);
  console.log(`wrote docs/previews/streetmap-sheet.png (${width}x${height}, ${cities.length} rows x ${TIMES.length} columns)`);
};

(async () => {
  console.log(`${cities.length} cities: ${cities.join(', ')}`);
  if (!flag('skip-render')) await render();
  await tile();
})().catch((e) => {
  console.error(String(e instanceof Error ? e.stack ?? e.message : e));
  process.exit(1);
});
