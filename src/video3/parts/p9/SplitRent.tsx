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
 */
import React from 'react';
import {Easing, interpolate, Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {C} from '../../../theme';
import {countdown, facts, Metro} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {CARD, FONT, MOTION, NUM3, ROLE3, RULE_LABEL, SAFE, TYPE, TYPE3, usd} from '../../system3';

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

const ramp = (f: number, at: number, dur: number) =>
  interpolate(f, [at, at + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

const PANEL_W = (SAFE.right - SAFE.left - 48) / 2;
const PANEL_TOP = 190;
const PANEL_H = 560;
// P9B-FIX: two panels of (1728 - 48) / 2 = 840 px fill the safe width, so a 440 px pill (2 x 440 + gap + padding = 940 px per panel) cannot fit.
// Instead: panel padding 28 -> 20 and pill gap 16 -> 12 give 394 px pills (was 384), pill padding 18 -> 14, name + figure drop one step to
// TYPE3.floor (28 px, from TYPE.caption 30), and the row keeps a hard 24 px gap. Measured from the font files (Satoshi 700 name, Clash Display
// 800 figure with the widest digit for tabular numerals): longest pair "Philadelphia" 160 + "+$21,550" 146 = 306 px in 394 - 4 - 28 = 362 px
// inner width = 56 px clear (was 17 px at 30 px / 384 px; the render showed 4 to 8 px, so the real text runs about 20 px wider than the metrics:
// still about 36 px clear).
const PAD = 20;
const PILL_GAP = 12;
const PILL_FONT = TYPE3.floor;
const PILL_NAME_FIG_GAP = 24;
const PILL_W = (PANEL_W - 2 * PAD - PILL_GAP) / 2;
const PILL_H = 64;
const GRID_TOP = 190;

const Pill: React.FC<{m: Metro; i: number; f: number; at: number; value: number}> = ({m, i, f, at, value}) => {
  const p = ramp(f, at, MOTION.enterFrames * 0.7);
  const ok = value > 0;
  const col = ok ? ROLE3.clear : ROLE3.gap;
  const col2 = i % 2;
  const row = Math.floor(i / 2);
  return (
    <div style={{position: 'absolute', left: PAD + col2 * (PILL_W + PILL_GAP), top: GRID_TOP + row * (PILL_H + 14), width: PILL_W, height: PILL_H}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 16, border: `2px dashed rgba(141,162,187,0.35)`, opacity: 1 - p}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 16, background: `${col}22`, border: `2px solid ${col}`, opacity: p, transform: `scale(${0.92 + 0.08 * p})`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: PILL_NAME_FIG_GAP, padding: '0 14px', boxSizing: 'border-box'}}>
        <span style={{fontFamily: FONT.text, fontWeight: 700, fontSize: PILL_FONT, color: C.text, whiteSpace: 'nowrap'}}>{m.name}</span>
        <span style={{fontFamily: FONT.num, fontWeight: 800, fontSize: PILL_FONT, color: col, ...NUM3, whiteSpace: 'nowrap'}}>
          {ok ? '+' : '\u2212'}{usd(Math.abs(value))}
        </span>
      </div>
    </div>
  );
};

const Panel: React.FC<{f: number; left: number; at: number; title: string; sub: string; accent: string; count: number; countAt: number; values: number[]; pillAt: (i: number) => number}> =
  ({f, left, at, title, sub, accent, count, countAt, values, pillAt}) => {
    const p = ramp(f, at, MOTION.enterFrames);
    const cp = ramp(f, countAt, MOTION.slamFrames);
    const cs = 1.25 - 0.25 * cp;
    return (
      <div style={{position: 'absolute', left, top: PANEL_TOP, width: PANEL_W, height: PANEL_H, borderRadius: CARD.radius, background: CARD.fill, boxShadow: CARD.shadow, border: `2px solid ${accent}`, opacity: p, transform: `translateY(${(1 - p) * 30}px)`}}>
        <div style={{position: 'absolute', left: PAD, top: 22, fontFamily: FONT.text, fontWeight: 800, fontSize: TYPE.name, color: C.text, whiteSpace: 'nowrap'}}>{title}</div>
        <div style={{position: 'absolute', left: PAD, top: 84, fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.caption, color: C.muted, whiteSpace: 'nowrap'}}>{sub}</div>
        <div style={{position: 'absolute', right: PAD, top: 14, display: 'flex', alignItems: 'baseline', gap: 12, opacity: cp, transform: `scale(${cs})`, transformOrigin: 'right center'}}>
          <span style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.figure, lineHeight: 1, color: accent}}>{count}</span>
          <span style={{fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.caption, color: C.muted}}>of {facts.cityCount}</span>
        </div>
        {countdown.map((m, i) => <Pill key={m.name} m={m} i={i} f={f} at={pillAt(i)} value={values[i]} />)}
      </div>
    );
  };

const Inner: React.FC = () => {
  const f = useDesignFrame();
  const kickP = ramp(f, b.only - 6, MOTION.enterFrames);
  const probP = ramp(f, b.problem, MOTION.enterFrames);
  const depP = ramp(f, b.depends, MOTION.enterFrames);
  const payP = ramp(f, b.pay, MOTION.enterFrames * 0.7);
  const splitCol = facts.citiesWhereSplitRentClears === facts.cityCount ? ROLE3.clear : ROLE3.gap;
  const aloneCol = facts.citiesThatAffordOnOnePaycheck === 0 ? ROLE3.gap : ROLE3.clear;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top + 40, fontFamily: FONT.text, fontWeight: 800, fontSize: TYPE.name, color: C.muted, opacity: kickP, transform: `translateY(${(1 - kickP) * -10}px)`}}>
        Only one way to rent, measured on the {RULE_LABEL}
      </div>
      <Panel f={f} left={SAFE.left} at={b.split} title="Split it with someone" sub="half the rent each" accent={splitCol}
        count={Math.round(facts.citiesWhereSplitRentClears * ramp(f, b.clears, MOTION.countFrames))} countAt={b.clears}
        values={countdown.map((m) => m.splitRentSurplus)} pillAt={leftPillAt} />
      <Panel f={f} left={SAFE.left + PANEL_W + 48} at={b.alone} title="Rent alone" sub="one paycheck, the whole rent" accent={aloneCol}
        count={facts.citiesThatAffordOnOnePaycheck} countAt={b.none}
        values={countdown.map((m) => m.gap)} pillAt={rightPillAt} />
      <div style={{position: 'absolute', left: SAFE.left, top: 800, width: SAFE.right - SAFE.left, textAlign: 'center'}}>
        <div style={{fontFamily: FONT.text, fontWeight: 800, fontSize: TYPE.title, color: C.text, opacity: probP, transform: `translateY(${(1 - probP) * 16}px)`}}>The problem is real</div>
        <div style={{fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.name, color: C.muted, marginTop: 10, opacity: depP, transform: `translateY(${(1 - depP) * 12}px)`}}>
          and it depends on whether you pay <span style={{color: payP > 0.5 ? ROLE3.need : C.muted, fontWeight: 800}}>alone</span>
        </div>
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
