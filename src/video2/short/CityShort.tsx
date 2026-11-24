import React from 'react';
import {cityBeats} from '../beats';
import {CityVertical} from './CityVertical';
import {ShortShell, shortTotal} from './ShortShell';
import {loopOf, planForRank, sceneFrames} from './plan';
import type {CtaVariant} from './EndCard';
import {ShortHook} from './ShortHook';
import {ROLE} from '../system';
import {C} from '../../theme';
import {byRank} from '../layout';
import {safeName} from './safeName';

/** Silent hook + the city scene (cut where plan.json says) + the open-loop text + the 4 s end card, design frames. */
export const cityShortFrames = (rank: number) => {
  const p = planForRank(rank);
  return shortTotal(sceneFrames(p), loopOf(p).frames);
};

/** Short for one countdown city (rank 10 .. 1): native 1080x1920, the long video's voice, music and cues for that city. */
export const CityShort: React.FC<{rank: number; cta?: CtaVariant}> = ({rank, cta = 'youtube'}) => {
  const g = cityBeats(rank).g;
  const p = planForRank(rank);
  const frames = sceneFrames(p); // the scene as cut: it ends before the clip that would give away a secret city
  const m = byRank(rank);
  const good = m.buyingPower50k >= 50000;
  // the claim is the city's own result: what $50,000 really buys there, counting down (or up) from $50,000; it sits above the coin stack
  const hook = (
    <ShortHook
      top={750}
      lines={[
        {text: `#${rank} of 10 · ${safeName(m)}`, size: 34, color: C.muted, caps: true},
        {text: '{n}', size: 124, color: good ? ROLE.buying : ROLE.loss, count: {from: 50000, to: m.buyingPower50k}, hot: true},
        {text: 'is what $50,000 really buys here', size: 40, color: C.text},
      ]}
    />
  );
  return (
    <ShortShell name={`Short city #${rank}`} from={g.from} frames={frames} cta={cta} mood={0.12 + ((10 - rank) / 9) * 0.5} glowY={700} hook={hook} loop={loopOf(p)}>
      <CityVertical rank={rank} frames={frames} />
    </ShortShell>
  );
};
