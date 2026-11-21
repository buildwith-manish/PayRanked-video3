/**
 * Clip v3_13, view 1 of 4: "First, ask the renters themselves. In nine of the ten cities, more than half of all renters
 * pay over thirty percent of their income on rent. In Miami it is sixty-seven percent, two in three. Even in Washington,
 * the only city under half, it is forty-nine percent."
 * Layout: view strip on top (sky accent, big "1"), ONE hero filling the frame, the other nine cities as a ghost list on the right.
 * Beats (all cued with cue(), none typed):
 *   1 first       strip "View 1 of 4" + title; ClearingCounter already on screen (0)
 *   2 nine..half  hero statement "nine of ten"; the ghost list fills (ten cities, share of renters over the line)
 *   3 half/thirty statement lines "more than half of renters" / "pay over the 30% line"
 *   4 miami       hero = Miami: huge share, a full-width bar with the dashed half line, its ghost row lit
 *   5 three       "two in three" dots under the bar
 *   6 washington  hero = Washington (the only bar under the half line), SecondLookPin under the ghost list
 *   7 forty       Washington's share counts up
 * Every word cue is an exact 'word' match in the clip (checked with cueSource), none is a 'chars' estimate.
 * "Half" and "in three" are spoken constants (HALF, IN_N), not data. Not rendered.
 */
import React from 'react';
import {Easing, interpolate, Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {NeedLine} from '../../components/NeedLine';
import {SecondLookPin} from '../../components/SecondLookPin';
import {byName, facts, metros, round0} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {FONT, MOTION, ROLE3, RULE_LABEL, TYPE, xFor} from '../../system3';
import {ClearingCounter, CLEARING_VALUES} from './ClearingCounter';
import {Presence, numWord, ramp} from './presence';
import {accentOf, GHOST_BOX, GHOST_ROW_H, GhostList, HERO_BOX, HeroBox, Phase, SourceLine, ViewStrip} from './viewKit';

const ID = 'v3_13';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const view1Beats = {
  first: w('first'),
  renters: w('renters'),
  nine: w('nine'),
  half: w('half'),
  thirty: w('thirty'),
  miami: w('miami'),
  three: w('three'),
  washington: w('washington'),
  forty: w('forty'),
} as const;
const b = view1Beats;

export const VIEW1_FRAMES = localEnd(ID) - localStart(ID);

/** Spoken constants: the chart is a percent scale, "half" is half of it, "two in three" is read out of three dots. */
const PERCENT_MAX = 100;
const HALF = PERCENT_MAX / 2;
const IN_N = 3;

const ACCENT = accentOf(1);
const rows = [...metros].sort((a, z) => z.shareRentersOver30 - a.shareRentersOver30);
const miami = byName['Miami'];
const underHalf = metros.filter((m) => m.shareRentersOver30 <= HALF);
const dc = underHalf[0]; // the only city under half (narration says Washington; see check in the final reply)

const BIG = Math.min(TYPE.hero, 200);
const BAR_H = 110;
const LINE_OVER = 16;                          // the dashed half line sticks out above and below the bar by this much
const LABEL_ROW = 72;                          // room above the bar for the line's 36 px label (label top = -LINE_OVER - 54)
const LINE_CLEAR = 28;                         // room below the bar for the line's end
const T = {at: (i: number) => b.nine + ((b.half - b.nine) * i) / (rows.length - 1)};

const count = (f: number, at: number) =>
  interpolate(f, [at, at + MOTION.countFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

/** The hero for one city: name, huge share, a full-width bar with the dashed half line. */
const ShareHero: React.FC<{name: string; value: number; at: number; countAt: number; color: string; sub: string; children?: React.ReactNode}> = ({name, value, at, countAt, color, sub, children}) => {
  const f = useDesignFrame();
  const k = count(f, countAt);
  const W = HERO_BOX.width;
  return (
    <>
      <div style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.title, color: '#E8EEF7', lineHeight: 1}}>{name}</div>
      <div style={{fontFamily: FONT.num, fontWeight: 800, fontSize: BIG, lineHeight: 1, color, fontVariantNumeric: 'tabular-nums'}}>{round0(value * k)}%</div>
      {/* the half line overshoots the bar by LINE_OVER px; its label sits in its own row (the top margin), so it never touches the big
          number above or the caption below (margins = label row / overshoot clearance) */}
      <div style={{position: 'relative', width: W, height: BAR_H, marginTop: LABEL_ROW, marginBottom: LINE_CLEAR, borderRadius: 20, background: 'rgba(255,255,255,0.07)'}}>
        <div style={{position: 'absolute', left: 0, top: 0, height: BAR_H, width: xFor(value, PERCENT_MAX, W) * k, borderRadius: 20, background: color, boxShadow: `0 0 40px ${color}88`}} />
        <NeedLine x={xFor(HALF, PERCENT_MAX, W)} top={-LINE_OVER} height={BAR_H + 2 * LINE_OVER} at={at} label="half of renters" color={ROLE3.need} />
      </div>
      <div style={{fontFamily: FONT.text, fontSize: TYPE.name, color: ROLE3.ghost}}>{sub}</div>
      {children}
    </>
  );
};

/** IN_N dots, the first `lit` lit one by one from `at` (the spoken "two in three"). */
const InThree: React.FC<{lit: number; at: number; color: string}> = ({lit, at, color}) => {
  const f = useDesignFrame();
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
      {Array.from({length: IN_N}, (_, i) => {
        const on = i < lit ? ramp(f, at + i * MOTION.stagger * 2, MOTION.enterFrames) : 0;
        return <span key={i} style={{width: 64, height: 64, borderRadius: 999, border: `4px solid ${color}`, background: color, opacity: 0.2 + 0.8 * on, transform: `scale(${0.85 + 0.15 * on})`}} />;
      })}
      <span style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.title, color, marginLeft: 12}}>
        {numWord(lit)} in {numWord(IN_N)}
      </span>
    </div>
  );
};

