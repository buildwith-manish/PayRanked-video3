/**
 * Part 7 motion + material helpers (iOS migration, step 11). Local, so p4 / p5 / p6 helpers stay untouched.
 * All frames are DESIGN frames in the caller's timeline. Same start and end frames as the code they replace: only the curve changes.
 *   in: EASE3.enter for opacity, EASE3.settle (spring, OVERSHOOT) for translate / scale;   out: EASE3.exit.
 */
import React from 'react';
import {useDesignFrame} from '../../../clock';
import {EASE3, MOTION, RADIUS3, glassStyle3} from '../../system3';
import type {Radius3, ShadowLevel3} from '../../system3';

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 0 -> 1 over `dur` design frames from `at`, through an EASE3 curve (default: the iOS enter curve). */
export const ramp = (f: number, at: number, dur: number = MOTION.enterFrames, ease: (t: number) => number = EASE3.enter): number =>
  ease(clamp01((f - at) / dur));

/** Fade + small rise (+ optional scale) in at `at`; optional fade out at `outAt`. `keep` renders the slot at opacity 0 instead of nothing (stable layout). */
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
  const tf = dy === 0 && scaleFrom === 1 ? undefined : `translateY(${(1 - rise) * dy}px) scale(${scaleFrom + (1 - scaleFrom) * rise})`;
  return <div style={{opacity: o, transform: tf, ...style}}>{children}</div>;
};

/**
 * A glass plate BEHIND a shared component (GapBar, FreedomCalendar: not editable from Part 7). The wrapper has exactly the size of its children;
 * the plate is drawn `padX` / `padY` px outside, behind them, and arrives from `at` (opacity EASE3.enter, scale 0.97 to 1 + rise on the settle spring);
 * it leaves on EASE3.exit from `outAt`.
 */
export const GlassPlate: React.FC<{
  at: number;
  outAt?: number;
  padX?: number;
  padY?: number;
  level?: ShadowLevel3;
  radius?: Radius3 | number;
  accent?: string;
  children: React.ReactNode;
}> = ({at, outAt, padX = 48, padY = 32, level = 2, radius = 'card', accent, children}) => {
  const f = useDesignFrame();
  const inP = ramp(f, at);
  const settle = ramp(f, at, MOTION.enterFrames, EASE3.settle);
  const outP = outAt === undefined ? 0 : ramp(f, outAt, MOTION.exitFrames, EASE3.exit);
  const o = inP * (1 - outP);
  return (
    <div style={{position: 'relative', isolation: 'isolate'}}>
      {o > 0 && (
        <div
          style={{
            position: 'absolute',
            left: -padX,
            right: -padX,
            top: -padY,
            bottom: -padY,
            zIndex: -1,
            opacity: o,
            transform: `translateY(${(1 - settle) * 20}px) scale(${0.97 + 0.03 * settle})`,
            ...glassStyle3({level, radius, accent}),
          }}
        />
      )}
      {children}
    </div>
  );
};

/** Round corners for pills (squircle on a full-round end draws a squarish shape; see the Part 1 note). */
export const PILL: React.CSSProperties = {borderRadius: RADIUS3.pill, ...({cornerShape: 'round'} as React.CSSProperties)};
