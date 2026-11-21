/**
 * Clip v3_22: "Set the rent against what people actually earn, and the order changes. Chicago climbs five places, to the best of the
 * ten. Atlanta falls five. Houston slips two. Only Los Angeles and Miami stay where they were, at the bottom."
 * The ten chips of Order.tsx re-sort by paycheck gap (newRankByGap) with RankFlip. FRAME 0 = Order's last frame (plain list in video 2's
 * order, same kicker, no camera). Order, ranks and deltas all come from data.ts (videoTwoBuyingPowerRank, newRankByGap, rankChange).
 * The permutation is told as four successive insert-moves (RankFlip `steps`), each starting on a spoken word:
 *   step 1 "climbs"   Chicago to the front, the chips above it make room
 *   step 2 "falls"    Atlanta to its final place
 *   step 3 "slips"    Houston to its final place
 *   step 4 "only"     the remaining cities settle (Los Angeles and Miami do not move)
 * Each chip's arrow (+5, -5, -2, ...) shows when that chip makes its LAST move; Los Angeles and Miami get a dash and a white highlight at
 * "stay". Beats: 1 "against".."changes": scanner wave down the list, kicker turns into "Rent against what people earn";
 * "best": Chicago pulses; the list does NOT fade: the final order stays up to the last frame of the clip (FLIP_HOLD_FRAMES) and Close wipes over it.
 * iOS look (step 10): the kicker swap runs on EASE3.enter (local ramp from p6/ios6), the headline is 36 px Inter. RankFlip and OldOrderKicker are shared and unchanged.
 * Not rendered. Overlaps between chips mid-step, the arrow position and the 36-frame move length are unchecked by eye.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {Emphasis, RANK_UP, RankFlip, rankFlipCues, stepDelays} from '../../components/RankFlip';
import {byName, facts, metros} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {FONT3, MOTION, ROLE3, SAFE, TRACK3, TYPE3, WEIGHT3} from '../../system3';
import {OldOrderKicker, OLD_ORDER} from '../p5/OldOrderList';
import {ramp} from './ios6';

const ID = 'v3_22';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const flipBeats = {
  against: w('against'),
  order: w('order'),
  changes: w('changes'),
  chicago: w('chicago'),
  climbs: w('climbs'),
  best: w('best'),
  atlanta: w('atlanta'),
  falls: w('falls'),
  houston: w('houston'),
  slips: w('slips'),
  only: w('only'),
  stay: w('stay'),
  bottom: w('bottom'),
} as const;
const b = flipBeats;

/** Each move takes 30 design frames (1 s): short enough that the final order is held for FLIP_HOLD_FRAMES before the cut into Close. */
export const FLIP_MOVE = 30;
const LATE_STAGGER = 3; // step 4 chips follow the leader 3 frames apart (the others use MOTION.stagger)

export const FLIP_FRAMES = localEnd(ID) - localStart(ID);

const from = OLD_ORDER.map((m) => m.name);
const to = [...metros].sort((a, z) => a.newRankByGap - z.newRankByGap).map((m) => m.name);
const fromRanks = Object.fromEntries(metros.map((m) => [m.name, m.videoTwoBuyingPowerRank]));
const toRanks = Object.fromEntries(metros.map((m) => [m.name, m.newRankByGap]));
const deltas = Object.fromEntries(metros.map((m) => [m.name, m.rankChange]));
const climber = byName[facts.biggestRankClimb];
const faller = byName[facts.biggestRankFall];
const slipper = byName['Houston'];
const stayers = facts.unchangedRankCities;

