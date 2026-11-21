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
const LABEL_H = 44;
const LABEL_SIZE = TYPE3.label; // every city label is 40 px (>= the 36 px floor)
const CAP_SIZE = TYPE3.labelMin; // captions are 36 px, uppercase, 2 px tracking
const FIG_SIZE = TYPE3.support; // the $48,640 figure: 64 px (was TYPE.figure = 104)
const GAP = 12; // minimum clear distance between any two labels, and between a label and a dot
const COL_R = PLOT_R + 30; // right end of the pay axis: the caption column's right edge
const cityW = (name: string) => name.length * LABEL_SIZE * 0.62 + 4; // estimated text width
const capW = (text: string) => text.length * 27; // estimated width of a 36 px bold uppercase caption with 2 px tracking
const FIG_W = 280; // "$48,640" at 64 px, tabular digits (estimate)

type Box = {x0: number; y0: number; x1: number; y1: number};
const touches = (a: Box, b: Box, gap: number) => a.x0 < b.x1 + gap && b.x0 < a.x1 + gap && a.y0 < b.y1 + gap && b.y0 < a.y1 + gap;
const distToDot = (b: Box, d: {x: number; y: number}) => Math.hypot(Math.max(b.x0, Math.min(d.x, b.x1)) - d.x, Math.max(b.y0, Math.min(d.y, b.y1)) - d.y);

/**
 * LABEL LAYOUT TABLE (px, 1920 x 1080 frame). Every caption states an anchor x, an alignment against that anchor, a top and a width:
 *  - 'right' captions end exactly at their anchor (right-aligned text), so a longer text grows leftwards, never past the anchor;
 *    the top-right ones anchor to SAFE.right, the Miami column anchors to the end of the pay axis (COL_R, left of SAFE.right).
 *  - the Miami captions form two columns that never touch the pay line at MY: the pay figure + "lowest pay" sit above the line,
 *    left of the dot; "3rd-highest rent" / "lowest of all ten" / "worst corner" stack below the x axis, 14 px apart.
 * `w` is an estimate of the text width (the box used for the overlap check); `h` is the line height.
 */
type Cap = {id: string; text: string; align: 'left' | 'right' | 'center'; at: number; top: number; w: number; h: number};
const cap = (id: string, text: string, align: Cap['align'], at: number, top: number, w: number = capW(text), h: number = CAP_SIZE): Cap => ({id, text, align, at, top, w, h});
const rentOrd = `${ord(rentRank)}-highest rent`;
const worstText = 'worst corner: high rent, low pay';
const COLS = 14; // line gap inside the Miami caption column
export const CAPS = {
  yAxis: cap('yAxis', 'typical yearly pay, higher up', 'left', PLOT_L - 30, PLOT_T - 59),
  xAxis: cap('xAxis', 'typical monthly rent, higher to the right', 'left', PLOT_L - 30, PLOT_B + 42),
  highest: cap('highest', 'highest rent', 'center', px(topRent.rentMonthly), PLOT_T - 59),
  higher: cap('higher', 'higher rent than Miami', 'right', SAFE.right, PLOT_T + 135),
  rentRank: cap('rentRank', rentOrd, 'right', COL_R, PLOT_B + 42),
  lowestAll: cap('lowestAll', `lowest of all ${NUM_WORDS[facts.cityCount]}`, 'right', COL_R, PLOT_B + 42 + CAP_SIZE + COLS),
  worst: cap('worst', worstText, 'right', COL_R, PLOT_B + 42 + 2 * (CAP_SIZE + COLS)),
  fig: cap('fig', usd(round0(miami.wageYearly)), 'right', MX - 90, MY - 88, FIG_W, FIG_SIZE),
  lowestPay: cap('lowestPay', 'lowest pay', 'right', MX - 90, MY - 88 - COLS - CAP_SIZE),
} as const;
const capBox = (c: Cap): Box => {
  const x0 = c.align === 'left' ? c.at : c.align === 'right' ? c.at - c.w : c.at - c.w / 2;
  return {x0, x1: x0 + c.w, y0: c.top, y1: c.top + c.h};
};

