/**
 * Clip v3_25, number two: "Number two. Los Angeles. Short by $30,950. To rent here on the rule, you need $86,800 a year. That is the
 * highest salary needed of all ten cities. And 30.1 percent of Los Angeles renters pay more than half their income on rent.
 * Rent freedom day: June 20."
 * Same frame as every countdown city (CityFrame) with CountdownRail (2, gliding from 3). Every figure from data.ts (byName, metros);
 * every timing from cue() on v3_25. Hero phases:
 *   A number..name   RankBadge "NUMBER 2" alone (slam, deep red)
 *   B name..need     Los Angeles GapBar (compact), red gap fills at "short" (punch)
 *   C need..and      NeededTower: ten bars of neededPay on one scale, Los Angeles the tallest (facts.highestNeededPayCity), grows at "need";
 *                    at "highest" it lights and the label "highest of all ten" appears (punch)
 *   D and..rent      FULL-FRAME DotGrid100 overlay (DotOverlay, size computed from CITY_FRAME / RAIL_STRIP3, see DOT_SIZE) for shareRentersOver50, dots light at "percent"; caption under it
 *   E rent..end      FreedomCalendar (compact) from the second "rent"; the flag lands at the end of the clip. The date itself ("June twentieth")
 *                    is spoken AFTER the clip's last timed word, so the flag cannot sit on the spoken date. The last frame is held (Freeze) for the cut
 *                    into Miami.
 * Alignment quirks: the first "Los Angeles" is aligned as "loss endless", so the name beat is derived from "two" + MOTION.slamFrames.
 * "June sixth" (end of Phoenix) is aligned at the start of this clip (frames 0 to about 20).
 * Intensity as in Phoenix: DEEP_RED, Shot3 drift 1.1, punches at number, short, highest, percent.
 * iOS look (step 11): the tower bars are flat squircle tops (no glow), growth on EASE3.count (same stagger and countFrames), the DotOverlay caption is a glass pill of the
 * same height, the gap bar and the calendar sit on glass plates; entrances on the settle spring (p7/ios7.tsx). No start, end, duration or hold frame moved.
 * Not rendered. Tower geometry, caption widths and the hold are unchecked by eye.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {HoldFrame} from '../../components/HoldFrame';
import {Cue, SfxName} from '../../../audio/cues';
import {toReal, useDesignFrame} from '../../../clock';
import {CountdownRail} from '../../components/CountdownRail';
import {CityMapCredit, CityMapLayer, cityZoomAt} from '../../map/CityMapLayer';
import {CityFrame, CITY_FRAME} from '../../components/CityFrame';
import {DotGrid100} from '../../components/DotGrid100';
import {FreedomCalendar} from '../../components/FreedomCalendar';
import {GapBar} from '../../components/GapBar';
import {RankBadge} from '../../components/RankBadge';
import {byName, facts, metros, round0, round1} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {EASE3, FONT3, MOTION, NUM3, RAIL_STRIP3, ROLE3, SAFE, TRACK3, TYPE, TYPE3, WEIGHT3, glassStyle3, usd} from '../../system3';
import {GlassPlate, PILL, Presence, ramp} from './ios7';
import {DEEP_RED} from './Phoenix';

const ID = 'v3_25';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const LA_FRAMES = localEnd(ID) - localStart(ID);
const city = byName['Los Angeles'];

export const losAngelesBeats = {
  number: w('number'),
  name: w('two') + MOTION.slamFrames + 8, // "Los Angeles" is mis-aligned in this clip, so it follows the slam with crisp hold
  short: w('short'),
  need: w('need'),
  highest: w('highest'),
  percent: w('percent'),
  half: w('half'),
  and: w('thirty', 2), // "and thirty point one percent": the figure itself
  rent: w('rent', 2), // "on rent." (the third "rent" opens "Rent freedom day")
} as const;
const b = losAngelesBeats;
/** The flag lands as late as the clip allows (the date is spoken after the last timed word). */
const FLAG_AT = LA_FRAMES - MOTION.enterFrames - 4;
const HOLD_FROM = Math.min(LA_FRAMES - 1, FLAG_AT + MOTION.enterFrames);