/** Move `name` to index `idx` of `order`, the others keep their relative order. */
const moveTo = (order: readonly string[], name: string, idx: number): string[] => {
  const rest = order.filter((n) => n !== name);
  rest.splice(idx, 0, name);
  return rest;
};
const o1 = moveTo(from, climber.name, climber.newRankByGap - 1);
const o2 = moveTo(o1, faller.name, faller.newRankByGap - 1);
const o3 = moveTo(o2, slipper.name, slipper.newRankByGap - 1);
const o4: string[] = to;
const leader4 = o3.find((n) => o4.indexOf(n) !== o3.indexOf(n)) ?? o3[0];
const steps = [
  {order: o1, at: b.climbs, delays: stepDelays(from, o1, climber.name)},
  {order: o2, at: b.falls, delays: stepDelays(o1, o2, faller.name)},
  {order: o3, at: b.slips, delays: stepDelays(o2, o3, slipper.name)},
  {order: o4, at: b.only, delays: stepDelays(o3, o4, leader4, LATE_STAGGER)},
];
/** last frame a chip finishes moving, and how long the final order then stays up (to the end of the clip) */
export const FLIP_LAST_LAND = Math.max(...to.map((n) => steps.reduce((m, st) => (st.order.indexOf(n) !== (steps[steps.indexOf(st) - 1]?.order ?? from).indexOf(n) ? st.at + (st.delays[n] ?? 0) + FLIP_MOVE : m), 0)));
export const FLIP_HOLD_FRAMES = FLIP_FRAMES - FLIP_LAST_LAND;

const arrowAt: Record<string, number> = Object.fromEntries(stayers.map((n) => [n, b.stay]));

const waveAt = (i: number) => b.against + ((b.changes - b.against) * i) / (from.length - 1);
const emphasis: Record<string, Emphasis[]> = {};
from.forEach((n, i) => (emphasis[n] = [{at: waveAt(i), outAt: waveAt(i) + 8, inFrames: 8, outFrames: 12, color: ROLE3.need, peak: 0.5}]));
emphasis[climber.name].push({at: b.best, outAt: b.best + MOTION.enterFrames, inFrames: 10, outFrames: 14, color: RANK_UP});
for (const n of stayers) emphasis[n].push({at: b.stay, color: '#E8EEF7', peak: 0.45, inFrames: 24}); // calm: slow, soft, no pulse

const Scene: React.FC = () => {
  const f = useDesignFrame();
  const swap = ramp(f, b.against, MOTION.enterFrames);
  // no fade-out: the final order stays fully on screen to the last frame; Close wipes over it
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <OldOrderKicker opacity={1 - swap} />
      <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top + 20, fontFamily: FONT3.label, fontSize: TYPE3.labelMin, fontWeight: WEIGHT3.support, letterSpacing: `${TRACK3.caps}em`, color: ROLE3.gap, textTransform: 'uppercase', opacity: swap}}>
        Rent against what people earn
      </div>
      <RankFlip from={from} to={to} fromRanks={fromRanks} toRanks={toRanks} steps={steps} moveDur={FLIP_MOVE} deltas={deltas} arrowAt={arrowAt} emphasis={emphasis} />
    </div>
  );
};

export const Flip: React.FC = () => (
  <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
    <Scene />
  </Sequence>
);

/* SFX cues: design frames from the START OF THE PART (localStart + beat). */
const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.4, hero = false) => out.push({sfx, at: o + at, gain, hero});
for (let i = 0; i < from.length; i++) add(`tick_${i % 3}` as SfxName, waveAt(i), 0.14);
add('whoosh_m', b.climbs, 0.45);
add('hit_big', b.climbs + FLIP_MOVE, 0.6, true); // Chicago lands on number one
add('whoosh_m', b.falls, 0.4);
add('hit_med', b.falls + FLIP_MOVE, 0.5);
add('whoosh_m', b.slips, 0.35);
add('hit_med', b.slips + FLIP_MOVE, 0.4);
for (const c of rankFlipCues(to, Object.fromEntries(steps[3].order.map((n) => [n, steps[3].at + (steps[3].delays[n] ?? 0)]).filter(([n]) => o3.indexOf(n as string) !== o4.indexOf(n as string))), FLIP_MOVE, {})) add(c.sfx, c.at, c.gain);
add('chip_0', b.stay, 0.4);
export const flipCues: Cue[] = out.sort((a, c) => a.at - c.at);