// static boxes that share the frame: the kicker (top-left) and the closing line (top centre, 84 px, line-height 1)
const CLOSING_TEXT = `${ord(rentRank)}-highest rent, lowest pay`;
const KICKER_BOX: Box = {x0: SAFE.left, x1: SAFE.left + capW(`Miami: rent against pay, all ${NUM_WORDS[facts.cityCount]} cities`), y0: SAFE.top + 20, y1: SAFE.top + 20 + CAP_SIZE};
const CLOSING_W = CLOSING_TEXT.length * TYPE.title * 0.6;
const CLOSING_BOX: Box = {x0: 960 - CLOSING_W / 2, x1: 960 + CLOSING_W / 2, y0: SAFE.top + 96, y1: SAFE.top + 96 + TYPE.title};

// dots (worst-case radius, incl. the Miami pulse) and the two lines labels must not cross
const dotR = (name: string) => (name === miami.name ? Math.ceil((DOT_R + 16) * 1.18) : name === higherRent[0] || name === higherRent[1] ? DOT_R + 4 : DOT_R);
const DOTS = metros.map((m) => ({name: m.name, x: px(m.rentMonthly), y: py(m.wageYearly), r: dotR(m.name)}));
const PAY_LINE: Box = {x0: PLOT_L - 30, x1: PLOT_R + 30, y0: MY - 1, y1: MY + 1};
const RENT_LINE_TOP = CAPS.higher.top + CAPS.higher.h + GAP; // starts just under "higher rent than Miami", which sits in the band
const RENT_LINE: Box = {x0: MX - 1, x1: MX + 1, y0: RENT_LINE_TOP, y1: PLOT_B + 30};
const MIAMI_LABEL: Box = {x0: MX + 64, x1: MX + 64 + cityW(miami.name), y0: MY - 78, y1: MY - 78 + LABEL_H}; // above-right of the dot, clear of the pay line

type Side = 'left' | 'right' | 'above' | 'below';
/**
 * City labels, placed once at module load (no randomness): for each city, in LABEL_ORDER (the crowded cluster first), try positions on
 * its four sides, nearest to the dot first, and take the first that is inside SAFE, at least GAP from every dot, caption, line and
 * label already placed, and on the same side of the pay line as its own dot. above/below labels stay centred over their dot (so a
 * label never reads as its neighbour's). Miami's label is fixed in the table above.
 */
const LABEL_ORDER = ['Dallas', 'Houston', 'Chicago', 'Philadelphia', 'Atlanta', 'Phoenix', 'New York', higherRent[0], higherRent[1]];
export const LABEL_BOXES: Record<string, {box: Box; side: Side}> = (() => {
  const taken: Box[] = [KICKER_BOX, CLOSING_BOX, MIAMI_LABEL, ...Object.values(CAPS).map(capBox)];
  const out: Record<string, {box: Box; side: Side}> = {[miami.name]: {box: MIAMI_LABEL, side: 'right'}};
  for (const name of LABEL_ORDER) {
    const d = DOTS.find((x) => x.name === name)!;
    const w = cityW(name);
    const cands: {box: Box; side: Side; cost: number}[] = [];
    for (const side of ['right', 'left', 'above', 'below'] as Side[]) {
      for (let k = -9; k <= 9; k++) {
        for (let s = 0; s <= 6; s++) {
          let x0 = 0;
          let y0 = 0;
          if (side === 'right') { x0 = d.x + d.r + 14 + s * 12; y0 = d.y - LABEL_H / 2 + k * 10; }
          if (side === 'left') { x0 = d.x - d.r - 14 - w - s * 12; y0 = d.y - LABEL_H / 2 + k * 10; }
          if (side === 'above') { y0 = d.y - d.r - GAP - 4 - LABEL_H - s * 10; x0 = d.x - w / 2 + k * 20; }
          if (side === 'below') { y0 = d.y + d.r + GAP + 4 + s * 10; x0 = d.x - w / 2 + k * 20; }
          const box = {x0, x1: x0 + w, y0, y1: y0 + LABEL_H};
          if ((side === 'above' || side === 'below') && Math.abs((box.x0 + box.x1) / 2 - d.x) > 30) continue;
          cands.push({box, side, cost: distToDot(box, d) + (side === 'above' || side === 'below' ? 8 : 0)});
        }
      }
    }
    cands.sort((a, z) => a.cost - z.cost);
    const fits = (b: Box) =>
      b.x0 >= PLOT_L - 30 + GAP && b.x1 <= SAFE.right && b.y0 >= SAFE.top && b.y1 <= SAFE.bottom &&
      (b.y1 <= MY || d.y > MY) &&
      DOTS.every((o) => distToDot(b, o) >= o.r + GAP) &&
      taken.every((t) => !touches(b, t, GAP)) &&
      !touches(b, PAY_LINE, GAP) && !touches(b, RENT_LINE, GAP);
    const pick = cands.find((c) => fits(c.box)) ?? cands[0];
    taken.push(pick.box);
    out[name] = {box: pick.box, side: pick.side};
  }
  return out;
})();

