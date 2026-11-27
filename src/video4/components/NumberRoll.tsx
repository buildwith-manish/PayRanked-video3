import React from 'react';
import {C, tabular} from '../../theme';
import {iosEase} from '../motion4';
import {sec} from '../clock4';

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

interface DigitColumnProps {
  /** A continuous (fractional) place value: floor() is the digit currently centred, the fraction drives the roll into the next digit. */
  continuousValue: number;
  fontSize: number;
  color: string;
}

/** One rolling digit column: two stacked glyphs (current, next), both translated by the same fractional offset. */
const DigitColumn: React.FC<DigitColumnProps> = ({continuousValue, fontSize, color}) => {
  const base = Math.floor(continuousValue);
  const frac = continuousValue - base;
  const d0 = ((base % 10) + 10) % 10;
  const d1 = (d0 + 1) % 10;
  // Squash-and-stretch: peaks as frac approaches 0 or 1 — the moment a digit "lands" — and is 0 mid-roll.
  const proximity = clamp01(1 - Math.min(Math.abs(frac - 0), Math.abs(frac - 1)) * 2);
  const scaleY = 1 - proximity * 0.025;
  const scaleX = 1 + proximity * 0.015;
  return (
    <span
      style={{
        display: 'inline-block',
        position: 'relative',
        width: '0.62em',
        height: fontSize,
        overflow: 'hidden',
        verticalAlign: 'top',
        transform: `scale(${scaleX}, ${scaleY})`,
      }}
    >
      <span style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${-frac * fontSize}px)`}}>{d0}</span>
      <span style={{position: 'absolute', left: 0, top: fontSize, transform: `translateY(${-frac * fontSize}px)`}}>{d1}</span>
    </span>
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
  color = C.text,
  fontWeight = 700,
  fontFamily,
}) => {
  const elapsed = frame - startFrame;
  const t = elapsed <= 0 ? 0 : clamp01(elapsed / sec(durationSeconds));
  const p = iosEase(t);
  const current = from + (to - from) * p;

  // Digit extraction: for a power-of-ten exponent e, floor(|value| / 10^e) mod 10 is that place's digit, whatever
  // the magnitude — this works unchanged for integer places (e >= 0) and decimal places (e < 0).
  const intDigits = Math.max(1, Math.round(Math.abs(to)).toString().length);
  const absCurrent = Math.abs(current);
  const nodes: React.ReactNode[] = [];

  for (let idx = 0; idx < intDigits; idx++) {
    const exponent = intDigits - 1 - idx;
    const continuousValue = absCurrent / Math.pow(10, exponent);
    nodes.push(<DigitColumn key={`i${idx}`} continuousValue={continuousValue} fontSize={fontSize} color={color} />);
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
      const continuousValue = absCurrent / Math.pow(10, exponent);
      nodes.push(<DigitColumn key={`d${j}`} continuousValue={continuousValue} fontSize={fontSize} color={color} />);
    }
  }

  return (
    <span
      style={{
        ...tabular,
        display: 'inline-flex',
        alignItems: 'baseline',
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
