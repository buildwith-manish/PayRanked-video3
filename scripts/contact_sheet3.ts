/**
 * Contact sheets for Video 3: one still from the MIDDLE of every scene (clip v3_01 .. v3_35, times from src/video3/layout3.ts),
 * rendered from the master composition V3-Full with `npx remotion still`, then tiled with the scene ID and time under each tile.
 *
 *   npx tsx scripts/contact_sheet3.ts                  render missing frames, write both sheets
 *   npx tsx scripts/contact_sheet3.ts --only=v3_05,v3_12   only those scenes (frames and sheets then hold just them)
 *   npx tsx scripts/contact_sheet3.ts --skip-render    tile the frames already in out/contact3/frames (no Remotion)
 *   npx tsx scripts/contact_sheet3.ts --force          re-render frames that already exist
 *
 * Output (commit-ready): docs/contact-sheet-video3.png (360 px tiles, 5 per row) and docs/contact-sheet-video3-full.png (640 px
 * tiles, 4 per row). Frames: out/contact3/frames/<id>.png (1920x1080, gitignored with out/).
 *
 * Frame number: clip middle in design frames (30 fps, full voiceover) x K = master render frame at 60 fps. V3-Full starts every
 * part at toReal(partStartFrame(n)), so this frame is inside the scene. The existing intro is not in V3-Full and not in the sheets.
 * Tiling uses `sharp` (installed with `npm install --no-save sharp` on first run if missing; package.json is not touched).
 * Cost: one `remotion still` per scene (35 bundles + renders), at --scale=1; allow a while. Needs a working Chromium / ANGLE.
 */
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync} from 'node:fs';
import path from 'node:path';
import {clips} from '../src/video3/layout3';
import {K} from '../src/clock';

const ROOT = path.resolve(__dirname, '..');
const FRAMES = path.join(ROOT, 'out', 'contact3', 'frames');
const COMP = 'V3-Full';
const SHEETS = [
  {file: 'docs/contact-sheet-video3.png', tileW: 360, cols: 5},
  {file: 'docs/contact-sheet-video3-full.png', tileW: 640, cols: 4},
] as const;
const GAP = 16;
const BG = '#0b1426';
const TEXT = '#e8eef7';

const args = process.argv.slice(2);
const flag = (n: string) => args.includes(`--${n}`);
const only = args.find((a) => a.startsWith('--only='))?.slice(7).split(',').map((s) => s.trim()).filter(Boolean);

const scenes = clips
  .filter((c) => !only || only.includes(c.id))
  .map((c) => {
    const midDesign = Math.floor((c.startFrame + c.endFrame) / 2);
    return {id: c.id, frame: Math.round(midDesign * K), sec: midDesign / 30};
  });
if (only) {
  const missing = only.filter((id) => !scenes.some((s) => s.id === id));
  if (missing.length) throw new Error(`Unknown scene id(s): ${missing.join(', ')}`);
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const framePath = (id: string) => path.join(FRAMES, `${id}.png`);

const render = () => {
  mkdirSync(FRAMES, {recursive: true});
  for (const s of scenes) {
    if (!flag('force') && existsSync(framePath(s.id))) {
      console.log(`skip ${s.id} (frame exists)`);
      continue;
    }
    console.log(`render ${s.id} frame ${s.frame} (${mmss(s.sec)})`);
    const r = spawnSync(
      'npx',
      ['remotion', 'still', 'src/index.ts', COMP, framePath(s.id), `--frame=${s.frame}`, '--scale=1', '--image-format=png', '--timeout=300000', '--log=error'],
      {cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32'},
    );
    if (r.status !== 0) throw new Error(`remotion still failed for ${s.id} (frame ${s.frame}), exit ${r.status}`);
  }
};

/** Module name in a variable so tsc does not need sharp's types before it is installed. */
const SHARP: string = 'sharp';
const loadSharp = async (): Promise<any> => {
  try {
    return (await import(SHARP)).default;
  } catch {
    console.log('sharp not found: npm install --no-save sharp');
    const r = spawnSync('npm', ['install', '--no-save', '--no-audit', '--no-fund', 'sharp'], {cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32'});
    if (r.status !== 0) throw new Error('could not install sharp');
    return (await import(SHARP)).default;
  }
};

const tile = async () => {
  const sharp = await loadSharp();
  const lost = scenes.filter((s) => !existsSync(framePath(s.id)));
  if (lost.length) throw new Error(`missing frames: ${lost.map((s) => s.id).join(', ')} (run without --skip-render)`);
  for (const sheet of SHEETS) {
    const tileH = Math.round((sheet.tileW * 9) / 16);
    const labelH = Math.round(sheet.tileW * 0.1);
    const cellH = tileH + labelH;
    const cols = Math.min(sheet.cols, scenes.length);
    const rows = Math.ceil(scenes.length / cols);
    const width = GAP + cols * (sheet.tileW + GAP);
    const height = GAP + rows * (cellH + GAP);
    const parts: {input: Buffer; left: number; top: number}[] = [];
    for (let i = 0; i < scenes.length; i++) {
      const s = scenes[i];
      const left = GAP + (i % cols) * (sheet.tileW + GAP);
      const top = GAP + Math.floor(i / cols) * (cellH + GAP);
      const img = await sharp(framePath(s.id)).resize({width: sheet.tileW, height: tileH, fit: 'fill'}).png().toBuffer();
      const fs = Math.round(labelH * 0.62);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${sheet.tileW}" height="${labelH}"><text x="${sheet.tileW / 2}" y="${Math.round(labelH * 0.74)}" text-anchor="middle" fill="${TEXT}" font-family="Arial, Helvetica, sans-serif" font-size="${fs}" font-weight="700">${s.id}  ${mmss(s.sec)}</text></svg>`;
      parts.push({input: img, left, top}, {input: Buffer.from(svg), left, top: top + tileH});
    }
    const out = path.join(ROOT, sheet.file);
    mkdirSync(path.dirname(out), {recursive: true});
    await sharp({create: {width, height, channels: 3, background: BG}}).composite(parts).png().toFile(out);
    console.log(`wrote ${sheet.file} (${width}x${height}, ${scenes.length} tiles)`);
  }
};

(async () => {
  console.log(`${scenes.length} scenes from ${COMP}`);
  if (!flag('skip-render')) render();
  await tile();
})().catch((e) => {
  console.error(String(e instanceof Error ? e.message : e));
  process.exit(1);
});
