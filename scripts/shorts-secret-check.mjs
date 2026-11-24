#!/usr/bin/env node
/**
 * Secret check for the Video 2 Shorts. Three cities are the payoff of the long video and no Short may name or show them (the countdown's
 * ranks 1, 7 and 10). Fails (exit 1) if a forbidden word appears in
 *   1. any file under src/video2/short (code, comments, JSON, file names),
 *   2. shorts-v2-captions.json (titles and captions; --strict makes a missing file an error, CI uses it),
 *   3. the voice-over words of every clip a Short uses, from src/audio/vo-layout.json, limited to the trimmed span the Short plays
 *      (src/video2/short/plan.json: a clip with `cutSeconds` only counts the words said before the cut),
 * and if a Short uses a clip of a secret rank. Run: node scripts/shorts-secret-check.mjs [--strict]
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const strict = process.argv.includes('--strict');
const FORBIDDEN = [/houston/i, /washington/i, /miami/i, /\bD\.?\s?C\b\.?/, /\bhou\b/i, /\bmia\b/i];
const SECRET_CLIP_PREFIX = ['r01_', 'r07_', 'r10_'];
// clips that name no city but point at a secret one ("number seven ... keep an eye on that city"): a word list cannot see these
const POINTER_CLIPS = ['r08_ny_c'];
const problems = [];
const hit = (text) => FORBIDDEN.filter((re) => re.test(text)).map((re) => re.source);
const report = (where, what) => problems.push(`${where}: ${what}`);

// 1. everything under src/video2/short, file names included
const walk = (dir) => fs.readdirSync(dir, {withFileTypes: true}).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const shortDir = path.join(ROOT, 'src/video2/short');
let nFiles = 0;
for (const file of walk(shortDir)) {
  nFiles++;
  const rel = path.relative(ROOT, file);
  for (const w of hit(path.basename(file))) report(rel, `file name matches /${w}/`);
  fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => hit(line).forEach((w) => report(`${rel}:${i + 1}`, `matches /${w}/`)));
}

// 2. the captions file
const capPath = path.join(ROOT, 'shorts-v2-captions.json');
if (fs.existsSync(capPath)) {
  fs.readFileSync(capPath, 'utf8').split('\n').forEach((line, i) => hit(line).forEach((w) => report(`shorts-v2-captions.json:${i + 1}`, `matches /${w}/`)));
} else if (strict) report('shorts-v2-captions.json', 'missing (strict mode)');
else console.log('note: shorts-v2-captions.json does not exist yet, skipped');

// 3. the voice-over spans
const layout = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/audio/vo-layout.json'), 'utf8'));
const plan = JSON.parse(fs.readFileSync(path.join(shortDir, 'plan.json'), 'utf8'));
let nWords = 0;
for (const s of plan.shorts) {
  for (const c of s.clips) {
    const where = `Short ${s.n} clip ${c.id}`;
    if (SECRET_CLIP_PREFIX.some((p) => c.id.startsWith(p))) report(where, 'is a clip of a secret rank');
    if (POINTER_CLIPS.includes(c.id)) report(where, 'points at a secret city (open-loop leak)');
    const shot = layout.shots.find((x) => x.id === c.id);
    if (!shot) { report(where, 'not found in vo-layout.json'); continue; }
    // word times are seconds after the clip's speech start; a cut keeps only the words said before it
    const words = shot.words.filter(([, t]) => c.cutSeconds === undefined || t < c.cutSeconds).map(([w]) => w);
    nWords += words.length;
    for (const w of hit(words.join(' '))) report(where, `voice words match /${w}/: "${words.join(' ')}"`);
    if (c.cutSeconds === undefined) for (const w of hit(shot.text)) report(where, `script text matches /${w}/`);
  }
}

if (problems.length) {
  console.error(`SECRET CHECK FAILED (${problems.length}):`);
  for (const p of problems) console.error('  ' + p);
  process.exit(1);
}
console.log(`secret check passed: ${nFiles} files under src/video2/short, ${nWords} voice words in ${plan.shorts.reduce((n, s) => n + s.clips.length, 0)} clips${fs.existsSync(capPath) ? ', shorts-v2-captions.json' : ''}`);
