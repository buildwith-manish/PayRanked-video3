import React from 'react';
import {MotionBlur} from '../../components/MotionBlur';
import {iosEase, travelBlur} from '../motion4';
import {sec} from '../clock4';
import {COLOR, FONT, MONEY, WEIGHT} from '../tokens4';

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/**
 * Continuous place value for one digit column, with real odometer carry: a digit only rolls toward its next value
 * while the places below it wrap (the last 10% before a carry), so it sits exactly on a glyph whenever the lower
 * digits are mid-count. The lowest displayed place rolls fully continuously. Continuous across digit changes (it
 * reaches n at the carry and is n just after), so frame-to-frame differences are true travel. Pure.
 */
const placeValue = (value: number, exponent: number, isLowestPlace: boolean): number => {
  const x = value / Math.pow(10, exponent);
  const base = Math.floor(x + 1e-9);
  const r = Math.max(0, x - base);
  const carry = isLowestPlace ? r : r < 0.9 ? 0 : (r - 0.9) / 0.1;
  return base + carry;
};

/** Shutter fraction for digit blur (180 degree shutter = 0.5, same as the rest of the project's MotionBlur use). */
const DIGIT_SHUTTER = 0.5;

interface DigitColumnProps {
  /** A continuous (fractional) place value: floor() is the digit currently centred, the fraction drives the roll into the next digit. */
  continuousValue: number;
  /** The same place value one render frame earlier, from the same pure function — the difference is this digit's travel. */
  prevContinuousValue: number;
  fontSize: number;
  color: string;
  motionBlur: boolean;
  blurCap: number;
}

/** One rolling digit column: two stacked glyphs (current, next), both translated by the same fractional offset. */
const DigitColumn: React.FC<DigitColumnProps> = ({continuousValue, prevContinuousValue, fontSize, color, motionBlur, blurCap}) => {
  const base = Math.floor(continuousValue);
  const frac = continuousValue - base;
  const d0 = ((base % 10) + 10) % 10;
  const d1 = (d0 + 1) % 10;
  // Squash-and-stretch: peaks as frac approaches 0 or 1 — the moment a digit "lands" — and is 0 mid-roll. It is also
  // scaled by how fast the digit is moving (full at >= 2px/frame, fading to nothing), so a settled digit is drawn at
  // exactly 1:1 — crisp, not permanently squashed and resampled.
  const travelPx = (continuousValue - prevContinuousValue) * fontSize;
  const moving = clamp01(Math.abs(travelPx) / 2);
  const proximity = clamp01(1 - Math.min(Math.abs(frac - 0), Math.abs(frac - 1)) * 2) * moving;
  const scaleY = 1 - proximity * 0.025;
  const scaleX = 1 + proximity * 0.015;
  // Vertical travel this frame in px (the value is continuous across digit changes, so there is no jump at the wrap).
  // Zero when settled, so MotionBlur draws nothing and the digit is crisp.
  const dy = motionBlur ? travelBlur(travelPx) : 0;
  return (
    // MotionBlur's own div IS the column box (same inline-block / overflow / baseline behaviour as before).
    <MotionBlur
      dy={dy}
      shutter={DIGIT_SHUTTER}
      cap={blurCap}
      style={{
        display: 'inline-block',
        position: 'relative',
        width: '0.62em',
        height: fontSize,
        overflow: 'hidden',
        verticalAlign: 'top',
        transform: proximity > 0.0005 ? `scale(${scaleX}, ${scaleY})` : undefined,
      }}
    >
      <span style={{position: 'absolute', left: 0, width: '100%', textAlign: 'center', top: 0, transform: `translateY(${-frac * fontSize}px)`}}>{d0}</span>
      <span style={{position: 'absolute', left: 0, width: '100%', textAlign: 'center', top: fontSize, transform: `translateY(${-frac * fontSize}px)`}}>{d1}</span>
    </MotionBlur>
  );
};

export interface NumberRollProps {
  /** Value the roll starts from. Default 0. */
  from?: number;
  /** Value the roll counts up (or down) to. Fixes the digit width of the whole component. */
  to: number;
  /** Current render frame (Video 4's 60fps clock) — pass useSeconds()*FPS4 or useCurrentFrame() from the caller. */
  frame: number;
  /** Render frame the roll begins at. Before this frame, shows `from` at rest. */
  startFrame: number;
  /** Seconds the roll takes to settle on `to`. Default 0.8s. */
  durationSeconds?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  fontSize?: number;
  color?: string;
  fontWeight?: number | string;
  fontFamily?: string;
  /** Vertical directional motion blur on each rolling digit, from its per-frame travel. Default true. */
  motionBlur?: boolean;
  /** Max blur in px (small by default so a fast units digit smears but stays legible). Default 14. */
  blurCap?: number;
}

