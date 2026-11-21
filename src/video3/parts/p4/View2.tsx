/**
 * Clip v3_14, view 2 of 4: "Second, use the income of renter households instead of one worker. In Miami a typical renter
 * household earns $63,543, and in Chicago, $60,616. The gap shrinks, but it stays below the line in all ten cities.
 * Washington is almost even, just $354 short. Miami is still $22,497 short, and there rent takes 40.6% of what a renter
 * household earns."  (all figures on screen come from data.ts; the numbers in this comment are for the reader only)
 * Layout: view strip on top (violet accent, big "2"), ONE full-width GapBar as the hero (Miami, Chicago, Washington, Miami
 * again), the ten cities as a ghost list on the right (renter household income as % of the pay needed).
 * Beats (cue() only; every word below is an exact 'word' match, checked with cueSource):
 *   1 second      strip "View 2 of 4" + title "Renter households" with the household icon
 *   2 miami       hero = Miami: household income bar grows
 *   3 chicago     hero = Chicago, same scale
 *   4 shrinks     ghost list fills, one row per beat, from "shrinks" to "below"
 *   5 below / ten need marker on the hero bar at "below"; "short in ten of ten" line at "ten"
 *   6 washington  hero = Washington; its ghost row lit; 'short' (1st) fills its small gap
 *   7 miami (2nd) hero = Miami again; 'short' (2nd) fills its gap; 'takes' the rent share counts to its figure
 * Not rendered.
 */
import React from 'react';
import {Easing, interpolate, Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {GapBar} from '../../components/GapBar';
import {byName, facts, metros, round0, round1} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {FONT, MOTION, ROLE3, TYPE} from '../../system3';
import {ClearingCounter, CLEARING_VALUES} from './ClearingCounter';
import {Presence, numWord} from './presence';
import {accentOf, GhostList, HERO_BOX, HeroBox, NEVER, Phase, SourceLine, ViewStrip} from './viewKit';

const ID = 'v3_14';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const view2Beats = {
  second: w('second'),
  miami: w('miami'),
  chicago: w('chicago'),
  shrinks: w('shrinks'),
  below: w('below'),
  ten: w('ten'),
  washington: w('washington'),
  short1: w('short', 1),
  miami2: w('miami', 2),
  short2: w('short', 2),
  takes: w('takes'),
  rentShare: w('forty', 2),
} as const;
const b = view2Beats;

export const VIEW2_FRAMES = localEnd(ID) - localStart(ID);

const ACCENT = accentOf(2);
const miami = byName['Miami'];
const chicago = byName['Chicago'];
const dc = [...metros].sort((a, z) => z.renterHouseholdGap - a.renterHouseholdGap)[0]; // closest to even (narration: Washington)
const BARS_MAX = Math.max(miami.neededPay, chicago.neededPay, dc.neededPay);

// ghost list: renter household income as a share of the pay needed (100 = clears the line)
const PCT_MAX = 100;
const cover = (m: (typeof metros)[number]) => (m.renterHouseholdIncome / m.neededPay) * PCT_MAX;
const rows = [...metros].sort((a, z) => cover(z) - cover(a));
const rowAt = (i: number) => b.shrinks + ((b.below - b.shrinks) * i) / (rows.length - 1);

const HouseholdIcon: React.FC<{color: string; size?: number}> = ({color, size = 88}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
    <path d="M6 44 L50 8 L94 44 L84 44 L84 90 L16 90 L16 44 Z" fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={37} cy={50} r={9} fill={color} />
    <path d="M22 80 C22 66 30 62 37 62 C44 62 52 66 52 80 Z" fill={color} />
    <circle cx={64} cy={50} r={9} fill={color} />
    <path d="M49 80 C49 66 57 62 64 62 C71 62 79 66 79 80 Z" fill={color} />
  </svg>
);

const CityName: React.FC<{name: string}> = ({name}) => (
  <div style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.number, color: '#E8EEF7', lineHeight: 1}}>{name}</div>
);

