/**
 * Clip v3_18, the halfway scoreboard: "Halfway. Five cities down, and every one is short: from $10,080 in Chicago to $15,850 in
 * New York. In monthly terms, that is $252 a month in Chicago and $396 in New York. The next five are worse. Every one is more than
 * $18,000 short. And the last one is more than double the first five."
 * ONE clean ranked table of FIVE rows (rank | city | bar | short per year | per month). Rows slide in from the left; the second five
 * replace the first. The bars share ONE scale across both halves, so the second five visibly dwarf the first.
 * Every figure from data.ts (countdown order: number 10 first); "more than $18,000" is the second five's smallest gap rounded down
 * to a thousand (THRESH), "double" is DOUBLE x the first five's biggest gap. Every timing from cue() on v3_18.
 * Beats:
 *   1 halfway          kicker "Halfway"; title "Five cities down" at "five"; subtitle at "short"
 *   2 chicago..york    first five rows slide in, in order: Chicago ON "chicago", New York ON "york", the three between spaced between
 *                      those two words (they are not spoken). Chicago row lit while its figures are spoken, then New York
 *   3 monthly          "per month" column header and the monthly figures count in
 *   4 the next five    DARK TURN: brightness drops, the frame tints red, rank chips go from amber to red, the first five recede,
 *                      "The next five are worse." slams in ("worse" in red on its word). Text fades as the new rows come
 *   5 every..eighteen  the second five replace the first (rows slide in, first four spaced, Miami ON "last"); dashed line at THRESH
 *                      ("more than $18,000") from "eighteen" until "last"
 *   6 last one         Miami row lit
 *   7 double / first   marker at DOUBLE x first-five max ("double the first five") and at the first-five max ("first five's biggest")
 * Not rendered. Row height, column positions, the dark overlay strength and the label positions are estimates.
 */
