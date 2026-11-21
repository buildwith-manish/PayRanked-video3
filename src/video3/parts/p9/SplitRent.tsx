/**
 * Clip v3_31: "But that is only one way to rent. Split it with someone, and every city clears the line. Rent alone, and none
 * does. The problem is real, and it depends on whether you pay alone."
 * Two panels, same ten cities in the same (countdown) order: split rent (surplus per city) against rent alone (shortBy per city).
 * Every figure from data.ts; a pill is mint when the figure clears the line and red when it does not, by the sign in data.ts.
 *   1 "only" / "one"  kicker "only one way to rent"
 *   2 "split"         left panel "Split it with someone" enters with ten empty slots
 *   3 "every"         ten pills fill in turn, ending near "clears"; the count (citiesWhereSplitRentClears of cityCount) lands on "clears"
 *   4 second "rent"   right panel "Rent alone" enters, its ten pills fill in turn
 *   5 "none"          the count (citiesThatAffordOnOnePaycheck) slams in red
 *   6 "problem"       "The problem is real"; "depends" brings in "and it depends on whether you pay alone", "pay" lights "alone"
 * "real" is a position estimate in the alignment (cueSource 'chars'), so beat 6 rides on "problem". "none" resolves as a prefix match.
 * Not rendered: panel and pill sizes, caption widths and the end hold are unchecked by eye. No hold is added here: the part
 * composition decides how the last frame is held.
 * iOS look (step 13): the two panels are glass cards, each city row is a glass pill with the role colour as its ring. Rows are one column per panel
 * (was two): at the 36 px label minimum a name + figure pair no longer fits a half-width two-column pill. Fill order and every cue are unchanged.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {C} from '../../../theme';
import {countdown, facts, Metro} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {EASE3, FONT3, MOTION, NUM3, ROLE3, RULE_LABEL, SAFE, TRACK3, TYPE, TYPE3, WEIGHT3, glassStyle3, usd} from '../../system3';
import {GlassCard, Presence9, ramp} from './ios9';

const ID = 'v3_31';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const splitRentBeats = {
  only: w('only'),
  split: w('split'),
  every: w('every'),
  clears: w('clears'),
  alone: w('rent', 2),
  none: w('none'),
  problem: w('problem'),
  depends: w('depends'),
  pay: w('pay'),
} as const;
const b = splitRentBeats;

export const SPLIT_RENT_FRAMES = localEnd(ID) - localStart(ID);

const n = countdown.length;
const PILL_STEP = 3;
const leftPillAt = (i: number) => b.every + i * PILL_STEP;
const rightPillAt = (i: number) => b.alone + MOTION.stagger + i * PILL_STEP;

const cues: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.4, hero = false) => cues.push({sfx, at: localStart(ID) + at, gain, hero});
add('pop', b.only, 0.3);
add('whoosh_s', b.split - 4, 0.3);
for (let i = 0; i < n; i += 2) add('tick_0', leftPillAt(i), 0.16);
add('hit_med', b.clears, 0.45);
add('whoosh_s', b.alone - 4, 0.3);
for (let i = 0; i < n; i += 2) add('tick_0', rightPillAt(i), 0.16);
add('hit_big', b.none, 0.6, true);
add('hit_small', b.problem, 0.35);
export const splitRentCues: Cue[] = cues.sort((x, y) => x.at - y.at);

const PANEL_W = (SAFE.right - SAFE.left - 48) / 2;
const PANEL_TOP = 170;
// One column of ten rows per panel. Row text is 36 px (TYPE3.labelMin): "Philadelphia" + "+$21,550" in Inter is about 400 px, far inside the 788 px row.
// Heights: header 118 (title 48 px + sub-line 36 px on the left, the count at 64 px on the right), ten rows of 46 px with a 4 px gap = 496, 16 px at the bottom.
const PAD = 20;
const ROW_H = 46;
const ROW_GAP = 4;
const ROW_FONT = TYPE3.labelMin;
const GRID_TOP = 118;
const PANEL_H = GRID_TOP + countdown.length * ROW_H + (countdown.length - 1) * ROW_GAP + 16;

/** One city row: an empty dashed slot that a glass pill replaces (fade + small spring) at its own cue-spaced frame. */
const Pill: React.FC<{m: Metro; i: number; f: number; at: number; value: number}> = ({m, i, f, at, value}) => {
  const dur = MOTION.enterFrames * 0.7;
  const p = ramp(f, at, dur);
  const settle = ramp(f, at, dur, EASE3.settle);
  const ok = value > 0;
  const col = ok ? ROLE3.clear : ROLE3.gap;
  return (
    <div style={{position: 'absolute', left: PAD, top: GRID_TOP + i * (ROW_H + ROW_GAP), width: PANEL_W - 2 * PAD, height: ROW_H}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 12, border: `2px dashed rgba(141,162,187,0.35)`, boxSizing: 'border-box', opacity: 1 - p}} />
      <div style={{position: 'absolute', inset: 0, ...glassStyle3({level: 1, radius: 'sm', accent: col}), opacity: p, transform: `scale(${0.94 + 0.06 * settle})`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, padding: '0 20px', boxSizing: 'border-box', overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, background: col, opacity: 0.14}} />
        <span style={{position: 'relative', fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: ROW_FONT, letterSpacing: TRACK3.label, lineHeight: 1, color: C.text, whiteSpace: 'nowrap'}}>{m.name}</span>
        <span style={{position: 'relative', fontFamily: FONT3.num, fontWeight: WEIGHT3.support, fontSize: ROW_FONT, letterSpacing: TRACK3.label, lineHeight: 1, color: col, ...NUM3, whiteSpace: 'nowrap'}}>
          {ok ? '+' : '\u2212'}{usd(Math.abs(value))}
        </span>
      </div>
    </div>
  );
};

