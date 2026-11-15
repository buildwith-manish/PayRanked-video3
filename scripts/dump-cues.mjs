#!/usr/bin/env node
/**
 * Dumps the real Video 2 cue sheet (every sound and the master-timeline second its impact lands on) to a JSON file, so
 * scripts/make_audio_previews.py can mix the effects on their own. Same esbuild trick as export-timing.mjs.
 * Sources: VIDEO2_CUES (src/video2/sfx2.ts, built from src/video2/beats.ts) and the section starts in src/timeline2.ts.
 * Output: {total, shots: {<sectionId>: seconds}, cues: [{sfx, t, gain, hero, tag: <sectionId>}]}.
 *
 *   node scripts/dump-cues.mjs [out.json]      default: scripts/cues.json
 */
import {build} from 'esbuild';
import {mkdtempSync, writeFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = mkdtempSync(join(tmpdir(), 'payranked-cues-'));
const entry = join(tmp, 'entry.ts');
const out = join(tmp, 'cues.mjs');

writeFileSync(
  entry,
  `import {VIDEO2_CUES} from '${join(root, 'src', 'video2', 'sfx2').replace(/\\\\/g, '/')}';
import {START, VIDEO2_FRAMES} from '${join(root, 'src', 'timeline2').replace(/\\\\/g, '/')}';
import {DESIGN_FPS} from '${join(root, 'src', 'clock').replace(/\\\\/g, '/')}';
const s = (f: number) => f / DESIGN_FPS;
// VIDEO2_CUES is already one list on the master timeline (design frames), built from the same beats as the scenes (video2/beats.ts).
// Each cue is tagged with the section (coldOpen, method, countdown, ...) it lands in.
const sections = Object.entries(START).sort((a, b) => a[1] - b[1]);
const sectionAt = (f: number) => sections.filter(([, start]) => start <= f).pop()![0];
const cues = VIDEO2_CUES.map((c) => ({sfx: c.sfx, t: s(c.at), gain: c.gain, hero: !!c.hero, tag: sectionAt(c.at)}));
export default {total: s(VIDEO2_FRAMES), shots: Object.fromEntries(sections.map(([id, start]) => [id, s(start)])), cues: cues.sort((a, b) => a.t - b.t)};
`,
);

const stubFonts = {
  name: 'stub-fonts',
  setup(b) {
    b.onResolve({filter: /load-fonts$/}, () => ({path: 'load-fonts', namespace: 'stub'}));
    b.onLoad({filter: /.*/, namespace: 'stub'}, () => ({
      loader: 'js',
      contents:
        "const f={body:'x',numbers:'x',heading:'x',display:'x'};export const PAYRANKED_FONTS=f;export const QUIZ_FONTS=f;" +
        'export const FONT_SIZES={};export const FONT_WEIGHTS={};export const GOOGLE_FONTS={};export const FONTSHARE_FONTS={};',
    }));
  },
};

try {
  await build({
    entryPoints: [entry],
    outfile: out,
    bundle: true,
    platform: 'node',
    format: 'esm',
    logLevel: 'error',
    loader: {'.css': 'empty', '.woff2': 'empty', '.json': 'json'},
    plugins: [stubFonts],
    banner: {js: "import {createRequire as __cr} from 'node:module';const require=__cr(import.meta.url);"},
  });
  const {default: data} = await import(pathToFileURL(out).href);
  const dest = process.argv[2] || join(root, 'scripts', 'cues.json');
  writeFileSync(dest, JSON.stringify(data) + '\n');
  console.log(`${dest}: ${data.cues.length} cues over ${data.total.toFixed(1)} s`);
} finally {
  rmSync(tmp, {recursive: true, force: true});
}
