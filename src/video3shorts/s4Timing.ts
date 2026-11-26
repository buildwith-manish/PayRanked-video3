/**
 * Short 4 timing, no React: the voice cut (pieces of v3_12, v3_13, v3_16, v3_17) and every beat of the picture as a design frame on
 * the Short's own timeline. S4Fair.tsx draws from it; s4Check.ts prints and checks it (esbuild + node, no render).
 *
 * Every beat is cued on the word the recogniser HEARD (cut.heardLocal, exact heard word, never a character-position estimate).
 * The recogniser heard "rent" as "run" in v3_12 and "four" as "for"; those are the heard words used below.
 */
import {byName} from '../video3/data';
import {CutSeg, makeCut} from './cut';
import {END3_FRAMES} from './endCardTiming';

// ------------------------------------------------------------------------------------------------------------------
// voice cut (seconds inside the clip files; every cut is inside a silence, measured on the audio with 10 ms RMS frames)
// ------------------------------------------------------------------------------------------------------------------
export const SEGS: readonly CutSeg[] = [
  {clip: 'v3_12', from: 0.25, to: 10.02, gap: 0, note: 'Wait. Is this fair? One wage against the rent of a whole home does overstate the problem for two-earner households. So let\'s look at it four other ways. (silence 0-0.33 before, 9.92-10.25 after; the 0.5 s pause at 1.87-2.38 is kept)'},
  {clip: 'v3_13', from: 2.9, to: 12.62, gap: 0.3, note: 'In nine of the ten cities, more than half of all renters pay over thirty percent of their income on rent. In Miami it is sixty-seven percent, two in three. (silence 2.55-3.0 before, 12.55-13.05 after; the 0.4 s pause at 8.83-9.25 is kept)'},
  {clip: 'v3_16', from: 0.24, to: 13.12, gap: 0.3, note: 'Split the rent two ways. Now the typical worker clears the line in every city. In Chicago by twenty-two thousand three hundred twenty dollars. In Miami by only five thousand six hundred twenty dollars. (silence 0-0.28 before, 13.03-13.42 after)'},
  {clip: 'v3_17', from: 0.3, to: 4.55, gap: 0.35, note: 'So the problem is real. It just depends on whether you pay rent alone. (silence 0-0.4 before, 4.48-4.85 after)'},
];
export const S4_CUT = makeCut(SEGS);
export const S4_VOICE_FRAMES = S4_CUT.totalFrames;
export const S4_FRAMES = S4_VOICE_FRAMES + END3_FRAMES;
export const cut = S4_CUT;

/** design frame on the Short at which the heard word is spoken (exact heard word) */
const hf = (clip: string, heard: string, nth = 1): number => cut.fLocal(clip, cut.heardLocal(clip, heard, nth));

const miami = byName['Miami'];
const chicago = byName['Chicago'];
export {miami, chicago};

export const GLITCH_END = 58; // "WAIT. IS THIS FAIR?" full-frame glitch, then the cut to the Miami bars (0 to 1.93 s)
export const EXIT = 10; // design frames, MOTION.exitFrames

export const T = {
  // ---- v3_12, the interruption
  wait: hf('v3_12', 'wait'),
  is: hf('v3_12', 'is'),
  fair: hf('v3_12', 'fair'),
  one: hf('v3_12', 'one'),
  wage: hf('v3_12', 'wage'),
  against: hf('v3_12', 'against'),
  rent: hf('v3_12', 'run'), // heard "run" = "rent"
  whole: hf('v3_12', 'whole'),
  home: hf('v3_12', 'home'),
  overstate: hf('v3_12', 'overstate'),
  problem: hf('v3_12', 'problem'),
  two: hf('v3_12', 'two'),
  earners: hf('v3_12', 'earners'),
  households: hf('v3_12', 'households'),
  so: hf('v3_12', 'so'),
  look: hf('v3_12', 'look'),
  at: hf('v3_12', 'at'),
  it: hf('v3_12', 'it'),
  four: hf('v3_12', 'for', 2), // heard "for" = "four"
  other: hf('v3_12', 'other'),
  ways: hf('v3_12', 'ways'),
  // ---- v3_13, the burden stat
  nine: hf('v3_13', 'nine'),
  cities: hf('v3_13', 'cities'),
  half: hf('v3_13', 'half'),
  renters: hf('v3_13', 'renters', 2), // the first "renters" (1.47 s) is in the dropped "ask the renters themselves"
  thirty: hf('v3_13', 'thirty'),
  percent1: hf('v3_13', 'percent', 1),
  income: hf('v3_13', 'income'),
  rentB: hf('v3_13', 'rent'),
  miamiB: hf('v3_13', 'miami'),
  sixty: hf('v3_13', 'sixty'),
  seven: hf('v3_13', 'seven'),
  percent2: hf('v3_13', 'percent', 2),
  twoB: hf('v3_13', 'two'),
  three: hf('v3_13', 'three'),
  // ---- v3_16, the roommate flip
  split: hf('v3_16', 'split'),
  rentC: hf('v3_16', 'rent'),
  twoC: hf('v3_16', 'two', 1),
  waysC: hf('v3_16', 'ways'),
  now: hf('v3_16', 'now'),
  typical: hf('v3_16', 'typical'),
  clears: hf('v3_16', 'clears'),
  line: hf('v3_16', 'line'),
  every: hf('v3_16', 'every'),
  city: hf('v3_16', 'city'),
  chicago: hf('v3_16', 'chicago'),
  twenty1: hf('v3_16', 'twenty', 1),
  thousand1: hf('v3_16', 'thousand', 1),
  three1: hf('v3_16', 'three'),
  hundred1: hf('v3_16', 'hundred', 1),
  twenty2: hf('v3_16', 'twenty', 2),
  dollars1: hf('v3_16', 'dollars', 1),
  miamiC: hf('v3_16', 'miami'),
  only: hf('v3_16', 'only'),
  five: hf('v3_16', 'five'),
  thousand2: hf('v3_16', 'thousand', 2),
  six: hf('v3_16', 'six'),
  hundred2: hf('v3_16', 'hundred', 2),
  twenty3: hf('v3_16', 'twenty', 3),
  dollars2: hf('v3_16', 'dollars', 2),
  // ---- v3_17, the close
  soD: hf('v3_17', 'so'),
  problemD: hf('v3_17', 'problem'),
  real: hf('v3_17', 'real'),
  depends: hf('v3_17', 'depends'),
  whether: hf('v3_17', 'what'), // heard "what" = "whether"
  payD: hf('v3_17', 'pay'),
  rentD: hf('v3_17', 'rent'),
  alone: hf('v3_17', 'alone'),
};

// scene windows: a scene enters when its voice piece starts and leaves EXIT + 2 frames before the next piece starts
const start = (i: number) => cut.placed[i].start * 30;
export const A_START = 0;
export const B_START = start(1);
export const C_START = start(2);
export const D_START = start(3);
export const A_EXIT = B_START - EXIT - 2;
export const B_EXIT = C_START - EXIT - 2;
export const C_EXIT = D_START - EXIT - 2;
/** inside scene B: the ten-city view hands over to the Miami grid 6 frames before "Miami" */
export const B2_START = T.miamiB - 6;
/** inside scene C: the big Miami chart hands over to the two stacked numbers just before "Chicago" */
export const C2_START = T.chicago - 14;
/** inside scene A: the bars leave and the four ways take over at "So" */
export const A2_START = T.so - 2;

export const LONG_STAMP = '2:59'; // chapter 3 "Four ways to fix it" (src/video3/chapters.ts, docs/youtube-chapters.txt)