const Scene: React.FC = () => {
  const f = useDesignFrame();
  const rent = interpolate(f, [b.rentShare, b.rentShare + MOTION.countFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const lit = f >= b.miami2 ? miami.name : f >= b.washington ? dc.name : undefined;
  const litColor = lit === miami.name ? ROLE3.gap : ROLE3.need;
  const W = HERO_BOX.width;
  const bar = (m: (typeof metros)[number], at: number, needAt: number, gapAt: number) => (
    <GapBar earned={m.renterHouseholdIncome} needed={m.neededPay} scaleMax={BARS_MAX} width={W} at={at} needAt={needAt} gapAt={gapAt} earnWord="household earns" />
  );
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <ViewStrip view={2} at={b.second} titleAt={b.second + MOTION.stagger} title="Renter households" icon={<HouseholdIcon color={ACCENT} />} />

      <HeroBox>
        {/* 2: Miami, earned bar only (the need is not spoken yet) */}
        <Phase at={b.miami} outAt={b.chicago}>
          <CityName name={miami.name} />
          {bar(miami, b.miami, NEVER, NEVER)}
        </Phase>

        {/* 3, 5: Chicago, the need marker at "below", "short in ten of ten" at "ten" */}
        <Phase at={b.chicago} outAt={b.washington}>
          <CityName name={chicago.name} />
          {bar(chicago, b.chicago, b.below, b.ten)}
          <Presence at={b.ten} dy={10} style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.title, color: ROLE3.gap, textAlign: 'center'}}>
            short in {numWord(facts.citiesWhereRenterHouseholdStillShort)} of {numWord(facts.cityCount)} cities
          </Presence>
        </Phase>

        {/* 6: Washington, almost even */}
        <Phase at={b.washington} outAt={b.miami2}>
          <CityName name={dc.name} />
          {bar(dc, b.washington, b.washington + MOTION.enterFrames, b.short1)}
          <div style={{fontFamily: FONT.text, fontSize: TYPE.name, color: ROLE3.ghost}}>almost even</div>
        </Phase>

        {/* 7: Miami again, with the rent share */}
        <Phase at={b.miami2}>
          <CityName name={miami.name} />
          {bar(miami, b.miami2, b.miami2 + MOTION.enterFrames, b.short2)}
          <Presence at={b.takes} dy={10} style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.title, color: ROLE3.need, textAlign: 'center', fontVariantNumeric: 'tabular-nums'}}>
            rent takes {round1(miami.rentShareOfRenterHouseholdIncome * rent)}% of household income
          </Presence>
        </Phase>
      </HeroBox>

      <GhostList
        rows={rows.map((m, i) => ({name: m.name, value: `${round0(cover(m))}%`, at: rowAt(i)}))}
        header="income, % of pay needed"
        headerAt={b.shrinks}
        lit={lit}
        litColor={litColor}
      />

      <SourceLine at={b.miami} text="Sources: Census ACS (renter household income, rent), BLS OEWS" />
      <ClearingCounter value={CLEARING_VALUES.renterHousehold} at={b.second} settled />
    </div>
  );
};

export const View2: React.FC = () => (
  <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
    <Shot3 frames={VIEW2_FRAMES} enter="whip" exit="none" punchAts={[b.short2]}>
      <Scene />
    </Shot3>
  </Sequence>
);

/* SFX cues: design frames from the START OF THE PART (localStart + beat). Add partStartFrame(n) for the master timeline. */
const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.5, hero = false) => out.push({sfx, at: o + at, gain, hero});
add('whoosh_m', b.second, 0.4);
add('pop', b.second + MOTION.stagger, 0.3);
add('chip_0', b.miami, 0.35);
add('chip_1', b.chicago, 0.35);
for (let i = 0; i < rows.length; i++) add(`tick_${i % 3}` as SfxName, rowAt(i), 0.22);
add('chip_0', b.below, 0.4);
add('pop', b.ten, 0.3);
add('pop', b.washington, 0.3);
add('chip_1', b.short1, 0.4);
add('hit_med', b.short2, 0.55);
add('tick_0', b.takes, 0.3);
export const view2Cues: Cue[] = out.sort((a, c) => a.at - c.at);
