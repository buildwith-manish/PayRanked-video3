/**
 * Clip v3_15, view 3 of 4: "Third, rent a smaller place. In Chicago the typical one-bedroom is $1,438, which needs
 * $57,520 a year. The typical worker earns $54,720. Still $2,800 short. Across all ten cities, a smaller home helps,
 * but not one city clears the line. Miami is still $24,080 short."
 * All figures come from data.ts (oneBed* fields); every timing from cue() on clip v3_15.
 * "third" is not a word in the clip's word list (cueSource 'chars'), so the opening beat uses "rent" (a 'word' match).
 * Layout: view strip on top (pink accent, big "3"), ONE hero filling the frame, the ten cities as a ghost list on the right.
 * Beats:
 *   1 rent      strip "View 3 of 4" + house icon + title "Rent a smaller place"
 *   2 chicago   hero = two large cards: one-bedroom rent (counts from "thousand") and, at "needs", the pay it needs
 *   3 worker    hero = Chicago GapBar full width: earned grows from "worker", need marker at "still", red gap fills at "short" (punch)
 *   4 all..clears ghost list fills (one-bed gap per city); "ten of ten still short" line at "line"
 *   5 miami     hero = Miami GapBar; its ghost row lit; its shortfall fills from the third "twenty"
 * Accent: pink (VIEW_ACCENT[2]) for strip, icon and Chicago tag. Meaning colours stay ROLE3. Not rendered.
 */
import React from 'react';
import {Easing, interpolate, Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {GapBar} from '../../components/GapBar';
import {byName, facts, metros, round0} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {CARD, FONT, MOTION, ROLE3, TYPE, usd} from '../../system3';
import {ClearingCounter, CLEARING_VALUES} from './ClearingCounter';
import {Presence, numWord} from './presence';
import {accentOf, GhostList, HERO_BOX, HeroBox, Phase, SourceLine, ViewStrip} from './viewKit';

const ID = 'v3_15';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const view3Beats = {
  rent: w('rent'),
  smaller: w('smaller'),
  chicago: w('chicago'),
  rentFigure: w('thousand', 1),
  needs: w('needs'),
  worker: w('worker'),
  earns: w('earns'),
  still: w('still'),
  short: w('short'),
  all: w('all'),
  clears: w('clears'),
  line: w('line'),
  miami: w('miami'),
  miamiFigure: w('twenty', 3),
} as const;
const b = view3Beats;

export const VIEW3_FRAMES = localEnd(ID) - localStart(ID);

const ACCENT = accentOf(3);
const city = byName['Chicago'];
const miami = byName['Miami'];
const strip = [...metros].sort((a, z) => z.oneBedGap - a.oneBedGap); // smallest shortfall first
const stripAt = (i: number) => b.all + ((b.clears - b.all) * i) / (strip.length - 1);
const BARS_MAX = Math.max(city.oneBedNeeded, miami.oneBedNeeded);

const count = (f: number, at: number) =>
  interpolate(f, [at, at + MOTION.countFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

/** Small house icon (the "smaller place"). */
const HouseIcon: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={ACCENT} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 11l9-7 9 7" />
    <path d="M5 10v10h14V10" />
    <path d="M10 20v-6h4v6" />
  </svg>
);

const CityName: React.FC<{name: string; tag?: string}> = ({name, tag}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
    <span style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.number, color: '#E8EEF7', lineHeight: 1}}>{name}</span>
    {tag && <span style={{padding: '6px 22px', borderRadius: 999, border: `3px solid ${ACCENT}`, fontFamily: FONT.text, fontSize: TYPE.name, fontWeight: 700, color: ACCENT, whiteSpace: 'nowrap'}}>{tag}</span>}
  </div>
);

/** Card padding, and the estimated advance of one character of the display font (800) in em: the figure size is fitted so the longest
 *  figure of the pair stays inside the card (it used to be a fixed 150 px and ran out of the box). Estimate, not measured. */
const CARD_PAD = 28;
const FIG_EM = 0.68;
const BORDER = 3;
const fitFigure = (width: number, texts: string[]): number => Math.min(150, Math.floor((width - 2 * CARD_PAD - 2 * BORDER) / (Math.max(...texts.map((t) => t.length)) * FIG_EM)));

