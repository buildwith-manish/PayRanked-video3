#!/usr/bin/env node
/**
 * Plan for the split Shorts render (.github/workflows/render-shorts-v2-fast.yml).
 * Reads the real length of every Short composition (the 3 end-card variants must agree), and writes two job matrices to $GITHUB_OUTPUT:
 *   shorts  one entry per Short: {short, total, s, last}   s = first frame of the end card, last = total - 1
 *   body    one entry per body chunk: {short, chunk, from, to}   the frames [0, s) split into CHUNKS equal parts (inclusive ranges, as --frames wants)
 * The end card is the last SHORT_CTA_FRAMES design frames = 120 x 2 real frames (FPS 60), see src/video2/short/EndCard.tsx and src/clock.ts.
 */
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const {bundle} = require('@remotion/bundler');
const {selectComposition} = require('@remotion/renderer');

const CHUNKS = Number(process.env.CHUNKS || 6);
const CTA_REAL_FRAMES = 240; // 4 s at 60 fps
const SUFFIX = {youtube: '', facebook: '-Social', instagram: '-Instagram'};

const serveUrl = await bundle({entryPoint: 'src/index.ts', onProgress: () => undefined});
const shorts = [];
const body = [];
for (const n of [1, 2, 3, 4, 5]) {
  const frames = {};
  for (const [v, suf] of Object.entries(SUFFIX)) {
    const c = await selectComposition({serveUrl, id: `Short${n}-Vertical${suf}`, chromiumOptions: {gl: 'swangle'}, logLevel: 'error'});
    if (c.width !== 1080 || c.height !== 1920 || c.fps !== 60) throw new Error(`Short${n} ${v}: expected 1080x1920 at 60 fps, got ${c.width}x${c.height} at ${c.fps}`);
    frames[v] = c.durationInFrames;
  }
  const total = frames.youtube;
  if (frames.facebook !== total || frames.instagram !== total) throw new Error(`Short${n}: the three variants differ in length ${JSON.stringify(frames)}`);
  const s = total - CTA_REAL_FRAMES;
  shorts.push({short: n, total, s, last: total - 1});
  const size = Math.ceil(s / CHUNKS);
  for (let c = 0; c < CHUNKS; c++) {
    const from = c * size;
    const to = Math.min(s, (c + 1) * size) - 1;
    if (to >= from) body.push({short: n, chunk: c, from, to});
  }
  console.log(`Short ${n}: ${total} frames (${(total / 60).toFixed(2)} s), end card from frame ${s}`);
}
fs.appendFileSync(process.env.GITHUB_OUTPUT, `shorts=${JSON.stringify({include: shorts})}\nbody=${JSON.stringify({include: body})}\n`);
console.log(`${shorts.length} shorts, ${body.length} body chunks`);
