/**
 * Part 4 motion + material helpers (iOS migration, step 9). Local, so p4/presence (imported by Parts 6 to 8 and the other p4 files) stays untouched.
 * All frames are DESIGN frames in the caller's timeline. Same start and end frames as the code they replace: only the curve changes.
 *   calm   spring3 at damping 1 (critically damped): no overshoot at all. Used for everything that settles after the glitch cut.
 *   spring EASE3.settle (spring3 at OVERSHOOT): the small iOS spring, for the four lens cards.
 *   opacity on EASE3.enter, leaves on EASE3.exit.
 */
import React from 'react';
import {useDesignFrame} from '../../../clock';
import {EASE3, MOTION, spring3} from '../../system3';

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Critically damped spring over exactly `dur` design frames (response 0.6 of the duration, as EASE3.settle): 0 at t = 0, exactly 1 at t = 1, never above 1. */
const calmEase = (t: number, dur: number): number => {
  const x = clamp01(t);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const opts = {response: (0.6 * dur) / 30, damping: 1};
  const rest = 1 - spring3(dur, 0, 1, opts); // what is left at t = 1, blended out with a smoothstep so the end frame is exact
  return Math.min(1, spring3(x * dur, 0, 1, opts) + rest * x * x * (3 - 2 * x));
};

/** 0 -> 1 over `dur` from `at` on the no-overshoot spring. */
export const calmRamp = (f: number, at: number, dur: number = MOTION.enterFrames): number => calmEase((f - at) / dur, dur);
/** 0 -> 1 over `dur` from `at` through any EASE3 curve (default: the iOS enter curve). */
export const ramp3 = (f: number, at: number, dur: number = MOTION.enterFrames, ease: (t: number) => number = EASE3.enter): number =>
  ease(clamp01((f - at) / dur));

/**
 * Fade + small rise (+ optional scale) in at `at`; optional fade out at `outAt` on EASE3.exit. Renders nothing at 0.
 * `spring` false (default) = the calm no-overshoot settle; true = EASE3.settle (spring, OVERSHOOT).
 */
export const Presence4: React.FC<{
  at: number;
  outAt?: number;
  dy?: number;
  scaleFrom?: number;
  spring?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({at, outAt, dy = 14, scaleFrom = 1, spring = false, style, children}) => {
  const f = useDesignFrame();
  const inP = ramp3(f, at);
  const settle = spring ? ramp3(f, at, MOTION.enterFrames, EASE3.settle) : calmRamp(f, at);
  const outP = outAt === undefined ? 0 : ramp3(f, outAt, MOTION.exitFrames, EASE3.exit);
  const o = inP * (1 - outP);
  if (o <= 0) return null;
  const s = scaleFrom + (1 - scaleFrom) * settle;
  return <div style={{opacity: o, transform: `translateY(${(1 - settle) * dy}px) scale(${s})`, ...style}}>{children}</div>;
};
