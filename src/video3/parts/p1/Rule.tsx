/**
 * Clip v3_04: "Here is the rule. Housing is called affordable when rent stays under thirty percent of your income. That means your
 * yearly pay should be at least yearly rent divided by point three. Or, easier: monthly rent times forty. I'll say it once; after
 * that it is on screen."
 *
 * RuleFormula is the SHARED formula component (Part 9 can mount it in its own Sequence with its own beats). It is adapted from
 * video 2's MethodFormula (pods joined by a light pulse, an operator circle that pops, a chip under it) but holds no figures:
 * the 0.3 and the 40 come from data.ts (RENT_SHARE_RULE, NEEDED_PAY_MULTIPLE). Two rows, each optional (pass only the beats of
 * the row you want; a single row is centred):
 *   row 1  [ yearly rent ] --(÷ 0.3)--> [ pay needed ]
 *   row 2  [ monthly rent ] --(× 40)--> [ pay needed ]
 * All beats are DESIGN frames in the caller's timeline; the caller wraps it in a Sequence (it is absolute, inset 0).
 *
 * Scene beats (cue words; run `npx tsx` on layout3 to see cueSource):
 *   "rule"     kicker "the rule"
 *   "thirty"   headline pill "affordable: rent under 30% of income"
 *   "yearly" (2nd) yearly-rent pod; "divided" the ÷ circle + pulse; "three" the 0.3 chip lands (punch) and the result pod follows
 *   "or"       the tag "or, easier" beside row 2; "monthly" monthly-rent pod; "times" the × circle; "forty" the 40 chip lands with a hit
 *   "screen"   both result pods glow ("after that it is on screen")
 * Not rendered: pod text widths, the row positions (430 / 700 px) and the circle size are unchecked by eye.
 */
import React from 'react';
import {interpolate, Sequence} from 'remotion';
import {tween} from '../../../motion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {C} from '../../../theme';
import {NEEDED_PAY_MULTIPLE, RENT_SHARE_RULE, round0} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {Glass} from '../../components/Glass';
import {EASE3, FONT3, MOTION, NUM3, ROLE3, SAFE, TRACK3, TYPE, TYPE3, WEIGHT3, squircle3} from '../../system3';