/**
 * Dev-only check (not called by the composition; not logged): every label/caption box against SAFE, every dot, the two lines and every
 * other box. Returns the list of problems, empty when the layout is clean. Evaluate with tsx, e.g. in a scratch script.
 */
export const miamiRentLabelOverlaps = (): string[] => {
  const boxes: {id: string; box: Box}[] = [
    {id: 'kicker', box: KICKER_BOX},
    {id: 'closing', box: CLOSING_BOX},
    ...Object.values(CAPS).map((c) => ({id: c.id, box: capBox(c)})),
    ...Object.entries(LABEL_BOXES).map(([id, v]) => ({id: `city:${id}`, box: v.box})),
  ];
  const bad: string[] = [];
  for (const {id, box} of boxes) {
    if (box.x0 < SAFE.left || box.x1 > SAFE.right || box.y0 < SAFE.top || box.y1 > SAFE.bottom) bad.push(`${id} outside SAFE`);
    for (const d of DOTS) if (distToDot(box, d) < d.r + GAP) bad.push(`${id} within ${GAP}px of dot ${d.name}`);
    if (touches(box, PAY_LINE, 0)) bad.push(`${id} crosses the pay line`);
    if (id !== 'closing' && touches(box, RENT_LINE, 0)) bad.push(`${id} crosses Miami's rent line`);
  }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) if (touches(boxes[i].box, boxes[j].box, GAP)) bad.push(`${boxes[i].id} within ${GAP}px of ${boxes[j].id}`);
  return bad;
};

const tag = (color: string): React.CSSProperties => ({
  position: 'absolute', fontFamily: FONT.text, fontSize: TYPE3.labelMin, fontWeight: 700, letterSpacing: 2, color, textTransform: 'uppercase', whiteSpace: 'nowrap',
});