const CAL_W = 900;
// P7-FIX: the dot block (grid + figure + caption) is sized from the layout, not by eye.
//   vertical: it must END at least DOT_CLEAR above the stats strip top (CITY_FRAME.statsTop) and may start at SAFE.top;
//   horizontal: the grid is centred, so its half-width stays DOT_CLEAR clear of the rail strip's left edge (the rail sits at the top right).
// Block height = size + 20 + TYPE.figure + 20 (DotGrid100's own label area) + DOT_GAP + caption line (TYPE.label x 1.25).
const DOT_CLEAR = 24;
const DOT_GAP = 28;
const DOT_CAP_H = Math.ceil(TYPE.label * 1.25);
const DOT_EXTRA = 20 + TYPE.figure + 20 + DOT_GAP + DOT_CAP_H;
const DOT_BOTTOM_MAX = CITY_FRAME.statsTop - DOT_CLEAR;
const DOT_SIZE = Math.floor(Math.min(2 * (RAIL_STRIP3.left - DOT_CLEAR - 960), DOT_BOTTOM_MAX - SAFE.top - DOT_EXTRA) / 10) * 10; // 10 cells, whole px
const DOT_TOP = Math.round(SAFE.top + (DOT_BOTTOM_MAX - SAFE.top - (DOT_SIZE + DOT_EXTRA)) / 2); // centred in the free band above the stats strip
const TOWER_H = Math.min(CITY_FRAME.heroH - 180, 440);
const BAR_W = 70;
const BAR_GAP = 26;
const sorted = [...metros].sort((a, z) => a.neededPay - z.neededPay);
const MAX_NEED = sorted[sorted.length - 1].neededPay;

const NeededTower: React.FC = () => {
  const f = useDesignFrame();
  const lit = ramp(f, b.highest, MOTION.enterFrames);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, top: 0, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: BAR_GAP, paddingBottom: 56}}>
      {sorted.map((m, i) => {
        const isLa = m.name === facts.highestNeededPayCity;
        const start = b.need + i * MOTION.stagger;
        const grow = ramp(f, start, MOTION.countFrames, EASE3.count);
        const h = (m.neededPay / MAX_NEED) * TOWER_H * grow;
        return (
          <div key={m.name} style={{position: 'relative', width: BAR_W, height: h}}>
            <div style={{position: 'absolute', inset: 0, borderRadius: '8px 8px 0 0', background: isLa ? ROLE3.need : `${ROLE3.ghost}66`, boxShadow: isLa ? `inset 0 1px 0 rgba(255,255,255,0.32), inset 0 0 0 ${3 * lit}px rgba(255,255,255,0.55)` : 'inset 0 1px 0 rgba(255,255,255,0.18)'}} />
            {isLa && (
              <div style={{position: 'absolute', left: -80, right: -80, top: -(TYPE.figure + 18), textAlign: 'center', ...NUM3, fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, letterSpacing: `${TRACK3.support}em`, fontSize: TYPE.figure, color: ROLE3.need, opacity: grow, whiteSpace: 'nowrap'}}>
                {usd(round0(m.neededPay * grow))}
              </div>
            )}
          </div>
        );
      })}
      <Presence at={b.highest} dy={8} style={{position: 'absolute', left: 0, right: 0, bottom: 0, textAlign: 'center', fontFamily: FONT3.label, fontSize: TYPE3.labelMin, fontWeight: WEIGHT3.support, letterSpacing: `${TRACK3.caps}em`, color: ROLE3.need, textTransform: 'uppercase'}}>
        Salary needed: Los Angeles is the highest of all {facts.cityCount}
      </Presence>
    </div>
  );
};

/** Phase D as a FULL-FRAME overlay: DotGrid100 (DOT_SIZE) + figure + caption in one block that ends DOT_CLEAR above the stats strip. Above CityFrame (which is veiled), below the rail. */
const DotOverlay: React.FC = () => (
  <Presence at={b.and} outAt={b.rent} dy={0} style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(200,16,31,0.28) 0%, rgba(4,6,12,0.95) 70%)'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: DOT_TOP, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: DOT_GAP}}>
      <DotGrid100 n={city.shareRentersOver50} at={b.percent} size={DOT_SIZE} color={DEEP_RED} suffix="in 100 renters" />
      <Presence at={b.half} dy={8}>
        <div style={{...glassStyle3({level: 1}), ...PILL, fontFamily: FONT3.label, fontSize: TYPE.label, fontWeight: WEIGHT3.support, letterSpacing: `${TRACK3.label}em`, lineHeight: 1.25, height: DOT_CAP_H, padding: '0 44px', display: 'flex', alignItems: 'center', color: '#E8EEF7', textAlign: 'center', whiteSpace: 'nowrap'}}>
          {round1(city.shareRentersOver50)}% pay more than half their income on rent
        </div>
      </Presence>
    </div>
  </Presence>
);

