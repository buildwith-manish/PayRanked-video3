/**
 * Video 3 chapters: ONE list, used by the overlay (Chapters.tsx), the SFX cues (sfx3.ts) and docs/youtube-chapters.txt
 * (scripts/build_v3_chapters_txt.ts). The chapters add no frame to the video: they are drawn on top of the live scenes.
 *
 * Every start frame is DERIVED from layout3 (partStartFrame + localStart + cueFrame), never typed. A chapter lands on the start
 * of its part, or, when `cue` is given, on a spoken word in the FIRST clip of that part (`cue.word` must be a 'word' or 'prefix'
 * match; a 'chars' position estimate is rejected at import time).
 *
 * Units: design frames (30 fps) on the MASTER timeline (frame 0 = start of the voiceover = start of V3-Full).
 */
import {DESIGN_FPS} from '../clock';
import {clipPartOf, cueFrame, cueSource, localStart, part, partStartFrame} from './layout3';
import {MOTION3} from './system3';

export interface Chapter {
  /** 1-based chapter number (also the number printed in the tag) */
  n: number;
  title: string;
  /** the part this chapter starts at */
  part: number;
  /** optional: land on a spoken word in the part's first clip instead of the part start */
  cue?: {clip: string; word: string; nth?: number};
}

export const CHAPTERS: readonly Chapter[] = [
  {n: 1, title: 'The rule', part: 1, cue: {clip: 'v3_04', word: 'rule'}},                       // "Here is the rule." (the cold open v3_01 to v3_03 comes before it)
  {n: 2, title: 'The first five cities', part: 2, cue: {clip: 'v3_06', word: 'number'}},          // "Number ten. Chicago."
  {n: 3, title: 'Four ways to fix it', part: 4, cue: {clip: 'v3_12', word: 'wage'}},              // "... One wage against ...": the interruption's dark cut fades out here, so the title is not on the glitch
  {n: 4, title: 'The next five', part: 5, cue: {clip: 'v3_18', word: 'next'}},                    // "The next five are worse."
  {n: 5, title: 'Number one: Miami', part: 8, cue: {clip: 'v3_26', word: 'number'}},              // "Number one. Miami."
  {n: 6, title: 'What to do about it', part: 9},
];

/**
 * YouTube only (docs/youtube-chapters.txt): YouTube ignores the list unless the first chapter is 0:00, and chapter 1 starts at the rule
 * (v3_04), after the cold open. This line covers the cold open; it is NOT drawn in the video (no overlay, no notch, no SFX).
 */
export const YOUTUBE_INTRO = 'The hook';

/** Gain of both chapter cues (whoosh_m at the sweep start, chip_0 when the title lands). One number to tune by ear; they stay non-hero. */
export const CHAPTER_SFX_GAIN = 0.25;

/** Overlay timing, design frames from the chapter start. Everything is gone at `total`. */
export const CHAPTER_TIMING = {
  total: Math.round(2 * DESIGN_FPS),      // the whole overlay: 2 s
  sweep: MOTION3.enterFrames,             // the amber line crosses the frame (EASE3.enter)
  lineOut: MOTION3.exitFrames,            // then fades out (EASE3.exit)
  tagAt: 2,                               // "CHAPTER 02 OF 06" starts rising
  tagDur: 18,
  titleAt: 6,                             // title starts rising behind its mask line
  titleDur: 20,
} as const;

/** Frame (from the chapter start) on which the title has landed: the chip_0 cue goes here. */
export const CHAPTER_TITLE_LAND = CHAPTER_TIMING.titleAt + CHAPTER_TIMING.titleDur;

/** Master-timeline design frame at which the chapter's sweep starts. */
export const chapterStartFrame = (c: Chapter): number => {
  const base = partStartFrame(c.part);
  if (!c.cue) return base;
  const {clip, word, nth = 1} = c.cue;
  if (clipPartOf(clip).n !== c.part) throw new Error(`chapters: clip ${clip} is not in part ${c.part}`);
  if (cueSource(clip, word, nth) === 'chars') throw new Error(`chapters: cue "${word}" in ${clip} is a chars estimate; pick a word that was heard`);
  return base + localStart(clip) + cueFrame(clip, word, nth);
};
/** Same, in seconds on the voiceover. */
export const chapterStartS = (c: Chapter): number => chapterStartFrame(c) / DESIGN_FPS;

/** Start frame of every chapter (master timeline), in CHAPTERS order. */
export const CHAPTER_STARTS: readonly number[] = CHAPTERS.map(chapterStartFrame);

/** Design frames the part is long, for the "inside its part" checks. */
export const chapterPartEnd = (c: Chapter): number => part(c.part).endFrame;
