/**
 * Short 5 timing, no React: the voice cut (pieces of v3_04, v3_33, v3_35) and every beat of the picture as a design frame on the
 * Short's own timeline. S5Rule.tsx draws from it; s5Check.ts prints and checks it (esbuild + node, no render).
 *
 * Story: the x40 rule (v3_04), the Dallas worked example (v3_33, from "Dallas" to "Now do yours"), the comment prompt (v3_35).
 * Dropped on purpose: v3_33 "Let me do it once." (the Short opens on the rule, not on a sentence about the video) and the rest of v3_35
 * (the pointer to the ranking in the last video).
 */
import {byName, dayOfYearLabel} from '../video3/data';
import {CutSeg, makeCut} from './cut';
import {END3_FRAMES} from './endCardTiming';

// voice cut: seconds inside the clip files; every cut sits inside a silence measured on the audio (RMS < 0.012 for 0.12 s or more)
export const SEGS: readonly CutSeg[] = [
  {clip: 'v3_04', from: 0.25, to: 14.3, gap: 0, note: 'Here is the rule ... monthly rent times forty. (silence 0-0.39 before, 14.16-14.85 after; dropped: "I\'ll say it once; after that it is on screen.")'},
  {clip: 'v3_33', from: 1.6, to: 29.55, gap: 0.3, note: 'Dallas. Rent is ... the twenty-ninth of May. That is the day ... full year of rent. Now do yours. (silence 1.22-1.80 before, 29.40-29.79 after; dropped: "Let me do it once.")'},
  {clip: 'v3_35', from: 0.25, to: 3.95, gap: 0.3, note: "Comment your city and your rent, and I'll work out your rent freedom day. (silence 0-0.38 before, 3.74-4.40 after; dropped: the pointer to the ranking in the last video)"},
];
export const S5_CUT = makeCut(SEGS);
export const cut = S5_CUT;
export const S5_VOICE_FRAMES = cut.totalFrames;
export const S5_FRAMES = S5_VOICE_FRAMES + END3_FRAMES;

/** frame of an exact heard word (clip-local seconds from the recogniser) on the Short's timeline */
const hw = (clip: string, heard: string, nth = 1): number => cut.fLocal(clip, cut.heardLocal(clip, heard, nth));

// the long video's chapter stamps (docs/youtube-chapters.txt; s5Check.ts verifies them against that file)
export const RULE_STAMP = '0:38';
export const MIAMI_STAMP = '7:05';

export const dallas = byName['Dallas'];
const [MONTH, DAY_STR] = dallas.freedomLabel.split(' ');
export const FREEDOM = {month: MONTH, day: Number(DAY_STR), prevDay: Number(dayOfYearLabel(dallas.freedomDay - 1).split(' ')[1]), dayOfYear: dallas.freedomDay};

export const T = {
  // A: the rule (v3_04)
  housing: hw('v3_04', 'housing'),
  affordable: hw('v3_04', 'affordable'),
  under: hw('v3_04', 'under'),
  thirty: hw('v3_04', 'thirty'),
  percent: hw('v3_04', 'percent'),
  income: hw('v3_04', 'income'),
  means: hw('v3_04', 'means'),
  yearly1: hw('v3_04', 'yearly', 1),
  pay: hw('v3_04', 'pay'),
  least: hw('v3_04', 'least'),
  yearly2: hw('v3_04', 'yearly', 2),
  divided: hw('v3_04', 'divided'),
  point: hw('v3_04', 'point'),
  three: hw('v3_04', 'three'),
  or: hw('v3_04', 'or'),
  monthly: hw('v3_04', 'monthly'),
  rent3: hw('v3_04', 'rent', 3),
  times1: hw('v3_04', 'times'),
  forty1: hw('v3_04', 'forty'),
  // B: Dallas (v3_33)
  dallas: hw('v3_33', 'dallas', 1),
  rent: hw('v3_33', 'rent', 1),
  thousand1: hw('v3_33', 'thousand', 1),
  dollars1: hw('v3_33', 'dollars', 1),
  times2: hw('v3_33', 'times', 1),
  forty2: hw('v3_33', 'forty', 2),
  sixty: hw('v3_33', 'sixty', 1),
  dollars2: hw('v3_33', 'dollars', 2),
  typical: hw('v3_33', 'typical'),
  fifty: hw('v3_33', 'fifty'),
  dollars3: hw('v3_33', 'dollars', 3),
  yearlyRent: hw('v3_33', 'yearly'),
  twenty1: hw('v3_33', 'twenty', 1),
  dollars4: hw('v3_33', 'dollars', 4),
  which: hw('v3_33', 'which'),
  percent3: hw('v3_33', 'percent'),
  times3: hw('v3_33', 'times', 2),
  sixty5: hw('v3_33', 'sixty', 3),
  and: hw('v3_33', 'and'),
  twenty9: hw('v3_33', 'twenty', 3),
  may: hw('v3_33', 'me', 2), // "May" was heard as "me" (the first "me" is "Let me do it once", cut away)
  that: hw('v3_33', 'that', 2),
  day: hw('v3_33', 'day'),
  earned: hw('v3_33', 'earned'),
  year: hw('v3_33', 'year'),
  rentEnd: hw('v3_33', 'rent', 3),
  now: hw('v3_33', 'now'),
  yours: hw('v3_33', 'yours'),
  // E: the comment prompt (v3_35)
  comment: hw('v3_35', 'comment'),
  city: hw('v3_35', 'city'),
  rentE1: hw('v3_35', 'rent', 1),
  work: hw('v3_35', 'work'),
  rentE2: hw('v3_35', 'rent', 2),
  freedom: hw('v3_35', 'freedom'),
  dayE: hw('v3_35', 'day'),
};
export const EXIT = 10; // design frames (MOTION.exitFrames)

// scene windows (design frames on the Short's timeline)
export const A_END = cut.placed[0].end * 30;
export const B_START = cut.placed[1].start * 30;
export const E_START = cut.placed[2].start * 30;
export const S4_START = S5_VOICE_FRAMES - 180; // "Comment your city + your rent": the final 6 s of the voice part
export const SC1A_EXIT = T.under - 20; // the rule card leaves before "thirty"; the bar scene starts when it is gone
export const SC1B_START = SC1A_EXIT + EXIT;
export const SC1B_EXIT = cut.fLocal('v3_04', 10.9); // inside the silence 10.98-11.51, before "or"
export const SC1C_START = SC1B_EXIT + EXIT;
export const SC1C_EXIT = A_END + 2;
export const SC2_START = SC1C_EXIT + EXIT;
export const SC2_EXIT = T.times3 - 12;
export const SC3_START = SC2_EXIT + EXIT;
export const SC3_EXIT = S4_START - EXIT;
export const FLIP_AT = T.may - 6; // the page flips as "May" is spoken
