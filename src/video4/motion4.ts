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
import {K} from '../clock';
import {sec, FPS4} from './clock4';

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
  /**
   * px travelled on y since the previous render frame (signed, negative = moving up). Derived from the same pure
   * curve as `y` (y(frame) - y(frame - 1)), so it is also a pure function of the frame. Feed it to
   * `travelBlur()` and <MotionBlur> for an optional directional blur along the move.
   */
  vy: number;
}

const ENTER_MOVE_PX = 18; // within the 12-24px range
const ENTER_SCALE_FROM = 0.96;
const ENTER_BLUR_FROM_PX = 8;
/** How far a leaving element continues upward past rest (inherits exit momentum, same magnitude as the enter rise). */
const LEAVE_MOVE_PX = ENTER_MOVE_PX;
/** Slight overshoot-free continuation of scale on exit (not a shrink-to-start). */
const LEAVE_SCALE_TO = 1.02;
const LEAVE_BLUR_TO_PX = ENTER_BLUR_FROM_PX;

/**
 * Standard Video 4 "enter": fade in + rise 12-24px + scale 0.96->1 + blur 8->0px, on an iOS critically-damped
 * spring (iosSpring), parameterised by `response` (seconds to settle) rather than a fixed duration.
 * Pure function of (frame, startFrame, response) — frame/startFrame are render frames on Video 4's 60fps clock.
 * Before startFrame, returns the fully-hidden initial state; as elapsed time grows, asymptotically approaches the
 * fully-settled state (opacity 1, y 0, scale 1, blur 0) — iosSpring never overshoots or reverses.
 */
export const enter = (frame: number, startFrame: number, response: number = SPRING.SMOOTH): EnterState => {
  const elapsed = frame - startFrame;
  if (elapsed <= 0) {
    return {opacity: 0, y: ENTER_MOVE_PX, scale: ENTER_SCALE_FROM, blur: ENTER_BLUR_FROM_PX, vy: 0};
  }
  const t = elapsed / FPS4;
  const p = iosSpring(t, response);
  const y = (1 - p) * ENTER_MOVE_PX;
  // y one render frame earlier, from the same curve (hidden state is y = ENTER_MOVE_PX before the start frame).
  const prevElapsed = elapsed - 1;
  const yPrev = prevElapsed <= 0 ? ENTER_MOVE_PX : (1 - iosSpring(prevElapsed / FPS4, response)) * ENTER_MOVE_PX;
  return {
    opacity: p,
    y,
    scale: ENTER_SCALE_FROM + (1 - ENTER_SCALE_FROM) * p,
    blur: (1 - p) * ENTER_BLUR_FROM_PX,
    vy: y - yPrev,
  };
};

/**
 * Standard Video 4 "leave": mirrors `enter()` in reverse, but inherits exit momentum rather than reversing it —
 * the element keeps moving the same way it was already going (continuing upward past rest, not shrinking back to
 * its enter starting point): fade out + continue rising past rest + scale 1->1.02 (continuation, not shrink) +
 * blur 0->8px, on the same iOS critically-damped spring. Pure function of (frame, exitFrame, response).
 * Before exitFrame, returns the fully-settled state (opacity 1, y 0, scale 1, blur 0).
 */
export const leave = (frame: number, exitFrame: number, response: number = SPRING.SMOOTH): EnterState => {
  const elapsed = frame - exitFrame;
  if (elapsed <= 0) {
    return {opacity: 1, y: 0, scale: 1, blur: 0, vy: 0};
  }
  const t = elapsed / FPS4;
  const p = iosSpring(t, response);
  const y = -p * LEAVE_MOVE_PX;
  const prevElapsed = elapsed - 1;
  const yPrev = prevElapsed <= 0 ? 0 : -iosSpring(prevElapsed / FPS4, response) * LEAVE_MOVE_PX;
  return {
    opacity: 1 - p,
    y,
    scale: 1 + p * (LEAVE_SCALE_TO - 1),
    blur: p * LEAVE_BLUR_TO_PX,
    vy: y - yPrev,
  };
};

/**
 * Slow ambient drift signal in [-1, 1], a sine wave of period `periodSeconds`. Pure function of frame only — for
 * background blobs, parallax layers, or any other continuous "always alive" motion that isn't tied to a narrative
 * beat.
 */
export const idleDrift = (frame: number, periodSeconds: number = 24): number => Math.sin((2 * Math.PI * frame) / (FPS4 * periodSeconds));

/**
 * Scale multiplier oscillating in [1-amplitude, 1+amplitude] on a sine wave of period `periodSeconds` — a subtle
 * "breathing" pulse for a currently-active element. Pure function of frame only.
 */
export const heartbeat = (frame: number, periodSeconds: number = 2, amplitude: number = 0.015): number =>
  1 + amplitude * Math.sin((2 * Math.PI * frame) / (FPS4 * periodSeconds));

/**
 * Cadence-independent "pulse" scheduler in [0, 1]: rises and falls once every `cadenceSeconds` window (an
 * iosSpring rise over the first half of `pulseSeconds`, mirrored back down over the second half), then sits at 0
 * for the rest of the cadence. Pure function of frame only — fires on its own clock regardless of what any scene's
 * narrative beats are doing, so there is always something small moving somewhere on screen.
 */
export const microEvent = (frame: number, cadenceSeconds: number = 2.5, pulseSeconds: number = 0.3): number => {
  const cadenceFrames = sec(cadenceSeconds);
  const pulseFrames = sec(pulseSeconds);
  const halfFrames = pulseFrames / 2;
  const phase = ((frame % cadenceFrames) + cadenceFrames) % cadenceFrames;
  if (phase >= pulseFrames) return 0;

  // Settle (close enough to 1) within the half-pulse window, then normalise so the peak lands on 1.
  const response = Math.max(halfFrames / FPS4, 0.001);
  const halfT = halfFrames / FPS4;
  const norm = iosSpring(halfT, response) || 1;

  if (phase <= halfFrames) {
    return clamp01(iosSpring(phase / FPS4, response) / norm);
  }
  return clamp01(1 - iosSpring((phase - halfFrames) / FPS4, response) / norm);
};

/**
 * Pixels moved per render frame (Video 4 is 60 fps) -> the `dx`/`dy` units <MotionBlur> (src/components/MotionBlur.tsx)
 * expects. MotionBlur's blurLength() was written for 30 fps design frames and divides by K (render frames per design
 * frame) to get one render frame's shutter, so a 60 fps per-render-frame distance is multiplied by K here and the
 * blur comes out as `distance * shutter` px. Pure.
 */
export const travelBlur = (pxPerRenderFrame: number): number => pxPerRenderFrame * K;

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
