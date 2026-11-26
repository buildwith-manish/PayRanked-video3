/**
 * Short 3 timing, no React: the voice cut (clip v3_20 whole + the one line of v3_21, long video 5:32 to about 6:01) and every beat of
 * the picture as a design frame on the Short's own timeline. S3Atlanta.tsx draws from it; s3Check.ts prints and checks it
 * (esbuild + node, no render).
 *
 * Voice: "Number four. Atlanta. Short by twenty-one thousand three hundred fifty dollars. And here is the twist. In our last video,
 * Atlanta ranked number two in the whole list for buying power. On a paycheck, it is the fourth worst. Rent freedom day: June fifth.
 * Let me show you what happened to the whole list." then "In the last video we ranked these ten cities by what a dollar buys. Houston
 * came first. Atlanta came second. Chicago was only sixth." The Short stops there: the flip itself is only in the long video.
 */
import {CutSeg, makeCut} from './cut';
import {END3_FRAMES} from './endCardTiming';

// ------------------------------------------------------------------------------------------------------------------
// voice cut (seconds inside the clip files). Measured on the audio (level above 800 of 32768): v3_20 is audible 0.36 to 19.59 s,
// v3_21 0.34 to 9.18 s, so every cut below is inside silence.
// ------------------------------------------------------------------------------------------------------------------
export const SEGS: readonly CutSeg[] = [
  {clip: 'v3_20', from: 0.2, to: 19.7, gap: 0, note: 'Number four. Atlanta. ... Let me show you what happened to the whole list. (silence before 0.36, after 19.59)'},
  {clip: 'v3_21', from: 0.2, to: 9.3, gap: 0.25, note: 'In the last video we ranked these ten cities by what a dollar buys. Houston came first. Atlanta came second. Chicago was only sixth. (silence before 0.34, after 9.18)'},
];
export const S3_CUT = makeCut(SEGS);
const cut = S3_CUT;
export const S3_VOICE_FRAMES = cut.totalFrames; // about 866 design frames (28.85 s)
/** body = scenes, captions, source line: the voice plus about 0.55 s on the frozen "?" (fixed, so the workflow's frame total is a constant) */
export const S3_BODY_FRAMES = 882; // 29.4 s
export const S3_FRAMES = S3_BODY_FRAMES + END3_FRAMES; // 957 design frames = 31.9 s = 1914 render frames at 60 fps

/** a moment a word is spoken: the exact heard word in the clip, through the cut, as a design frame on the Short (throws if cut away) */
export const hf = (clip: string, heard: string, nth = 1): number => cut.fLocal(clip, cut.heardLocal(clip, heard, nth));

// ------------------------------------------------------------------------------------------------------------------
// beats (design frames on the Short's timeline). The recogniser heard a few words differently from the script, so the heard word
// is used: "rent" as "read", "let" as "when", "Atlanta" (second video) as "atlantic", "sixth" as "six".
// ------------------------------------------------------------------------------------------------------------------
export const T = {
  // v3_20
  number: hf('v3_20', 'number', 1),
  atlanta: hf('v3_20', 'atlanta', 1),
  short: hf('v3_20', 'short'),
  twenty: hf('v3_20', 'twenty'),
  dollars: hf('v3_20', 'dollars'),
  and: hf('v3_20', 'and'),
  twist: hf('v3_20', 'twist'),
  inWord: hf('v3_20', 'in', 1),
  two: hf('v3_20', 'two'),
  onWord: hf('v3_20', 'on'),
  paycheck: hf('v3_20', 'paycheck'),
  fourth: hf('v3_20', 'fourth'),
  worst: hf('v3_20', 'worst'),
  rent: hf('v3_20', 'read'),
  freedom: hf('v3_20', 'freedom'),
  june: hf('v3_20', 'june'),
  let: hf('v3_20', 'when'),
  // v3_21
  ten: hf('v3_21', 'ten'),
  buys: hf('v3_21', 'buys'),
  houston: hf('v3_21', 'houston'),
  atlantaCame: hf('v3_21', 'atlantic'),
  chicago: hf('v3_21', 'chicago'),
  six: hf('v3_21', 'six'),
};
/** the screen holds here, mid-shuffle, on the last spoken word */
export const FREEZE = T.six + 4.5;
export const EXIT = 10; // design frames, MOTION.exitFrames
