import React from 'react';
import {useDesignFrame} from '../../clock';
import {glide, tween} from '../../motion';
import {FONT, MOTION, NUM3, ROLE3, RULE_LABEL, TYPE3} from '../system3';

export interface NeedLineProps {
  /** x position in px inside the parent (use xFor(value, max, width) from system3 so it sits on the chart's scale). */
  x: number;
  /** Top and height in px: span the rows of a sorted horizontal bar chart. */
  top: number;
  height: number;
  /** Design frame (30 fps) when the line starts to draw, top to bottom. */
  at: number;
  /** Design frames the line takes to draw. Default MOTION.enterFrames. */
  dur?: number;
  /** Text above the line. Default RULE_LABEL ("30% line", from data.ts). Pass '' for none. */
  label?: string;
  /** Colour. Default ROLE3.need. */
  color?: string;
  /** Where the label sits relative to the line: 'center' (default), 'left' (ends at the line) or 'right' (starts at the line). */
  labelAlign?: 'center' | 'left' | 'right';
  /** NEW. Put the label under the line instead of above it, so two lines in one chart can keep their labels apart. Default false. */
  labelBelow?: boolean;
  style?: React.CSSProperties;
}

/**
 * The "30% line" as a standalone marker: a dashed vertical line that draws down through a chart, with a label (36 px, never
 * smaller). Position it with `x`; it does not know your data, so every figure stays in the caller. When two lines share a
 * chart, give one `labelBelow` or different `labelAlign`s so their labels cannot meet.
 */
export const NeedLine: React.FC<NeedLineProps> = ({
  x, top, height, at, dur = MOTION.enterFrames, label = RULE_LABEL, color = ROLE3.need, labelAlign = 'center', labelBelow = false, style,
}) => {
  const f = useDesignFrame();
  const draw = tween(f, at, dur, glide);
  const labelP = tween(f, at + dur * 0.6, MOTION.enterFrames - 4, glide);
  const shift = labelAlign === 'center' ? '-50%' : labelAlign === 'left' ? '-100%' : '0%';
  const dash = `repeating-linear-gradient(to bottom, ${color} 0 14px, transparent 14px 24px)`;
  const labelTop = labelBelow ? top + height + 14 : top - TYPE3.labelMin - 18;
  const slide = labelBelow ? (1 - labelP) * 8 : (1 - labelP) * -8;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0, ...style}}>
      <div style={{position: 'absolute', left: x - 2, top, width: 4, height, background: dash, clipPath: `inset(0 0 ${(1 - draw) * 100}% 0)`, filter: `drop-shadow(0 0 8px ${color}88)`}} />
      {label !== '' && (
        <div style={{position: 'absolute', left: x, top: labelTop, transform: `translateX(${shift}) translateY(${slide}px)`, opacity: labelP, whiteSpace: 'nowrap', fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE3.labelMin, lineHeight: 1, letterSpacing: '0.06em', textTransform: 'uppercase', color, ...NUM3}}>
          {label}
        </div>
      )}
    </div>
  );
};
