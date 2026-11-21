/**
 * Clip v3_29: "So what would it take? In Chicago, rent would have to fall about 16 percent, or pay rise about 18 percent. In Miami, rent
 * would have to fall about 43 percent, or pay rise about 77 percent. That is a bigger change than any budget can make."
 * Two cards side by side, Chicago (the smallest gap) and Miami, each with two bars on ONE shared scale: rentMustFallPct and payMustRisePct.
 * Every figure from data.ts (byName). CountdownRail stays at 1. Beats:
 *   1 "what"      headline "So what would it take?"
 *   2 "chicago"   Chicago card; "rent" label, "fall" the rent bar grows to the first "percent"; "pay" label, "rise" the pay bar grows to the second
 *   3 "miami"     Miami card (deep red rim); the same two rows at "rent" / "fall" and "pay" / "rise" (third and fourth "percent")
 *   4 "bigger"    the closing line "A bigger change than any budget can make"; Miami's card lights (punch)
 * "budget" is mis-aligned in this clip ("anybody"), so the closing line rides on "bigger".
 * iOS look (step 12): the two cards are glass squircles (role-colour ring; Miami's lights with a thicker inner ring, no glow), counts on EASE3.count over the same cue spans,
 * the closing line is a glass pill (72 px so it fits between the margins in Inter). No start, end, duration or hold frame moved.
 * Not rendered. Card sizes and the shared bar scale (Miami's pay rise = full width) are unchecked by eye.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {CountdownRail} from '../../components/CountdownRail';
import {byName, round0} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {EASE3, FONT3, MOTION, NUM3, ROLE3, SAFE, TRACK3, TYPE, TYPE3, WEIGHT3, glassStyle3} from '../../system3';
import {Presence, ramp, rampTo} from './ios8';
import {DEEP_RED} from '../p7/Phoenix';
import {FinaleLight, SlowPush} from './finale';

const ID = 'v3_29';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const whatItTakesBeats = {
  what: w('what'),
  chicago: w('chicago'),
  chRent: w('rent', 1),
  chFall: w('fall', 1),
  chPay: w('pay', 1),
  chRise: w('rise', 1),
  chRentDone: w('percent', 1),
  chPayDone: w('percent', 2),
  miami: w('miami'),
  miRent: w('rent', 2),
  miFall: w('fall', 2),
  miRentDone: w('percent', 3),
  miPay: w('pay', 2),
  miRise: w('rise', 2),
  miPayDone: w('percent', 4),
  bigger: w('bigger'),
} as const;
const b = whatItTakesBeats;

export const WHAT_IT_TAKES_FRAMES = localEnd(ID) - localStart(ID);

const chicago = byName['Chicago'];
const miami = byName['Miami'];
const CARD_W = 830;
const CARD_H = 620;
const GAP = 60;
const LEFT = (1920 - (CARD_W * 2 + GAP)) / 2;
const TOP = 230;

const grow = (f: number, at: number, to: number) => rampTo(f, at, to, EASE3.count);

/** One large card: ONE hero stat (the rent cut, spoken first), TYPE.hero size, counting on its words; the pay rise is a small second line. */
const BigCard: React.FC<{x: number; at: number; name: string; rim: string; lit: number; fallAt: number; fallDone: number; riseAt: number; riseDone: number; labelAt: number; payAt: number; fall: number; rise: number; color: string}> = ({x, at, name, rim, lit, fallAt, fallDone, riseAt, riseDone, labelAt, payAt, fall, rise, color}) => {
  const f = useDesignFrame();
  const p = grow(f, fallAt, fallDone);
  const q = grow(f, riseAt, riseDone);
  return (
    <Presence at={at} dy={22} scaleFrom={0.97} style={{position: 'absolute', left: x, top: TOP, width: CARD_W, height: CARD_H}}>
      <div style={{width: '100%', height: '100%', boxSizing: 'border-box', padding: '34px 40px', ...glassStyle3({level: lit > 0.01 ? 3 : 2, radius: 'lg', accent: rim}), boxShadow: `${glassStyle3({level: lit > 0.01 ? 3 : 2, radius: 'lg', accent: rim}).boxShadow}, inset 0 0 0 ${3 * lit}px ${rim}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, textAlign: 'center'}}>
        <div style={{fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, letterSpacing: `${TRACK3.support}em`, fontSize: TYPE.title, color: '#E8EEF7'}}>{name}</div>
        <Presence at={labelAt} dy={6}>
          <div style={{fontFamily: FONT3.label, fontSize: TYPE.label, fontWeight: WEIGHT3.support, letterSpacing: `${TRACK3.caps}em`, color: ROLE3.need, textTransform: 'uppercase'}}>rent would have to fall</div>
        </Presence>
        <div style={{...NUM3, fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, letterSpacing: `${TRACK3.hero}em`, fontSize: TYPE.hero, lineHeight: 1, color, opacity: p > 0.01 ? 1 : 0}}>-{round0(fall * p)}%</div>
        <Presence at={payAt} dy={8}>
          <div style={{...NUM3, fontFamily: FONT3.num, fontWeight: WEIGHT3.support, letterSpacing: `${TRACK3.support}em`, fontSize: TYPE.stat, color: ROLE3.earn, marginTop: 10}}>
            or pay +{round0(rise * q)}%
          </div>
        </Presence>
      </div>
    </Presence>
  );
};

const Scene: React.FC = () => {
  const f = useDesignFrame();
  const lit = ramp(f, b.bigger, MOTION.enterFrames);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Presence at={b.what} dy={10} style={{position: 'absolute', left: SAFE.left, top: SAFE.top + 20, fontFamily: FONT3.label, fontSize: TYPE3.labelMin, fontWeight: WEIGHT3.support, letterSpacing: `${TRACK3.caps}em`, color: ROLE3.ghost, textTransform: 'uppercase'}}>
        So what would it take?
      </Presence>
      <BigCard x={LEFT} at={b.chicago} name={chicago.name} rim={ROLE3.ghost} lit={0} labelAt={b.chRent} fallAt={b.chFall} fallDone={b.chRentDone} payAt={b.chPay} riseAt={b.chRise} riseDone={b.chPayDone} fall={chicago.rentMustFallPct} rise={chicago.payMustRisePct} color={ROLE3.need} />
      <BigCard x={LEFT + CARD_W + GAP} at={b.miami} name={miami.name} rim={DEEP_RED} lit={lit} labelAt={b.miRent} fallAt={b.miFall} fallDone={b.miRentDone} payAt={b.miPay} riseAt={b.miRise} riseDone={b.miPayDone} fall={miami.rentMustFallPct} rise={miami.payMustRisePct} color={DEEP_RED} />
      <div style={{position: 'absolute', left: 0, right: 0, top: TOP + CARD_H + 44, display: 'flex', justifyContent: 'center'}}>
        <Presence at={b.bigger} dy={14} scaleFrom={0.97} style={{...glassStyle3({level: 2, radius: 'lg', accent: DEEP_RED}), padding: '12px 48px', textAlign: 'center', fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, letterSpacing: `${TRACK3.support}em`, fontSize: TYPE.title - 12, color: '#E8EEF7'}}>
          A bigger change than any budget can make
        </Presence>
      </div>
    </div>
  );
};

const Framed: React.FC = () => (
  <SlowPush frames={WHAT_IT_TAKES_FRAMES}>
  <Shot3 frames={WHAT_IT_TAKES_FRAMES} enter="none" exit="none" drift={0.64} punchAts={[b.miPayDone, b.bigger]}>
    <FinaleLight />
    <Scene />
    <CountdownRail current={miami.countdownNumber} at={0} style={{position: 'absolute', right: 1920 - SAFE.right, top: SAFE.top + 20}} />
  </Shot3>
  </SlowPush>
);

export const MiamiWhatItTakes: React.FC = () => (
  <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
    <Framed />
  </Sequence>
);

/* SFX cues: design frames from the START OF THE PART (localStart + beat). */
const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.4, hero = false) => out.push({sfx, at: o + at, gain, hero});
add('pop', b.what, 0.3);
add('whoosh_m', b.chicago, 0.35);
add('tick_0', b.chFall, 0.3);
add('tick_1', b.chRise, 0.3);
add('hit_med', b.chPayDone, 0.4);
add('whoosh_m', b.miami, 0.4);
add('tick_0', b.miFall, 0.3);
add('tick_1', b.miRise, 0.3);
add('hit_med', b.miPayDone, 0.55);
add('hit_big', b.bigger, 0.65, true);
export const whatItTakesCues: Cue[] = out.sort((a, c) => a.at - c.at);