/** One table caption, positioned from its box; right/center captions keep their anchor whatever the real text width. */
const Caption: React.FC<{c: Cap; color: string; opacity: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({c, color, opacity, style, children}) => {
  const box = capBox(c);
  return (
    <div style={{...tag(color), left: box.x0, top: box.y0, width: c.w, height: c.h, lineHeight: `${c.h}px`, textAlign: c.align, opacity, ...style}}>{children ?? c.text}</div>
  );
};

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
      <div style={{position: 'absolute', left: PLOT_L - 30, top: PLOT_T - 12, width: 2, height: PLOT_B - PLOT_T + 44, background: ROLE3.ghost, opacity: axes}} />
      <Caption c={CAPS.xAxis} color={ROLE3.ghost} opacity={axes} />
      <Caption c={CAPS.yAxis} color={ROLE3.ghost} opacity={axes} />

      {/* the worst corner: high rent (right), low pay (bottom) */}
      <div style={{position: 'absolute', left: PLOT_R - 560, top: PLOT_B - 420, width: 700, height: 560, background: `radial-gradient(ellipse at 80% 78%, ${DEEP_RED}66 0%, transparent 68%)`, opacity: miamiLit}} />
      <Caption c={CAPS.worst} color={DEEP_RED} opacity={miamiLit} />

      {/* band of higher rent than Miami */}
      <div style={{position: 'absolute', left: MX, top: PLOT_T - 30, width: PLOT_R - MX + 30, height: PLOT_B - PLOT_T + 60, background: `${ROLE3.need}1F`, opacity: ramp(f, b.more)}} />
      <Caption c={CAPS.higher} color={ROLE3.need} opacity={ramp(f, b.more)} />

      {/* Miami's rent line and pay line */}
      <div style={{position: 'absolute', left: MX - 1, top: RENT_LINE_TOP, width: 2, height: PLOT_B + 30 - RENT_LINE_TOP, background: ROLE3.need, opacity: 0.6 * ramp(f, b.third)}} />
      <Caption c={CAPS.rentRank} color={ROLE3.need} opacity={ramp(f, b.third)} />
      <div style={{position: 'absolute', left: PLOT_L - 30, top: MY - 1, width: PLOT_R - PLOT_L + 60, height: 2, background: ROLE3.earn, opacity: 0.7 * ramp(f, b.paycheck)}} />
      <Caption c={CAPS.fig} color={ROLE3.earn} opacity={ramp(f, b.forty)} style={{fontFamily: FONT.num, fontSize: FIG_SIZE, letterSpacing: 0, textTransform: 'none', fontVariantNumeric: 'tabular-nums'}}>{usd(round0(miami.wageYearly * count))}</Caption>
      <Caption c={CAPS.lowestAll} color={ROLE3.earn} opacity={ramp(f, b.lowest)} />
      <Caption c={CAPS.lowestPay} color={DEEP_RED} opacity={ramp(f, b.lowestPay)} />

      {/* the highest-rent marker */}
      <div style={{position: 'absolute', left: px(topRent.rentMonthly) - 1, top: CAPS.highest.top + CAPS.highest.h + 8, width: 2, height: 14, background: ROLE3.need, opacity: ramp(f, b.highest)}} />
      <Caption c={CAPS.highest} color={ROLE3.need} opacity={ramp(f, b.highest)} />

      {/* the ten dots */}
      {metros.map((m, i) => {
        const isMiami = m.name === miami.name;
        const hi = named(m.name);
        const appear = ramp(f, b.part + i * MOTION.stagger);
        const r = (isMiami ? DOT_R + 16 * miamiLit : DOT_R + 4 * hi) * (isMiami ? pulse : 1);
        const color = isMiami ? DEEP_RED : hi > 0.01 ? ROLE3.need : ROLE3.ghost;
        const L = LABEL_BOXES[m.name];
        const labelColor = isMiami ? DEEP_RED : hi > 0.01 ? ROLE3.need : '#B8C4D6';
        return (
          <React.Fragment key={m.name}>
            <div style={{position: 'absolute', left: px(m.rentMonthly) - r, top: py(m.wageYearly) - r, width: r * 2, height: r * 2, borderRadius: '50%', background: color, opacity: (isMiami ? 1 : 0.5 + 0.5 * hi) * appear, boxShadow: isMiami && miamiLit > 0.01 ? `0 0 ${70 * miamiLit}px ${DEEP_RED}CC` : 'none', zIndex: isMiami ? 5 : 1}} />
            <div style={{position: 'absolute', left: L.box.x0, top: L.box.y0, width: L.box.x1 - L.box.x0, height: LABEL_H, display: 'flex', alignItems: 'center', justifyContent: L.side === 'left' ? 'flex-end' : L.side === 'right' ? 'flex-start' : 'center', fontFamily: FONT.text, fontWeight: 700, fontSize: LABEL_SIZE, color: labelColor, whiteSpace: 'nowrap', opacity: appear * (isMiami ? 1 : 0.85)}}>{m.name}</div>
          </React.Fragment>
        );
      })}

      <Presence at={b.combination} dy={14} style={{position: 'absolute', left: 0, right: 0, top: SAFE.top + 96, textAlign: 'center', fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.title, lineHeight: 1, color: '#E8EEF7'}}>
        {CLOSING_TEXT}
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
