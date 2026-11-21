/**
 * Small helpers shared by the Part 4 scenes (Interruption, View1, and the views that follow).
 * All frame arguments are DESIGN frames in the caller's timeline.
 */
import React from 'react';
import {Easing, interpolate} from 'remotion';
import {useDesignFrame} from '../../../clock';
import {MOTION} from '../../system3';

/** 0 -> 1 over `dur` design frames starting at `at` (out-cubic). */
export const ramp = (f: number, at: number, dur: number = MOTION.enterFrames): number =>
  interpolate(f, [at, at + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

/** Number words for narrated counts derived from array lengths or data (never typed as a figure). */
export const NUM_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'] as const;
export const numWord = (n: number): string => NUM_WORDS[n] ?? String(n);

/** Fade/slide in at `at`; optional fade out at `outAt`. Renders nothing when fully transparent. */
export const Presence: React.FC<{at: number; outAt?: number; dy?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({
  at,
  outAt,
  dy = 14,
  style,
  children,
}) => {
  const f = useDesignFrame();
  const inP = ramp(f, at);
  const outP = outAt === undefined ? 1 : interpolate(f, [outAt, outAt + MOTION.exitFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const o = inP * outP;
  if (o <= 0) return null;
  return <div style={{opacity: o, transform: `translateY(${(1 - inP) * dy}px)`, ...style}}>{children}</div>;
};
