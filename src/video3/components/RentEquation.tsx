import React from 'react';
import {useDesignFrame} from '../../clock';
import {glide, tween} from '../../motion';
import {C} from '../../theme';
import {CountMoney} from '../../video2/parts';
import {FONT3, MOTION, NUM3, ROLE3, SAFE, TYPE3, usd} from '../system3';

export interface RentEquationProps {
  /** Monthly rent (data.ts rentMonthly). */
  rentMonthly: number;
  /** Yearly rent (data.ts rentYearly). Shown as given, never recomputed here. */
  rentYearly: number;
  /** Pay needed (data.ts neededPay). */
  needed: number;
  /** The affordability share as text, e.g. "30%". */
  share?: string;
  /** The yearly multiplier as text, e.g. "12". Default "12" (months in a year, not a data.ts figure). */
  months?: string;
  /** Design frames (caller's timeline) when each piece lands. Tie each to the word that says it. */
  rentAt: number;   // [monthly rent] box slides in and counts up
  yearAt: number;   // "x12" badge, then the [yearly rent] box
  divAt: number;    // "/30%" badge
  needAt: number;   // [pay needed] box (amber, larger) slides in and counts up
  /** Design frame the whole row starts to recede (dim), and the frame it is gone. Omit to stay. */
  dimAt?: number;
  dimTo?: number;
  goneAt?: number;
  /** Count length for the two counting figures. Default MOTION.countFrames. */
  dur?: number;
  style?: React.CSSProperties;
}

/* ---- layout constants (px). The same numbers feed the JSX and rentEquationLayout(), so the node check measures what is drawn. ---- */
export const EQ = {
  numSize: TYPE3.support,    // 64: the two input boxes
  numSizeEnd: 80,            // the answer box is larger
  labelSize: TYPE3.labelMin, // 36: label under each number
  badgeSize: 44,             // operator badge text
  padX: 28,                  // horizontal padding inside a box
  padY: 18,
  gap: 12,                   // space between a box and its badge (>= 12)
  badgePadX: 22,
  badgeH: 64,
  numEm: 0.66,               // estimated advance per character, display font 700/800 (the real text runs wider than metrics, so rounded up)
  labelEm: 0.56,             // estimated advance per character, label font 600
} as const;

export interface EqItem {kind: 'box' | 'badge'; text: string; label?: string; width: number}

/** The row as data: widths are ESTIMATES from character counts. Pure, so a node script can check all ten cities. */
export const rentEquationLayout = (m: {rentMonthly: number; rentYearly: number; needed: number}, share = '30%', months = '12') => {
  const box = (text: string, label: string, size: number): EqItem => ({
    kind: 'box',
    text,
    label,
    width: Math.ceil(Math.max(text.length * size * EQ.numEm, label.length * EQ.labelSize * EQ.labelEm) + 2 * EQ.padX),
  });
  const badge = (text: string): EqItem => ({kind: 'badge', text, width: Math.ceil(text.length * EQ.badgeSize * EQ.numEm + 2 * EQ.badgePadX)});
  const items: EqItem[] = [
    box(usd(m.rentMonthly), 'monthly rent', EQ.numSize),
    badge(`×${months}`),
    box(usd(m.rentYearly), 'yearly rent', EQ.numSize),
    badge(`÷${share}`),
    box(usd(m.needed), 'pay needed', EQ.numSizeEnd),
  ];
  const total = items.reduce((s, it) => s + it.width, 0) + (items.length - 1) * EQ.gap;
  return {items, total, available: SAFE.right - SAFE.left, fits: total <= SAFE.right - SAFE.left};
};

/** One step of the equation: slides in from the left and fades in. */
const Slide: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, children, style}) => {
  const f = useDesignFrame();
  const p = tween(f, at, MOTION.enterFrames, glide);
  return <div style={{flex: '0 0 auto', opacity: p, transform: `translateX(${(1 - p) * -36}px)`, ...style}}>{children}</div>;
};

