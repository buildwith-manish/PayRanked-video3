/**
 * Clip v3_27: "And here is the part people miss. Miami's rent is not the highest. Los Angeles and Washington both pay more. Miami's problem
 * is the paycheck: $48,640, the lowest of all ten. Third-highest rent, lowest pay. That is the combination."
 * A two-axis picture of all ten cities: x = typical monthly rent (rentMonthly), y = typical yearly pay (wageYearly). Every position comes from
 * data.ts (metros, byName, facts), scaled to the plot box; nothing is typed. CountdownRail stays at 1 (no glide). Beats:
 *   1 part..miami's   axes and the ten ghost dots fade in (staggered)
 *   2 miami's..highest Miami lights up (deep red), labelled
 *   3 highest..paycheck "highest rent" line; Los Angeles and Washington labelled ("los", "washington"); at "more" the band of higher rent
 *                      to the right of Miami's rent line (punch)
 *   4 paycheck..third  horizontal line at Miami's pay; the amount counts at "forty"; at "lowest" the tag "lowest of all ten" (punch)
 *   5 third..combination  tag "3rd-highest rent" on Miami's rent line (ordinal from data), then "lowest pay" on the pay line (second "lowest")
 *   6 combination      Miami pulses; the line "Third-highest rent, lowest pay" (punch)
 * Not rendered. Plot box, label positions (they may collide with a neighbouring dot) and caption widths are unchecked by eye.
 */
