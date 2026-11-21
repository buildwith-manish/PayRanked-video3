/**
 * Part 6 motion helpers (iOS migration, step 10). Local copies of the p4 `ramp` / `Presence` on EASE3 so p4 and p5 stay untouched.
 * All frames are DESIGN frames in the caller's timeline. Same start and end frames as the code they replace: only the curve changes.
 *   in: EASE3.enter for opacity, EASE3.settle (spring, OVERSHOOT) for the translate / scale;   out: EASE3.exit.
 */
import React from 'react';
import {useDesignFrame} from '../../../clock';
import {EASE3, MOTION} from '../../system3';

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 0 -> 1 over `dur` design frames from `at`, through an EASE3 curve (default: the iOS enter curve). */
export const ramp = (f: number, at: number, dur: number = MOTION.enterFrames, ease: (t: number) => number = EASE3.enter): number =>
  ease(clamp01((f - at) / dur));

/**
 * Fade + small rise (+ optional scale) in at `at`; optional fade out at `outAt`.
 * `keep` renders the slot at opacity 0 instead of nothing, so a glass card around it does not change size when the slot fills.
 */
export const Presence: React.FC<{
  at: number;
  outAt?: number;
  dy?: number;
  scaleFrom?: number;
  keep?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({at, outAt, dy = 14, scaleFrom = 1, keep = false, style, children}) => {
  const f = useDesignFrame();
  const inP = ramp(f, at);
  const rise = ramp(f, at, MOTION.enterFrames, EASE3.settle);
  const outP = outAt === undefined ? 0 : ramp(f, outAt, MOTION.exitFrames, EASE3.exit);
  const o = inP * (1 - outP);
  if (o <= 0 && !keep) return null;
  return <div style={{opacity: o, transform: `translateY(${(1 - rise) * dy}px) scale(${scaleFrom + (1 - scaleFrom) * rise})`, ...style}}>{children}</div>;
};
