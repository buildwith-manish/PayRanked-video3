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
 * Not rendered. Card sizes and the shared bar scale (Miami's pay rise = full width) are unchecked by eye.
 */
import React from 'react';
import {Easing, interpolate, Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {CountdownRail} from '../../components/CountdownRail';
import {byName, round0} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {CARD, FONT, MOTION, ROLE3, SAFE, TYPE} from '../../system3';
import {Presence, ramp} from '../p4/presence';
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

const grow = (f: number, at: number, to: number) =>
  interpolate(f, [at, to], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

/** One large card: ONE hero stat (the rent cut, spoken first), TYPE.hero size, counting on its words; the pay rise is a small second line. */
const BigCard: React.FC<{x: number; at: number; name: string; rim: string; lit: number; fallAt: number; fallDone: number; riseAt: number; riseDone: number; labelAt: number; payAt: number; fall: number; rise: number; color: string}> = ({x, at, name, rim, lit, fallAt, fallDone, riseAt, riseDone, labelAt, payAt, fall, rise, color}) => {
  const f = useDesignFrame();
  const p = grow(f, fallAt, fallDone);
  const q = grow(f, riseAt, riseDone);
  return (
    <Presence at={at} dy={22} style={{position: 'absolute', left: x, top: TOP, width: CARD_W, height: CARD_H}}>
      <div style={{width: '100%', height: '100%', boxSizing: 'border-box', padding: '34px 40px', borderRadius: CARD.radius, background: CARD.fill, border: `3px solid ${rim}`, boxShadow: lit > 0.01 ? `0 0 ${90 * lit}px ${rim}88` : CARD.shadow, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, textAlign: 'center'}}>
        <div style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.title, color: '#E8EEF7'}}>{name}</div>
        <Presence at={labelAt} dy={6}>
          <div style={{fontFamily: FONT.text, fontSize: TYPE.label, fontWeight: 700, letterSpacing: 2, color: ROLE3.need, textTransform: 'uppercase'}}>rent would have to fall</div>
        </Presence>
        <div style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.hero, lineHeight: 1, color, fontVariantNumeric: 'tabular-nums', opacity: p > 0.01 ? 1 : 0, textShadow: `0 0 ${50 * lit}px ${color}88`}}>-{round0(fall * p)}%</div>
        <Presence at={payAt} dy={8}>
          <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.stat, color: ROLE3.earn, fontVariantNumeric: 'tabular-nums', marginTop: 10}}>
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
      <Presence at={b.what} dy={10} style={{position: 'absolute', left: SAFE.left, top: SAFE.top + 20, fontFamily: FONT.text, fontSize: TYPE.caption + 4, fontWeight: 700, letterSpacing: 3, color: ROLE3.ghost, textTransform: 'uppercase'}}>
        So what would it take?
      </Presence>
      <BigCard x={LEFT} at={b.chicago} name={chicago.name} rim={ROLE3.ghost} lit={0} labelAt={b.chRent} fallAt={b.chFall} fallDone={b.chRentDone} payAt={b.chPay} riseAt={b.chRise} riseDone={b.chPayDone} fall={chicago.rentMustFallPct} rise={chicago.payMustRisePct} color={ROLE3.need} />
      <BigCard x={LEFT + CARD_W + GAP} at={b.miami} name={miami.name} rim={DEEP_RED} lit={lit} labelAt={b.miRent} fallAt={b.miFall} fallDone={b.miRentDone} payAt={b.miPay} riseAt={b.miRise} riseDone={b.miPayDone} fall={miami.rentMustFallPct} rise={miami.payMustRisePct} color={DEEP_RED} />
      <Presence at={b.bigger} dy={14} style={{position: 'absolute', left: 0, right: 0, top: TOP + CARD_H + 44, textAlign: 'center', fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.title, color: '#E8EEF7'}}>
        A bigger change than any budget can make
      </Presence>
    </div>
  );
};

const Framed: React.FC = () => (
  <SlowPush frames={WHAT_IT_TAKES_FRAMES}>
  <Shot3 frames={WHAT_IT_TAKES_FRAMES} enter="none" exit="none" drift={0.8} punchAts={[b.miPayDone, b.bigger]}>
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
