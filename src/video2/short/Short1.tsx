/**
 * Short 1 of Video 2: a native 1080x1920 composition (nothing here is the landscape video cropped or zoomed).
 *   silent hook  ->  cold open (vertical redesign of Video 2's first shot, with the long video's voice-over, music and sound cues)  ->  4 s end card.
 * The frame (hook, voice, cues, music, end card) is ShortShell; the cold open's own clock starts after the hook.
 */
import React from 'react';
import {coldBeats} from '../beats';
import {ColdOpenVertical} from './ColdOpenVertical';
import {ShortHook} from './ShortHook';
import {ShortShell, shortTotal} from './ShortShell';
import {ROLE} from '../system';
import {C} from '../../theme';
import {byRank} from '../layout';
import {loopOf, planFor, sceneFrames} from './plan';
import {Captions} from './Captions';
import type {CtaVariant} from './EndCard';

const cold = () => coldBeats().g; // the first group of the long video: from 0 (862 design frames, 28.7 s, with "Let's start at the bottom.")
const PLAN = planFor(1);
/** The Short stops where the voice finishes "...stops winning once I add one more number." (end of the fourth clip): the last clip and its title stay in the long video. */
export const SHORT1_COLD_FRAMES = sceneFrames(PLAN);
export const SHORT1_FRAMES = shortTotal(SHORT1_COLD_FRAMES, loopOf(PLAN).frames); // design frames

export const Short1: React.FC<{cta?: CtaVariant}> = ({cta = 'youtube'}) => {
  const g = cold();
  // the numbers come from metros.json: the best and the worst buying power of the ten
  const gap = byRank(1).buyingPower50k - byRank(10).buyingPower50k;
  const hook = <ShortHook top={785} lines={[{text: 'Same $50,000 salary. Two cities.', size: 34, color: C.muted, caps: true}, {text: '{n} apart', size: 100, color: ROLE.loss, count: {from: 0, to: gap}, hot: true}]} />;
  return (
    <ShortShell name="Short 1 cold open" from={g.from} frames={SHORT1_COLD_FRAMES} cta={cta} mood={0} grid={0.35} glowY={900} hook={hook} loop={loopOf(PLAN)}>
      <ColdOpenVertical />
      {/* under the two cards: the voice-over as captions */}
      <Captions shots={g.shots} from={g.from} y={1490} />
    </ShortShell>
  );
};