/** Progress of a move from `at` over `dur` design frames through an EASE3 curve (default: the iOS enter curve); same start and end as the old cubic-out ramp. */
const ramp = (f: number, at: number, dur: number, ease: (t: number) => number = EASE3.enter) =>
  interpolate(f, [at, at + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
/** Full-round shapes (pills, circles): Glass sets corner-shape squircle, this puts them back to round. */
const ROUND = {cornerShape: 'round'} as React.CSSProperties;

export interface RuleFormulaBeats {
  kicker?: number;
  headline?: number;
  /** row 1: yearly rent ÷ 0.3 */
  yearlyRent?: number;
  divide?: number;
  share?: number;
  pay?: number;
  /** row 2: monthly rent × 40 */
  tag?: number;
  monthlyRent?: number;
  times?: number;
  multiple?: number;
  pay2?: number;
  /** stage-1 income bar: the rent share fills on `under`; the bar and its "income" label enter one enter-length before that (`housing` is no longer used for the bar). Both optional. */
  housing?: number;
  under?: number;
  /** both result pods glow from here */
  settle?: number;
}

/* ---- layout (px) ---- */
const SW = SAFE.right - SAFE.left;
export const RULE_EQ = {
  numSize: TYPE3.support,    // 64: text inside a box
  labelSize: TYPE3.labelMin, // 36: caption under a box
  padX: 28,
  padY: 16,
  gap: 20,                   // between boxes / circle / "="
  circle: 88,
  eqSize: 64,
  numEm: 0.66,               // estimated advance per character (display font, 800)
  labelEm: 0.56,             // estimated advance per character (label font, 600)
  push: 0.04,                // background push 1.00 -> 1.04 over the clip
} as const;

type Part = {kind: 'box' | 'op' | 'eq'; text: string; caption?: string};
/** Estimated width of one part, and of the whole row. Pure: scripts/check_v3_rent_equation.ts reads it. */
export const ruleRowWidth = (parts: Part[]): number => {
  const w = parts.map((q) =>
    q.kind === 'op' ? RULE_EQ.circle : q.kind === 'eq' ? Math.ceil(RULE_EQ.eqSize * 0.7) : Math.ceil(Math.max(q.text.length * RULE_EQ.numSize * RULE_EQ.numEm + 2 * RULE_EQ.padX, (q.caption ?? '').length * RULE_EQ.labelSize * RULE_EQ.labelEm)),
  );
  return w.reduce((x, y) => x + y, 0) + (parts.length - 1) * RULE_EQ.gap;
};
const rowParts = (rent: string, caps: [string, string, string], op: string, num: string): Part[] => [
  {kind: 'box', text: rent, caption: caps[0]},
  {kind: 'op', text: op},
  {kind: 'box', text: num, caption: caps[1]},
  {kind: 'eq', text: '='},
  {kind: 'box', text: 'income needed', caption: caps[2]},
];
export const RULE_ROW1 = (): Part[] => rowParts('yearly rent', ['what you pay in a year', '30% share', 'pay you need'], '\u00F7', String(RENT_SHARE_RULE));
export const RULE_ROW2 = (): Part[] => rowParts('monthly rent', ['what you pay in a month', 'the shortcut', 'pay you need'], '\u00D7', String(NEEDED_PAY_MULTIPLE));

/** One formula box (Glass): drops in with a small translate + fade, caption under it. `pulseOnLand` pulses once when it lands (the result box). `fill` tints it with a role colour. */
const FBox: React.FC<{at: number; text: string; caption: string; color: string; fill?: string; pulseOnLand?: boolean; glow?: number}> = ({at, text, caption, color, fill, pulseOnLand = false, glow = 0}) => {
  const f = useDesignFrame();
  const p = tween(f, at, 16, EASE3.settle);
  const op = tween(f, at, 8, EASE3.enter);
  const since = f - (at + 14);
  const pulse = pulseOnLand && since > 0 && since < 18 ? Math.sin((since / 18) * Math.PI) : 0;
  const lit = Math.max(glow, pulse);
  return (
    <div style={{flex: '0 0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: op, transform: `translateY(${(1 - p) * -24}px) scale(${1 + 0.05 * pulse})`}}>
      <Glass level={pulseOnLand ? 3 : 2} radius="card" accent={color} padding={`${RULE_EQ.padY}px ${RULE_EQ.padX}px`} style={{fontFamily: FONT3.num, fontWeight: WEIGHT3.support, letterSpacing: TRACK3.support, fontSize: RULE_EQ.numSize, lineHeight: 1.05, color, whiteSpace: 'nowrap', ...NUM3}}>
        {fill && <div style={{position: 'absolute', inset: 0, ...squircle3('card'), background: fill, pointerEvents: 'none'}} />}
        {lit > 0 && <div style={{position: 'absolute', inset: 0, ...squircle3('card'), boxShadow: `0 0 ${24 + 40 * lit}px ${color}66`, pointerEvents: 'none'}} />}
        <span style={{position: 'relative'}}>{text}</span>
      </Glass>
      <div style={{fontFamily: FONT3.label, fontWeight: WEIGHT3.label, letterSpacing: TRACK3.label, fontSize: RULE_EQ.labelSize, lineHeight: 1.1, color: C.muted, whiteSpace: 'nowrap'}}>{caption}</div>
    </div>
  );
};

/** The operator sits in a small Glass circle between two boxes. */
const OpCircle: React.FC<{at: number; text: string}> = ({at, text}) => {
  const f = useDesignFrame();
  const p = tween(f, at, 14, EASE3.settle);
  const op = tween(f, at, 8, EASE3.enter);
  return (
    <Glass level={1} radius="pill" accent={ROLE3.need} style={{...ROUND, flex: '0 0 auto', width: RULE_EQ.circle, height: RULE_EQ.circle, marginBottom: RULE_EQ.labelSize + 14, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: op, transform: `translateY(${(1 - p) * -16}px)`, fontFamily: FONT3.num, fontWeight: WEIGHT3.support, fontSize: RULE_EQ.eqSize, lineHeight: 1, color: ROLE3.need}}>{text}</Glass>
  );
};

/** One equation as a row of boxes: [rent] (op) [number] = [income needed]. Each box drops in, staggered; the result pulses once on landing. */
const Equation: React.FC<{rentAt: number; opAt: number; numAt: number; resAt: number; rent: string; caps: [string, string, string]; op: string; num: string; glow: number; outAt?: number}> = ({rentAt, opAt, numAt, resAt, rent, caps, op, num, glow, outAt}) => {
  const f = useDesignFrame();
  const out = outAt === undefined ? 1 : 1 - ramp(f, outAt, MOTION.exitFrames, EASE3.exit);
  if (out <= 0.001) return null;
  const eqP = tween(f, resAt - 9, 12, EASE3.enter);
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: SW, top: 270, bottom: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: RULE_EQ.gap, opacity: out}}>
      <FBox at={rentAt} text={rent} caption={caps[0]} color={C.text} />
      <OpCircle at={opAt} text={op} />
      <FBox at={numAt} text={num} caption={caps[1]} color={ROLE3.need} fill={`${ROLE3.need}1F`} />
      <div style={{flex: '0 0 auto', width: Math.ceil(RULE_EQ.eqSize * 0.7), marginBottom: RULE_EQ.labelSize + 14, textAlign: 'center', fontFamily: FONT3.num, fontWeight: WEIGHT3.support, fontSize: RULE_EQ.eqSize, lineHeight: 1, color: C.muted, opacity: eqP, transform: `translateY(${(1 - eqP) * 8}px)`}}>=</div>
      <FBox at={resAt} text="income needed" caption={caps[2]} color={ROLE3.need} fill={`${ROLE3.need}33`} pulseOnLand glow={glow} />
    </div>
  );
};

/** Stage 1: "the rule" Glass pill rises a few px and fades in (settle spring) with one soft expanding ring. Larger than the old kicker pill. */
const KickerPill: React.FC<{at: number; text: string}> = ({at, text}) => {
  const f = useDesignFrame();
  const p = tween(f, at, 20, EASE3.settle);
  const op = tween(f, at, 8, EASE3.enter);
  const ring = tween(f, at + 8, 26, EASE3.enter);
  if (op <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', justifyContent: 'center'}}>
      <div style={{position: 'relative', opacity: op, transform: `translateY(${(1 - p) * 16}px)`}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 999, border: `3px solid ${C.text}`, opacity: 0.55 * (1 - ring), transform: `scale(${1 + 0.35 * ring})`}} />
        <Glass level={2} radius="pill" padding="16px 52px" style={{...ROUND, fontFamily: FONT3.label, fontWeight: WEIGHT3.support, letterSpacing: TRACK3.label, fontSize: TYPE.name, lineHeight: 1.1, color: C.text, whiteSpace: 'nowrap'}}>{text}</Glass>
      </div>
    </div>
  );
};

