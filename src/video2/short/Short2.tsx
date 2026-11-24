/**
 * Short 2 of Video 2: native 1080x1920. Silent hook -> the method (vertical redesign of Video 2's second shot, with the long video's
 * voice-over, music and sound cues) -> 4 s end card. The frame is ShortShell; the method's own clock starts after the hook.
 */
import React from 'react';
import {methodBeats} from '../beats';
import {MethodVertical, SHORT2_COLD_FRAMES} from './MethodVertical';
import {ShortHook} from './ShortHook';
import {ShortShell, shortTotal} from './ShortShell';
import {ROLE} from '../system';
import {C} from '../../theme';
import {loopOf, planFor} from './plan';
import type {CtaVariant} from './EndCard';

const PLAN = planFor(2);
export const SHORT2_FRAMES = shortTotal(SHORT2_COLD_FRAMES, loopOf(PLAN).frames); // design frames

export const Short2: React.FC<{cta?: CtaVariant}> = ({cta = 'youtube'}) => {
  const from = methodBeats().g.from; // where the method starts in the long video (design frames)
  const hook = <ShortHook top={790} lines={[{text: 'A $50,000 salary', size: 52, color: C.text}, {text: "isn't worth $50,000", size: 78, color: ROLE.rent, hot: true}]} />;
  return (
    <ShortShell name="Short 2 method" from={from} frames={SHORT2_COLD_FRAMES} cta={cta} mood={0.02} grid={1} glowY={1100} hook={hook} loop={loopOf(PLAN)}>
      <MethodVertical />
    </ShortShell>
  );
};
