/**
 * Cold open of video 3 (clips v3_01 to v3_03), Part 1's first three clips. Part1.tsx / "V3-P1" do not exist yet (v3_04 and v3_05
 * come later); cues are part-relative (Part 1 starts at v3_01, so localStart(v3_01) = 0). Each scene wraps itself in a Sequence.
 *
 * P4 rebuild: v3_01 is a near-black frame with ten dots (one small impact each as they fail) and one huge number at a time; v3_02 a full-width
 * week strip with the hours as a big number; v3_03 four large icon cards, one lit at a time, <= 3 words each. Text below describes the cues.
 * v3_01  "In none of these ten big American cities can a typical worker afford a typical rent on one paycheck. None. In Miami, they
 *        are thirty-seven thousand four hundred dollars short."
 *   "ten" / "cities"  ten city dots appear in a row; "afford" -> "paycheck": the dots fail one by one (grey -> red, cross)
 *   silence           from the last failure to the second "None." (about 1 s) NOTHING is added: the row simply holds
 *   "non" (None.)     the zero (citiesThatAffordOnOnePaycheck of cityCount) slams in, the dot row glides down
 *   "miami"           the zero leaves; Miami (facts.biggestGapCity) is lit, the others recede
 *   "thirty" -> "dollar"  shortBy counts up; "short" lands the caption (punch)
 * v3_02  "Picture a typical Miami worker. Every week, from Monday morning until Wednesday afternoon, they're working only for the
 *        rent. Whatever pay is left is for food, transport and everything else."
 *   the shared WeekStrip (Miami, hoursOfFortyHourWeek, Monday-Wednesday lit), fill from "monday" to "afternoon", label on "rent",
 *   three "what is left" chips on "food" / "transport" / "everything".
 * v3_03  "I'll show you every city, from the smallest gap to the biggest. And I'll show you what happens if you rent with someone,
 *        rent smaller, or look at the household instead of one paycheck. One of those views flips the result."
 *   four cards on their words ("city", "someone", "smaller", "household"), then a result chip (the zero) and on "flips" it flips to
 *   a "?" (which view flips it is NOT shown). The audio names every city plus three views; the "renters themselves" view of Part 4
 *   (v3_13) is not in this teaser's audio, so it is not shown.
 * Alignment: the second "None." is aligned as "non" (prefix match; check by ear). "dollars" is "dollar". "Miami" is v3_01 nth 1.
 * Not rendered: all sizes, the dot row, the silence feel, the card glyphs and the flip are unchecked by eye.
 */
