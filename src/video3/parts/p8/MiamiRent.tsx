/**
 * Clip v3_27: "And here is the part people miss. Miami's rent is not the highest. Los Angeles and Washington both pay more. Miami's problem
 * is the paycheck: $48,640, the lowest of all ten. Third-highest rent, lowest pay. That is the combination."
 * Two ranked ladders (redesign; the ten-dot scatter was too busy). Left: the top three monthly rents, Miami third. Right: the three lowest
 * yearly pays, Miami last. Every figure and rank from data.ts; nothing typed. CountdownRail stays at 1 (no glide). Beats:
 *   1 part         kicker, both column heads (the left head turns amber on "highest")
 *   2 miami's      Miami's rent row (rank 3, deep red)
 *   3 los, washington  the two higher-rent rows slide in above Miami; at "more" each shows "+$X vs Miami" (punch)
 *   4 paycheck     pay column: Miami's pay row; the amount counts at "forty"; at "lowest" "lowest of all ten" and the two rows above it (punch)
 *   5 third        "3rd-highest rent" under Miami's rent row; the second "lowest" swaps the pay row's tag to "lowest pay"
 *   6 combination  the other rows dim, both Miami rows pulse, a "+" joins the columns, the line "3rd-highest rent, lowest pay" (punch)
 * iOS look (step 12): the ladder rows are glass (squircle, role-colour ring, no glow; the combination raises them to level 3), the "+" is a glass circle, the closing line a glass pill;
 * rows enter with opacity on EASE3.enter and rise / scale on the settle spring, the pay count is EASE3.count (local helpers in p8/ios8.tsx). No start, end or duration moved.
 * Not rendered. Plot box, label positions (they may collide with a neighbouring dot) and caption widths are unchecked by eye.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {CountdownRail} from '../../components/CountdownRail';
import {byName, facts, metros, round0} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {EASE3, FOOTER, FONT3, MOTION, NUM3, ROLE3, SAFE, TRACK3, TYPE, TYPE3, WEIGHT3, glassStyle3, usd} from '../../system3';
import {NUM_WORDS} from '../p4/presence';
import {PILL, Presence, ramp} from './ios8';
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
  position: 'absolute', fontFamily: FONT3.label, fontSize: TYPE3.labelMin, fontWeight: WEIGHT3.support, letterSpacing: `${TRACK3.caps}em`, color, textTransform: 'uppercase', whiteSpace: 'nowrap',
});

/** One table caption, positioned from its box; right/center captions keep their anchor whatever the real text width. */
const Caption: React.FC<{c: Cap; color: string; opacity: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({c, color, opacity, style, children}) => {
  const box = capBox(c);
  return (
    <div style={{...tag(color), left: box.x0, top: box.y0, width: c.w, height: c.h, lineHeight: `${c.h}px`, textAlign: c.align, opacity, ...style}}>{children ?? c.text}</div>
  );
};

/**
 * NEW SCENE (replaces the ten-dot scatter, which was too busy and did not show either claim: Miami, Los Angeles and Washington sat in one
 * column, and Houston sat on Miami's pay line). Two short ranked ladders side by side, one idea each, joined at the end:
 *   rent  ladder (left): the top three rents, highest first, Miami third (rank chips, rent figures, "+$X vs Miami" on the two above it)
 *   pay   ladder (right): the three lowest pays, Miami last (rank among all ten, pay figures, Miami's counts up)
 *   combination: the other rows dim, both Miami rows pulse, a "+" joins the columns and the closing line comes in.
 * Every figure and rank is derived from data.ts (metros, byName, facts); every beat is the same cue word as before. The old scatter tables
 * above (CAPS, LABEL_BOXES, DOT_R, miamiRentLabelOverlaps) are kept only so the exports do not change; the scene no longer draws them.
 */
const LADDER_ROWS = rentRank; // "third-highest": the rent ladder shows the top three
const ROW_H = 128;
const ROW_GAP = 16;
const COL_GAP = 128; // room for the "+" between the columns
const COL_W = (SAFE.right - SAFE.left - COL_GAP) / 2;
const COL_L = SAFE.left;
const COL_R2 = SAFE.left + COL_W + COL_GAP;
const HEAD_TOP = 330;
const ROWS_TOP = 392;
const rentRows = [...metros].sort((a, z) => z.rentMonthly - a.rentMonthly).slice(0, LADDER_ROWS);
const byWage = [...metros].sort((a, z) => z.wageYearly - a.wageYearly);
const payRows = byWage.slice(-LADDER_ROWS); // the lowest three, Miami last
const payRank = (name: string) => byWage.findIndex((m) => m.name === name) + 1;
const rentRankOf = (name: string) => [...metros].sort((a, z) => z.rentMonthly - a.rentMonthly).findIndex((m) => m.name === name) + 1;

type Sub = {text: string; color: string; at: number; outAt?: number};
type LadderRow = {
  key: string; name: string; chip: number; figure: React.ReactNode; figureColor: string; at: number; top: number; left: number;
  accent?: string; subs?: Sub[]; dim: number; scale: number; glow: number; figureAt?: number;
};

const Ladder: React.FC<LadderRow> = ({name, chip, figure, figureColor, at, top, left, accent, subs = [], dim, scale, glow, figureAt}) => {
  const f = useDesignFrame();
  const p = ramp(f, at);
  const rise = ramp(f, at, MOTION.enterFrames, EASE3.settle);
  if (p <= 0.001) return null;
  const hasSub = subs.length > 0;
  const miamiRow = accent === DEEP_RED;
  return (
    <div
      style={{
        position: 'absolute', left, top, width: COL_W, height: ROW_H, boxSizing: 'border-box',
        opacity: p * dim, transform: `translateY(${(1 - rise) * 22}px) scale(${scale * (0.97 + 0.03 * rise)})`, transformOrigin: '50% 50%',
        ...glassStyle3({level: glow > 0.01 ? 3 : 1, radius: 'card', accent}),
        fontFamily: FONT3.label,
      }}
    >
      <div style={{position: 'absolute', left: 24, top: (ROW_H - 6 - 64) / 2, width: 64, height: 64, ...PILL, background: accent ?? ROLE3.ghost, color: miamiRow ? '#FFFFFF' : '#06101F', display: 'flex', alignItems: 'center', justifyContent: 'center', ...NUM3, fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE3.label}}>{chip}</div>
      <div style={{position: 'absolute', left: 108, top: hasSub ? 6 : 0, height: hasSub ? 60 : ROW_H - 6, display: 'flex', alignItems: 'center', fontWeight: WEIGHT3.support, fontSize: TYPE.name, lineHeight: 1.1, color: '#E8EEF7', whiteSpace: 'nowrap'}}>{name}</div>
      {subs.map((sub) => {
        const o = ramp(f, sub.at) * (sub.outAt === undefined ? 1 : 1 - ramp(f, sub.outAt));
        return <div key={sub.text} style={{position: 'absolute', left: 108, top: 70, fontWeight: WEIGHT3.label, fontSize: TYPE3.labelMin, lineHeight: 1.1, color: sub.color, whiteSpace: 'nowrap', opacity: o}}>{sub.text}</div>;
      })}
      <div style={{position: 'absolute', right: 24, top: 0, height: ROW_H - 6, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', ...NUM3, fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE.stat, color: figureColor, whiteSpace: 'nowrap', opacity: figureAt === undefined ? 1 : ramp(f, figureAt)}}>{figure}</div>
    </div>
  );
};

const Scene: React.FC = () => {
  const f = useDesignFrame();
  const enter = MOTION.enterFrames;
  const comb = ramp(f, b.combination, enter);
  const dimOthers = 1 - 0.6 * comb; // everything but the two Miami rows steps back when they are joined
  const pulse = f >= b.combination ? 1 + 0.04 * Math.sin(((f - b.combination) / enter) * Math.PI) * Math.exp(-(f - b.combination) / 40) : 1;
  const glow = f >= b.combination ? Math.min(1, comb) : 0;
  const count = ramp(f, b.forty, MOTION.countFrames, EASE3.count);
  const rowTop = (i: number) => ROWS_TOP + i * (ROW_H + ROW_GAP);
  // rent ladder reveal: Miami on "miami's"; Los Angeles on "los"; Washington on "washington" (they are ranked above Miami, so they slide in above it)
  const rentAt = (name: string) => (name === miami.name ? b.miami : name === higherRent[0] ? b.los : b.washington);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Presence at={b.part} dy={8} style={{...tag(ROLE3.ghost), left: SAFE.left, top: SAFE.top + 20}}>Miami: rent against pay, all {NUM_WORDS[facts.cityCount]} cities</Presence>

      {/* column heads */}
      <Presence at={b.part} dy={0} style={{...tag(f >= b.highest ? ROLE3.need : ROLE3.ghost), left: COL_L, top: HEAD_TOP, width: COL_W}}>monthly rent · top {NUM_WORDS[LADDER_ROWS]}</Presence>
      <Presence at={b.paycheck} dy={0} style={{...tag(ROLE3.ghost), left: COL_R2, top: HEAD_TOP, width: COL_W}}>yearly pay · lowest {NUM_WORDS[LADDER_ROWS]}</Presence>

      {/* rent ladder */}
      {rentRows.map((m, i) => {
        const isMiami = m.name === miami.name;
        const named = !isMiami && f >= rentAt(m.name);
        const subs: Sub[] = isMiami
          ? [{text: rentOrd, color: ROLE3.need, at: b.third}]
          : [{text: `+${usd(round0(m.rentMonthly - miami.rentMonthly))} vs Miami`, color: ROLE3.need, at: b.more}];
        return (
          <Ladder key={`rent-${m.name}`} name={m.name} chip={rentRankOf(m.name)} figure={usd(round0(m.rentMonthly))} figureColor={named ? ROLE3.need : '#E8EEF7'}
            at={rentAt(m.name)} top={rowTop(i)} left={COL_L} accent={isMiami ? DEEP_RED : named ? ROLE3.need : undefined} subs={subs}
            dim={isMiami ? 1 : dimOthers} scale={isMiami ? pulse : 1} glow={isMiami ? glow : 0} />
        );
      })}

      {/* pay ladder: Miami first (it is the last row), the two above it come in on "lowest" */}
      {payRows.map((m, i) => {
        const isMiami = m.name === miami.name;
        const at = isMiami ? b.paycheck : b.lowest + (payRows.length - 2 - i) * MOTION.stagger;
        const subs: Sub[] = isMiami
          ? [{text: `lowest of all ${NUM_WORDS[facts.cityCount]}`, color: ROLE3.earn, at: b.lowest, outAt: b.lowestPay}, {text: 'lowest pay', color: DEEP_RED, at: b.lowestPay}]
          : [];
        return (
          <Ladder key={`pay-${m.name}`} name={m.name} chip={payRank(m.name)} figure={usd(round0(isMiami ? m.wageYearly * count : m.wageYearly))} figureColor={ROLE3.earn}
            at={at} top={rowTop(i)} left={COL_R2} accent={isMiami ? DEEP_RED : undefined} subs={subs} figureAt={isMiami ? b.forty : undefined}
            dim={isMiami ? 1 : dimOthers} scale={isMiami ? pulse : 1} glow={isMiami ? glow : 0} />
        );
      })}

      {/* the two Miami rows are the same city: a plus joins them on the combination */}
      <div style={{position: 'absolute', left: 960 - 36, top: rowTop(LADDER_ROWS - 1) + (ROW_H - 72) / 2, width: 72, height: 72, ...glassStyle3({level: 2, accent: DEEP_RED}), ...PILL, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE.stat, lineHeight: 1, opacity: comb, transform: `scale(${0.6 + 0.4 * ramp(f, b.combination, MOTION.enterFrames, EASE3.settle)})`}}>+</div>

      <div style={{position: 'absolute', left: 0, right: 0, top: SAFE.top + 96, display: 'flex', justifyContent: 'center'}}>
        <Presence at={b.combination} dy={14} scaleFrom={0.97} style={{...glassStyle3({level: 2, radius: 'lg', accent: DEEP_RED}), padding: '12px 48px', textAlign: 'center', fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, letterSpacing: `${TRACK3.support}em`, fontSize: TYPE.title, lineHeight: 1, color: '#E8EEF7'}}>
          {CLOSING_TEXT}
        </Presence>
      </div>
    </div>
  );
};

const Framed: React.FC = () => (
  <SlowPush frames={MIAMI_RENT_FRAMES}>
  <Shot3 frames={MIAMI_RENT_FRAMES} enter="none" exit="none" drift={0.64} punchAts={[b.lowest, b.combination]}>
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
