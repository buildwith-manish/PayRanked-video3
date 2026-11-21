/**
 * Part 9 motion + material helpers (iOS migration, step 13). Local, so the p4 .. p8 helpers stay untouched.
 * All frames are DESIGN frames in the caller's timeline. Same start and end frames as the code they replace: only the curve and the material change.
 *   action cards   fade on EASE3.enter, rise + scale on EASE3.settle (spring3 at OVERSHOOT), leave on EASE3.exit. Siblings already arrive on their own cue words
 *                  (that is the stagger); no delay was added.
 *   end card       calm: spring3 at damping 1 (critically damped, calmRamp from p4/ios4): never above 1, so nothing overshoots.
 */
import React from 'react';
import {useDesignFrame} from '../../../clock';
import {EASE3, MOTION, RADIUS3, glassStyle3} from '../../system3';
import type {Radius3, ShadowLevel3} from '../../system3';
import {calmRamp} from '../p4/ios4';

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export {calmRamp};

/** 0 -> 1 over `dur` design frames from `at`, through an EASE3 curve (default: the iOS enter curve). */
export const ramp = (f: number, at: number, dur: number = MOTION.enterFrames, ease: (t: number) => number = EASE3.enter): number =>
  ease(clamp01((f - at) / dur));

/** Round corners for pills and circles (a squircle on a full-round end draws a squarish shape). */
export const PILL: React.CSSProperties = {borderRadius: RADIUS3.pill, ...({cornerShape: 'round'} as React.CSSProperties)};

/** The soft contact shadow that replaces a text glow (design rules: no glow). */
export const TEXT_SHADOW = '0 10px 30px rgba(2,6,14,0.65)';

/**
 * A glass card that enters at `at` (fade on EASE3.enter, rise + scale on the spring, or on the calm no-overshoot spring when `calm`),
 * optionally leaves at `outAt` on EASE3.exit. position: relative unless `style` says otherwise (pass position: 'absolute' + left / top to place it).
 * `keep` draws it at opacity 0 before `at` (so its slot exists); otherwise it renders nothing until it starts.
 */
export const GlassCard: React.FC<{
  at: number;
  outAt?: number;
  dy?: number;
  scaleFrom?: number;
  calm?: boolean;
  keep?: boolean;
  dur?: number;
  level?: ShadowLevel3;
  radius?: Radius3 | number;
  round?: boolean;
  accent?: string;
  padding?: number | string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({at, outAt, dy = 24, scaleFrom = 0.96, calm = false, keep = false, dur = MOTION.enterFrames, level = 2, radius = 'card', round = false, accent, padding = 0, style, children}) => {
  const f = useDesignFrame();
  const inP = ramp(f, at, dur);
  const settle = calm ? calmRamp(f, at, dur) : ramp(f, at, dur, EASE3.settle);
  const outP = outAt === undefined ? 0 : ramp(f, outAt, MOTION.exitFrames, EASE3.exit);
  const o = inP * (1 - outP);
  if (o <= 0 && !keep) return null;
  const tf = `translateY(${(1 - settle) * dy}px) scale(${scaleFrom + (1 - scaleFrom) * settle})`;
  return (
    <div style={{position: 'relative', boxSizing: 'border-box', padding, opacity: o, transform: tf, ...glassStyle3({level, radius, accent}), ...(round ? PILL : null), ...style}}>
      {children}
    </div>
  );
};

/** Fade + small rise (+ optional scale) in at `at`; optional fade out at `outAt`. `calm` = no-overshoot spring. Renders nothing at 0 unless `keep`. */
export const Presence9: React.FC<{
  at: number;
  outAt?: number;
  dy?: number;
  scaleFrom?: number;
  dur?: number;
  calm?: boolean;
  keep?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({at, outAt, dy = 14, scaleFrom = 1, dur = MOTION.enterFrames, calm = false, keep = false, style, children}) => {
  const f = useDesignFrame();
  const inP = ramp(f, at, dur);
  const settle = calm ? calmRamp(f, at, dur) : ramp(f, at, dur, EASE3.settle);
  const outP = outAt === undefined ? 0 : ramp(f, outAt, MOTION.exitFrames, EASE3.exit);
  const o = inP * (1 - outP);
  if (o <= 0 && !keep) return null;
  const tf = dy === 0 && scaleFrom === 1 ? undefined : `translateY(${(1 - settle) * dy}px) scale(${scaleFrom + (1 - scaleFrom) * settle})`;
  return <div style={{opacity: o, transform: tf, ...style}}>{children}</div>;
};
