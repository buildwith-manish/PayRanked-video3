/**
 * The ten cities in video 2's buying-power order (videoTwoBuyingPowerRank, 1 = best), as a centred list of chips.
 * Shared by the last frame of Atlanta (Part 5, held) and the first frame of Part 6 (Order.tsx, which draws the same kicker and the
 * same FlipChip at the same positions), so the cut between them is invisible. Chip look and geometry live in RankFlip.tsx.
 * iOS step 6: the entrance runs on EASE3.enter (ios5 ramp); the settled frame (the one Part 6 opens on) is unchanged, and so is the kicker.
 * `at` = design frame the first chip enters; `span` = design frames over which the ten chips stagger (0: all at once);
 * `settled` = no entrance at all.
 */
import React from 'react';
import {useDesignFrame} from '../../../clock';
import {CHIP, FlipChip} from '../../components/RankFlip';
import {metros} from '../../data';
import {FONT, MOTION, ROLE3, SAFE, TYPE} from '../../system3';
import {ramp} from './ios5';

export const OLD_ORDER = [...metros].sort((a, z) => a.videoTwoBuyingPowerRank - z.videoTwoBuyingPowerRank);
export const OLD_ORDER_CHIP = CHIP;

export const oldOrderAt = (i: number, at: number, span: number): number => at + (span * i) / (OLD_ORDER.length - 1);

/** "Video 2: buying power" kicker, top left. */
export const OldOrderKicker: React.FC<{opacity?: number}> = ({opacity = 1}) => (
  <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top + 20, fontFamily: FONT.text, fontSize: TYPE.caption, fontWeight: 700, letterSpacing: 3, color: ROLE3.need, textTransform: 'uppercase', opacity}}>
    Video 2: buying power
  </div>
);

export const OldOrderList: React.FC<{at?: number; span?: number; settled?: boolean}> = ({at = 0, span = 0, settled = false}) => {
  const f = useDesignFrame();
  const kick = settled ? 1 : ramp(f, at);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <OldOrderKicker opacity={kick} />
      {OLD_ORDER.map((m, i) => {
        const k = settled ? 1 : ramp(f, oldOrderAt(i, at, span), MOTION.enterFrames);
        return <FlipChip key={m.name} rank={m.videoTwoBuyingPowerRank} name={m.name} y={CHIP.top + i * CHIP.rowH} opacity={k} ty={(1 - k) * 14} />;
      })}
    </div>
  );
};