/** Stage 2: the green Glass pill rises a few px and fades in; the 30 counts up inside it. */
const RulePill: React.FC<{at: number; value: number}> = ({at, value}) => {
  const f = useDesignFrame();
  const p = tween(f, at, MOTION.enterFrames, EASE3.settle);
  const op = tween(f, at, MOTION.enterFrames, EASE3.enter);
  if (f < at - 1) return null;
  const shown = Math.round(value * tween(f, at, MOTION.countFrames, EASE3.count));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 244, display: 'flex', justifyContent: 'center'}}>
      <Glass level={2} radius="pill" accent={ROLE3.clear} padding="12px 36px" style={{...ROUND, transform: `translateY(${(1 - p) * 16}px)`, opacity: op, fontFamily: FONT3.label, fontWeight: WEIGHT3.support, letterSpacing: TRACK3.label, fontSize: TYPE.name, lineHeight: 1.1, color: ROLE3.clear, whiteSpace: 'nowrap', ...NUM3}}>
        rent under <span style={{display: 'inline-block', minWidth: '2ch', textAlign: 'right'}}>{shown}</span>% of income
      </Glass>
    </div>
  );
};

/** Fills the quiet seconds before the formula: an income bar whose first 30% is rent (value from data.ts). Leaves before the formula. It is mounted only when
 *  needed (the caller starts it one enter-length before the fill, never from the clip start): no empty track sits on screen early. */
