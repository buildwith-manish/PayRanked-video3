import React from 'react';
import {useDesignFrame} from '../../clock';
import {glide, roll, tween} from '../../motion';
import {mix} from '../../theme';
import {round0} from '../data';
import {FONT3, MOTION, NUM3, ROLE3, TYPE} from '../system3';

export interface DotGridProps {
  /** How many dots are highlighted, e.g. a percent from data.ts (rounded to whole dots here). */
  n: number;
  /** Design frame (30 fps, in the caller's timeline) when the dots start lighting. */
  at: number;
  /** Design frames the lighting (and the count) takes. Default MOTION.countFrames. */
  dur?: number;
  /** Dots per row and per column. The grid is cols x cols dots (the "100"). Default 10. */
  cols?: number;
  /** Highlight colour. Default ROLE3.gap. */
  color?: string;
  /** Count label. Default `${n} in ${cols * cols}`, counting up with the dots. Pass '' for none. */
  label?: string;
  /** Word after the counting number when label is not given. Default `in ${total}`. */
  suffix?: string;
  /** Side length in px of the dot square. Default 520. */
  size?: number;
  /** Where the label sits. Default 'below'. */
  labelPlacement?: 'below' | 'right';
  style?: React.CSSProperties;
}

/**
 * cols x cols dots (100 by default) with the first n lit, row by row from the top left, plus a count label (104 px, tabular
 * so it does not jitter while counting). Lit dots have a lit top edge and a glow; unlit dots keep a visible rim so the
 * "out of 100" reads even before the count reaches them.
 */
export const DotGrid100: React.FC<DotGridProps> = ({
  n, at, dur = MOTION.countFrames, cols = 10, color = ROLE3.gap, label, suffix, size = 520, labelPlacement = 'below', style,
}) => {
  const f = useDesignFrame();
  const total = cols * cols;
  const lit = Math.min(Math.max(round0(n), 0), total);
  const p = tween(f, at, dur, roll);
  const litNow = lit * p;
  const enter = tween(f, at - MOTION.enterFrames, MOTION.enterFrames, glide);
  const cell = size / cols;
  const dot = cell * 0.66;
  const shown = Math.round(litNow);
  const text = label ?? `${shown} ${suffix ?? `in ${total}`}`;
  const below = labelPlacement === 'below';
  const labelBox: React.CSSProperties = below
    ? {position: 'absolute', left: '50%', top: size + 20, width: 'max-content', transform: 'translateX(-50%)', textAlign: 'center'} // centred on the grid even when the text is wider than the grid
    : {position: 'absolute', left: size + 40, top: 0, height: size, display: 'flex', alignItems: 'center'};
  const litFill = `radial-gradient(circle at 35% 30%, ${mix(color, '#ffffff', 0.45)} 0%, ${color} 62%)`;

  return (
    <div style={{position: 'relative', width: below ? size : size + 40 + TYPE.figure * 5, height: below ? size + 20 + TYPE.figure + 20 : size, fontFamily: FONT3.label, ...style}}>
      {Array.from({length: total}, (_, i) => {
        const on = i < litNow;
        const k = tween(f, at + (i / Math.max(total, 1)) * dur, MOTION.stagger * 2, glide); // each dot pops as the count reaches it
        const col = i % cols, row = Math.floor(i / cols);
        const s = on ? 1 + (1 - k) * 0.5 : 1;
        return (
          <div key={i} style={{
            position: 'absolute', left: col * cell + (cell - dot) / 2, top: row * cell + (cell - dot) / 2, width: dot, height: dot, borderRadius: '50%', boxSizing: 'border-box',
            background: on ? litFill : 'rgba(255,255,255,0.14)', border: on ? undefined : '2px solid rgba(255,255,255,0.30)', opacity: enter, transform: `scale(${s})`,
            boxShadow: on ? `0 0 ${dot * 0.8}px ${color}88` : undefined,
          }} />
        );
      })}
      {text && (
        <div style={{...labelBox, opacity: enter}}>
          <span style={{fontFamily: FONT3.num, fontWeight: 700, fontSize: TYPE.figure, lineHeight: 1, color: shown > 0 ? color : ROLE3.ghost, whiteSpace: 'nowrap', ...NUM3}}>{text}</span>
        </div>
      )}
    </div>
  );
};
