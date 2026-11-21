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
import {Easing, interpolate, Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {C} from '../../../theme';
import {NEEDED_PAY_MULTIPLE, RENT_SHARE_RULE, round0} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {FONT, MOTION, ROLE3, SAFE, TYPE, heroShadow} from '../../system3';

const ramp = (f: number, at: number, dur: number) =>
  interpolate(f, [at, at + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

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
  /** both result pods glow from here */
  settle?: number;
}

const TERM = TYPE.number; // 132 px: every formula term is at least 120 px
const SW = SAFE.right - SAFE.left;

/** One term of the formula: it slams in on its word and nothing else on its row moves. */
const Term: React.FC<{at: number; color?: string; glow?: number; children: React.ReactNode}> = ({at, color = C.text, glow = 0, children}) => {
  const f = useDesignFrame();
  const p = ramp(f, at, MOTION.slamFrames);
  return (
    <span style={{display: 'inline-block', opacity: Math.min(1, p * 2), transform: `scale(${1.35 - 0.35 * p})`, color, fontFamily: FONT.num, fontWeight: 800, fontSize: TERM, lineHeight: 1.1, whiteSpace: 'nowrap', textShadow: `${heroShadow(color)}${glow > 0 ? `, 0 0 ${24 + 60 * glow}px ${color}` : ''}`}}>
      {children}
    </span>
  );
};

/** One equation on two lines, built a term at a time: line 1 `rent op number`, line 2 `= pay needed`. */
const Equation: React.FC<{rentAt: number; opAt: number; numAt: number; resAt: number; rent: string; op: string; num: string; glow: number; outAt?: number}> = ({rentAt, opAt, numAt, resAt, rent, op, num, glow, outAt}) => {
  const f = useDesignFrame();
  const out = outAt === undefined ? 1 : 1 - ramp(f, outAt, MOTION.exitFrames);
  if (out <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: SW, top: 270, bottom: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 44, opacity: out}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 48}}>
        <Term at={rentAt}>{rent}</Term>
        <Term at={opAt} color={ROLE3.need}>{op}</Term>
        <Term at={numAt} color={ROLE3.need}>{num}</Term>
      </div>
      <Term at={resAt} color={ROLE3.need} glow={glow}>{'= pay needed'}</Term>
    </div>
  );
};

const Pill: React.FC<{at: number; top: number; text: string; color: string; size?: number; outAt?: number}> = ({at, top, text, color, size = TYPE.caption, outAt}) => {
  const f = useDesignFrame();
  const p = ramp(f, at, MOTION.enterFrames) * (outAt === undefined ? 1 : 1 - ramp(f, outAt, MOTION.exitFrames));
  if (p <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', opacity: p, transform: `translateY(${(1 - p) * 12}px)`}}>
      <div style={{fontFamily: FONT.text, fontWeight: 800, fontSize: size, color, padding: '10px 30px', borderRadius: 999, background: 'rgba(255,255,255,0.06)', border: `2px solid ${color}88`, whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};

/** The shared rule formula, filling the frame one term at a time (>= 120 px). One equation on screen at a time: row 1 leaves when row 2 starts.
 *  Position: absolute, inset 0 (mount it inside the caller's Sequence / Shot3). Beats are the same as before. */
export const RuleFormula: React.FC<{beats: RuleFormulaBeats}> = ({beats: b}) => {
  const f = useDesignFrame();
  const row1 = b.yearlyRent !== undefined && b.divide !== undefined && b.share !== undefined && b.pay !== undefined;
  const row2 = b.monthlyRent !== undefined && b.times !== undefined && b.multiple !== undefined && b.pay2 !== undefined;
  const glowP = b.settle === undefined ? 0 : ramp(f, b.settle, 20);
  const breathe = b.settle !== undefined && f >= b.settle ? 0.5 + 0.5 * Math.sin((f - b.settle) / 14) : 0;
  const glow = glowP * (0.4 + 0.5 * breathe);
  const row2At = b.tag ?? b.monthlyRent;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {b.kicker !== undefined && <Pill at={b.kicker} top={120} text="the rule" color={C.muted} />}
      {b.headline !== undefined && <Pill at={b.headline} top={200} text={`rent under ${round0(RENT_SHARE_RULE * 100)}% of income`} color={ROLE3.clear} size={TYPE.name} />}
      {row1 && <Equation rentAt={b.yearlyRent!} opAt={b.divide!} numAt={b.share!} resAt={b.pay!} rent="yearly rent" op={'\u00F7'} num={String(RENT_SHARE_RULE)} glow={row2 ? 0 : glow} outAt={row2 ? row2At : undefined} />}
      {row2 && <Equation rentAt={b.monthlyRent!} opAt={b.times!} numAt={b.multiple!} resAt={b.pay2!} rent="monthly rent" op={'\u00D7'} num={String(NEEDED_PAY_MULTIPLE)} glow={glow} />}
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
      <RuleFormula beats={ruleP1FormulaBeats} />
    </Shot3>
  </Sequence>
);