const ShareBar: React.FC<{track: number; housingAt: number; fillAt: number; outAt: number}> = ({track, housingAt, fillAt, outAt}) => {
  const f = useDesignFrame();
  const BAR_W = 1200;
  const BAR_H = 72;
  const TOP = 560;
  const base = tween(f, track, 18, EASE3.enter);
  const reveal = tween(f, housingAt, MOTION.enterFrames, EASE3.enter);
  const fill = tween(f, fillAt, 24, EASE3.count);
  const out = 1 - ramp(f, outAt, MOTION.exitFrames, EASE3.exit);
  if (out <= 0.001) return null;
  const rentPx = BAR_W * RENT_SHARE_RULE;
  return (
    <div style={{position: 'absolute', left: (1920 - BAR_W) / 2, top: TOP, width: BAR_W, height: BAR_H + 70, opacity: out * base, transform: `translateY(${(1 - base) * 16}px)`}}>
      <Glass level={1} radius="pill" style={{...ROUND, position: 'absolute', left: 0, top: 0, width: BAR_W, height: BAR_H, opacity: 0.55 + 0.45 * reveal}} />
      {fill > 0.002 && <div style={{position: 'absolute', left: 0, top: 0, width: rentPx, height: BAR_H, background: ROLE3.need, clipPath: `inset(0px ${rentPx * (1 - fill)}px 0px 0px round ${BAR_H / 2}px)`}} />}
      <div style={{position: 'absolute', left: 0, top: BAR_H + 14, width: rentPx, textAlign: 'center', opacity: fill, fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: TYPE3.labelMin, lineHeight: 1.1, color: ROLE3.need}}>rent</div>
      <div style={{position: 'absolute', right: 0, top: BAR_H + 14, opacity: reveal, fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: TYPE3.labelMin, lineHeight: 1.1, color: C.muted}}>income</div>
    </div>
  );
};

/** The shared rule formula. Stage order: pill springs in -> income bar and green pill (30 counts up) -> formula boxes drop in -> row 2.
 *  Position: absolute, inset 0 (mount it inside the caller's Sequence / Shot3). `pushFrames` > 0 adds a slow background push 1.00 -> 1.04 over that many frames. */
