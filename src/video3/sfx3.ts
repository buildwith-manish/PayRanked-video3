/**
 * Video 3 sound design, same language as src/video2/sfx2.ts (hit_big only on reveals, hit_med every rank slam, whoosh_m at every
 * scene whip, chip / pop for things appearing, tick for counting; everything but hero is quiet and ducked under the voice).
 * Files are the ones in public/sfx (names from src/audio/cues). Cue frames are design frames (30 fps) from the START OF THE
 * PART; add partStartFrame(n) for the master timeline. Beat times come from cue() in the scene files, never typed here.
 * The audio mix is NOT wired to this yet.
 */
import {Cue} from '../audio/cues';
import {localStart, partStartFrame} from './layout3';
import {CHAPTERS, CHAPTER_SFX_GAIN, CHAPTER_TITLE_LAND, chapterStartFrame} from './chapters';
import {coldOpenCues} from './parts/p1/ColdOpen';
import {ruleP1Cues} from './parts/p1/Rule';
import {thingsCues} from './parts/p1/Things';
import {chicagoCues} from './parts/p2/Chicago';
import {philadelphiaCues} from './parts/p2/Philadelphia';
import {houstonCues} from './parts/p2/Houston';
import {washingtonCues} from './parts/p3/Washington';
import {newYorkCues} from './parts/p3/NewYork';
import {interruptionCues} from './parts/p4/Interruption';
import {view1Cues} from './parts/p4/View1';
import {view2Cues} from './parts/p4/View2';
import {view3Cues} from './parts/p4/View3';
import {view4Cues} from './parts/p4/View4';
import {closingCues} from './parts/p4/Closing';
import {scoreboardCues} from './parts/p5/Scoreboard';
import {dallasCues} from './parts/p5/Dallas';
import {atlantaCues} from './parts/p5/Atlanta';
import {orderCues} from './parts/p6/Order';
import {flipCues} from './parts/p6/Flip';
import {closeCues} from './parts/p6/Close';
import {phoenixCues} from './parts/p7/Phoenix';
import {losAngelesCues} from './parts/p7/LosAngeles';
import {miamiOpenCues} from './parts/p8/MiamiOpen';
import {miamiRentCues} from './parts/p8/MiamiRent';
import {miamiHourlyCues} from './parts/p8/MiamiHourly';
import {whatItTakesCues} from './parts/p8/MiamiWhatItTakes';
import {recapCues} from './parts/p9/Recap';
import {splitRentCues} from './parts/p9/SplitRent';
import {ruleCues} from './parts/p9/Rule';
import {workedCues} from './parts/p9/Worked';
import {adviceCues} from './parts/p9/Advice';
import {endCardCues} from './parts/p9/EndCard';

/** Part 1 (clips v3_01 to v3_05): the cold open's own cues, Rule, Things, and a whoosh at the two cuts Part1's BoundaryKick adds (v3_04, v3_05). */
const boundaryCues1: Cue[] = ['v3_04', 'v3_05'].map((id) => ({sfx: 'whoosh_m', at: localStart(id), gain: 0.3}));
export const part1Cues: Cue[] = [...coldOpenCues, ...ruleP1Cues, ...thingsCues, ...boundaryCues1].sort((a, b) => a.at - b.at);
export const HERO_BEATS_P1: number[] = part1Cues.filter((c) => c.hero).map((c) => c.at);

/** The whip into each scene of part 2: one whoosh at the scene's first frame. */
const whips: Cue[] = ['v3_06', 'v3_08', 'v3_09'].map((id) => ({sfx: 'whoosh_m', at: localStart(id), gain: 0.45}));

/** Part 2 cue list (Chicago, Philadelphia, Houston), sorted, part-relative. */
export const part2Cues: Cue[] = [...whips, ...chicagoCues, ...philadelphiaCues, ...houstonCues].sort((a, b) => a.at - b.at);

/** Part-relative frames where the music dips (hero hits). */
export const HERO_BEATS_P2: number[] = part2Cues.filter((c) => c.hero).map((c) => c.at);

/** The whip into each scene of part 3: one whoosh at the scene's first frame. New York has no whip out (held frame into part 4). */
const whips3: Cue[] = ['v3_10', 'v3_11'].map((id) => ({sfx: 'whoosh_m', at: localStart(id), gain: 0.45}));

/** Part 3 cue list (Washington, New York), sorted, part-relative. */
export const part3Cues: Cue[] = [...whips3, ...washingtonCues, ...newYorkCues].sort((a, b) => a.at - b.at);

/** Part-relative frames where the music dips (hero hits). */
export const HERO_BEATS_P3: number[] = part3Cues.filter((c) => c.hero).map((c) => c.at);

/**
 * Part 4 cue list (Interruption, Views 1 to 4, Closing), sorted, part-relative. No separate whip list: each view's own cues already
 * carry its whoosh (at its first spoken beat) and the counter sounds, and Interruption and Closing have no whip.
 */