/** A big figure card: label, count-up value, unit. Two of them side by side fill the hero. */
const BigCard: React.FC<{at: number; countAt: number; label: string; value: number; suffix: string; color: string; width: number; size: number}> = ({at, countAt, label, value, suffix, color, width, size}) => {
  const f = useDesignFrame();
  return (
    <Presence at={at} dy={18} style={{width}}>
      <div style={{padding: `34px ${CARD_PAD}px`, borderRadius: CARD.radius, background: CARD.fill, border: `3px solid ${color}`, boxShadow: CARD.shadow, textAlign: 'center'}}>
        <div style={{fontFamily: FONT.text, fontSize: TYPE.name, fontWeight: 600, color: ROLE3.ghost}}>{label}</div>
        <div style={{fontFamily: FONT.num, fontWeight: 800, fontSize: size, lineHeight: 1.05, color, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>
          {usd(round0(value * count(f, countAt)))}
        </div>
        <div style={{fontFamily: FONT.text, fontSize: TYPE.name, color: ROLE3.ghost}}>{suffix}</div>
      </div>
    </Presence>
  );
};

const Scene: React.FC = () => {
  const f = useDesignFrame();
  const lit = f >= b.miami ? miami.name : undefined;
  const W = HERO_BOX.width;
  const cardW = (W - 40) / 2;
  const figSize = fitFigure(cardW, [usd(round0(city.oneBedRent)), usd(round0(city.oneBedNeeded))]); // same size on both cards, fitted to the longer figure
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <ViewStrip view={3} at={b.rent} titleAt={b.smaller} title="Rent a smaller place" icon={<HouseIcon size={64} />} />

      <HeroBox>
        {/* 2: the one-bedroom rent, then the pay it needs */}
        <Phase at={b.chicago} outAt={b.worker}>
          <CityName name={city.name} tag="one-bedroom" />
          <div style={{display: 'flex', gap: 40, justifyContent: 'center'}}>
            <BigCard at={b.chicago} countAt={b.rentFigure} label="typical one-bedroom rent" value={city.oneBedRent} suffix="per month" color={ACCENT} width={cardW} size={figSize} />
            <BigCard at={b.needs} countAt={b.needs} label="pay needed" value={city.oneBedNeeded} suffix="per year" color={ROLE3.need} width={cardW} size={figSize} />
          </div>
        </Phase>

        {/* 3: Chicago, one bar across the frame */}
        <Phase at={b.worker} outAt={b.miami}>
          <CityName name={city.name} tag="one-bedroom" />
          <GapBar earned={city.wageYearly} needed={city.oneBedNeeded} scaleMax={BARS_MAX} width={W} at={b.worker} dur={b.still - b.worker - MOTION.enterFrames} needAt={b.still} gapAt={b.short} />
          <Presence at={b.line} dy={10} style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.title, color: ROLE3.gap, textAlign: 'center'}}>
            {numWord(facts.citiesWhereOneBedStillShort)} of {numWord(facts.cityCount)} cities still short
          </Presence>
        </Phase>

        {/* 5: Miami */}
        <Phase at={b.miami}>
          <CityName name={miami.name} tag="one-bedroom" />
          <GapBar earned={miami.wageYearly} needed={miami.oneBedNeeded} scaleMax={BARS_MAX} width={W} at={b.miami} needAt={b.miami + MOTION.enterFrames} gapAt={b.miamiFigure} />
        </Phase>
      </HeroBox>

      <GhostList
        rows={strip.map((m, i) => ({name: m.name, value: usd(round0(Math.abs(m.oneBedGap))), at: stripAt(i)}))}
        header="short in a one-bedroom"
        headerAt={b.all}
        lit={lit}
        litColor={ROLE3.gap}
      />

      <SourceLine at={b.chicago} text="Sources: Census ACS (one-bedroom rent), BLS OEWS (wages)" />
      <ClearingCounter value={CLEARING_VALUES.oneBed} at={b.rent} settled />
    </div>
  );
};

export const View3: React.FC = () => (
  <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
    <Shot3 frames={VIEW3_FRAMES} enter="whip" exit="none" punchAts={[b.short]}>
      <Scene />
    </Shot3>
  </Sequence>
);

/* SFX cues: design frames from the START OF THE PART (localStart + beat). Add partStartFrame(n) for the master timeline. */
const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.5, hero = false) => out.push({sfx, at: o + at, gain, hero});
add('whoosh_m', b.rent, 0.4);
add('pop', b.smaller, 0.3);
add('chip_0', b.chicago, 0.4);
add('tick_0', b.rentFigure, 0.3);
add('chip_1', b.needs, 0.4);
add('tick_1', b.needs, 0.25);
add('pop', b.worker, 0.3);
add('chip_0', b.still, 0.35);
add('hit_big', b.short, 0.6, true);
for (let i = 0; i < strip.length; i++) add(`tick_${i % 3}` as SfxName, stripAt(i), 0.2);
add('pop', b.line, 0.3);
add('hit_med', b.miami, 0.5);
add('tick_2', b.miamiFigure, 0.3);
export const view3Cues: Cue[] = out.sort((a, c) => a.at - c.at);