const Scene: React.FC = () => (
  <>
  <Shot3 frames={LA_FRAMES} enter="whip" exit="none" drift={0.88} punchAts={[b.number, b.short, b.highest, b.percent]}>
    <CityMapLayer metro={city} zoomAt={cityZoomAt(b.name)} dimAt={b.short - MOTION.enterFrames} />
    <CityFrame
      metro={city}
      at={b.number}
      statAt={{rent: b.name, needed: b.short - MOTION.enterFrames, actual: b.name + MOTION.stagger * 2, gap: b.short}}
      source="Sources: Census ACS 2025 (rent, rent burden), BLS OEWS May 2025 (wages)"
      veil={{outAt: b.and - MOTION.exitFrames, backAt: b.rent}} // P7-FIX: nothing of the frame ghosts through DotOverlay's 0.95 scrim; back with the calendar
      hero={
        <div style={{position: 'absolute', inset: 0}}>
          {/* A */}
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <RankBadge number={city.countdownNumber} at={b.number} color={DEEP_RED} dur={Math.max(MOTION.slamFrames + 6, b.name - b.number - MOTION.exitFrames)} />
          </div>
          {/* B */}
          <Presence at={b.name} outAt={b.need} style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <GlassPlate at={b.name} padX={48} padY={32}>
              <GapBar variant="compact" earned={city.wageYearly} needed={city.neededPay} at={b.name} needAt={b.short - MOTION.enterFrames} gapAt={b.short} />
            </GlassPlate>
          </Presence>
          {/* C */}
          <Presence at={b.need} outAt={b.and} dy={0} style={{position: 'absolute', inset: 0}}>
            <NeededTower />
          </Presence>
          {/* E */}
          <Presence at={b.rent} dy={10} style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <GlassPlate at={b.rent} padX={48} padY={40}>
              <FreedomCalendar variant="compact" width={CAL_W} freedomDay={city.freedomDay} at={b.rent} dur={FLAG_AT - b.rent} endAt={b.rent} flagAt={FLAG_AT} color={DEEP_RED} />
            </GlassPlate>
          </Presence>
        </div>
      }
    />
    <DotOverlay />
    <CityMapCredit zoomAt={b.name} />
    <CountdownRail
      current={city.countdownNumber}
      prev={city.countdownNumber + 1}
      at={b.number}
      style={{position: 'absolute', right: 1920 - SAFE.right, top: CITY_FRAME.heroTop - 60}}
    />
  </Shot3>
  </>
);

/**
 * Two sibling Sequences (not nested): Remotion's Freeze sets the frame relative to the NEAREST Sequence only, so nesting it under the
 * clip Sequence would freeze at the wrong frame. This component must sit directly in a Sequence that starts at 0 (Part7 does).
 */
export const LosAngeles: React.FC = () => {
  const start = localStartReal(ID);
  const clipReal = localEndReal(ID) - start;
  const holdReal = Math.round(toReal(HOLD_FROM));
  const frozen = holdReal < clipReal;
  return (
    <>
      <Sequence from={start} durationInFrames={frozen ? holdReal : clipReal}>
        <Scene />
      </Sequence>
      {frozen && (
        <Sequence from={start + holdReal} durationInFrames={clipReal - holdReal}>
          <HoldFrame frame={holdReal}>
            <Scene />
          </HoldFrame>
        </Sequence>
      )}
    </>
  );
};

/* SFX cues: design frames from the START OF THE PART (localStart + beat). */
const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.5, hero = false) => out.push({sfx, at: o + at, gain, hero});
add('whoosh_m', b.number, 0.45);
add('hit_med', b.number, 0.6); // rank slam
add('pop', b.name, 0.3);
add('chip_0', b.name + MOTION.enterFrames, 0.35);
add('hit_big', b.short, 0.7, true);
add('whoosh_m', b.need, 0.35);
add('tick_0', b.need, 0.3);
add('hit_med', b.highest, 0.6); // the tower is the highest
add('pop', b.and, 0.3);
add('tick_1', b.percent, 0.3);
add('hit_med', b.half, 0.5);
add('chip_0', b.rent, 0.4);
add('tick_2', FLAG_AT, 0.3);
export const losAngelesCues: Cue[] = out.sort((a, c) => a.at - c.at);