import React from 'react';
import {Easing, interpolate, Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {NeedLine} from '../../components/NeedLine';
import {countdown, round0} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {FONT, FOOTER, MOTION, ROLE3, gapGlow3, RULE_LABEL, SAFE, TYPE, TYPE3, usd, xFor} from '../../system3';
import {Presence, ramp} from '../p4/presence';

const ID = 'v3_18';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const scoreboardBeats = {
  halfway: w('halfway'),
  five: w('five', 1),
  short: w('short', 1),
  ten: w('ten'),
  chicago: w('chicago', 1),
  fifteen: w('fifteen'),
  york: w('york', 1),
  monthly: w('monthly'),
  two: w('two', 1),
  chicago2: w('chicago', 2),
  three: w('three'),
  york2: w('york', 2),
  the: w('the', 1),
  next: w('next'),
  worse: w('worse'),
  every: w('every', 2),
  eighteen: w('eighteen'),
  last: w('last'),
  double: w('double'),
  first: w('first'),
} as const;
const b = scoreboardBeats;

export const SCOREBOARD_FRAMES = localEnd(ID) - localStart(ID);

// Ten rows, smallest gap first (countdown has number 10 first, which is the smallest).
const rows = countdown;
const firstFive = rows.slice(0, 5);
const lastFive = rows.slice(5);
const MAX = Math.max(...rows.map((m) => m.shortBy));
const FIRST_MAX = Math.max(...firstFive.map((m) => m.shortBy));
const LAST_MIN = Math.min(...lastFive.map((m) => m.shortBy));
const THRESH_STEP = 1000; // "more than eighteen thousand" is spoken to the thousand
const THRESH = Math.floor(LAST_MIN / THRESH_STEP) * THRESH_STEP;
const DOUBLE = 2; // spoken constant: "double"
const last = lastFive[lastFive.length - 1];
const chicago = firstFive[0];
const newYork = firstFive[firstFive.length - 1];

// Layout (px, 1920x1080): five rows, columns as fractions of the safe width.
const TOTAL_W = SAFE.right - SAFE.left;
const ROW_H = 124;
const TABLE_HEAD_TOP = SAFE.top + 160;
const TABLE_TOP = TABLE_HEAD_TOP + 44;
const COL = {
  city: TOTAL_W * 0.075,
  track: 0, // set below from the longest city name
  trackW: 0, // set below: what is left between the longest name and the widest figure
  value: TOTAL_W * 0.64,
  valueW: TOTAL_W * 0.19,
  month: TOTAL_W * 0.845,
  monthW: TOTAL_W * 0.155,
};
// The bar track sits BETWEEN the city name and the figure so a long name (Philadelphia, Los Angeles) never runs under a bar.
// Widths are estimates from the earlier render (display font, TYPE.title): about 0.50 em per name character (bold included, 0.52 used),
// about 0.63 em per figure character (0.66 used). The figure is right-aligned and grows to the LEFT of its column.
const NAME_EM = 0.52;
const FIGURE_EM = 0.66;
const TRACK_GAP = 32;
const NAME_RIGHT = COL.city + 22 + Math.max(...rows.map((m) => m.name.length)) * TYPE.title * NAME_EM;
const FIGURE_LEFT = COL.value + COL.valueW - usd(round0(MAX)).length * TYPE.title * FIGURE_EM;
COL.track = NAME_RIGHT + TRACK_GAP;
COL.trackW = FIGURE_LEFT - TRACK_GAP - COL.track;
const SLIDE = 150; // px a row travels while sliding in / out

const countK = (f: number, at: number) =>
  interpolate(f, [at, at + MOTION.countFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

type RowProps = {
  name: string;
  rank: number;
  value: number;
  monthly: number;
  index: number;
  at: number; // slide in
  outAt?: number; // slide out
  lit: boolean;
  dim?: number;
  chipColor: string;
};

const Row: React.FC<RowProps> = ({name, rank, value, monthly, index, at, outAt, lit, dim = 1, chipColor}) => {
  const f = useDesignFrame();
  const inP = ramp(f, at, MOTION.enterFrames);
  const outP = outAt === undefined ? 0 : ramp(f, outAt, MOTION.exitFrames);
  const opacity = inP * (1 - outP) * dim;
  if (opacity <= 0) return null;
  const k = countK(f, at);
  const barPx = xFor(value, MAX, COL.trackW) * k;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: index * ROW_H,
        width: TOTAL_W,
        height: ROW_H - 10,
        opacity,
        transform: `translateX(${(1 - inP) * -SLIDE - outP * SLIDE}px)`,
        borderRadius: 18,
        background: lit ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.035)',
        borderLeft: `6px solid ${lit ? ROLE3.gap : 'transparent'}`,
        fontFamily: FONT.num,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      <div style={{position: 'absolute', left: 22, top: (ROW_H - 10 - 76) / 2, width: 76, height: 76, borderRadius: 999, background: chipColor, color: '#06101F', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 44}}>
        {rank}
      </div>
      <div style={{position: 'absolute', left: COL.city + 22, top: 0, height: ROW_H - 10, display: 'flex', alignItems: 'center', fontFamily: FONT.text, fontWeight: lit ? 800 : 600, fontSize: TYPE.title, color: '#E8EEF7', whiteSpace: 'nowrap'}}>{name}</div>
      <div style={{position: 'absolute', left: COL.track, top: (ROW_H - 10 - 30) / 2, width: barPx, height: 30, borderRadius: 8, ...gapGlow3(ROLE3.gap, lit ? 1 : 0.5)}} />
      <div style={{position: 'absolute', left: COL.value, width: COL.valueW, top: 0, height: ROW_H - 10, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontWeight: 800, fontSize: TYPE.title, color: lit ? '#FFFFFF' : '#E8EEF7', whiteSpace: 'nowrap'}}>
        {usd(round0(value * k))}
      </div>
      <MonthCell monthly={monthly} at={at} lit={lit} />
    </div>
  );
};

/** The per-month column counts in (the caller decides when via `at`; phase A uses the spoken "monthly"). */
const MonthCell: React.FC<{monthly: number; at: number; lit: boolean; start?: number}> = ({monthly, at, lit, start}) => {
  const f = useDesignFrame();
  const from = start ?? at;
  const k = countK(f, from);
  return (
    <div style={{position: 'absolute', left: COL.month, width: COL.monthW, top: 0, bottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 24, opacity: ramp(f, from), fontWeight: lit ? 800 : 600, fontSize: TYPE.name, color: lit ? ROLE3.need : ROLE3.ghost, whiteSpace: 'nowrap'}}>
      {usd(round0(monthly * k))}
    </div>
  );
};

const inWin = (f: number, from: number, to: number) => f >= from && f < to;

const Scene: React.FC = () => {
  const f = useDesignFrame();
  const dark = ramp(f, b.next, MOTION.enterFrames * 2);
  const aDim = 1 - (1 - MOTION.recedeTo) * dark;
  const textIn = ramp(f, b.the, MOTION.enterFrames);
  const textOut = 1 - ramp(f, b.every - MOTION.enterFrames, MOTION.enterFrames);
  const worseK = ramp(f, b.worse, MOTION.enterFrames);
  // P5-FIX: everything from the first half (chrome + first-five rows) is at opacity 0 over MOTION.exitFrames BEFORE the overlay line enters
  // (fade ends on b.the, where textIn starts), so nothing readable sits behind it. The chrome (heads, footer) returns with the second five
  // on b.every, after the line has gone; the first-five rows do not return (they have already slid out).
  const underOut = ramp(f, b.the - MOTION.exitFrames, MOTION.exitFrames);
  const underBack = ramp(f, b.every, MOTION.enterFrames);
  const chromeOpacity = 1 - underOut * (1 - underBack);
  const firstOpacity = 1 - underOut;
  // A: Chicago ON "chicago", New York ON "york", the three between spaced between those two spoken words.
  const aAt = (i: number) => b.chicago + ((b.york - b.chicago) * i) / (firstFive.length - 1);
  // B: the first four spaced from "every" to "eighteen", Miami ON "last".
  const bAt = (i: number) => (i === lastFive.length - 1 ? b.last : b.every + ((b.eighteen - b.every) * i) / (lastFive.length - 2));
  const chip = dark > 0.5 ? ROLE3.gap : ROLE3.need;
  const tableLeft = SAFE.left;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {/* the dark turn: brightness drops (the whole table sits under this) and the frame shifts to red */}
      <div style={{position: 'absolute', inset: 0, filter: `brightness(${1 - 0.35 * dark})`}}>
        <div style={{position: 'absolute', inset: 0, opacity: chromeOpacity}}>
        {/* 1 */}
        <Presence at={b.halfway} dy={10} style={{position: 'absolute', left: SAFE.left, top: SAFE.top + 20, fontFamily: FONT.text, fontSize: TYPE.caption, fontWeight: 700, letterSpacing: 3, color: chip, textTransform: 'uppercase'}}>
          Halfway
        </Presence>
        <Presence at={b.five} dy={14} style={{position: 'absolute', left: SAFE.left, top: SAFE.top + 70, fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.title, color: '#E8EEF7', lineHeight: 1.05}}>
          Five cities down
        </Presence>
        <Presence at={b.short} dy={10} style={{position: 'absolute', right: 1920 - SAFE.right, top: SAFE.top + 40, fontFamily: FONT.text, fontSize: TYPE.caption, color: ROLE3.ghost}}>
          short of the {RULE_LABEL}
        </Presence>

        {/* column heads */}
        <div style={{position: 'absolute', left: tableLeft, top: TABLE_HEAD_TOP, width: TOTAL_W, height: 44, fontFamily: FONT.text, fontSize: TYPE3.labelMin, lineHeight: 1.1, fontWeight: 600, color: ROLE3.ghost}}>
          <Presence at={b.chicago} dy={0} style={{position: 'absolute', left: COL.city + 22}}>city</Presence>
          <Presence at={b.chicago} dy={0} style={{position: 'absolute', left: COL.value, width: COL.valueW, textAlign: 'right'}}>short per year</Presence>
          <Presence at={b.monthly} dy={0} style={{position: 'absolute', left: COL.month, width: COL.monthW, textAlign: 'right', paddingRight: 24}}>per month</Presence>
        </div>

        </div>

        {/* the table: five rows */}
        <div style={{position: 'absolute', left: tableLeft, top: TABLE_TOP, width: TOTAL_W, height: lastFive.length * ROW_H}}>
          {/* 2, 3: first five (they recede in the dark turn, then slide out as the next five arrive) */}
          <div style={{position: 'absolute', inset: 0, opacity: firstOpacity, pointerEvents: 'none'}}>
          {firstFive.map((m, i) => {
            const isC = m.name === chicago.name;
            const isN = m.name === newYork.name;
            const lit = (isC && (inWin(f, b.chicago, b.fifteen) || inWin(f, b.chicago2, b.three))) || (isN && (inWin(f, b.york, b.monthly) || inWin(f, b.york2, b.next)));
            return <FirstFiveRow key={m.name} m={m} i={i} at={aAt(i)} lit={lit} dim={aDim} chipColor={chip} />;
          })}
          </div>

          {/* 5, 6: second five replace the first, same five rows */}
          {lastFive.map((m, i) => (
            <Row key={m.name} name={m.name} rank={m.countdownNumber} value={m.shortBy} monthly={m.monthlyGap} index={i} at={bAt(i)} lit={m.name === last.name && f >= b.last} chipColor={chip} />
          ))}

          {/* markers, second five only */}
          <Presence at={b.eighteen} outAt={b.last} dy={0}>
            <NeedLine x={COL.track + xFor(THRESH, MAX, COL.trackW)} top={-24} height={lastFive.length * ROW_H + 30} at={b.eighteen} label={`more than ${usd(THRESH)}`} color={ROLE3.need} labelAlign="right" />
          </Presence>
          <NeedLine x={COL.track + xFor(DOUBLE * FIRST_MAX, MAX, COL.trackW)} top={-24} height={lastFive.length * ROW_H + 30} at={b.double} label={`double the first five`} color={ROLE3.need} labelAlign="center" />
          <NeedLine x={COL.track + xFor(FIRST_MAX, MAX, COL.trackW)} top={-24} height={lastFive.length * ROW_H + 30} at={b.first} label={`first five's biggest`} color={ROLE3.ghost} labelAlign="right" />
        </div>
      </div>

      {/* the red shift */}
      <div style={{position: 'absolute', inset: 0, opacity: dark, background: `radial-gradient(ellipse at 50% 40%, ${ROLE3.gap}38 0%, rgba(40,4,8,0.55) 55%, rgba(4,6,12,0.9) 100%)`, pointerEvents: 'none'}} />

      {/* 4: the line, exactly as in the script */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', justifyContent: 'center', opacity: textIn * textOut, transform: `translateY(${(1 - textIn) * 18}px)`}}>
        <div style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.hero * 0.55, lineHeight: 1.1, color: '#E8EEF7', textAlign: 'center', textShadow: '0 6px 40px rgba(0,0,0,0.7)'}}>
          The next five are{' '}
          <span style={{color: ROLE3.gap, display: 'inline-block', transform: `scale(${1 + 0.12 * Math.sin(Math.PI * worseK)})`}}>worse.</span>
        </div>
      </div>

      <div style={{position: 'absolute', inset: 0, opacity: chromeOpacity, pointerEvents: 'none'}}>
        <Presence at={b.halfway} dy={6} style={{position: 'absolute', left: FOOTER.left, top: FOOTER.top, fontFamily: FONT.text, fontSize: TYPE.source, color: ROLE3.ghost}}>
          Sources: Census ACS 2025 (rent), BLS OEWS May 2025 (wages)
        </Presence>
      </div>
    </div>
  );
};