const Panel: React.FC<{f: number; left: number; at: number; title: string; sub: string; accent: string; count: number; countAt: number; values: number[]; pillAt: (i: number) => number}> =
  ({f, left, at, title, sub, accent, count, countAt, values, pillAt}) => {
    const cp = ramp(f, countAt, MOTION.slamFrames);
    const cs = 1.25 - 0.25 * ramp(f, countAt, MOTION.slamFrames, EASE3.settle);
    return (
      <GlassCard at={at} dy={30} scaleFrom={0.97} level={2} radius="lg" accent={accent}
        style={{position: 'absolute', left, top: PANEL_TOP, width: PANEL_W, height: PANEL_H}}>
        <div style={{position: 'absolute', left: PAD + 8, top: 12, fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: TYPE.name, letterSpacing: TRACK3.label, lineHeight: 1.1, color: C.text, whiteSpace: 'nowrap'}}>{title}</div>
        <div style={{position: 'absolute', left: PAD + 8, top: 68, fontFamily: FONT3.label, fontWeight: WEIGHT3.label, fontSize: TYPE3.labelMin, letterSpacing: TRACK3.label, lineHeight: 1.1, color: C.muted, whiteSpace: 'nowrap'}}>{sub}</div>
        <div style={{position: 'absolute', right: PAD + 8, top: 20, display: 'flex', alignItems: 'baseline', gap: 12, opacity: cp, transform: `scale(${cs})`, transformOrigin: 'right center'}}>
          <span style={{fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE.stat, lineHeight: 1, letterSpacing: TRACK3.support, color: accent, ...NUM3}}>{count}</span>
          <span style={{fontFamily: FONT3.label, fontWeight: WEIGHT3.label, fontSize: TYPE3.labelMin, letterSpacing: TRACK3.label, color: C.muted}}>of {facts.cityCount}</span>
        </div>
        {countdown.map((m, i) => <Pill key={m.name} m={m} i={i} f={f} at={pillAt(i)} value={values[i]} />)}
      </GlassCard>
    );
  };

const Inner: React.FC = () => {
  const f = useDesignFrame();
  const kickP = ramp(f, b.only - 6, MOTION.enterFrames);
  const kickS = ramp(f, b.only - 6, MOTION.enterFrames, EASE3.settle);
  const payP = ramp(f, b.pay, MOTION.enterFrames * 0.7);
  const splitCol = facts.citiesWhereSplitRentClears === facts.cityCount ? ROLE3.clear : ROLE3.gap;
  const aloneCol = facts.citiesThatAffordOnOnePaycheck === 0 ? ROLE3.gap : ROLE3.clear;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top + 40, fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: TYPE.name, letterSpacing: TRACK3.label, color: C.muted, opacity: kickP, transform: `translateY(${(1 - kickS) * -10}px)`}}>
        Only one way to rent, measured on the {RULE_LABEL}
      </div>
      <Panel f={f} left={SAFE.left} at={b.split} title="Split it with someone" sub="half the rent each" accent={splitCol}
        count={Math.round(facts.citiesWhereSplitRentClears * ramp(f, b.clears, MOTION.countFrames, EASE3.count))} countAt={b.clears}
        values={countdown.map((m) => m.splitRentSurplus)} pillAt={leftPillAt} />
      <Panel f={f} left={SAFE.left + PANEL_W + 48} at={b.alone} title="Rent alone" sub="one paycheck, the whole rent" accent={aloneCol}
        count={facts.citiesThatAffordOnOnePaycheck} countAt={b.none}
        values={countdown.map((m) => m.gap)} pillAt={rightPillAt} />
      <div style={{position: 'absolute', left: SAFE.left, top: 836, width: SAFE.right - SAFE.left, textAlign: 'center'}}>
        <Presence9 at={b.problem} dy={16} style={{fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE.title, letterSpacing: TRACK3.hero, lineHeight: 1.1, color: C.text}}>The problem is real</Presence9>
        <Presence9 at={b.depends} dy={12} style={{fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: TYPE.name, letterSpacing: TRACK3.label, color: C.muted, marginTop: 8}}>
          and it depends on whether you pay <span style={{color: payP > 0.5 ? ROLE3.need : C.muted, fontWeight: WEIGHT3.hero}}>alone</span>
        </Presence9>
      </div>
    </div>
  );
};

export const SplitRent: React.FC = () => {
  const frames = localEnd(ID) - localStart(ID);
  return (
    <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
      <Shot3 frames={frames} enter="none" exit="none" punchAts={[b.clears, b.none]}>
        <Inner />
      </Shot3>
    </Sequence>
  );
};
