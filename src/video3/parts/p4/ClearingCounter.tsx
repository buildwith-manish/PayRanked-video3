/**
 * Persistent counter "cities clearing the line", used through Part 4 (the four other ways).
 * It reads 0, 0, 0 and finally 10; the values are derived from data.ts facts, never typed:
 *   after the one-paycheck test, the renters lens and the renter-household lens: nobody clears,
 *   one-bedroom lens: nobody clears, split rent lens: every city clears.
 * The component has no memory: each scene mounts it with the `value` it should show (and `from` + `changeAt` when the
 * number changes inside that scene). `settled` skips the entrance so it does not re-enter on a later clip.
 * All frame props are DESIGN frames in the caller's timeline.
 */
import React from 'react';
import {Easing, interpolate} from 'remotion';
import {Cue} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {facts, round0} from '../../data';
import {CARD, FONT, MOTION, ROLE3, SAFE, TYPE} from '../../system3';
import {ramp} from './presence';

/** What the counter reads at each stage (all from data.ts). */
export const CLEARING_VALUES = {
  onePaycheck: facts.citiesThatAffordOnOnePaycheck,
  renterHousehold: facts.cityCount - facts.citiesWhereRenterHouseholdStillShort,
  oneBed: facts.cityCount - facts.citiesWhereOneBedStillShort,
  splitRent: facts.citiesWhereSplitRentClears,
} as const;

/** Top-right corner, inside the safe area. */
export const CLEARING_POS: React.CSSProperties = {
  position: 'absolute',
  right: 1920 - SAFE.right,
  top: SAFE.top + 16,
};

export type ClearingCounterProps = {
  value: number; // what it reads once settled (CLEARING_VALUES.*)
  at: number; // enters
  settled?: boolean; // already on screen: no entrance
  from?: number; // value shown before changeAt (default: value)
  changeAt?: number; // the number counts from `from` to `value` starting here
  dur?: number; // count time (MOTION.countFrames)
  exitAt?: number;
  variant?: 'corner' | 'center'; // 'center' = large, in flow (the caller centres it); used for the final "10 of 10"
  style?: React.CSSProperties;
};

export const ClearingCounter: React.FC<ClearingCounterProps> = ({value, at, settled = false, from, changeAt, dur = MOTION.countFrames, exitAt, variant = 'corner', style}) => {
  const f = useDesignFrame();
  const enter = settled ? 1 : ramp(f, at);
  const exit = exitAt === undefined ? 1 : interpolate(f, [exitAt, exitAt + MOTION.exitFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const opacity = enter * exit;
  if (opacity <= 0) return null;
  const k = changeAt === undefined ? 1 : interpolate(f, [changeAt, changeAt + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const shown = round0((from ?? value) + (value - (from ?? value)) * k);
  const color = shown > 0 ? ROLE3.clear : ROLE3.gap;
  // small bump while the number is changing
  const bump = changeAt === undefined ? 1 : 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - changeAt) / dur)));
  if (variant === 'center') {
    const slam = interpolate(f - at, [0, MOTION.slamFrames], [1.3, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
    const numSize = Math.min(TYPE.hero * 1.7, 340);
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          padding: '28px 90px 30px',
          borderRadius: CARD.radius * 1.5,
          background: CARD.fill,
          border: `3px solid ${color}`,
          boxShadow: `${CARD.shadow}, 0 0 90px ${color}44`,
          opacity,
          transform: `scale(${settled ? 1 : slam * bump})`,
          ...style,
        }}
      >
        <div style={{display: 'flex', alignItems: 'baseline', gap: 28, fontFamily: FONT.num, fontWeight: 800, lineHeight: 1, color, fontVariantNumeric: 'tabular-nums'}}>
          <span style={{fontSize: numSize}}>{shown}</span>
          <span style={{fontSize: numSize * 0.4, color: ROLE3.ghost, fontWeight: 700}}>of {facts.cityCount}</span>
        </div>
        <div style={{fontFamily: FONT.text, fontSize: TYPE.name, fontWeight: 600, color: ROLE3.ghost, whiteSpace: 'nowrap'}}>cities clearing the line</div>
      </div>
    );
  }
  return (
    <div
      style={{
        ...CLEARING_POS,
        display: 'flex',
        alignItems: 'center',
        gap: 22,
        padding: '14px 30px 14px 26px',
        borderRadius: CARD.radius,
        background: CARD.fill,
        border: `2px solid ${color}`,
        boxShadow: CARD.shadow,
        opacity,
        transform: `translateY(${(1 - enter) * -16}px)`,
        ...style,
      }}
    >
      <span style={{fontFamily: FONT.num, fontSize: TYPE.title, fontWeight: 700, color, lineHeight: 1, minWidth: 90, textAlign: 'center', transform: `scale(${bump})`, fontVariantNumeric: 'tabular-nums'}}>
        {shown}
      </span>
      <span style={{fontFamily: FONT.text, color: ROLE3.ghost, lineHeight: 1.15, whiteSpace: 'nowrap'}}>
        <span style={{display: 'block', fontSize: TYPE.caption, fontWeight: 600}}>of {facts.cityCount} cities</span>
        <span style={{display: 'block', fontSize: TYPE.footnote}}>clearing the line</span>
      </span>
    </div>
  );
};

/** SFX for the counter, in the caller's frames (add the part offset yourself): a pop on entry, a hit when it changes. */
export const clearingCounterCues = (at: number, changeAt?: number): Cue[] => {
  const out: Cue[] = [{sfx: 'pop', at, gain: 0.35}];
  if (changeAt !== undefined) out.push({sfx: 'hit_med', at: changeAt, gain: 0.55});
  return out;
};