const Box: React.FC<{at: number; label: string; color: string; big?: boolean; children: React.ReactNode}> = ({at, label, color, big = false, children}) => (
  <Slide at={at}>
    <div
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', boxSizing: 'border-box',
        padding: `${EQ.padY + (big ? 8 : 0)}px ${EQ.padX}px`, borderRadius: 24,
        background: big ? `${ROLE3.need}1F` : 'rgba(255,255,255,0.06)', border: `2px solid ${big ? ROLE3.need : 'rgba(255,255,255,0.28)'}`,
        fontFamily: FONT3.num, ...NUM3,
      }}
    >
      {children}
      <span style={{fontFamily: FONT3.label, fontWeight: 600, fontSize: EQ.labelSize, lineHeight: 1.1, color: big ? ROLE3.need : C.muted}}>{label}</span>
    </div>
  </Slide>
);

/** The operator sits BETWEEN boxes, in its own badge. */
const Badge: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => (
  <Slide at={at}>
    <div style={{height: EQ.badgeH, padding: `0 ${EQ.badgePadX}px`, boxSizing: 'border-box', borderRadius: EQ.badgeH / 2, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.10)', border: `2px solid ${ROLE3.need}99`, fontFamily: FONT3.num, fontWeight: 700, fontSize: EQ.badgeSize, lineHeight: 1, color: ROLE3.need, whiteSpace: 'nowrap', ...NUM3}}>
      {children}
    </div>
  </Slide>
);

const NumText: React.FC<{size: number; color: string; children: React.ReactNode}> = ({size, color, children}) => (
  <span style={{fontFamily: FONT3.num, fontWeight: 800, fontSize: size, lineHeight: 1.05, color, ...NUM3}}>{children}</span>
);

/**
 * The rule made visible as a row of boxes, one per step, built left to right as it is spoken:
 *   [monthly rent $1,620]  x12  [yearly rent $19,440]  /30%  [pay needed $64,800]
 * Operators live in badges BETWEEN the boxes. Inputs are white, the answer is amber and larger. Each piece slides in from the left
 * with a fade (MOTION.enterFrames); the badge lands first, its box 4 frames later. Every number comes from data.ts. Widths are
 * estimated in rentEquationLayout() (checked for all ten cities by scripts/check_v3_rent_equation.ts); the row never wraps.
 */
export const RentEquation: React.FC<RentEquationProps> = ({rentMonthly, rentYearly, needed, share = '30%', months = '12', rentAt, yearAt, divAt, needAt, dimAt, dimTo = 0.35, goneAt, dur = MOTION.countFrames, style}) => {
  const f = useDesignFrame();
  const dim = dimAt === undefined ? 0 : tween(f, dimAt, MOTION.enterFrames, glide);
  const gone = goneAt === undefined ? 0 : tween(f, goneAt, MOTION.exitFrames, glide);
  const opacity = (1 - dim * (1 - dimTo)) * (1 - gone);
  if (opacity <= 0.001) return null;
  const stag = MOTION.stagger;
  return (
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: EQ.gap, width: '100%', opacity, ...style}}>
      <Box at={rentAt} label="monthly rent" color={C.text}>
        <CountMoney from={0} to={rentMonthly} at={rentAt} dur={dur} color={C.text} size={EQ.numSize} style={{textShadow: 'none', fontWeight: 800}} />
      </Box>
      <Badge at={yearAt}>×{months}</Badge>
      <Box at={yearAt + stag} label="yearly rent" color={C.text}>
        <NumText size={EQ.numSize} color={C.text}>{usd(rentYearly)}</NumText>
      </Box>
      <Badge at={divAt}>÷{share}</Badge>
      <Box at={needAt} label="pay needed" color={ROLE3.need} big>
        <CountMoney from={0} to={needed} at={needAt} dur={dur} color={ROLE3.need} size={EQ.numSizeEnd} style={{textShadow: 'none', fontWeight: 800}} />
      </Box>
    </div>
  );
};
