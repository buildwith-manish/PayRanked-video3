import React from 'react';
import {useDesignFrame} from '../../clock';
import {glide, tween} from '../../motion';
import {C} from '../../theme';
import {CountMoney} from '../../video2/parts';
import {FONT3, MOTION, NUM3, ROLE3, TYPE3, usd} from '../system3';

export interface RentEquationProps {
  /** Monthly rent (data.ts rentMonthly). */
  rentMonthly: number;
  /** Yearly rent (data.ts rentYearly). Shown as given, never recomputed here. */
  rentYearly: number;
  /** Pay needed (data.ts neededPay). */
  needed: number;
  /** The affordability share as text, e.g. "30%". */
  share?: string;
  /** Design frames (caller's timeline) when each piece lands. Tie each to the word that says it. */
  rentAt: number;   // "$1,620 /mo" counts up
  yearAt: number;   // "x 12 = $19,440 /yr" lands
  divAt: number;    // "/ 30%" lands
  needAt: number;   // "= $64,800 needed" counts up
  /** Design frame the whole row starts to recede (dim), and the frame it is gone. Omit to stay. */
  dimAt?: number;
  dimTo?: number;
  goneAt?: number;
  /** Count length for the two counting figures. Default MOTION.countFrames. */
  dur?: number;
  style?: React.CSSProperties;
}

const FIG = TYPE3.support;     // 64: the supporting-number minimum
const FIG_END = 80;            // the answer is the biggest figure of the row
const UNIT = TYPE3.labelMin;   // 36: units and captions

/** One piece of the equation: fades and rises in at its frame. */
const Piece: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const f = useDesignFrame();
  const p = tween(f, at, MOTION.enterFrames, glide);
  return (
    <span style={{display: 'inline-flex', alignItems: 'baseline', gap: 10, opacity: p, transform: `translateY(${(1 - p) * 14}px)`, whiteSpace: 'nowrap'}}>
      {children}
    </span>
  );
};

const Op: React.FC<{children: React.ReactNode}> = ({children}) => (
  <span style={{fontFamily: FONT3.num, fontWeight: 600, fontSize: FIG, color: C.muted, lineHeight: 1}}>{children}</span>
);
const Unit: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = C.muted}) => (
  <span style={{fontFamily: FONT3.label, fontWeight: 600, fontSize: UNIT, color, lineHeight: 1}}>{children}</span>
);

/**
 * The rule made visible, built left to right as it is spoken:
 *   $1,620 /mo  x 12 = $19,440 /yr  / 30%  = $64,800 needed
 * Rent is white (the input), the answer is amber (needed). No glow, no overshoot; the row dims once the bar arrives and
 * is gone when the gap lands. Every number comes from data.ts.
 */
export const RentEquation: React.FC<RentEquationProps> = ({rentMonthly, rentYearly, needed, share = '30%', rentAt, yearAt, divAt, needAt, dimAt, dimTo = 0.35, goneAt, dur = MOTION.countFrames, style}) => {
  const f = useDesignFrame();
  const dim = dimAt === undefined ? 0 : tween(f, dimAt, MOTION.enterFrames, glide);
  const gone = goneAt === undefined ? 0 : tween(f, goneAt, MOTION.exitFrames, glide);
  const opacity = (1 - dim * (1 - dimTo)) * (1 - gone);
  if (opacity <= 0.001) return null;
  return (
    <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 20, width: '100%', opacity, fontFamily: FONT3.num, ...NUM3, ...style}}>
      <Piece at={rentAt}>
        <CountMoney from={0} to={rentMonthly} at={rentAt} dur={dur} color={C.text} size={FIG} style={{textShadow: 'none'}} />
        <Unit>/mo</Unit>
      </Piece>
      <Piece at={yearAt}>
        <Op>×</Op>
        <span style={{fontFamily: FONT3.num, fontWeight: 700, fontSize: FIG, color: C.text, lineHeight: 1}}>12</span>
        <Op>=</Op>
        <span style={{fontFamily: FONT3.num, fontWeight: 700, fontSize: FIG, color: C.text, lineHeight: 1}}>{usd(rentYearly)}</span>
        <Unit>/yr</Unit>
      </Piece>
      <Piece at={divAt}>
        <Op>÷</Op>
        <span style={{fontFamily: FONT3.num, fontWeight: 700, fontSize: FIG, color: C.text, lineHeight: 1}}>{share}</span>
      </Piece>
      <Piece at={needAt}>
        <Op>=</Op>
        <CountMoney from={0} to={needed} at={needAt} dur={dur} color={ROLE3.need} size={FIG_END} style={{textShadow: 'none'}} />
        <Unit color={ROLE3.need}>needed</Unit>
      </Piece>
    </div>
  );
};
