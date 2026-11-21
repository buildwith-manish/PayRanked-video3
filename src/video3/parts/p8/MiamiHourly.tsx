/**
 * Clip v3_28: "In hourly terms, you would need to earn about $41 an hour to rent the typical Miami home on the rule. The typical worker
 * earns $23.39."
 * Two bars on one scale (hourlyNeeded, hourlyActual) with rolling dollar-and-cent counters, then the red gap between them
 * (hourlyNeeded - hourlyActual). Every figure from data.ts (byName). CountdownRail stays at 1. Beats:
 *   1 "in"      kicker "Miami, in hourly terms" ("hourly" is mis-aligned in this clip, so the kicker rides on the first word)
 *   2 "need"    needed bar grows and counts to hourlyNeeded (lands around "forty-one dollars")
 *   3 "rent"    tag "to rent the typical Miami home on the 30% line"
 *   4 "worker"  actual bar label; "earns" the bar grows and counts to hourlyActual, finishing on "nine" so the gap can start from the final bar end
 *   5 "nine"    the red gap segment fills between the two bar ends, with its figure and "an hour short" (punch)
 * iOS look (step 12): the two panels are glass squircle cards (role-colour ring, no glow), counts on EASE3.count over the same spans, the gap line is a glass pill;
 * the odometer wheels use Inter's tabular digit width (0.65 em, was 0.74 em for Clash Display). No start, end or duration moved.
 * Not rendered. Bar length, counter widths and the 24-frame gap fill (the clip ends about 20 frames after "cents") are unchecked by eye.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {CountdownRail} from '../../components/CountdownRail';
import {byName} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {EASE3, FONT3, MOTION, NUM3, ROLE3, RULE_LABEL, SAFE, TRACK3, TYPE, TYPE3, WEIGHT3, glassStyle3, heroSize3} from '../../system3';
import {PILL, Presence, ramp} from './ios8';
import {DEEP_RED} from '../p7/Phoenix';
import {FinaleLight, SlowPush} from './finale';
import {odometerPositions} from './odometer';

const ID = 'v3_28';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const miamiHourlyBeats = {
  start: w('in'),
  need: w('need'),
  rent: w('rent'),
  worker: w('worker'),
  earns: w('earns'),
  cents: w('cents'),
  gap: w('nine'),
} as const;
const b = miamiHourlyBeats;

export const MIAMI_HOURLY_FRAMES = localEnd(ID) - localStart(ID);

const city = byName['Miami'];
const needed = city.hourlyNeeded;
const actual = city.hourlyActual;
const gap = needed - actual;
const money = (v: number) => `$${v.toFixed(2)}`;
const grow = (f: number, at: number, dur: number) => ramp(f, at, dur, EASE3.count);

/**
 * Two panels, equal side margins (SAFE.left / SAFE.right), PANEL_GAP (>= 40) between them. A panel is 840 px wide (3 px border), so the
 * figure must leave PANEL_PAD (>= 32) px inside it on both sides. Clash Display has no tabular digits: the widest digit ("0") is 0.733 em,
 * so a wheel is 0.74 em wide (it was 0.6 em, which clipped the sides of 0, 4, 5 ...). "$dd.cc" is "$" 0.682 em + "." 0.305 em + 4 wheels
 * (measured from the font file at weight 700), OD_EM = 3.947 em; DIGIT is the largest size in the hero range (120 to 200) that fits.
 */
const PANEL_GAP = 48;
const PANEL_W = (SAFE.right - SAFE.left - PANEL_GAP) / 2; // 840
const PANEL_LEFT = SAFE.left;
const PANEL_BORDER = 3;
const PANEL_PAD = 40;
const WHEEL_EM = 0.65; // Inter tabular digit advance at weight 700 is 0.646 em (measured with fontkit)
const OD_EM = 0.655 + 0.269 + 4 * WHEEL_EM; // "$" 0.655 em + "." 0.269 em + 4 wheels
const DIGIT = heroSize3(Math.floor((PANEL_W - 2 * PANEL_BORDER - 2 * PANEL_PAD) / OD_EM)); // 191 px (was TYPE.hero 220)
const LINE = DIGIT * 1.05;
const PANEL_H = 560;
const PANEL_TOP = 200;

/** One odometer wheel: the digit stack 0..9,0 slides by `pos` (digit heights; see odometer.ts). */
const Wheel: React.FC<{pos: number; color: string}> = ({pos, color}) => (
  <div style={{width: DIGIT * WHEEL_EM, height: LINE, overflow: 'hidden', position: 'relative'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, transform: `translateY(${-pos * LINE}px)`}}>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n, i) => (
        <div key={i} style={{height: LINE, lineHeight: `${LINE}px`, textAlign: 'center', ...NUM3, fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: DIGIT, color}}>{n}</div>
      ))}
    </div>
  </div>
);

