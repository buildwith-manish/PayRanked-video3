/**
 * Part 5 motion helpers (iOS migration, step 6). Local copies of the p4 `ramp` / `Presence` that run on EASE3 instead of the old
 * cubic-out, so p4 (Part 4) stays untouched. Same signatures, same start and end frames: only the curve inside the move changes.
 * All frames are DESIGN frames in the caller's timeline.
 *   in: EASE3.enter for opacity, EASE3.settle (spring, OVERSHOOT) for the small translate;   out: EASE3.exit.
 */
import React from 'react';
import {useDesignFrame} from '../../../clock';
import {EASE3, MOTION} from '../../system3';

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 0 -> 1 over `dur` design frames from `at`, through an EASE3 curve (default: the iOS enter curve). */
export const ramp = (f: number, at: number, dur: number = MOTION.enterFrames, ease: (t: number) => number = EASE3.enter): number =>
  ease(clamp01((f - at) / dur));

/** Fade + small rise in at `at` (opacity on enter, rise on the settle spring); optional fade out at `outAt` on the exit curve. Renders nothing at 0. */
export const Presence: React.FC<{at: number; outAt?: number; dy?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({
  at,
  outAt,
  dy = 14,
  style,
  children,
}) => {
  const f = useDesignFrame();
  const inP = ramp(f, at);
  const rise = ramp(f, at, MOTION.enterFrames, EASE3.settle);
  const outP = outAt === undefined ? 0 : ramp(f, outAt, MOTION.exitFrames, EASE3.exit);
  const o = inP * (1 - outP);
  if (o <= 0) return null;
  return <div style={{opacity: o, transform: `translateY(${(1 - rise) * dy}px)`, ...style}}>{children}</div>;
};
