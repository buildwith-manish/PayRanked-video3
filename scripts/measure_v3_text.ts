/**
 * Does Inter make any video 3 text wider than the face it replaces? Measures the widest string of each kind (every figure and name
 * that comes from data.ts, plus the fixed captions) in Inter and in the old faces (Clash Display for numbers, Satoshi for labels),
 * same weight and size, with tabular figures on. Ratio <= 1.00 means anything that fitted before still fits.
 * It measures advance widths only (no DOM, no render), so it says nothing about how the text looks.
 *
 * Run: npx tsx scripts/measure_v3_text.ts
 */
import fs from 'fs';
import * as fontkit from 'fontkit';
import {metros} from '../src/video3/data';
import {usd, RULE_LABEL} from '../src/video3/system3';

const load = (p: string) => fontkit.openSync(p) as any;
const FACES = {
  inter: load('public/fonts/inter/Inter-latin-variable.woff2'),
  clash: load('public/fonts/fontshare/clash-display/ClashDisplay-Variable.woff2'),
  satoshi: load('public/fonts/fontshare/satoshi/Satoshi-Variable.woff2'),
};
/** Width in em of `text` at weight `wght`, tabular lining figures, with `track` em of letter-spacing per character. */
const em = (face: any, text: string, wght: number, track = 0): number => {
  const f = face.variationAxes && Object.keys(face.variationAxes).length ? face.getVariation({wght}) : face;
  const run = f.layout(text, ['tnum', 'lnum', 'kern']);
  return run.advanceWidth / f.unitsPerEm + track * [...text].length;
};

const num = (n: number) => String(n);
const money = new Set<string>();
const pct = new Set<string>();
const names = new Set<string>();
for (const m of metros as any[]) {
  names.add(m.name);
  for (const k of ['rentMonthly', 'wageYearly', 'rentYearly', 'neededPay', 'shortBy', 'monthlyGap', 'renterHouseholdIncome', 'oneBedRent', 'oneBedNeeded']) {
    if (typeof m[k] === 'number') money.add(usd(Math.abs(m[k])));
  }
  for (const k of ['coveragePct', 'rentShareOfPay', 'rentMustFallPct', 'payMustRisePct', 'shareRentersOver30', 'shareRentersOver50']) {
    if (typeof m[k] === 'number') pct.add(num(Math.round(m[k] * (m[k] <= 1.5 ? 100 : 1) * 10) / 10) + '%');
  }
  if (typeof m.hourlyNeeded === 'number') money.add('$' + m.hourlyNeeded.toFixed(2));
  if (typeof m.hourlyActual === 'number') money.add('$' + m.hourlyActual.toFixed(2));
}
const captions = ['rent / yr', 'needed', 'earned', 'short', 'surplus', 'NUMBER', RULE_LABEL, 'an hour short'];

interface Row {kind: string; size: number; wInter: number; wInterTracked: number; wOld: number; widest: string; old: string}
const rows: Row[] = [];
const measure = (kind: string, strings: string[], oldFace: any, wght: number, size: number, track: number) => {
  let best: Row | null = null;
  for (const s of strings) {
    const wI = em(FACES.inter, s, wght) * size;
    const wT = em(FACES.inter, s, wght, track) * size;
    const wO = em(oldFace, s, wght) * size;
    // the widest in Inter decides; the ratio is taken on that same string and on the string widest in the old face
    if (!best || wT > best.wInterTracked) best = {kind, size, wInter: wI, wInterTracked: wT, wOld: wO, widest: s, old: s};
  }
  // also the old face's own widest string (its width is what the layouts were sized for)
  let oldWidest = '';
  let oldW = 0;
  for (const s of strings) {
    const w = em(oldFace, s, wght) * size;
    if (w > oldW) {oldW = w; oldWidest = s;}
  }
  best!.wOld = oldW;
  best!.old = oldWidest;
  rows.push(best!);
};
const M = [...money], P = [...pct], N = [...names], N_UP = N.map((n) => n.toUpperCase());
measure('hero money, 160 px, w700', M, FACES.clash, 700, 160, -0.035);
measure('hero percent, 160 px, w700', P, FACES.clash, 700, 160, -0.035);
measure('support money, 64 px, w600', M, FACES.clash, 600, 64, -0.025);
measure('support percent, 64 px, w600', P, FACES.clash, 600, 64, -0.025);
measure('city name, 64 px, w600', N, FACES.clash, 600, 64, -0.025);
measure('city name caps, 40 px, w500', N_UP, FACES.satoshi, 500, 40, 0.06);
measure('caption, 40 px, w500', captions, FACES.satoshi, 500, 40, -0.005);
measure('caption, 36 px, w500', captions, FACES.satoshi, 500, 36, -0.005);

console.log('widths in px at the size shown; "old" = the widest string in the old face (what the layouts were sized for)\n');
let worst = 0;
for (const r of rows) {
  const ratio = r.wInterTracked / r.wOld;
  worst = Math.max(worst, ratio);
  console.log(`${r.kind.padEnd(30)} Inter ${r.wInterTracked.toFixed(0).padStart(5)} (no tracking ${r.wInter.toFixed(0).padStart(5)}) (${r.widest.padEnd(11)}) | old ${r.wOld.toFixed(0).padStart(5)} (${r.old.padEnd(11)}) | ratio ${ratio.toFixed(2)}${ratio > 1 ? '  WIDER' : ''}`);
}
console.log(`\nworst ratio ${worst.toFixed(2)}`);
