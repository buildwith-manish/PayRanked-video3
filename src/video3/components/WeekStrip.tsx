import React from 'react';
import {useDesignFrame} from '../../clock';
import {glide, tween} from '../../motion';
import {C, mix} from '../../theme';
import {WEEK_HOURS, round1} from '../data';
import {FONT3, MOTION, NUM3, ROLE3, TYPE, TYPE3} from '../system3';

export interface WeekStripProps {
  /** Hours of the week that go to rent (data.ts hoursOfFortyHourWeek). Shown red, filled in proportion to weekHours. */
  hours: number;
  /** Design frame (30 fps, in the caller's timeline) when the red fill starts. */
  at: number;
  /** Design frames the fill takes. Default MOTION.countFrames. */
  dur?: number;
  /** Hours in a full week. Default WEEK_HOURS (data.ts). */
  weekHours?: number;
  /** Which days are lit, 0 = Monday ... 4 = Friday. Others are dimmed (red fill still runs across all five blocks). Default all five. */
  highlight?: readonly number[];
  /** Label under the strip. Default `${round1(hours)} of ${weekHours} hours`. Pass '' for none. */
  label?: string;
  /** When the label fades in. Default at + dur. Pass a cueFrame to sync to a word. */
  labelAt?: number;
  /** Colour of the filled hours. Default ROLE3.gap. */
  color?: string;
  /** full: tall blocks with weekday names; compact: slimmer blocks with one-letter names. */
  variant?: 'full' | 'compact';
  /** Total width in px. Default 1400 (full) / 800 (compact). */
  width?: number;
  style?: React.CSSProperties;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const;
const DEFAULT_WIDTH = {full: 1400, compact: 800} as const;
const BLOCK_H = {full: 150, compact: 72} as const;
const DIM = 0.45;
const NAME_COLOR = mix(C.muted, '#ffffff', 0.5);

/**
 * Monday to Friday as five blocks that together are the working week. The fill (gradient, lit edge, glow) runs left to
 * right in proportion to hours / weekHours, so it can cross a block boundary partway. Day names and the label are at least
 * 36 px, and the empty blocks have a brighter rim so they read on the dark background. Shared: Part 1 (cold open,
 * highlight Monday-Wednesday), Part 7 (Phoenix), Part 8 (Miami). Callers choose the highlighted days, the hours and the label.
 */
export const WeekStrip: React.FC<WeekStripProps> = ({
  hours, at, dur = MOTION.countFrames, weekHours = WEEK_HOURS, highlight, label, labelAt, color = ROLE3.gap,
  variant = 'full', width, style,
}) => {
  const f = useDesignFrame();
  const full = variant === 'full';
  const W = width ?? DEFAULT_WIDTH[variant];
  const blockH = BLOCK_H[variant];
  const n = DAYS.length;
  const gap = full ? 16 : 10;
  const blockW = (W - gap * (n - 1)) / n;
  const lit = highlight ?? DAYS.map((_, i) => i);

  const share = Math.min(Math.max(weekHours > 0 ? hours / weekHours : 0, 0), 1);
  const grow = tween(f, at, dur, glide);
  const filled = share * n * grow; // in blocks, e.g. 2.6 = two full blocks and 60% of the third
  const tLabel = labelAt ?? at + dur;
  const labelP = tween(f, tLabel, MOTION.enterFrames, glide);
  const text = label ?? `${round1(hours)} of ${weekHours} hours`;
  const labelSize = full ? TYPE.name : TYPE3.label;
  const nameH = TYPE3.labelMin + 14;
  const labelTop = nameH + blockH + 20;
  const height = labelTop + (text ? labelSize + 16 : 0);
  const fill = `linear-gradient(180deg, ${mix(color, '#ffffff', 0.25)} 0%, ${color} 50%, ${mix(color, C.navy3, 0.25)} 100%)`;

  return (
    <div style={{position: 'relative', width: W, height, fontFamily: FONT3.label, ...style}}>
      {DAYS.map((d, i) => {
        const on = lit.includes(i);
        const p = Math.min(Math.max(filled - i, 0), 1); // 0..1 of this block
        const left = i * (blockW + gap);
        return (
          <div key={d} style={{position: 'absolute', left, top: 0, width: blockW, opacity: on ? 1 : DIM}}>
            <div style={{height: nameH, fontWeight: 700, fontSize: TYPE3.labelMin, lineHeight: 1.1, color: on ? C.text : NAME_COLOR, whiteSpace: 'nowrap'}}>{full ? d : d[0]}</div>
            <div style={{position: 'relative', width: blockW, height: blockH, borderRadius: full ? 18 : 12, background: 'rgba(255,255,255,0.10)', border: '2px solid rgba(255,255,255,0.42)', boxSizing: 'border-box', overflow: 'hidden', boxShadow: p > 0 ? `0 0 30px ${color}66` : undefined}}>
              <div style={{position: 'absolute', left: 0, top: 0, width: blockW * p, height: blockH, background: fill, boxShadow: p > 0 ? 'inset 0 2px 0 rgba(255,255,255,0.4), inset 0 -8px 16px rgba(0,0,0,0.16)' : undefined}} />
            </div>
          </div>
        );
      })}
      {text && (
        <div style={{position: 'absolute', left: 0, top: labelTop, width: W, textAlign: 'center', opacity: labelP, transform: `translateY(${(1 - labelP) * 10}px)`, fontWeight: 700, fontSize: labelSize, lineHeight: 1.1, color, whiteSpace: 'nowrap', ...NUM3}}>{text}</div>
      )}
    </div>
  );
};
