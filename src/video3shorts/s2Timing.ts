/**
 * Short 2 timing, no React: the voice cut (pieces of v3_26 and v3_27, the Miami chapter at 7:03 to about 7:45) and every beat of the
 * picture as a design frame on the Short's own timeline. S2Miami.tsx draws from it; s2Check.ts prints and checks it (esbuild + node,
 * no render).
 *
 * The pieces are NOT in source order on purpose: the Short opens on the 53.1 % hero, so it opens on the voice that says 53.1 %
 * ("Rent takes fifty-three point one percent of their pay. That is the Monday-to-Wednesday week.", a contiguous run of v3_26), then
 * goes back for "Miami. Short by ..." and the 57 % line, then the freedom day, then the v3_27 "rent is not the highest" turn.
 * Dropped on purpose: "Number one", "the biggest gap of the ten", the monthly-terms sentences, "from the start", the hourly and
 * "what would it take" beats (v3_28 onward), the paycheck figure of v3_27.
 */
import {byName} from '../video3/data';
import {CutSeg, makeCut} from './cut';
import {END3_FRAMES} from './endCardTiming';

// ------------------------------------------------------------------------------------------------------------------
// voice cut (seconds inside the clip files; every cut is inside a silence measured on the audio, except the end of piece 1)
// ------------------------------------------------------------------------------------------------------------------
export const SEGS: readonly CutSeg[] = [
  {clip: 'v3_26', from: 13.8, to: 18.99, gap: 0, note: 'Rent takes fifty-three point one percent of their pay. That is the Monday-to-Wednesday week. (silence 13.35-13.85 before; ends at "week", 18.93, in the low dip 18.95-19.07 before "from the start", no silence there)'},
  {clip: 'v3_26', from: 2.66, to: 6.55, gap: 0.25, note: 'Miami. Short by thirty-seven thousand four hundred dollars. (silence 2.25-2.71 before, 6.49-7.04 after)'},
  {clip: 'v3_26', from: 9.03, to: 13.4, gap: 0.25, note: 'A typical Miami worker covers only fifty-seven percent of the salary needed. (silence 8.42-9.08 before, 13.35-13.85 after)'},
  {clip: 'v3_26', from: 27.31, to: 32.95, gap: 0.3, note: 'Rent freedom day: July thirteenth. More than half the year is gone before the rent is paid. (silence 26.69-27.36 before, 32.90-33.26 after)'},
  {clip: 'v3_27', from: 0.3, to: 7.4, gap: 0.35, note: "And here is the part people miss. Miami's rent is not the highest. Los Angeles and Washington both pay more. (silence 0-0.36 before, 7.35-7.98 after)"},
  {clip: 'v3_27', from: 14.96, to: 17.05, gap: 0.3, note: 'Third-highest rent, lowest pay. (silence 14.37-15.01 before, 17.00-17.47 after)'},
];
export const S2_CUT = makeCut(SEGS);
export const cut = S2_CUT;
export const S2_VOICE_FRAMES = cut.totalFrames;
/** after the voice: the calendar comes back and the closing line holds (no voice, music and SFX only) */
export const CLOSE_FRAMES = 128;
export const S2_BODY_FRAMES = S2_VOICE_FRAMES + CLOSE_FRAMES; // scenes, captions, source line
export const S2_FRAMES = S2_BODY_FRAMES + END3_FRAMES;

/** "Miami." is at 2.71 s in v3_26 on the audio (end of the silence before it); the recogniser heard it early, at 2.58 */
export const MIAMI_LOCAL = 2.71;

/** a moment a word is spoken: the exact heard word in the clip, through the cut, as a design frame on the Short (throws if cut away) */
export const hf = (clip: string, heard: string, nth = 1): number => cut.fLocal(clip, cut.heardLocal(clip, heard, nth));

// ------------------------------------------------------------------------------------------------------------------
// beats (design frames on the Short's timeline)
// ------------------------------------------------------------------------------------------------------------------
export const miami = byName['Miami'];
export const T = {
  // piece 1 (v3_26): rent share and the week
  rent: hf('v3_26', 'rent', 1),
  takes: hf('v3_26', 'takes'),
  fifty: hf('v3_26', 'fifty', 2),
  percent: hf('v3_26', 'percent', 2),
  pay: hf('v3_26', 'pay'),
  that: hf('v3_26', 'that'),
  monday: hf('v3_26', 'monday'),
  to: hf('v3_26', 'to'),
  wednesday: hf('v3_26', 'wednesday'),
  week: hf('v3_26', 'week'),
  // piece 2: the gap
  miamiWord: cut.fLocal('v3_26', MIAMI_LOCAL),
  short: hf('v3_26', 'short'),
  thirty: hf('v3_26', 'thirty'),
  thousand: hf('v3_26', 'thousand'),
  four: hf('v3_26', 'four'),
  hundred: hf('v3_26', 'hundred'),
  dollars: hf('v3_26', 'dollars'),
  // piece 3: coverage
  typical: hf('v3_26', 'typical'),
  miami2: hf('v3_26', 'miami', 2),
  covers: hf('v3_26', 'covers'),
  fiftySeven: hf('v3_26', 'fifty', 1),
  percent57: hf('v3_26', 'percent', 1),
  needed: hf('v3_26', 'needed'),
  // piece 4: freedom day
  freedom: hf('v3_26', 'rent', 3),
  day: hf('v3_26', 'day'),
  july: hf('v3_26', 'july'),
  thirteenth: hf('v3_26', 'thirteenth'),
  more: hf('v3_26', 'more', 2),
  half: hf('v3_26', 'half'),
  year: hf('v3_26', 'year'),
  gone: hf('v3_26', 'gone'),
  paid: hf('v3_26', 'paid'),
  // piece 5 (v3_27): rent is not the highest
  here: hf('v3_27', 'here'),
  miamisRent: hf('v3_27', "miami's", 1),
  notHighest: hf('v3_27', 'highest', 1),
  los: hf('v3_27', 'los'),
  washington: hf('v3_27', 'washington'),
  both: hf('v3_27', 'both'),
  // piece 6 (v3_27): third-highest rent, lowest pay
  third: hf('v3_27', 'third'),
  rent3: hf('v3_27', 'rent', 2),
  lowest: hf('v3_27', 'lowest', 2),
  pay3: hf('v3_27', 'pay', 2),
};

export const EXIT = 10; // design frames, MOTION.exitFrames
const startOf = (i: number) => Math.round(cut.placed[i].start * 30);
// scene windows: a scene starts 2 to 3 frames before the voice piece that belongs to it and leaves 8 frames before the next one
export const A_EXIT = startOf(1) - 8;
export const B_START = startOf(1) - 3;
export const B_EXIT = startOf(3) - 8;
export const C_START = startOf(3) - 2;
export const C_EXIT = startOf(4) - 8;
export const D_START = startOf(4) - 2;
export const D_EXIT = S2_VOICE_FRAMES + 8;
export const E_START = D_EXIT;
