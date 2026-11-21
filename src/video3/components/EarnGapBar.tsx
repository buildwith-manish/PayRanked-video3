/**
 * EarnGapBar: the "earned vs needed" bar for the Chicago payoff beat (clip v3_06), built in Task P-POLISH.
 * Order of motion (all DESIGN frames in the caller's timeline):
 *   railAt   faint track fades in (so the hero is never empty before the bar starts)
 *   at       green bar fills from width 0 to earned/scale over `dur` (40) frames on EASE3.enter; its label counts up beside the bar end
 *   lineAt   amber line drops in from above AFTER the bar has settled (default at + dur + 4), one small pulse, caption "needed to afford rent: $X"
 *   gapAt    hatched amber-outline segment fills between the bar end and the line; bracket + "$X short" (needed - earned, computed here)
 * Every number comes from the props (data.ts). The bar is drawn as a clipped pill so its left edge is round with no seam or highlight
 * line; nothing is drawn until the first pixel of width exists. Position: relative, width `width`, height is fixed (no layout jump).
 * Nothing here ends: after gapAt + gapDur every value clamps, so the finished bar simply holds until the Sequence ends.
 */
import React from 'react';
import {useDesignFrame} from '../../clock';
import {glide, tween} from '../../motion';
import {C} from '../../theme';
import {BAR3, EASE3, FONT3, MOTION, NUM3, ROLE3, TYPE3, usd, xFor} from '../system3';

export interface EarnGapBarProps {
  earned: number;
  needed: number;
  /** green bar starts to fill */
  at: number;
  /** track fades in here (default: at) */
  railAt?: number;
  /** fill length in design frames (default 40) */
  dur?: number;
  /** amber line drops (default: at + dur + 4, after the bar settles) */
  lineAt?: number;
  /** hatched gap fills; never earlier than the line has landed */
  gapAt?: number;
  gapDur?: number;
  /** px width of the whole scale (default BAR3.fullWidth) */
  width?: number;
  /** the scale runs this fraction past the larger value so the line never sits on the margin */
  headroom?: number;
  style?: React.CSSProperties;
}

export const EARN_BAR_H = 88;
const LABEL = TYPE3.label;          // 40
const ROW = LABEL + 14;
const CHAR = 0.6;
const DROP_PX = 70;                 // the line falls this far into place
const PULSE_FRAMES = 14;

/** Layout of the rows (px), exported so the scene can size around it. */
export const earnGapBarHeight = ROW /* line caption */ + 14 + EARN_BAR_H + 10 + ROW /* earned label + bracket row */ + 8 + ROW /* short label */;