const Scene: React.FC = () => {
  const f = useDesignFrame();
  const lit = f >= b.washington ? dc.name : f >= b.miami ? miami.name : undefined;
  const litColor = lit === miami.name ? ROLE3.gap : ROLE3.need;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <ViewStrip view={1} at={b.first} titleAt={b.renters} title="Ask the renters themselves" />

      <HeroBox>
        {/* 2, 3: the statement, until Miami takes the hero */}
        <Phase at={b.nine} outAt={b.miami} gap={18}>
          <div style={{fontFamily: FONT.num, fontWeight: 800, fontSize: BIG * 1.15, lineHeight: 1, color: ACCENT, textAlign: 'center'}}>
            {numWord(facts.citiesWithMoreThanHalfRentersOver30)} of {numWord(facts.cityCount)}
          </div>
          <Presence at={b.half} dy={12} style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.number, color: '#E8EEF7', textAlign: 'center', lineHeight: 1.05}}>
            cities: more than half of renters
          </Presence>
          <Presence at={b.thirty} dy={12} style={{fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.title, color: ROLE3.gap, textAlign: 'center'}}>
            pay over the {RULE_LABEL}
          </Presence>
        </Phase>

        {/* 4, 5 */}
        <Phase at={b.miami} outAt={b.washington} gap={22}>
          <ShareHero name={miami.name} value={miami.shareRentersOver30} at={b.miami} countAt={b.miami} color={ROLE3.gap} sub="of renters pay over the line">
            <Presence at={b.three} dy={8}>
              <InThree lit={round0((miami.shareRentersOver30 / PERCENT_MAX) * IN_N)} at={b.three} color={ROLE3.gap} />
            </Presence>
          </ShareHero>
        </Phase>

        {/* 6, 7 */}
        <Phase at={b.washington} gap={22}>
          <ShareHero name={dc.name} value={dc.shareRentersOver30} at={b.washington} countAt={b.forty} color={ROLE3.need} sub="the only city under half" />
        </Phase>
      </HeroBox>

      <GhostList
        rows={rows.map((m, i) => ({name: m.name, value: `${round0(m.shareRentersOver30)}%`, at: T.at(i)}))}
        header="renters over the line"
        headerAt={b.nine}
        lit={lit}
        litColor={litColor}
      />
      <div style={{position: 'absolute', right: GHOST_BOX.right, top: GHOST_BOX.top + 44 + rows.length * GHOST_ROW_H + 20}}>
        <SecondLookPin name={dc.name} at={b.washington + MOTION.enterFrames} />
      </div>

      <SourceLine at={b.nine} text="Source: Census ACS (renters paying 30% or more of income on rent)" />
      <ClearingCounter value={CLEARING_VALUES.onePaycheck} at={b.first} settled />
    </div>
  );
};

export const View1: React.FC = () => (
  <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
    <Shot3 frames={VIEW1_FRAMES} enter="whip" exit="none" punchAts={[b.miami]}>
      <Scene />
    </Shot3>
  </Sequence>
);

/* SFX cues: design frames from the START OF THE PART (localStart + beat). Add partStartFrame(n) for the master timeline. */
const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.5, hero = false) => out.push({sfx, at: o + at, gain, hero});
add('whoosh_m', b.first, 0.4);
add('pop', b.renters, 0.3);
add('hit_med', b.nine, 0.45);
for (let i = 0; i < rows.length; i++) add(`tick_${i % 3}` as SfxName, T.at(i), 0.25);
add('chip_0', b.half, 0.4);
add('pop', b.thirty, 0.25);
add('hit_med', b.miami, 0.55);
add('pop', b.three, 0.3);
add('chip_1', b.washington, 0.4);
add('tick_0', b.forty, 0.3);
export const view1Cues: Cue[] = out.sort((a, c) => a.at - c.at);