import React from 'react';
import {interpolate, Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {C} from '../../../theme';
import {byName, countdown, facts, Metro, round1, WEEK_HOURS} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {WeekStrip} from '../../components/WeekStrip';
import {Shot3} from '../../scene3';
import {Glass} from '../../components/Glass';
import {EASE3, FONT3, MOTION, NUM3, PUSH3, ROLE3, SAFE, TRACK3, TYPE, WEIGHT3, spring3, squircle3, usd, xFor} from '../../system3';

/** Progress of a move from `at` over `dur` design frames through an EASE3 curve (default: the iOS enter curve). Starts and ends exactly where the old cubic-out ramp did. */
const ramp = (f: number, at: number, dur: number, ease: (t: number) => number = EASE3.enter) =>
  interpolate(f, [at, at + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
/** Full-round shapes (pills, circles) must not be squircled: Glass sets corner-shape squircle, this puts them back to round. */
const ROUND = {cornerShape: 'round'} as React.CSSProperties;
const byNameOf = (name: string): Metro => countdown.find((m) => m.name === name) as Metro;

const cues: Cue[] = [];
const add = (id: string, sfx: SfxName, at: number, gain = 0.4, hero = false) => cues.push({sfx, at: localStart(id) + at, gain, hero});

/* ---------------------------------------------------------------------------------------------- v3_01 */
const ID1 = 'v3_01';
const w1 = (word: string, nth = 1) => cueFrame(ID1, word, nth);
export const coldOpenBeats1 = {
  ten: w1('ten'),
  cities: w1('cities'),
  afford: w1('afford'),
  paycheck: w1('paycheck'),
  none: w1('none', 2),
  inMiami: w1('miami'),
  thirty: w1('thirty'),
  dollars: w1('dollar'),
  short: w1('short'),
} as const;
const a = coldOpenBeats1;
export const COLD_OPEN_1_FRAMES = localEnd(ID1) - localStart(ID1);

const N = countdown.length;
const DOT = 84;
const PITCH = 164;
const ROW_W = (N - 1) * PITCH + DOT;
const ROW_X = (1920 - ROW_W) / 2;
const appearStep = Math.max(2, (a.cities - a.ten - MOTION.enterFrames * 0.5) / (N - 1));
const failStep = (a.paycheck - a.afford - MOTION.enterFrames * 0.5) / (N - 1);
const dotAt = (i: number) => a.ten + i * appearStep;
const failAt = (i: number) => a.afford + i * failStep;
const ROW_Y = 790;
const NEAR_BLACK = '#04060B';

add(ID1, 'pop', a.ten, 0.25);
for (let i = 0; i < N; i++) add(ID1, 'tick_0', failAt(i), 0.2); // one small impact per failing dot
add(ID1, 'hit_big', a.none, 0.65, true);
add(ID1, 'hit_med', a.inMiami, 0.4);
add(ID1, 'hit_big', a.short, 0.6, true);

const Cross: React.FC<{p: number; size: number}> = ({p, size}) => (
  <div style={{position: 'absolute', left: (DOT - size) / 2, top: (DOT - size) / 2, width: size, height: size, opacity: p, transform: `scale(${0.6 + 0.4 * p})`}}>
    {[45, -45].map((deg) => (
      <div key={deg} style={{position: 'absolute', left: 0, top: size / 2 - 4, width: size, height: 8, borderRadius: 4, background: C.text, transform: `rotate(${deg}deg)`}} />
    ))}
  </div>
);

/** v3_01: a near-black frame, ten dots and ONE huge number at a time (the zero on "None", then Miami's shortfall). Nothing else. */
const Hook: React.FC = () => {
  const f = useDesignFrame();
  const zeroP = ramp(f, a.none, MOTION.slamFrames, EASE3.settle);
  const zeroOut = ramp(f, a.inMiami - 4, MOTION.exitFrames, EASE3.exit);
  const missP = ramp(f, a.inMiami, MOTION.enterFrames);
  const cnt = ramp(f, a.thirty, Math.max(MOTION.countFrames, a.dollars - a.thirty), EASE3.count);
  const dim = ramp(f, a.inMiami, MOTION.recedeFrames);
  const bgOut = ramp(f, COLD_OPEN_1_FRAMES - 12, 12); // the black gives way to the navy of v3_02
  const far = byNameOf(facts.biggestGapCity);
  const zero = facts.citiesThatAffordOnOnePaycheck;
  const numStyle: React.CSSProperties = {position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, letterSpacing: TRACK3.hero, lineHeight: 1, ...NUM3};
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', inset: -300, background: NEAR_BLACK, opacity: 1 - bgOut}} />
      <div style={{...numStyle, fontSize: TYPE.hero * 2, color: ROLE3.gap, textShadow: '0 0 90px rgba(255,92,92,0.45)', opacity: Math.min(1, zeroP) * (1 - zeroOut), transform: `translateY(${(1 - zeroP) * 24}px) scale(${1.06 - 0.06 * zeroP})`}}>{zero}</div>
      <div style={{...numStyle, top: 270, fontSize: TYPE.hero * 1.2, color: ROLE3.gap, textShadow: '0 0 80px rgba(255,92,92,0.4)', opacity: missP, transform: `translateY(${(1 - missP) * 26}px)`}}>{'\u2212'}{usd(far.shortBy * cnt)}</div>
      {countdown.map((m, i) => {
        const p = ramp(f, dotAt(i), MOTION.enterFrames * 0.6);
        const fp = ramp(f, failAt(i), MOTION.enterFrames * 0.5);
        const since = f - failAt(i);
        const pop = since >= 0 ? spring3(since, 1.28, 1, {response: 0.28, damping: 0.7}) : 1; // small impact: a quick pop that springs back, and one ring
        const ring = since >= 0 ? ramp(f, failAt(i), 14) : 0;
        const isFar = m.name === facts.biggestGapCity;
        const op = p * (isFar ? 1 : 1 - (1 - MOTION.recedeTo) * dim);
        return (
          <div key={m.name} style={{position: 'absolute', left: ROW_X + i * PITCH - (PITCH - DOT) / 2, top: ROW_Y, width: PITCH, opacity: op, transform: `translateY(${(1 - p) * 24}px)`}}>
            <div style={{position: 'relative', width: DOT, height: DOT, margin: '0 auto', borderRadius: DOT / 2, background: fp > 0.02 ? ROLE3.gap : C.muted, opacity: fp > 0.02 ? 0.55 + 0.45 * fp : 0.5, boxShadow: isFar && dim > 0.5 ? `0 0 40px ${ROLE3.gap}` : 'none', transform: `scale(${(isFar ? 1 + 0.18 * dim : 1) * pop})`}}>
              <Cross p={fp} size={DOT * 0.5} />
              {ring > 0 && ring < 1 && <div style={{position: 'absolute', inset: 0, borderRadius: DOT / 2, border: `3px solid ${ROLE3.gap}`, opacity: 0.7 * (1 - ring), transform: `scale(${1 + 1.1 * ring})`}} />}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ---------------------------------------------------------------------------------------------- v3_02 */
const ID2 = 'v3_02';
const w2 = (word: string, nth = 1) => cueFrame(ID2, word, nth);
export const coldOpenBeats2 = {
  worker: w2('typical'),
  every: w2('every'),
  monday: w2('monday'),
  wednesday: w2('wednesday'),
  working: w2('working'),
  rent: w2('rent'),
  left: w2('left'),
  food: w2('food'),
  transport: w2('transport'),
  everything: w2('everything'),
} as const;
const c = coldOpenBeats2;
export const COLD_OPEN_2_FRAMES = localEnd(ID2) - localStart(ID2);
const miami = byName['Miami'];

add(ID2, 'pop', c.worker, 0.25);
add(ID2, 'chip_0', c.every, 0.3);
add(ID2, 'tick_0', c.monday, 0.2);
add(ID2, 'hit_med', c.wednesday, 0.5);
add(ID2, 'chip_1', c.rent, 0.35);
add(ID2, 'pop', c.food, 0.25);
add(ID2, 'pop', c.transport, 0.25);
add(ID2, 'pop', c.everything, 0.25);

const SW = SAFE.right - SAFE.left;
/** v3_02: the week strip across the full safe width, the hours as one big number counting with the fill, three chips for what is left. */
const Week: React.FC = () => {
  const f = useDesignFrame();
  const fillDur = c.wednesday + MOTION.enterFrames - c.monday;
  const hoursP = ramp(f, c.monday, fillDur);
  const numP = ramp(f, c.every, MOTION.enterFrames);
  const chips: [string, number][] = [['food', c.food], ['transport', c.transport], ['everything else', c.everything]];
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 110, display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 28, opacity: numP, transform: `translateY(${(1 - numP) * 18}px)`}}>
        <span style={{fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, letterSpacing: TRACK3.hero, fontSize: TYPE.hero * 1.5, lineHeight: 1, color: ROLE3.gap, ...NUM3, textShadow: '0 0 70px rgba(255,92,92,0.35)'}}>{round1(miami.hoursOfFortyHourWeek * hoursP)}</span>
        <span style={{fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: TYPE.name, color: C.muted}}>of {WEEK_HOURS} hours</span>
      </div>
      <div style={{position: 'absolute', left: SAFE.left, top: 470, opacity: ramp(f, c.every, MOTION.enterFrames)}}>
        <WeekStrip hours={miami.hoursOfFortyHourWeek} at={c.monday} dur={fillDur} highlight={[0, 1, 2]} width={SW} label="" />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 850, display: 'flex', justifyContent: 'center', gap: 28}}>
        {chips.map(([t, at]) => {
          const p = ramp(f, at, MOTION.enterFrames * 0.7);
          return (
            <Glass key={t} level={1} radius="pill" accent={ROLE3.earn} padding="10px 32px" style={{...ROUND, fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: TYPE.label, color: ROLE3.earn, opacity: p, transform: `translateY(${(1 - p) * 16}px)`, whiteSpace: 'nowrap'}}>{t}</Glass>
          );
        })}
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------------------------------------- v3_03 */
const ID3 = 'v3_03';
const w3 = (word: string, nth = 1) => cueFrame(ID3, word, nth);
export const coldOpenBeats3 = {
  city: w3('city'),
  someone: w3('someone'),
  smaller: w3('smaller'),
  household: w3('household'),
  one: w3('one', 2),
  flips: w3('flips'),
} as const;
const d = coldOpenBeats3;
export const COLD_OPEN_3_FRAMES = localEnd(ID3) - localStart(ID3);

add(ID3, 'whoosh_s', d.city - 6, 0.25);
add(ID3, 'chip_0', d.city, 0.3);
add(ID3, 'chip_1', d.someone, 0.3);
add(ID3, 'chip_2', d.smaller, 0.3);
add(ID3, 'chip_0', d.household, 0.3);
add(ID3, 'tick_0', d.one, 0.2);
add(ID3, 'hit_big', d.flips, 0.6, true);

const GAP3 = 40;
const CARD_W = (SW - 3 * GAP3) / 4;
const CARD_H = 560;
const CARDS_Y = 260;
type Kind = 'cities' | 'split' | 'smaller' | 'household';

const Glyph: React.FC<{kind: Kind; p: number}> = ({kind, p}) => {
  const maxShort = Math.max(...countdown.map((m) => m.shortBy));
  const W = CARD_W - 70;
  const inner = (() => {
    if (kind === 'cities') {
      return countdown.map((m, i) => {
        const local = Math.max(0, Math.min(1, p * 1.4 - i * 0.04));
        const h = Math.max(8, xFor(m.shortBy, maxShort, 170)) * local;
        return <rect key={m.name} x={i * 30 + 2} y={176 - h} width={22} height={h} rx={4} fill={ROLE3.gap} opacity={0.5 + 0.05 * i} />;
      });
    }
    if (kind === 'split') {
      const dash = 280;
      const lineDash = 160;
      return (
        <g opacity={p}>
          <circle cx={105} cy={80} r={44} fill="none" stroke={ROLE3.clear} strokeWidth={8} strokeDasharray={dash} strokeDashoffset={dash * (1 - p)} strokeLinecap="round" />
          <circle cx={195} cy={80} r={44} fill="none" stroke={ROLE3.clear} strokeWidth={8} strokeDasharray={dash} strokeDashoffset={dash * (1 - Math.max(0, Math.min(1, p * 1.2 - 0.15)))} strokeLinecap="round" />
          <path d="M70 160 h160" stroke={ROLE3.need} strokeWidth={8} strokeLinecap="round" strokeDasharray={lineDash} strokeDashoffset={lineDash * (1 - p)} />
        </g>
      );
    }
    if (kind === 'smaller') {
      const houseDash = 480;
      const smallDash = 300;
      return (
        <g opacity={p}>
          <path d="M30 150 V70 L100 20 L170 70 V150 Z" fill="none" stroke={C.muted} strokeWidth={7} strokeLinejoin="round" opacity={0.5} strokeDasharray={houseDash} strokeDashoffset={houseDash * (1 - p)} />
          <path d="M170 150 V105 L215 72 L260 105 V150 Z" fill="none" stroke={ROLE3.need} strokeWidth={8} strokeLinejoin="round" strokeDasharray={smallDash} strokeDashoffset={smallDash * (1 - Math.max(0, Math.min(1, p * 1.25 - 0.2)))} />
        </g>
      );
    }
    return (
      <g opacity={p}>
        {[90, 150, 210].map((x, i) => {
          const lp = Math.max(0, Math.min(1, p * 1.3 - i * 0.12));
          return (
            <g key={x} opacity={lp} transform={`translate(0 ${(1 - lp) * 14})`}>
              <circle cx={x} cy={62} r={i === 1 ? 24 : 30} fill={ROLE3.earn} />
              <path d={`M${x - 36} 150 q36 -62 72 0 z`} fill={ROLE3.earn} opacity={0.8} />
            </g>
          );
        })}
      </g>
    );
  })();
  return <svg width={W} height={W * 0.6} viewBox="0 0 300 180">{inner}</svg>;
};

/** v3_03: four large icon cards, one lit at a time (the one just named, then a scan from "one" to "flips"), three words at most each. */
const Teaser: React.FC = () => {
  const f = useDesignFrame();
  const items: {kind: Kind; title: string; at: number}[] = [
    {kind: 'cities', title: 'Every city', at: d.city},
    {kind: 'split', title: 'Rent with someone', at: d.someone},
    {kind: 'smaller', title: 'Rent smaller', at: d.smaller},
    {kind: 'household', title: 'The household', at: d.household},
  ];
  const scanT = ramp(f, d.one, d.flips - d.one - 4);
  const scanning = f >= d.one && f < d.flips;
  const scanIdx = Math.min(3, Math.floor(scanT * 4));
  const latest = items.reduce((k, it, i) => (f >= it.at ? i : k), -1);
  const litIdx = scanning ? scanIdx : f >= d.flips ? -1 : latest;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {items.map((it, i) => {
        const p = ramp(f, it.at, MOTION.enterFrames);
        const isLit = i === litIdx;
        const op = p * (isLit ? 1 : f >= d.flips ? 0.7 : MOTION.recedeTo);
        return (
          <Glass key={it.kind} level={isLit ? 3 : 2} radius="card" accent={isLit ? ROLE3.need : undefined} style={{position: 'absolute', left: SAFE.left + i * (CARD_W + GAP3), top: CARDS_Y, width: CARD_W, height: CARD_H, opacity: op, transform: `translateY(${(1 - p) * 24}px) scale(${isLit ? 1.04 : 1})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '56px 24px 48px', boxSizing: 'border-box'}}>
            {isLit && <div style={{position: 'absolute', inset: 0, ...squircle3('card'), boxShadow: `inset 0 0 0 3px ${ROLE3.need}`, pointerEvents: 'none'}} />}
            <Glyph kind={it.kind} p={p} />
            <div style={{fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: TYPE.name, lineHeight: 1.15, color: C.text, textAlign: 'center'}}>{it.title}</div>
          </Glass>
        );
      })}
    </div>
  );
};

/* ---------------------------------------------------------------------------------------------- the cold open */
export const COLD_OPEN_BOUNDARIES = [ID2, ID3].map((id) => localStart(id));
const KICK = PUSH3.boundaryKick;
const KICK_SETTLE = PUSH3.kickDecayFrames * 3; // gone after about 18 design frames (was exp(-f / 6))
COLD_OPEN_BOUNDARIES.forEach((at) => cues.push({sfx: 'whoosh_m', at, gain: 0.3}));
/** Part-relative SFX cues for v3_01 to v3_03 (Part 1 starts at v3_01). Not yet in a Part 1 cue list. */
export const coldOpenCues: Cue[] = cues.sort((x, y) => x.at - y.at);
export const COLD_OPEN_FRAMES = localEnd(ID3) - localStart(ID1);

const Kick: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useDesignFrame();
  const k = COLD_OPEN_BOUNDARIES.reduce((s, at) => (f >= at ? s + KICK * (1 - EASE3.camera(Math.min(1, (f - at) / KICK_SETTLE))) : s), 0); // EASE3.camera back to 1
  return <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + k})`, transformOrigin: '50% 50%'}}>{children}</div>;
};

const scene = (id: string, punchAts: number[], body: React.ReactNode) => (
  <Sequence from={localStartReal(id)} durationInFrames={localEndReal(id) - localStartReal(id)}>
    <Shot3 frames={localEnd(id) - localStart(id)} enter="none" exit="none" punchAts={punchAts}>{body}</Shot3>
  </Sequence>
);

/** v3_01 to v3_03. Mount it at the start of Part 1 (Sequence from 0). */
export const ColdOpen: React.FC = () => (
  <Kick>
    {scene(ID1, [a.none, a.short], <Hook />)}
    {scene(ID2, [c.wednesday], <Week />)}
    {scene(ID3, [d.flips], <Teaser />)}
  </Kick>
);
