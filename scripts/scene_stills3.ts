/**
 * Dev/CI only (task F1). Stills of the ten city scenes at four moments, 960x540, to docs/previews/scenes/<cityId>-<moment>.png
 * plus a tiled sheet docs/previews/scenes-sheet.png (rows = cities, columns = moments).
 * Moments (design frames after the cue words "number" and "short" of the scene's first clip, all from cue()):
 *   slam  = number + MOTION.slamFrames + 6      the rank slam has landed
 *   pre   = short - 12                          just before the gap lands (first stats on screen)
 *   bar   = short + MOTION.countFrames + 2      the gap bar and the last stat have just finished counting
 *   last  = short + MOTION.countFrames + 30     everything settled
 *   npx tsx scripts/scene_stills3.ts [--only=chicago,miami] [--force]
 */
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync} from 'node:fs';
import path from 'node:path';
import {toReal} from '../src/clock';
import {cueFrame, localStart} from '../src/video3/layout3';
import {MOTION} from '../src/video3/system3';

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'docs', 'previews', 'scenes');
const SHEET = path.join(ROOT, 'docs', 'previews', 'scenes-sheet.png');
const SCALE = 0.5;
const WORKERS = 2;
const TIMEOUT_MS = 300_000;

// [city id, part, clip where "number" and "short" are spoken]
const CITIES: Array<[string, number, string]> = [
  ['chicago', 2, 'v3_06'],
  ['philadelphia', 2, 'v3_08'],
  ['houston', 2, 'v3_09'],
  ['washington', 3, 'v3_10'],
  ['new-york', 3, 'v3_11'],
  ['dallas', 5, 'v3_19'],
  ['atlanta', 5, 'v3_20'],
  ['phoenix', 7, 'v3_24'],
  ['los-angeles', 7, 'v3_25'],
  ['miami', 8, 'v3_26'],
];
const MOMENTS: Array<[string, (n: number, s: number) => number]> = [
  ['slam', (n) => n + MOTION.slamFrames + 6],
  ['pre', (_n, s) => s - 12],
  ['bar', (_n, s) => s + MOTION.countFrames + 2],
  ['last', (_n, s) => s + MOTION.countFrames + 30],
];

const args = process.argv.slice(2);
const only = args.find((a) => a.startsWith('--only='))?.slice(7).split(',').map((s) => s.trim()).filter(Boolean);
const force = args.includes('--force');
const cities = CITIES.filter(([id]) => !only || only.includes(id));
const file = (id: string, m: string) => path.join(OUT, `${id}-${m}.png`);

const jobs = cities.flatMap(([id, part, clip]) => {
  const n = cueFrame(clip, 'number');
  const s = cueFrame(clip, 'short');
  return MOMENTS.map(([m, at]) => ({id, m, comp: `V3-P${part}`, design: localStart(clip) + at(n, s), out: file(id, m)}));
}).filter((j) => force || !existsSync(j.out));

const render = async () => {
  const {bundle} = await import('@remotion/bundler');
  const R = await import('@remotion/renderer');
  await R.ensureBrowser();
  mkdirSync(OUT, {recursive: true});
  console.log('bundling...');
  const serveUrl = await bundle({entryPoint: path.join(ROOT, 'src', 'index.ts')});
  const chromiumOptions = {gl: 'angle' as const};
  const probe = await R.openBrowser('chrome', {chromiumOptions});
  const comps = new Map<string, any>();
  for (const id of new Set(jobs.map((j) => j.comp))) {
    comps.set(id, await R.selectComposition({serveUrl, id, puppeteerInstance: probe, timeoutInMilliseconds: TIMEOUT_MS}));
  }
  await probe.close({silent: true});
  console.log(`${jobs.length} stills to render, ${WORKERS} workers`);
  let next = 0;
  const worker = async (w: number) => {
    const browser = await R.openBrowser('chrome', {chromiumOptions});
    try {
      for (;;) {
        const j = jobs[next++];
        if (!j) break;
        const comp = comps.get(j.comp);
        const frame = Math.min(comp.durationInFrames - 1, Math.max(0, Math.round(toReal(j.design))));
        const s = Date.now();
        await R.renderStill({composition: comp, serveUrl, output: j.out, frame, scale: SCALE, imageFormat: 'png', puppeteerInstance: browser, chromiumOptions, timeoutInMilliseconds: TIMEOUT_MS, logLevel: 'error'});
        console.log(`[w${w}] ${j.id} ${j.m} (${j.comp} frame ${frame}, design ${j.design.toFixed(1)} = ${(j.design / 30).toFixed(2)} s into the part): ${((Date.now() - s) / 1000).toFixed(1)} s`);
      }
    } finally {
      await browser.close({silent: true});
    }
  };
  await Promise.all(Array.from({length: WORKERS}, (_, w) => worker(w)));
};

const tile = async () => {
  const SHARP: string = 'sharp';
  let sharp: any;
  try { sharp = (await import(SHARP)).default; } catch {
    const r = spawnSync('npm', ['install', '--no-save', '--no-audit', '--no-fund', 'sharp'], {cwd: ROOT, stdio: 'inherit'});
    if (r.status !== 0) throw new Error('could not install sharp');
    sharp = (await import(SHARP)).default;
  }
  const TW = 480, TH = 270, LH = 30, GAP = 12;
  const parts: {input: Buffer; left: number; top: number}[] = [];
  for (let r = 0; r < cities.length; r++) {
    for (let c = 0; c < MOMENTS.length; c++) {
      const [id] = cities[r];
      const [m] = MOMENTS[c];
      const left = GAP + c * (TW + GAP);
      const top = GAP + r * (TH + LH + GAP);
      if (!existsSync(file(id, m))) continue;
      parts.push({input: await sharp(file(id, m)).resize({width: TW, height: TH, fit: 'fill'}).png().toBuffer(), left, top});
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${LH}"><text x="${TW / 2}" y="22" text-anchor="middle" fill="#e8eef7" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700">${id}  ${m}</text></svg>`;
      parts.push({input: Buffer.from(svg), left, top: top + TH});
    }
  }
  const width = GAP + MOMENTS.length * (TW + GAP);
  const height = GAP + cities.length * (TH + LH + GAP);
  await sharp({create: {width, height, channels: 3, background: '#0b1426'}}).composite(parts).png().toFile(SHEET);
  console.log(`wrote docs/previews/scenes-sheet.png (${width}x${height})`);
};

(async () => {
  if (jobs.length) await render();
  await tile();
})().catch((e) => { console.error(e); process.exit(1); });
