/**
 * Motion primitives for Video 4 — an "iOS" feel (SwiftUI-style springs, Dynamic-Island pills, no hard overshoot).
 *
 * Everything here is a pure function of a frame number (or of t/response, both plain numbers). Nothing reads
 * `useCurrentFrame()` internally, so every curve is safe to call from any component, at any frame, in Remotion's
 * parallel (multi-process) renderer — the same rule src/motion.ts already follows.
 *
 * This file is additive: it does not import from or modify src/motion.ts or src/clock.ts. It uses Video 4's own
 * clock (clock4.ts, 60 fps, seconds-based) for converting durations to frames.
 */
import type {CSSProperties} from 'react';
import {bezier} from '../motion';
import {sec} from './clock4';

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/**
 * iOS/SwiftUI-style critically-damped spring, parameterised by `response` (seconds to settle) rather than
 * mass/stiffness/damping. t is in seconds. Monotonic (no overshoot, no bounce) by construction:
 *
 *   progress(t) = 1 - (1 + w*t) * e^(-w*t),   w = 2*PI / response
 *
 * progress(0) = 0, and progress -> 1 as t grows; it never exceeds 1.
 */
export const iosSpring = (t: number, response: number): number => {
  if (t <= 0) return 0;
  const w = (2 * Math.PI) / response;
  return 1 - (1 + w * t) * Math.exp(-w * t);
};

/** Named response times (seconds), the only "presets" on top of iosSpring — pass one of these as `response`. */
export const SPRING = {
  /** Default feel for most enters/exits. */
  SMOOTH: 0.5,
  /** Slower, for big or heavy elements (cards, camera). */
  GENTLE: 0.7,
  /** Quicker, for small chips/labels/ticks. */
  SNAPPY: 0.4,
} as const;

/** The iOS system "ease" curve (close to UIKit's default curve), for things timed to a fixed duration rather than a spring. */
export const iosEase = bezier(0.32, 0.72, 0, 1);

export interface EnterState {
  opacity: number;
  /** px, downward-positive offset to apply as translateY (element is below its resting position, moving up into place). */
  y: number;
  scale: number;
  /** px, Gaussian blur radius to apply via CSS filter. */
  blur: number;
}

const ENTER_DURATION_S = 0.5;
const ENTER_MOVE_PX = 18; // within the 12-24px range
const ENTER_SCALE_FROM = 0.96;
const ENTER_BLUR_FROM_PX = 8;

/**
 * Standard Video 4 "enter": fade in + rise 12-24px + scale 0.96->1 + blur 8->0px, on the iOS ease curve.
 * Pure function of (frame, startFrame) — both render frames on Video 4's 60fps clock. Before startFrame, returns
 * the fully-hidden initial state; after the duration, returns the fully-settled state (opacity 1, y 0, scale 1, blur 0).
 */
export const enter = (frame: number, startFrame: number): EnterState => {
  const elapsed = frame - startFrame;
  if (elapsed <= 0) {
    return {opacity: 0, y: ENTER_MOVE_PX, scale: ENTER_SCALE_FROM, blur: ENTER_BLUR_FROM_PX};
  }
  const t = clamp01(elapsed / sec(ENTER_DURATION_S));
  const p = iosEase(t);
  return {
    opacity: p,
    y: (1 - p) * ENTER_MOVE_PX,
    scale: ENTER_SCALE_FROM + (1 - ENTER_SCALE_FROM) * p,
    blur: (1 - p) * ENTER_BLUR_FROM_PX,
  };
};

/** EnterState -> an inline style patch (opacity + transform + filter) ready to spread onto an element. */
export const enterStyle = (s: EnterState): CSSProperties => ({
  opacity: s.opacity,
  transform: `translateY(${s.y}px) scale(${s.scale})`,
  filter: s.blur > 0.01 ? `blur(${s.blur}px)` : undefined,
});

/**
 * Frame offset for the `index`-th item in a staggered group, in render frames.
 * Default gapFrames=5 (≈0.083s at 60fps) suits tight groups of small elements (digits, chips). For the slower
 * 0.13-0.2s stagger called for between larger elements, pass gapFrames = sec(0.13) through sec(0.2) explicitly.
 */
export const stagger = (index: number, gapFrames: number = 5): number => index * gapFrames;

/** Same as `stagger`, but takes the gap in seconds (converted via Video 4's clock) instead of frames. */
export const staggerSec = (index: number, gapSeconds: number = 0.15): number => index * sec(gapSeconds);