export const RuleFormula: React.FC<{beats: RuleFormulaBeats; pushFrames?: number}> = ({beats: b, pushFrames = 0}) => {
  const f = useDesignFrame();
  const row1 = b.yearlyRent !== undefined && b.divide !== undefined && b.share !== undefined && b.pay !== undefined;
  const row2 = b.monthlyRent !== undefined && b.times !== undefined && b.multiple !== undefined && b.pay2 !== undefined;
  const glowP = b.settle === undefined ? 0 : ramp(f, b.settle, 20);
  const breathe = b.settle !== undefined && f >= b.settle ? 0.5 + 0.5 * Math.sin((f - b.settle) / 14) : 0;
  const glow = glowP * (0.4 + 0.5 * breathe);
  const row2At = b.tag ?? b.monthlyRent;
  const push = pushFrames > 0 ? 1 + RULE_EQ.push * Math.min(1, Math.max(0, f / pushFrames)) : 1;
  // row 1 holds until just before row 2's first box, so the frames between "or" and "monthly" are not empty
  const row1Out = row2 && row2At !== undefined ? Math.max(row2At, (b.monthlyRent ?? row2At) - MOTION.exitFrames) : undefined;
  const stage1 = b.kicker !== undefined && b.headline !== undefined && b.yearlyRent !== undefined && b.housing !== undefined && b.under !== undefined;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', transform: `scale(${push})`, transformOrigin: '50% 50%'}}>
      {/* the bar is drawn only when it is needed: it enters one enter-length before the rent share fills ("rent stays under"), not from the clip start */}
      {stage1 && <ShareBar track={b.under! - MOTION.enterFrames} housingAt={b.under! - MOTION.enterFrames} fillAt={b.under!} outAt={b.yearlyRent! - 14} />}
      {b.kicker !== undefined && <KickerPill at={b.kicker} text="the rule" />}
      {b.headline !== undefined && <RulePill at={b.headline} value={round0(RENT_SHARE_RULE * 100)} />}
      {row1 && <Equation rentAt={b.yearlyRent!} opAt={b.divide!} numAt={b.share!} resAt={b.pay!} rent="yearly rent" caps={['what you pay in a year', '30% share', 'pay you need']} op={'\u00F7'} num={String(RENT_SHARE_RULE)} glow={row2 ? 0 : glow} outAt={row1Out} />}
      {row2 && <Equation rentAt={b.monthlyRent!} opAt={b.times!} numAt={b.multiple!} resAt={b.pay2!} rent="monthly rent" caps={['what you pay in a month', 'the shortcut', 'pay you need']} op={'\u00D7'} num={String(NEEDED_PAY_MULTIPLE)} glow={glow} />}
    </div>
  );
};

const ID = 'v3_04';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const ruleP1Beats = {
  rule: w('rule'),
  thirty: w('thirty'),
  yearly: w('yearly', 2),
  divided: w('divided'),
  three: w('three'),
  or: w('or'),
  monthly: w('monthly'),
  times: w('times'),
  forty: w('forty'),
  screen: w('screen'),
} as const;
const b = ruleP1Beats;


/** What RuleFormula is given in this scene. */
export const ruleP1FormulaBeats: RuleFormulaBeats = {
  kicker: b.rule,
  headline: b.thirty,
  yearlyRent: b.yearly,
  divide: b.divided,
  share: b.three,
  pay: b.three + MOTION.enterFrames,
  tag: b.or,
  monthlyRent: b.monthly,
  times: b.times,
  multiple: b.forty,
  pay2: b.forty + MOTION.enterFrames,
  housing: w('housing'),
  under: w('under'),
  settle: b.screen,
};

export const RULE_P1_FRAMES = localEnd(ID) - localStart(ID);

const cues: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.4, hero = false) => cues.push({sfx, at: localStart(ID) + at, gain, hero});
add('pop', b.rule, 0.3);
add('chip_0', b.thirty, 0.3);
add('pop', b.yearly, 0.25);
add('pop', b.divided, 0.25);
add('hit_med', b.three, 0.45);
add('chip_1', ruleP1FormulaBeats.pay!, 0.3);
add('pop', b.monthly, 0.25);
add('pop', b.times, 0.25);
add('hit_big', b.forty, 0.55, true);
add('chip_1', ruleP1FormulaBeats.pay2!, 0.3);
export const ruleP1Cues: Cue[] = cues.sort((x, y) => x.at - y.at);

/** Mount at Part 1's timeline; places itself at the clip start. */
export const Rule: React.FC = () => (
  <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
    <Shot3 frames={RULE_P1_FRAMES} enter="none" exit="none" punchAts={[b.three, b.forty]}>
      <RuleFormula beats={ruleP1FormulaBeats} pushFrames={RULE_P1_FRAMES} />
    </Shot3>
  </Sequence>
);

