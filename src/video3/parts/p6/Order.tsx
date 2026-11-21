/**
 * Clip v3_21: "In the last video we ranked these ten cities by what a dollar buys. Houston came first. Atlanta came second.
 * Chicago was only sixth."
 * The ten chips in video 2's buying-power order (rank numbers from data.ts videoTwoBuyingPowerRank). FRAME 0 IS PART 5's LAST FRAME:
 * the same kicker and the same FlipChip positions as OldOrderList (shared with Atlanta's held frame), at rest, no camera drift
 * (Atlanta draws its list outside Shot3 for the same reason), and no entrance. Part 6 must open with this scene.
 * Beats (all cue() on v3_21):
 *   1 rank..buys    a soft scanner wave runs down the ten chips, top to bottom (the list is "what a dollar buys")
 *   2 houston       Houston lit with the side label "came first" (ordinal from its rank)
 *   3 atlanta       Houston off, Atlanta lit, "came second"
 *   4 chicago       Atlanta off, Chicago lit, "only sixth"; its light fades just after "six" so the LAST frame is the plain list again
 *                   (the flip scene in v3_22 starts from the plain list)
 * Not rendered. The wave strength and the label positions are estimates.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {Emphasis, RankFlip, RANK_UP} from '../../components/RankFlip';
import {byName, metros} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {MOTION, ROLE3} from '../../system3';
import {OldOrderKicker, OLD_ORDER} from '../p5/OldOrderList';

const ID = 'v3_21';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const orderBeats = {
  rank: w('rank'),
  buys: w('buys'),
  houston: w('houston'),
  atlanta: w('atlanta'),
  chicago: w('chicago'),
  sixth: w('sixth'),
} as const;
const b = orderBeats;

export const ORDER_FRAMES = localEnd(ID) - localStart(ID);

const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'] as const;
const names = OLD_ORDER.map((m) => m.name);
const fromRanks = Object.fromEntries(metros.map((m) => [m.name, m.videoTwoBuyingPowerRank]));
const houston = byName['Houston'];
const atlanta = byName['Atlanta'];
const chicago = byName['Chicago'];

const WAVE_IN = 8;
const WAVE_OUT = 12;
const waveAt = (i: number) => b.rank + ((b.buys - b.rank) * i) / (OLD_ORDER.length - 1);
const fadeAt = b.sixth + MOTION.stagger; // Chicago's light starts to fade just after "sixth"

const emphasis: Record<string, Emphasis[]> = {};
OLD_ORDER.forEach((m, i) => {
  emphasis[m.name] = [{at: waveAt(i), outAt: waveAt(i) + WAVE_IN, inFrames: WAVE_IN, outFrames: WAVE_OUT, color: ROLE3.need, peak: 0.55}];
});
emphasis[houston.name].push({at: b.houston, outAt: b.atlanta, color: RANK_UP, label: `came ${ORD[houston.videoTwoBuyingPowerRank]}`});
emphasis[atlanta.name].push({at: b.atlanta, outAt: b.chicago, color: RANK_UP, label: `came ${ORD[atlanta.videoTwoBuyingPowerRank]}`});
emphasis[chicago.name].push({at: b.chicago, outAt: fadeAt, color: ROLE3.need, label: `only ${ORD[chicago.videoTwoBuyingPowerRank]}`, outFrames: MOTION.exitFrames});

export const Order: React.FC = () => (
  <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
    <div style={{position: 'absolute', inset: 0}}>
      <OldOrderKicker />
      <RankFlip from={names} to={names} fromRanks={fromRanks} toRanks={fromRanks} emphasis={emphasis} />
    </div>
  </Sequence>
);

/* SFX cues: design frames from the START OF THE PART (localStart + beat). */
const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.4, hero = false) => out.push({sfx, at: o + at, gain, hero});
for (let i = 0; i < OLD_ORDER.length; i++) add(`tick_${i % 3}` as SfxName, waveAt(i), 0.16);
add('chip_0', b.houston, 0.4);
add('chip_1', b.atlanta, 0.4);
add('chip_0', b.chicago, 0.4);
export const orderCues: Cue[] = out.sort((a, c) => a.at - c.at);