import React from 'react';
import {Easing, interpolate, Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {CountdownRail} from '../../components/CountdownRail';
import {byName, facts, metros, round0} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {FONT, FOOTER, MOTION, ROLE3, SAFE, TYPE, TYPE3, usd} from '../../system3';
import {NUM_WORDS, Presence, ramp} from '../p4/presence';
import {DEEP_RED} from '../p7/Phoenix';
import {FinaleLight, SlowPush} from './finale';

const ID = 'v3_27';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const miamiRentBeats = {
  part: w('part'),
  miami: w("miami's", 1),
  highest: w('highest', 1),
  los: w('los'),
  washington: w('washington'),
  more: w('more'),
  paycheck: w('paycheck'),
  forty: w('forty'),
  lowest: w('lowest', 1),
  third: w('third'),
  lowestPay: w('lowest', 2),
  combination: w('combination'),
} as const;
const b = miamiRentBeats;

export const MIAMI_RENT_FRAMES = localEnd(ID) - localStart(ID);

const miami = byName['Miami'];
const rentRank = [...metros].sort((a, z) => z.rentMonthly - a.rentMonthly).findIndex((m) => m.name === miami.name) + 1;
const ord = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({1: 'st', 2: 'nd', 3: 'rd'} as Record<number, string>)[n % 10] ?? 'th'}`;
const higherRent = facts.highestRentCities.filter((n) => n !== miami.name);
const topRent = [...metros].sort((a, z) => z.rentMonthly - a.rentMonthly)[0];

// plot box (px) and data domains, padded 8 %
const PLOT_L = SAFE.left + 130;
const PLOT_R = SAFE.right - 90;
const PLOT_T = 305;
const PLOT_B = 820;
const dom = (vals: number[]): [number, number] => {
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const pad = (hi - lo) * 0.08;
  return [lo - pad, hi + pad];
};
const [R0, R1] = dom(metros.map((m) => m.rentMonthly));
const [P0, P1] = dom(metros.map((m) => m.wageYearly));
const px = (rent: number) => PLOT_L + ((rent - R0) / (R1 - R0)) * (PLOT_R - PLOT_L);
const py = (pay: number) => PLOT_B - ((pay - P0) / (P1 - P0)) * (PLOT_B - PLOT_T);
const MX = px(miami.rentMonthly);
const MY = py(miami.wageYearly);

export const DOT_R = 26; // every city dot is large (was 15)
const LABEL_H = 48;
const LABEL_SIZE = TYPE3.label; // every label is 40 px (>= the 36 px floor)
const labelW = (name: string) => name.length * LABEL_SIZE * 0.58 + 4; // estimated text width
/**
 * Every dot is labelled. Greedy placement: for each city try its preferred side (left near the right edge), then the other side, at
 * dy = 0, -1, +1, -2, +2 label heights from the dot; take the first spot that stays inside the margins, covers no other dot and
 * overlaps no label already placed. (A plain "push labels apart" let a label sit on top of a neighbouring dot: Philadelphia over
 * Dallas, Dallas over Atlanta, Chicago over Philadelphia.) If nothing fits it falls back to dy = 0 on the preferred side.
 */
export const LABELS = (() => {
  const items = metros.map((m) => ({name: m.name, x: px(m.rentMonthly), y: py(m.wageYearly), left: px(m.rentMonthly) > PLOT_R - 300, ly: py(m.wageYearly)}));
  const placed: {x0: number; x1: number; y0: number; y1: number}[] = [];
  const rectOf = (it: (typeof items)[number], left: boolean, ly: number) => {
    const w = labelW(it.name);
    const x0 = left ? it.x - DOT_R - 14 - w : it.x + DOT_R + 14;
    return {x0, x1: x0 + w, y0: ly - LABEL_H / 2, y1: ly + LABEL_H / 2};
  };
  const ok = (it: (typeof items)[number], r: {x0: number; x1: number; y0: number; y1: number}) =>
    r.x0 >= SAFE.left && r.x1 <= SAFE.right && r.y0 >= PLOT_T - 60 && r.y1 <= FOOTER.top - 16 &&
    items.every((d) => d === it || Math.hypot(Math.max(r.x0, Math.min(d.x, r.x1)) - d.x, Math.max(r.y0, Math.min(d.y, r.y1)) - d.y) >= DOT_R + 6) &&
    placed.every((q) => !(r.x0 < q.x1 && q.x0 < r.x1 && r.y0 < q.y1 && q.y0 < r.y1));
  // Miami first (it must read), then the rest by x so crowded neighbours take turns
  const order = [...items].sort((a, z) => (a.name === miami.name ? -1 : z.name === miami.name ? 1 : a.x - z.x));
  for (const it of order) {
    let done = false;
    for (const left of [it.left, !it.left]) {
      for (const k of [0, -1, 1, -2, 2]) {
        const ly = it.y + k * LABEL_H;
        const r = rectOf(it, left, ly);
        if (!done && ok(it, r)) { it.left = left; it.ly = ly; placed.push(r); done = true; }
      }
    }
    if (!done) placed.push(rectOf(it, it.left, it.ly));
  }
  return Object.fromEntries(items.map((i) => [i.name, i]));
})();

const tag = (color: string): React.CSSProperties => ({
  position: 'absolute', fontFamily: FONT.text, fontSize: TYPE3.labelMin, fontWeight: 700, letterSpacing: 2, color, textTransform: 'uppercase', whiteSpace: 'nowrap',
});

const Scene: React.FC = () => {
  const f = useDesignFrame();
  const axes = ramp(f, b.part, MOTION.enterFrames);
  const miamiLit = ramp(f, b.miami, MOTION.enterFrames);
  const pulse = f >= b.combination ? 1 + 0.18 * Math.sin(((f - b.combination) / MOTION.enterFrames) * Math.PI) * Math.exp(-(f - b.combination) / 40) : 1;
  const count = interpolate(f, [b.forty, b.forty + MOTION.countFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const named = (n: string) => (n === higherRent[0] ? ramp(f, b.los) : n === higherRent[1] ? ramp(f, b.washington) : 0);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Presence at={b.part} dy={8} style={{...tag(ROLE3.ghost), left: SAFE.left, top: SAFE.top + 20}}>Miami: rent against pay, all {NUM_WORDS[facts.cityCount]} cities</Presence>

      {/* axes */}
      <div style={{position: 'absolute', left: PLOT_L - 30, top: PLOT_B + 30, width: PLOT_R - PLOT_L + 60, height: 2, background: ROLE3.ghost, opacity: axes}} />
      <div style={{position: 'absolute', left: PLOT_L - 30, top: PLOT_T - 30, width: 2, height: PLOT_B - PLOT_T + 62, background: ROLE3.ghost, opacity: axes}} />
      <div style={{...tag(ROLE3.ghost), right: 1920 - PLOT_R - 30, top: PLOT_B + 40, opacity: axes}}>typical monthly rent, higher to the right</div>
      <div style={{...tag(ROLE3.ghost), left: PLOT_L - 30, top: PLOT_T - 72, opacity: axes}}>typical yearly pay, higher up</div>

      {/* the worst corner: high rent (right), low pay (bottom) */}
      <div style={{position: 'absolute', left: PLOT_R - 560, top: PLOT_B - 420, width: 700, height: 560, background: `radial-gradient(ellipse at 80% 78%, ${DEEP_RED}66 0%, transparent 68%)`, opacity: miamiLit}} />
      <div style={{...tag(DEEP_RED), right: 1920 - PLOT_R - 30, top: PLOT_B + 114, opacity: miamiLit}}>worst corner: high rent, low pay</div>

      {/* band of higher rent than Miami */}
      <div style={{position: 'absolute', left: MX, top: PLOT_T - 30, width: PLOT_R - MX + 30, height: PLOT_B - PLOT_T + 60, background: `${ROLE3.need}1F`, opacity: ramp(f, b.more)}} />
      <div style={{...tag(ROLE3.need), left: MX + 16, top: PLOT_T - 22, opacity: ramp(f, b.more)}}>higher rent than Miami</div>

      {/* Miami's rent line and pay line */}
      <div style={{position: 'absolute', left: MX - 1, top: PLOT_T - 30, width: 2, height: (PLOT_B + 30) - (PLOT_T - 30), background: ROLE3.need, opacity: 0.6 * ramp(f, b.third)}} />
      <div style={{...tag(ROLE3.need), left: MX - 8, top: PLOT_B + 76, opacity: ramp(f, b.third), transform: 'translateX(-50%)'}}>{ord(rentRank)}-highest rent</div>
      <div style={{position: 'absolute', left: PLOT_L - 30, top: MY - 1, width: PLOT_R - PLOT_L + 60, height: 2, background: ROLE3.earn, opacity: 0.7 * ramp(f, b.paycheck)}} />
      <div style={{...tag(ROLE3.earn), left: PLOT_L - 30, top: MY - 46, fontFamily: FONT.num, fontSize: TYPE.figure, opacity: ramp(f, b.forty)}}>{usd(round0(miami.wageYearly * count))}</div>
      <div style={{...tag(ROLE3.earn), right: 1920 - PLOT_R - 30, top: MY + 16, opacity: ramp(f, b.lowest)}}>lowest of all {NUM_WORDS[facts.cityCount]}</div>
      <div style={{...tag(DEEP_RED), left: PLOT_L - 30, top: MY + 16, opacity: ramp(f, b.lowestPay)}}>lowest pay</div>

      {/* the highest-rent marker */}
      <div style={{position: 'absolute', left: px(topRent.rentMonthly) - 1, top: PLOT_T - 30, width: 2, height: 24, background: ROLE3.need, opacity: ramp(f, b.highest)}} />
      <div style={{...tag(ROLE3.need), left: px(topRent.rentMonthly), top: PLOT_T - 64, transform: 'translateX(-100%)', opacity: ramp(f, b.highest)}}>highest rent</div>

      {/* the ten dots */}
      {metros.map((m, i) => {
        const isMiami = m.name === miami.name;
        const hi = named(m.name);
        const appear = ramp(f, b.part + i * MOTION.stagger);
        const r = (isMiami ? DOT_R + 16 * miamiLit : DOT_R + 4 * hi) * (isMiami ? pulse : 1);
        const color = isMiami ? DEEP_RED : hi > 0.01 ? ROLE3.need : ROLE3.ghost;
        const L = LABELS[m.name];
        const labelColor = isMiami ? DEEP_RED : hi > 0.01 ? ROLE3.need : '#B8C4D6';
        return (
          <React.Fragment key={m.name}>
            <div style={{position: 'absolute', left: px(m.rentMonthly) - r, top: py(m.wageYearly) - r, width: r * 2, height: r * 2, borderRadius: '50%', background: color, opacity: (isMiami ? 1 : 0.5 + 0.5 * hi) * appear, boxShadow: isMiami && miamiLit > 0.01 ? `0 0 ${70 * miamiLit}px ${DEEP_RED}CC` : 'none', zIndex: isMiami ? 5 : 1}} />
            <div style={{position: 'absolute', top: L.ly - LABEL_H / 2, height: LABEL_H, display: 'flex', alignItems: 'center', fontFamily: FONT.text, fontWeight: 700, fontSize: LABEL_SIZE, color: labelColor, whiteSpace: 'nowrap', opacity: appear * (isMiami ? 1 : 0.85), ...(L.left ? {right: 1920 - (L.x - r - 14), textAlign: 'right'} : {left: L.x + r + 14})}}>{m.name}</div>
          </React.Fragment>
        );
      })}

      <Presence at={b.combination} dy={14} style={{position: 'absolute', left: 0, right: 0, top: SAFE.top + 96, textAlign: 'center', fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.title, color: '#E8EEF7'}}>
        {ord(rentRank)}-highest rent, lowest pay
      </Presence>
    </div>
  );
};

const Framed: React.FC = () => (
  <SlowPush frames={MIAMI_RENT_FRAMES}>
  <Shot3 frames={MIAMI_RENT_FRAMES} enter="none" exit="none" drift={0.8} punchAts={[b.lowest, b.combination]}>
    <FinaleLight />
    <Scene />
    <CountdownRail current={miami.countdownNumber} at={0} style={{position: 'absolute', right: 1920 - SAFE.right, top: SAFE.top + 20}} />
  </Shot3>
  </SlowPush>
);

export const MiamiRent: React.FC = () => (
  <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
    <Framed />
  </Sequence>
);

/* SFX cues: design frames from the START OF THE PART (localStart + beat). */
const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.4, hero = false) => out.push({sfx, at: o + at, gain, hero});
add('pop', b.part, 0.3);
for (let i = 0; i < metros.length; i++) add(`tick_${i % 3}` as SfxName, b.part + i * MOTION.stagger, 0.14);
add('chip_0', b.miami, 0.4);
add('chip_1', b.highest, 0.3);
add('pop', b.los, 0.3);
add('pop', b.washington, 0.3);
add('hit_med', b.more, 0.5);
add('whoosh_m', b.paycheck, 0.3);
add('tick_0', b.forty, 0.3);
add('hit_big', b.lowest, 0.6, true);
add('chip_0', b.third, 0.35);
add('chip_1', b.lowestPay, 0.35);
add('hit_big', b.combination, 0.65, true);
export const miamiRentCues: Cue[] = out.sort((a, c) => a.at - c.at);