/** A first-five row: slides in at `at`, monthly figure on the spoken "monthly", slides out as the second five arrive. */
const FirstFiveRow: React.FC<{m: (typeof rows)[number]; i: number; at: number; lit: boolean; dim: number; chipColor: string}> = ({m, i, at, lit, dim, chipColor}) => {
  const f = useDesignFrame();
  const inP = ramp(f, at, MOTION.enterFrames);
  const outP = ramp(f, b.every - MOTION.enterFrames, MOTION.exitFrames);
  const opacity = inP * (1 - outP) * dim;
  if (opacity <= 0) return null;
  const k = countK(f, at);
  const barPx = xFor(m.shortBy, MAX, COL.trackW) * k;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: i * ROW_H,
        width: TOTAL_W,
        height: ROW_H - 10,
        opacity,
        transform: `translateX(${(1 - inP) * -SLIDE - outP * SLIDE}px)`,
        borderRadius: 18,
        background: lit ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.035)',
        borderLeft: `6px solid ${lit ? ROLE3.gap : 'transparent'}`,
        fontFamily: FONT.num,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      <div style={{position: 'absolute', left: 22, top: (ROW_H - 10 - 76) / 2, width: 76, height: 76, borderRadius: 999, background: chipColor, color: '#06101F', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 44}}>
        {m.countdownNumber}
      </div>
      <div style={{position: 'absolute', left: COL.city + 22, top: 0, height: ROW_H - 10, display: 'flex', alignItems: 'center', fontFamily: FONT.text, fontWeight: lit ? 800 : 600, fontSize: TYPE.title, color: '#E8EEF7', whiteSpace: 'nowrap'}}>{m.name}</div>
      <div style={{position: 'absolute', left: COL.track, top: (ROW_H - 10 - 30) / 2, width: barPx, height: 30, borderRadius: 8, ...gapGlow3(ROLE3.gap, lit ? 1 : 0.5)}} />
      <div style={{position: 'absolute', left: COL.value, width: COL.valueW, top: 0, height: ROW_H - 10, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontWeight: 800, fontSize: TYPE.title, color: lit ? '#FFFFFF' : '#E8EEF7', whiteSpace: 'nowrap'}}>
        {usd(round0(m.shortBy * k))}
      </div>
      <MonthCell monthly={m.monthlyGap} at={at} start={b.monthly} lit={lit} />
    </div>
  );
};