/**
 * Odometer-style rolling number: each digit column slides continuously from its old value to its new one (not a
 * hard cut), with commas and a prefix/suffix held static alongside it. Pure function of (frame, startFrame) — no
 * internal frame reads — so it is safe for Remotion's parallel renderer.
 */
export const NumberRoll: React.FC<NumberRollProps> = ({
  from = 0,
  to,
  frame,
  startFrame,
  durationSeconds = 0.8,
  decimals = 0,
  prefix = '',
  suffix = '',
  fontSize = 72,
  color = COLOR.text,
  fontWeight = WEIGHT.number,
  fontFamily = FONT.display,
  motionBlur = true,
  blurCap = 14,
}) => {
  // The roll position as a pure function of the frame, so travel = valueAt(frame) - valueAt(frame - 1).
  const valueAt = (f: number): number => {
    const elapsed = f - startFrame;
    const t = elapsed <= 0 ? 0 : clamp01(elapsed / sec(durationSeconds));
    return from + (to - from) * iosEase(t);
  };
  const current = valueAt(frame);
  const prevAbs = Math.abs(valueAt(frame - 1));

  // Digit extraction: for a power-of-ten exponent e, floor(|value| / 10^e) mod 10 is that place's digit, whatever
  // the magnitude — this works unchanged for integer places (e >= 0) and decimal places (e < 0).
  const intDigits = Math.max(1, Math.round(Math.abs(to)).toString().length);
  const absCurrent = Math.abs(current);
  const nodes: React.ReactNode[] = [];

  for (let idx = 0; idx < intDigits; idx++) {
    const exponent = intDigits - 1 - idx;
    const isLowest = decimals === 0 && exponent === 0;
    const continuousValue = placeValue(absCurrent, exponent, isLowest);
    const prevContinuousValue = placeValue(prevAbs, exponent, isLowest);
    nodes.push(
      <DigitColumn
        key={`i${idx}`}
        continuousValue={continuousValue}
        prevContinuousValue={prevContinuousValue}
        fontSize={fontSize}
        color={color}
        motionBlur={motionBlur}
        blurCap={blurCap}
      />,
    );
    const digitsRemaining = exponent; // digits still to the right of this one
    if (digitsRemaining > 0 && digitsRemaining % 3 === 0) {
      nodes.push(
        <span key={`c${idx}`} style={{display: 'inline-block'}}>
          ,
        </span>,
      );
    }
  }
  if (decimals > 0) {
    nodes.push(
      <span key="dot" style={{display: 'inline-block'}}>
        .
      </span>,
    );
    for (let j = 0; j < decimals; j++) {
      const exponent = -(j + 1);
      const isLowest = j === decimals - 1;
      const continuousValue = placeValue(absCurrent, exponent, isLowest);
      const prevContinuousValue = placeValue(prevAbs, exponent, isLowest);
      nodes.push(
        <DigitColumn
          key={`d${j}`}
          continuousValue={continuousValue}
          prevContinuousValue={prevContinuousValue}
          fontSize={fontSize}
          color={color}
          motionBlur={motionBlur}
          blurCap={blurCap}
        />,
      );
    }
  }

  return (
    <span
      style={{
        ...MONEY,
        display: 'inline-flex',
        // flex-start, not baseline: every item is a line-height:1 box of the same height, so tops line up and the
        // glyph baselines match. (Baseline alignment used the overflow:hidden digit boxes' bottom edge and floated the digits above the $ and suffix.)
        alignItems: 'flex-start',
        fontSize,
        fontWeight,
        color,
        fontFamily,
        lineHeight: 1,
        letterSpacing: '-0.02em',
      }}
    >
      {prefix ? <span style={{marginRight: '0.04em'}}>{prefix}</span> : null}
      {current < 0 ? <span style={{marginRight: '0.02em'}}>-</span> : null}
      {nodes}
      {suffix ? <span style={{marginLeft: '0.08em'}}>{suffix}</span> : null}
    </span>
  );
};
