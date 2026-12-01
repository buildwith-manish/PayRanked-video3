#!/usr/bin/env node
/**
 * Plan for the split Shorts render (.github/workflows/render-video3-shorts-fast.yml).
 * Reads the real length of every Short composition (the 3 end-card variants must agree), and writes three job matrices to $GITHUB_OUTPUT:
 *   shorts  one entry per Short: {short, total, s, last, chunks}   s = first frame of the end card, last = total - 1
 *   body    one entry per body chunk: {short, chunk, from, to}   the frames [0, s) of a Short split into its `chunks` equal parts (inclusive ranges, as --frames wants)
 *   tails   the 3 end-card pictures (youtube, facebook, instagram), rendered once from Short 1 and reused by all 5 Shorts: {variant, suf, s, last}
 * BODY_CHUNKS (default 32) body jobs are shared out between the Shorts in proportion to their length (at least 1 each).
 * The end card is the last SHORT_CTA_FRAMES design frames = 120 x 2 real frames (FPS 60), see src/video2/short/EndCard.tsx (the shared Shorts end card, now pointing to Video 3) and src/clock.ts.
 */
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const {bundle} = require('@remotion/bundler');
const {selectComposition} = require('@remotion/renderer');

const BODY_CHUNKS = Number(process.env.BODY_CHUNKS || 40);
const CTA_REAL_FRAMES = 240; // 4 s at 60 fps
const SUFFIX = {youtube: '', facebook: '-Social', instagram: '-Instagram'};

const serveUrl = await bundle({entryPoint: 'src/index.ts', onProgress: () => undefined});
const shorts = [];
for (const n of [1, 2, 3, 4, 5]) {
  const frames = {};
  for (const [v, suf] of Object.entries(SUFFIX)) {
    const c = await selectComposition({serveUrl, id: `Video3-Short${n}${suf}`, chromiumOptions: {gl: 'swangle'}, logLevel: 'error'});
    if (c.width !== 1080 || c.height !== 1920 || c.fps !== 60) throw new Error(`Short${n} ${v}: expected 1080x1920 at 60 fps, got ${c.width}x${c.height} at ${c.fps}`);
    frames[v] = c.durationInFrames;
  }
  // the sound-only twin (Short{n}-Audio*) must be exactly as long as the picture, or the sound would drift
  for (const [v, suf] of Object.entries(SUFFIX)) {
    const a = await selectComposition({serveUrl, id: `Video3-Short${n}-Audio${suf}`, chromiumOptions: {gl: 'swangle'}, logLevel: 'error'});
    if (a.durationInFrames !== frames[v] || a.fps !== 60) throw new Error(`Short${n}-Audio${suf}: ${a.durationInFrames} frames at ${a.fps} fps, the picture has ${frames[v]} at 60`);
  }
  const total = frames.youtube;
  if (frames.facebook !== total || frames.instagram !== total) throw new Error(`Short${n}: the three variants differ in length ${JSON.stringify(frames)}`);
  shorts.push({short: n, total, s: total - CTA_REAL_FRAMES, last: total - 1});
}

// share the body chunks out by length (largest remainder), at least one each
const sum = shorts.reduce((a, x) => a + x.s, 0);
const raw = shorts.map((x) => (BODY_CHUNKS * x.s) / sum);
const chunks = raw.map((r) => Math.max(1, Math.floor(r)));
let left = BODY_CHUNKS - chunks.reduce((a, b) => a + b, 0);
const order = raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
for (let k = 0; left > 0; k = (k + 1) % order.length, left--) chunks[order[k]]++;
for (let k = 0; left < 0; k = (k + 1) % order.length) if (chunks[order[order.length - 1 - k]] > 1) { chunks[order[order.length - 1 - k]]--; left++; }

const body = [];
shorts.forEach((x, i) => {
  x.chunks = chunks[i];
  const size = Math.ceil(x.s / x.chunks);
  for (let c = 0; c < x.chunks; c++) {
    const from = c * size;
    const to = Math.min(x.s, (c + 1) * size) - 1;
    if (to < from) throw new Error(`Short ${x.short}: empty chunk ${c}`);
    body.push({short: x.short, chunk: c, from, to});
  }
  console.log(`Short ${x.short}: ${x.total} frames (${(x.total / 60).toFixed(2)} s), end card from frame ${x.s}, ${x.chunks} body chunks`);
});
// the end-card picture is the same in every Short: render it once per version, from Short 1
const tails = Object.entries(SUFFIX).map(([variant, suf]) => ({variant, suf, s: shorts[0].s, last: shorts[0].last}));
fs.appendFileSync(process.env.GITHUB_OUTPUT, `shorts=${JSON.stringify({include: shorts})}\nbody=${JSON.stringify({include: body})}\ntails=${JSON.stringify({include: tails})}\n`);
console.log(`${shorts.length} shorts, ${body.length} body chunks, ${tails.length} end cards`);