export const Scoreboard: React.FC = () => (
  <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
    <Shot3 frames={SCOREBOARD_FRAMES} enter="whip" exit="none" punchAts={[b.worse]}>
      <Scene />
    </Shot3>
  </Sequence>
);

/* SFX cues: design frames from the START OF THE PART (localStart + beat). */
const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.5, hero = false) => out.push({sfx, at: o + at, gain, hero});
add('whoosh_m', b.halfway, 0.4);
add('pop', b.five, 0.3);
for (let i = 0; i < firstFive.length; i++) add(`tick_${i % 3}` as SfxName, b.chicago + ((b.york - b.chicago) * i) / (firstFive.length - 1), 0.22);
add('chip_0', b.chicago, 0.35);
add('chip_1', b.york, 0.35);
add('chip_0', b.monthly, 0.4);
add('hit_big', b.next, 0.65, true); // the dark turn
add('hit_med', b.worse, 0.5);
for (let i = 0; i < lastFive.length; i++) add(`tick_${i % 3}` as SfxName, i === lastFive.length - 1 ? b.last : b.every + ((b.eighteen - b.every) * i) / (lastFive.length - 2), 0.22);
add('chip_1', b.eighteen, 0.4);
add('hit_med', b.last, 0.5);
add('chip_0', b.double, 0.4);
add('pop', b.first, 0.3);
export const scoreboardCues: Cue[] = out.sort((a, c) => a.at - c.at);
