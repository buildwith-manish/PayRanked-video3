/**
 * Short 1 timing, no React: the voice cut (pieces of v3_01, v3_02, v3_03) and every beat of the picture as a design frame on the
 * Short's own timeline. S1Hook.tsx draws from it; s1Check.ts prints and checks it (esbuild + node, no render).
 */
import {byName} from '../video3/data';
import {CutSeg, makeCut} from './cut';
import {END3_FRAMES} from './endCardTiming';

// ------------------------------------------------------------------------------------------------------------------
// voice cut (seconds inside the clip files; every cut is inside a silence, checked on the audio)
// ------------------------------------------------------------------------------------------------------------------
export const SEGS: readonly CutSeg[] = [
  {clip: 'v3_01', from: 0.0, to: 6.3, gap: 0, note: 'In none of these ten big American cities ... on one paycheck. (silence 6.18 to 6.85)'},
  {clip: 'v3_01', from: 6.75, to: 7.28, gap: 0.15, note: '"None." (silence 6.18-6.85 before, 7.18-8.02 after)'},
  {clip: 'v3_01', from: 7.92, to: 11.77, gap: 0.2, note: 'In Miami, they are thirty-seven thousand four hundred dollars short. (silence 7.18-8.02, 11.67-12.18)'},
  {clip: 'v3_02', from: 0.28, to: 7.68, gap: 0.3, note: 'Picture a typical Miami worker. Every week, from Monday morning until Wednesday afternoon, they are working only for the rent. (silence 0-0.38, 7.58-8.25)'},
  {clip: 'v3_03', from: 0.25, to: 12.83, gap: 0.35, note: "I'll show you every city ... One of those views flips the result. (silence 0-0.35, 12.73-13.25)"},
];
export const S1_CUT = makeCut(SEGS);
export const S1_VOICE_FRAMES = S1_CUT.totalFrames;
export const S1_FRAMES = S1_VOICE_FRAMES + END3_FRAMES;
export const cut = S1_CUT;

/** "None." starts at 6.85 s in v3_01 on the audio; the recogniser heard it at 6.77 as "non" */
export const NONE_LOCAL = 6.85;

// ------------------------------------------------------------------------------------------------------------------
// beats (design frames on the Short's timeline)
// ------------------------------------------------------------------------------------------------------------------
const miami = byName['Miami'];
export {miami};
export const T = {
  slam: 2,
  ten: cut.f('v3_01', 'ten'),
  cities: cut.f('v3_01', 'cities'),
  afford: cut.f('v3_01', 'afford'),
  rentWord: cut.f('v3_01', 'typical', 2),
  pay: cut.f('v3_01', 'paycheck'),
  none: cut.fLocal('v3_01', NONE_LOCAL),
  miami: cut.f('v3_01', 'miami'),
  thirty: cut.f('v3_01', 'thirty'),
  thousand: cut.f('v3_01', 'thousand'),
  four: cut.f('v3_01', 'four'),
  hundred: cut.f('v3_01', 'hundred'),
  short: cut.f('v3_01', 'short'),
  week: cut.placed[3].start * 30, // "Picture a typical Miami worker" starts the work-week scene
  every: cut.f('v3_02', 'every'),
  monday: cut.f('v3_02', 'monday'),
  wednesday: cut.f('v3_02', 'wednesday'),
  afternoon: cut.f('v3_02', 'afternoon'),
  working: cut.f('v3_02', 'working'),
  rentOnly: cut.f('v3_02', 'rent'),
  every3: cut.f('v3_03', 'every'),
  smallest: cut.f('v3_03', 'smallest'),
  biggest: cut.f('v3_03', 'biggest'),
  someone: cut.f('v3_03', 'someone'),
  smaller: cut.f('v3_03', 'smaller'),
  household: cut.f('v3_03', 'household'),
  one: cut.f('v3_03', 'one', 2),
  result: cut.f('v3_03', 'result'),
  cities3: cut.placed[4].start * 30, // the ten-city scene starts with the last piece of voice
};
export const EXIT = 10; // design frames, MOTION.exitFrames
export const S1_EXIT = T.short + 10; // scene 1 leaves 10 frames after "short" lands
export const S2_EXIT = T.rentOnly + 10; // scene 2 leaves 10 frames after "rent"
export const FILL_END = T.afternoon + 6; // the red fill stops here, Wednesday afternoon
export const S2_START = T.week;
export const S3_START = T.cities3;

