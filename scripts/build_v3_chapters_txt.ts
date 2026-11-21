/**
 * Builds docs/youtube-chapters.txt from the CHAPTERS list (src/video3/chapters.ts) and checks the placement.
 * Lines are "m:ss title", the start second coming from layout3 (part start or the cue second), floored to whole seconds.
 *
 * Checks (printed; exit code 1 on a failure, YouTube warnings do not fail the run):
 *   - every chapter start is inside its part and NOT inside the last 90 design frames of that part (FAIL)
 *   - the overlay (CHAPTER_TIMING.total) ends inside its part (FAIL)
 *   - starts ascend (FAIL)
 *   - YouTube: first chapter at 0:00, at least 3 chapters, each at least 10 s long (WARN)
 *
 * Run: npx tsx scripts/build_v3_chapters_txt.ts
 */
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {DESIGN_FPS} from '../src/clock';
import {part, partStartFrame, totalSeconds} from '../src/video3/layout3';
import {CHAPTERS, CHAPTER_TIMING, YOUTUBE_INTRO, chapterStartFrame, chapterStartS} from '../src/video3/chapters';

const LAST_FRAMES = 90; // a chapter must not start inside the last 90 design frames of its part
const mss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

let fail = 0;
let warn = 0;
const lines: string[] = [];

// YouTube needs the first chapter at 0:00: when chapter 1 starts later, a YouTube-only intro line covers the start (not drawn in the video).
if (chapterStartFrame(CHAPTERS[0]) > 0) {
  lines.push(`${mss(0)} ${YOUTUBE_INTRO}`);
  const len0 = chapterStartS(CHAPTERS[0]);
  console.log(`info YouTube-only 0:00 "${YOUTUBE_INTRO}" runs ${len0.toFixed(1)} s, then chapter 1`);
  if (len0 < 10) {
    warn++;
    console.warn(`WARN the 0:00 "${YOUTUBE_INTRO}" line is ${len0.toFixed(1)} s long: YouTube needs at least 10 s`);
  }
}

CHAPTERS.forEach((c, i) => {
  const start = chapterStartFrame(c);
  const p = part(c.part);
  const inPart = start >= p.startFrame && start < p.endFrame;
  const notLast = start < p.endFrame - LAST_FRAMES;
  const overlayEnds = start + CHAPTER_TIMING.total <= p.endFrame;
  const prev = i > 0 ? chapterStartFrame(CHAPTERS[i - 1]) : -1;
  const ascends = start > prev;
  const ok = inPart && notLast && overlayEnds && ascends;
  if (!ok) fail++;
  const s = chapterStartS(c);
  const nextS = i + 1 < CHAPTERS.length ? chapterStartS(CHAPTERS[i + 1]) : totalSeconds;
  const len = nextS - s;
  if (len < 10) {
    warn++;
    console.warn(`WARN chapter ${c.n} "${c.title}" is ${len.toFixed(1)} s long: YouTube needs at least 10 s`);
  }
  lines.push(`${mss(s)} ${c.title}`);
  console.log(
    `${ok ? 'ok  ' : 'FAIL'} ch${c.n} part ${c.part} start ${start.toFixed(1)} (part ${partStartFrame(c.part)} + ${(start - partStartFrame(c.part)).toFixed(1)}) = ${s.toFixed(2)} s -> ${mss(s)}; ` +
      `${(p.endFrame - start).toFixed(0)} frames to part end (must be more than ${LAST_FRAMES}), length ${len.toFixed(1)} s` +
      `${inPart ? '' : ' [outside part]'}${notLast ? '' : ' [in last 90 frames]'}${overlayEnds ? '' : ' [overlay runs past part end]'}${ascends ? '' : ' [not ascending]'}`,
  );
});

if (lines[0] && !lines[0].startsWith('0:00 ')) {
  warn++;
  console.warn(`WARN the first chapter must start at 0:00 (it is ${lines[0].split(' ')[0]})`);
}
if (CHAPTERS.length < 3) {
  warn++;
  console.warn('WARN YouTube needs at least 3 chapters');
}

const out = resolve(__dirname, '../docs/youtube-chapters.txt');
writeFileSync(out, lines.join('\n') + '\n');
console.log(`\nwrote ${out} (${lines.length} chapters, ${warn} warning(s), ${fail} failure(s); design fps ${DESIGN_FPS})`);
process.exit(fail ? 1 : 0);