export const EarnGapBar: React.FC<EarnGapBarProps> = ({earned, needed, at, railAt, dur = 40, lineAt, gapAt, gapDur = 20, width = BAR3.fullWidth, headroom = 0.12, style}) => {
  const f = useDesignFrame();
  const max = Math.max(earned, needed) * (1 + Math.max(0, headroom));
  const earnPx = xFor(earned, max, width);
  const needPx = xFor(needed, max, width);
  const shortBy = Math.max(0, needed - earned);
  const gapPx = Math.max(0, needPx - earnPx);

  const tLine = lineAt ?? at + dur + 4;
  const tGap = Math.max(gapAt ?? tLine + MOTION.enterFrames, tLine + MOTION.enterFrames);

  const rail = tween(f, railAt ?? at, MOTION.enterFrames, glide);
  const grow = tween(f, at, dur, EASE3.enter);
  const drop = tween(f, tLine, MOTION.enterFrames, EASE3.hit);       // lands with a small overshoot
  const lineOpacity = tween(f, tLine, 6, EASE3.enter);
  const sincePulse = f - (tLine + MOTION.enterFrames - 4);
  const pulse = sincePulse > 0 && sincePulse < PULSE_FRAMES ? Math.sin((sincePulse / PULSE_FRAMES) * Math.PI) : 0;
  const gapP = tween(f, tGap, gapDur, EASE3.count);
  const brk = tween(f, tGap + 6, MOTION.enterFrames, glide);

  const top = ROW + 14;
  const bottom = top + EARN_BAR_H;
  const rowTop = bottom + 10;                       // earned label + bracket share this row
  const shortTop = rowTop + ROW + 8;
  const r = EARN_BAR_H / 2;

  // earned label: right-aligned to the bar end (minus 16 px), travelling with it while it fills; flips to the inside-left while the bar is short
  const earnedNow = Math.round(earned * grow);
  const earnedText = `${usd(earnedNow)} earned`;
  const earnedW = `${usd(earned)} earned`.length * LABEL * CHAR;
  const barEnd = earnPx * grow;
  const earnLeft = Math.max(0, barEnd - 16 - earnedW);

  // line caption: right-aligned to the line
  const needText = `needed to afford rent: ${usd(needed)}`;
  const needW = needText.length * LABEL * CHAR;
  const needAlignRight = needPx - 16 >= needW;

  const shortText = `${usd(Math.round(shortBy * gapP))} short`;
  const shortW = `${usd(shortBy)} short`.length * LABEL * CHAR;
  const shortLeft = Math.min(width - shortW, Math.max(0, earnPx + gapPx / 2 - shortW / 2));

  return (
    <div style={{position: 'relative', width, height: earnGapBarHeight, fontFamily: FONT3.label, ...style}}>
      {/* track */}
      <div style={{position: 'absolute', left: 0, top, width, height: EARN_BAR_H, borderRadius: r, background: 'rgba(255,255,255,0.06)', opacity: rail}} />

      {/* hatched amber-outline gap, drawn BEHIND the bar and tucked under its round end so no notch shows */}
      {gapPx > 0 && gapP > 0.001 && (
        <div style={{position: 'absolute', left: earnPx - r, top, width: (gapPx + r) * gapP, height: EARN_BAR_H, boxSizing: 'border-box', borderRadius: `${r}px ${12}px ${12}px ${r}px`, border: `3px solid ${ROLE3.need}`, background: `repeating-linear-gradient(-45deg, ${ROLE3.need}55 0px, ${ROLE3.need}55 8px, transparent 8px, transparent 18px)`}} />
      )}

      {/* green bar: a pill clipped from the right, so the left end is round at every width and nothing exists at 0 */}
      {grow > 0.002 && (
        <div style={{position: 'absolute', left: 0, top, width: earnPx, height: EARN_BAR_H, background: ROLE3.earn, clipPath: `inset(0px ${earnPx * (1 - grow)}px 0px 0px round ${r}px)`}} />
      )}

      {/* earned label, counting up beside the bar end */}
      <div style={{position: 'absolute', left: earnLeft, top: rowTop, opacity: Math.min(1, grow * 6), whiteSpace: 'nowrap', fontFamily: FONT3.label, fontWeight: 700, fontSize: LABEL, lineHeight: 1.1, color: ROLE3.earn, ...NUM3}}>{earnedText}</div>

      {/* amber line: drops in from above, exactly the bar's height, one small pulse */}
      {lineOpacity > 0.001 && (
        <>
          <div style={{position: 'absolute', left: needPx - 3, top: top - (1 - drop) * DROP_PX, width: 6, height: EARN_BAR_H, background: ROLE3.need, opacity: lineOpacity, transform: `scaleX(${1 + 0.9 * pulse})`, borderRadius: 2}} />
          <div style={{position: 'absolute', left: needPx, top: top - (1 - drop) * DROP_PX - ROW - 14 + (1 - drop) * 0, transform: `translateX(${needAlignRight ? '-100%' : '0'}) scale(${1 + 0.05 * pulse})`, transformOrigin: needAlignRight ? 'right center' : 'left center', paddingRight: needAlignRight ? 16 : 0, paddingLeft: needAlignRight ? 0 : 16, opacity: lineOpacity, whiteSpace: 'nowrap', fontFamily: FONT3.label, fontWeight: 700, fontSize: LABEL, lineHeight: 1.1, color: ROLE3.need, ...NUM3}}>{needText}</div>
        </>
      )}

      {/* bracket under the gap + "$X short" */}
      {gapPx > 0 && brk > 0.001 && (
        <>
          <div style={{position: 'absolute', left: earnPx, top: rowTop + 6, width: gapPx * brk, height: 18, boxSizing: 'border-box', borderLeft: `3px solid ${ROLE3.need}`, borderRight: `3px solid ${ROLE3.need}`, borderBottom: `3px solid ${ROLE3.need}`, borderRadius: '0 0 8px 8px', opacity: brk}} />
          <div style={{position: 'absolute', left: shortLeft, top: shortTop, opacity: brk, transform: `translateY(${(1 - brk) * 10}px)`, whiteSpace: 'nowrap', fontFamily: FONT3.label, fontWeight: 700, fontSize: LABEL, lineHeight: 1.1, color: C.text, ...NUM3}}>{shortText}</div>
        </>
      )}
    </div>
  );
};