export const part4Cues: Cue[] = [...interruptionCues, ...view1Cues, ...view2Cues, ...view3Cues, ...view4Cues, ...closingCues].sort((a, b) => a.at - b.at);

/** Part-relative frames where the music dips (hero hits). */
export const HERO_BEATS_P4: number[] = part4Cues.filter((c) => c.hero).map((c) => c.at);

/** Part 5 cue list (Scoreboard, Dallas, Atlanta), sorted, part-relative. Each scene's cues already carry its whoosh. */
export const part5Cues: Cue[] = [...scoreboardCues, ...dallasCues, ...atlantaCues].sort((a, b) => a.at - b.at);

/** Part-relative frames where the music dips (hero hits). */
export const HERO_BEATS_P5: number[] = part5Cues.filter((c) => c.hero).map((c) => c.at);

/** Part 6 cue list (Order, Flip, Close), sorted, part-relative. */
export const part6Cues: Cue[] = [...orderCues, ...flipCues, ...closeCues].sort((a, b) => a.at - b.at);

/** Part-relative frames where the music dips (hero hits). */
export const HERO_BEATS_P6: number[] = part6Cues.filter((c) => c.hero).map((c) => c.at);

/** Part 7 cue list (Phoenix, Los Angeles), sorted, part-relative. */
export const part7Cues: Cue[] = [...phoenixCues, ...losAngelesCues].sort((a, b) => a.at - b.at);

/** Part-relative frames where the music dips (hero hits). */
export const HERO_BEATS_P7: number[] = part7Cues.filter((c) => c.hero).map((c) => c.at);

/** The kick at each of Part 8's three clip boundaries (Part8.tsx BoundaryKick): one whoosh on the first frame of v3_27, v3_28, v3_29. */
const boundaryCues: Cue[] = ['v3_27', 'v3_28', 'v3_29'].map((id) => ({sfx: 'whoosh_m', at: localStart(id), gain: 0.3}));

/** Part 8 cue list (MiamiOpen, MiamiRent, MiamiHourly, MiamiWhatItTakes + boundary whooshes), sorted, part-relative. */
export const part8Cues: Cue[] = [...miamiOpenCues, ...miamiRentCues, ...miamiHourlyCues, ...whatItTakesCues, ...boundaryCues].sort((a, b) => a.at - b.at);

/** Part-relative frames where the music dips (hero hits). */
export const HERO_BEATS_P8: number[] = part8Cues.filter((c) => c.hero).map((c) => c.at);

/** Part 9 (clips v3_30 to v3_35). Recap enters with the whip (whoosh at the part start); a whoosh at each of the five cuts (Part9's BoundaryKick). */
const whip9: Cue[] = [{sfx: 'whoosh_m', at: 0, gain: 0.3}];
const boundaryCues9: Cue[] = ['v3_31', 'v3_32', 'v3_33', 'v3_34', 'v3_35'].map((id) => ({sfx: 'whoosh_m', at: localStart(id), gain: 0.3}));
export const part9Cues: Cue[] = [...whip9, ...recapCues, ...splitRentCues, ...ruleCues, ...workedCues, ...adviceCues, ...endCardCues, ...boundaryCues9].sort((a, b) => a.at - b.at);
/** Hero beats of Part 9 (music dips here, duck.ts). */
export const HERO_BEATS_P9: number[] = part9Cues.filter((c) => c.hero).map((c) => c.at);

/**
 * Every part's cue list on the MASTER timeline (design frames from frame 0 of V3-Full = start of voiceover.wav):
 * part-relative `at` + partStartFrame(n). Used by Video3Audio and duck3.
 */
const PART_CUES: Cue[][] = [part1Cues, part2Cues, part3Cues, part4Cues, part5Cues, part6Cues, part7Cues, part8Cues, part9Cues];
/**
 * Chapter overlay (Chapters.tsx), already on the MASTER timeline: a soft whoosh_m at the sweep start and a chip_0 when the title lands.
 * Quiet (0.25), not hero, so the voice ducks them like every other cue.
 */
export const chapterCues: Cue[] = CHAPTERS.flatMap((c) => {
  const s = chapterStartFrame(c);
  return [
    {sfx: 'whoosh_m', at: s, gain: CHAPTER_SFX_GAIN},
    {sfx: 'chip_0', at: s + CHAPTER_TITLE_LAND, gain: CHAPTER_SFX_GAIN},
  ] as Cue[];
});
export const VIDEO3_CUES: Cue[] = [
  ...PART_CUES.flatMap((cs, i) => cs.map((c) => ({...c, at: c.at + partStartFrame(i + 1)}))),
  ...chapterCues,
].sort((a, b) => a.at - b.at);
/** Master-timeline frames of the hero hits (the music dips here). */
export const HERO_BEATS_V3: number[] = VIDEO3_CUES.filter((c) => c.hero).map((c) => c.at);
