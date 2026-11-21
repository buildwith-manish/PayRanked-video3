/**
 * Part 3 motion + material helpers (iOS migration, step 8); same as p2/ios2.tsx, kept local so the parts stay independent. Local, so p4/presence and the shared components stay untouched.
 * All frames are DESIGN frames in the caller's timeline. Same start and end frames as the code they replace: only the curve changes.
 *   in: EASE3.enter for opacity, EASE3.settle (spring, OVERSHOOT) for the translate / scale;   out: EASE3.exit.
 */
import React from 'react';
import {useDesignFrame} from '../../../clock';
import {EASE3, MOTION, RADIUS3, glassStyle3} from '../../system3';
import type {Radius3, ShadowLevel3} from '../../system3';

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 0 -> 1 over `dur` design frames from `at`, through an EASE3 curve (default: the iOS enter curve). */
export const ramp = (f: number, at: number, dur: number = MOTION.enterFrames, ease: (t: number) => number = EASE3.enter): number =>
  ease(clamp01((f - at) / dur));

/** Fade + small rise in at `at` (opacity on enter, rise on the settle spring); optional fade out at `outAt` on the exit curve. Renders nothing at 0. */
export const Presence: React.FC<{at: number; outAt?: number; dy?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({at, outAt, dy = 14, style, children}) => {
  const f = useDesignFrame();
  const inP = ramp(f, at);
  const rise = ramp(f, at, MOTION.enterFrames, EASE3.settle);
  const outP = outAt === undefined ? 0 : ramp(f, outAt, MOTION.exitFrames, EASE3.exit);
  const o = inP * (1 - outP);
  if (o <= 0) return null;
  return <div style={{opacity: o, transform: `translateY(${(1 - rise) * dy}px)`, ...style}}>{children}</div>;
};

/**
 * A glass plate BEHIND a shared component (a gap bar, which Part 2 cannot edit). The wrapper has exactly the size of its children (the layout does
 * not move); the plate is drawn `padX` / `padY` px outside it, behind the children, and arrives with a spring settle (opacity on enter, scale
 * 0.97 -> 1 and a small rise on settle) from `at`; it leaves on EASE3.exit from `outAt`. The children animate on their own clocks.
 */
export const GlassPlate: React.FC<{
  at: number;
  outAt?: number;
  padX?: number;
  padY?: number;
  level?: ShadowLevel3;
  radius?: Radius3 | number;
  accent?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({at, outAt, padX = 48, padY = 32, level = 2, radius = 'card', accent, style, children}) => {
  const f = useDesignFrame();
  const inP = ramp(f, at);
  const settle = ramp(f, at, MOTION.enterFrames, EASE3.settle);
  const outP = outAt === undefined ? 0 : ramp(f, outAt, MOTION.exitFrames, EASE3.exit);
  const o = inP * (1 - outP);
  return (
    <div style={{position: 'relative', isolation: 'isolate', ...style}}>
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

/** Pill / circle corners: `corner-shape: squircle` on a 999 radius draws a squarish shape, so pills stay round (see the Part 1 note in the progress doc). */
export const PILL: React.CSSProperties = {borderRadius: RADIUS3.pill, ...({cornerShape: 'round'} as React.CSSProperties)};