/** $dd.cc: wheels for tens, ones, tenths, hundredths of `shown` (the value times its count progress; `target` is the settled value). Offsets come from odometer.ts: every wheel rests exactly on its digit once settled. */
const Odometer: React.FC<{shown: number; target: number; color: string}> = ({shown, target, color}) => {
  const [tens, ones, tenths, hundredths] = odometerPositions(shown, target);
  const sym: React.CSSProperties = {height: LINE, lineHeight: `${LINE}px`, ...NUM3, fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: DIGIT, color};
  return (
    <div style={{display: 'flex', alignItems: 'flex-start'}}>
      <div style={sym}>$</div>
      <Wheel pos={tens} color={color} />
      <Wheel pos={ones} color={color} />
      <div style={sym}>.</div>
      <Wheel pos={tenths} color={color} />
      <Wheel pos={hundredths} color={color} />
    </div>
  );
};

const Panel: React.FC<{x: number; at: number; label: string; color: string; shown: number; target: number; children?: React.ReactNode}> = ({x, at, label, color, shown, target, children}) => (
  <Presence at={at} dy={22} scaleFrom={0.97} style={{position: 'absolute', left: x, top: PANEL_TOP, width: PANEL_W, height: PANEL_H}}>
    <div style={{width: '100%', height: '100%', boxSizing: 'border-box', ...glassStyle3({level: 3, radius: 'lg', accent: color}), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26}}>
      <div style={{fontFamily: FONT3.label, fontSize: TYPE.name, fontWeight: WEIGHT3.support, letterSpacing: `${TRACK3.caps}em`, color, textTransform: 'uppercase', textAlign: 'center'}}>{label}</div>
      <Odometer shown={shown} target={target} color={color} />
      <div style={{minHeight: TYPE3.labelMin + 8, fontFamily: FONT3.label, fontSize: TYPE3.labelMin, fontWeight: WEIGHT3.label, color: ROLE3.ghost, textAlign: 'center'}}>{children}</div>
    </div>
  </Presence>
);

const Scene: React.FC = () => {
  const f = useDesignFrame();
  const pNeed = grow(f, b.need, MOTION.countFrames + 24);
  const pAct = grow(f, b.earns, b.gap - b.earns); // the actual odometer finishes as the gap starts
  const pGap = grow(f, b.gap, 24);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Presence at={b.start} dy={8} style={{position: 'absolute', left: SAFE.left, top: SAFE.top + 20, fontFamily: FONT3.label, fontSize: TYPE3.labelMin, fontWeight: WEIGHT3.support, letterSpacing: `${TRACK3.caps}em`, color: ROLE3.ghost, textTransform: 'uppercase'}}>
        Miami, in hourly terms
      </Presence>
      <Panel x={PANEL_LEFT} at={b.need} label="needed an hour" color={ROLE3.need} shown={needed * pNeed} target={needed}>
        <Presence at={b.rent} dy={8}>to rent the typical Miami home on the {RULE_LABEL}</Presence>
      </Panel>
      <Panel x={PANEL_LEFT + PANEL_W + PANEL_GAP} at={b.worker} label="the typical worker earns" color={ROLE3.earn} shown={actual * pAct} target={actual} />
      <div style={{position: 'absolute', left: 0, right: 0, top: PANEL_TOP + PANEL_H + 44, display: 'flex', justifyContent: 'center'}}>
        <div style={{...glassStyle3({level: 2, radius: 'lg', accent: DEEP_RED}), padding: '8px 48px', textAlign: 'center', ...NUM3, fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, letterSpacing: `${TRACK3.hero}em`, fontSize: TYPE.number, lineHeight: 1, color: DEEP_RED, opacity: ramp(f, b.gap), transform: `translateY(${(1 - ramp(f, b.gap, MOTION.enterFrames, EASE3.settle)) * 14}px)`}}>
          {money(gap * pGap)} <span style={{fontFamily: FONT3.label, fontWeight: WEIGHT3.label, letterSpacing: 0, fontSize: TYPE.name}}>an hour short</span>
        </div>
      </div>
    </div>
  );
};

const Framed: React.FC = () => (
  <SlowPush frames={MIAMI_HOURLY_FRAMES}>
  <Shot3 frames={MIAMI_HOURLY_FRAMES} enter="none" exit="none" drift={0.64} punchAts={[b.gap]}>
    <FinaleLight />
    <Scene />
    <CountdownRail current={city.countdownNumber} at={0} style={{position: 'absolute', right: 1920 - SAFE.right, top: SAFE.top + 20}} />
  </Shot3>
  </SlowPush>
);

export const MiamiHourly: React.FC = () => (
  <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
    <Framed />
  </Sequence>
);

/* SFX cues: design frames from the START OF THE PART (localStart + beat). */
const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.4, hero = false) => out.push({sfx, at: o + at, gain, hero});
add('pop', b.start, 0.3);
add('whoosh_m', b.need, 0.35);
add('tick_0', b.need, 0.3);
add('hit_med', b.need + MOTION.countFrames, 0.45);
add('pop', b.rent, 0.25);
add('chip_0', b.worker, 0.35);
add('tick_1', b.earns, 0.3);
add('hit_big', b.gap, 0.6, true);
export const miamiHourlyCues: Cue[] = out.sort((a, c) => a.at - c.at);
