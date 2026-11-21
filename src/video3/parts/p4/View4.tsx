/**
 * Clip v3_16, view 4 of 4: "Fourth, split the rent two ways. Now the typical worker clears the line in every city.
 * In Chicago by $22,320. In Miami by only $5,620."
 * Every figure from data.ts (splitRentSurplus, neededPay, wageYearly); every timing from cue() on v3_16.
 * "fourth" is a 'chars' estimate, so the opening beats use "split" (a 'word' match). "Two" is a spoken constant (SPLIT).
 * Layout: view strip on top (lime accent, big "4"), ONE hero filling the frame, the ten cities as a ghost list on the right.
 * Beats:
 *   1 split     strip "View 4 of 4" + two-people icon; title "Split the rent two ways"
 *   2 two       hero = formula "needed pay / two"
 *   3 clears    ClearingCounter (corner) counts from the one-bedroom result up to the split-rent result (10)
 *   4 every..city ghost list: each city's surplus (mint), staggered from "every" to "city"
 *   5 chicago   hero = Chicago GapBar (needed = neededPay / SPLIT): earned bar, need marker, mint surplus counts; punch at its figure
 *   6 miami     hero = Miami GapBar on the same scale (surplus band inside the bar, its own counter hidden); "only" cues the "only +$" line, the single surplus figure
 * Not rendered.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {GapBar} from '../../components/GapBar';
import {byName, metros, round0} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {FONT, MOTION, ROLE3, TYPE, usd} from '../../system3';
import {ClearingCounter, CLEARING_VALUES} from './ClearingCounter';
import {Presence, numWord} from './presence';
import {accentOf, GhostList, HERO_BOX, HeroBox, Phase, SourceLine, ViewStrip} from './viewKit';

const ID = 'v3_16';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const view4Beats = {
  split: w('split'),
  rent: w('rent'),
  two: w('two', 1),
  clears: w('clears'),
  every: w('every'),
  city: w('city'),
  chicago: w('chicago'),
  chicagoFigure: w('twenty', 1),
  miami: w('miami'),
  only: w('only'),
  miamiFigure: w('five'),
} as const;
const b = view4Beats;

export const VIEW4_FRAMES = localEnd(ID) - localStart(ID);

/** Spoken constant: the rent is split two ways. */
const SPLIT = 2;
const ACCENT = accentOf(4);
const chicago = byName['Chicago'];
const miami = byName['Miami'];
const strip = [...metros].sort((a, z) => z.splitRentSurplus - a.splitRentSurplus);
const stripAt = (i: number) => b.every + ((b.city - b.every) * i) / (strip.length - 1);
const barMax = Math.max(chicago.wageYearly, miami.wageYearly);

/** Two-people icon (the rent shared between two earners). */
const PairIcon: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={ACCENT} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="8" cy="8" r="3" />
    <circle cx="16" cy="8" r="3" />
    <path d="M2.5 20c0-3.3 2.5-5.5 5.5-5.5s5.5 2.2 5.5 5.5" />
    <path d="M13.5 14.7c.7-.2 1.5-.2 2.5-.2 3 0 5.5 2.2 5.5 5.5" />
  </svg>
);

const CityName: React.FC<{name: string}> = ({name}) => (
  <div style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.number, color: '#E8EEF7', lineHeight: 1}}>{name}</div>
);

const Scene: React.FC = () => {
  const f = useDesignFrame();
  const lit = f >= b.miami ? miami.name : f >= b.chicago ? chicago.name : undefined;
  const W = HERO_BOX.width;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <ViewStrip view={4} at={b.split} titleAt={b.rent} title={`Split the rent ${numWord(SPLIT)} ways`} icon={<PairIcon size={64} />} />

      <HeroBox>
        {/* 2: the formula */}
        <Phase at={b.two} outAt={b.chicago} gap={20}>
          <div style={{fontFamily: FONT.text, fontSize: TYPE.title, fontWeight: 600, color: ROLE3.ghost}}>pay needed</div>
          <div style={{fontFamily: FONT.num, fontWeight: 800, fontSize: Math.min(TYPE.hero * 1.2, 240), lineHeight: 1, color: ACCENT}}>÷ {numWord(SPLIT)}</div>
        </Phase>

        {/* 5 */}
        <Phase at={b.chicago} outAt={b.miami}>
          <CityName name={chicago.name} />
          <GapBar earned={chicago.wageYearly} needed={chicago.neededPay / SPLIT} scaleMax={barMax} width={W} surplusBand at={b.chicago} dur={b.chicagoFigure - b.chicago} needAt={b.chicagoFigure - MOTION.enterFrames} gapAt={b.chicagoFigure} />
        </Phase>

        {/* 6 */}
        <Phase at={b.miami}>
          <CityName name={miami.name} />
          <GapBar earned={miami.wageYearly} needed={miami.neededPay / SPLIT} scaleMax={barMax} width={W} surplusBand hideSurplusFigure at={b.miami} dur={b.miamiFigure - b.miami} needAt={b.miamiFigure - MOTION.enterFrames} gapAt={b.miamiFigure} />
          <Presence at={b.only} dy={8} style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.number, color: ROLE3.clear, textAlign: 'center'}}>
            only +{usd(round0(miami.splitRentSurplus))}
          </Presence>
        </Phase>
      </HeroBox>

      <GhostList
        rows={strip.map((m, i) => ({name: m.name, value: `+${usd(round0(m.splitRentSurplus))}`, at: stripAt(i)}))}
        header="surplus after the split"
        headerAt={b.every}
        lit={lit}
        litColor={ROLE3.clear}
      />

      <SourceLine at={b.split} text="Sources: Census ACS 2025 (rent), BLS OEWS May 2025 (wages)" />
      <ClearingCounter value={CLEARING_VALUES.splitRent} from={CLEARING_VALUES.oneBed} at={b.split} changeAt={b.clears} settled />
    </div>
  );
};

export const View4: React.FC = () => (
  <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
    <Shot3 frames={VIEW4_FRAMES} enter="whip" exit="none" punchAts={[b.chicagoFigure]}>
      <Scene />
    </Shot3>
  </Sequence>
);

/* SFX cues: design frames from the START OF THE PART (localStart + beat). */
const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.5, hero = false) => out.push({sfx, at: o + at, gain, hero});
add('whoosh_m', b.split, 0.4);
add('pop', b.rent, 0.3);
add('chip_0', b.two, 0.4);
add('hit_big', b.clears, 0.6, true); // counter reaches the full count: the reveal of the view
for (let i = 0; i < strip.length; i++) add(`tick_${i % 3}` as SfxName, stripAt(i), 0.2);
add('chip_1', b.chicago, 0.4);
add('tick_0', b.chicagoFigure, 0.3);
add('chip_0', b.miami, 0.4);
add('pop', b.only, 0.3);
add('tick_1', b.miamiFigure, 0.3);
export const view4Cues: Cue[] = out.sort((a, c) => a.at - c.at);
