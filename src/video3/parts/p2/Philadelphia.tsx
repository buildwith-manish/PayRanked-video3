/**
 * Part 2, "Number nine. Philadelphia." (clip v3_08).
 *
 * Mount inside the Part 2 composition. Philadelphia wraps itself in a Sequence from the start of v3_08, so inside it
 * frame 0 = clip start. Twin overlay: Chicago as the ghost behind Philadelphia's bar, delta chips, and the calendar.
 * Every figure is computed from data.ts (philadelphiaVsChicago, byName); every timing is cue(). Not rendered or checked by eye.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {useDesignFrame} from '../../../clock';
import {Cue, SfxName} from '../../../audio/cues';
import {byName, philadelphiaVsChicago as vs} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {EASE3, FONT3, MOTION, NUM3, ROLE3, SAFE, TRACK3, TYPE, WEIGHT3, glassStyle3, usd} from '../../system3';
import {Shot3} from '../../scene3';
import {CityFrame, CITY_FRAME} from '../../components/CityFrame';
import {GapBar} from '../../components/GapBar';
import {FreedomCalendar} from '../../components/FreedomCalendar';
import {RankBadge} from '../../components/RankBadge';
import {CountdownRail} from '../../components/CountdownRail';
import {CityMapCredit, CityMapLayer, cityZoomAt} from '../../map/CityMapLayer';
import {GlassPlate, ramp} from './ios2';

const ID = 'v3_08';
const city = byName['Philadelphia'];
const twin = byName['Chicago'];
const FRAMES = localEnd(ID) - localStart(ID);
const w = (word: string, nth = 1) => cueFrame(ID, word, nth); // design frames from clip start

/** Beats, all from cue(). */
const BEAT = {
  rank: w('number'),
  city: w('philadelphia'), // the spoken city name: the street-map zoom starts here
  gap: w('short'),
  rent: w('rent'),
  twin: w('twin'),
  wage: w('lower'),
  rentUp: w('higher'),
  gapUp: w('adds'),
  days: w('days'),
  date: w('thirteenth'),
};
const BAR_DUR = MOTION.countFrames;

/** The three deltas, one at a time: each arrives on its spoken word and leaves just before the next one (the last before the calendar). */
const CHIPS = [
  {at: BEAT.wage, text: `−${usd(vs.wageLower)}`, sub: 'typical wage'},
  {at: BEAT.rentUp, text: `+${usd(vs.rentHigher)} a month`, sub: 'rent'},
  {at: BEAT.gapUp, text: `+${usd(vs.gapLarger)}`, sub: 'to the gap'},
].map((c, i, all) => ({...c, exitAt: (i + 1 < all.length ? all[i + 1].at : BEAT.days) - MOTION.exitFrames}));

/** One delta chip, large, centred in the lower half of the hero zone; every delta makes Philadelphia worse, so it is the gap colour. */
const DeltaChip: React.FC<{at: number; exitAt: number; text: string; sub: string}> = ({at, exitAt, text, sub}) => {
  const f = useDesignFrame();
  const p = ramp(f, at); // opacity in
  const settle = ramp(f, at, MOTION.enterFrames, EASE3.settle); // spring: rise
  const out = ramp(f, exitAt, MOTION.exitFrames, EASE3.exit);
  if (p <= 0.001 || out >= 0.999) return null;
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: p * (1 - out), transform: `translateY(${(1 - settle) * 30 - out * 20}px)`}}>
      <div style={{padding: '20px 56px', ...glassStyle3({level: 2, radius: 'card', accent: ROLE3.gap}), textAlign: 'center'}}>
        <div style={{fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, letterSpacing: TRACK3.hero, ...NUM3, fontSize: TYPE.figure, color: ROLE3.gap, lineHeight: 1.1}}>{text}</div>
        <div style={{fontFamily: FONT3.label, fontWeight: WEIGHT3.support, letterSpacing: TRACK3.label, fontSize: TYPE.name, color: ROLE3.ghost}}>{sub}</div>
      </div>
    </div>
  );
};

// bar appears on "philadelphia" and reveals the gap on "short"; Chicago's ghost enters on "twin"
const BAR_W = 1400;
const BAR_TOP = 24;      // hero-box coordinates: the bar group sits in the upper half, centred horizontally
const LOWER_TOP = 400;   // the chip / calendar slot below it (one thing at a time)
const LOWER_H = 300;

export const Philadelphia: React.FC = () => {
  return (
    <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
      <Shot3 frames={FRAMES} punchAts={[BEAT.rank, BEAT.gap, BEAT.gapUp]}>
        <CityMapLayer metro={city} zoomAt={cityZoomAt(BEAT.city)} dimAt={BEAT.gap - MOTION.enterFrames} />
        <CityFrame
          metro={city}
          at={BEAT.rank}
          // "needed" has no spoken word of its own: it drops just before "short"
          statAt={{rent: BEAT.rent, needed: BEAT.gap - MOTION.stagger, actual: BEAT.wage, gap: BEAT.gap}}
          source="Sources: Census ACS 2025 (rent), BLS OEWS May 2025 (wages)"
          hero={
            <div style={{position: 'absolute', inset: 0}}>
              {/* rank slam alone until the city name */}
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <RankBadge number={city.countdownNumber} at={BEAT.rank} dur={Math.max(MOTION.slamFrames, BEAT.city - BEAT.rank - MOTION.exitFrames)} />
              </div>
              {/* the hero bar: grows on city, reveals gap on short, reveals Chicago ghost on twin */}
              <div style={{position: 'absolute', left: (CITY_FRAME.width - BAR_W) / 2, top: BAR_TOP}}>
                <GlassPlate at={BEAT.city} padY={40}>
                <GapBar
                  width={BAR_W}
                  earned={city.wageYearly}
                  needed={city.neededPay}
                  at={BEAT.city}
                  dur={BAR_DUR}
                  needAt={BEAT.gap - MOTION.enterFrames}
                  gapAt={BEAT.gap}
                  ghost={{earned: twin.wageYearly, needed: twin.neededPay, label: twin.name}}
                  ghostAt={BEAT.twin}
                />
                </GlassPlate>
              </div>
              {/* lower slot: the three chips one at a time, then the calendar */}
              <div style={{position: 'absolute', left: 0, top: LOWER_TOP, width: CITY_FRAME.width, height: LOWER_H}}>
                {CHIPS.map((c) => (
                  <DeltaChip key={c.sub} {...c} />
                ))}
                <div style={{position: 'absolute', left: (CITY_FRAME.width - BAR_W) / 2, top: 20}}>
                  <FreedomCalendar
                    width={BAR_W}
                    freedomDay={city.freedomDay}
                    at={BEAT.days}
                    dur={BAR_DUR}
                    endAt={BEAT.days}
                    flagAt={Math.max(BEAT.date, BEAT.days + BAR_DUR)}
                    flagSub={`+${vs.freedomDaysLater} ${vs.freedomDaysLater === 1 ? 'day' : 'days'} vs ${twin.name}`}
                  />
                </div>
              </div>
            </div>
          }
        />
        <CityMapCredit zoomAt={BEAT.city} />
        <CountdownRail
          current={city.countdownNumber}
          prev={twin.countdownNumber}
          at={BEAT.rank}
          style={{position: 'absolute', right: 1920 - SAFE.right, top: CITY_FRAME.heroTop - 60}}
        />
      </Shot3>
    </Sequence>
  );
};

/* SFX cues: design frames from the START OF THE PART (localStart + cue). Add partStartFrame(n) for the master timeline. */
const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.5, hero = false) => out.push({sfx, at: o + at, gain, hero});
const ticks = (start: number, n = 5, gain = 0.3, dur = BAR_DUR) => {
  const seen = new Set<number>();
  for (let k = 1; k <= n; k++) {
    let f = Math.round(dur * Math.pow(k / n, 1.6));
    if (seen.has(f)) f++;
    seen.add(f);
    add(`tick_${k % 3}` as SfxName, start + f, gain);
  }
};

add('hit_med', BEAT.rank, 0.55); // rank slam
ticks(BEAT.gap - MOTION.stagger); // needed card
ticks(BEAT.gap); // gap card
add('hit_big', BEAT.gap + 2, 1, true); // gap reveal (hero)
ticks(BEAT.rent); // rent card
ticks(BEAT.wage); // wage card
add('chip_0', BEAT.gap - MOTION.enterFrames, 0.4); // need marker on the bar
add('pop', BEAT.twin, 0.35); // Chicago ghost enters
CHIPS.forEach((c, i) => add(`chip_${i % 3}` as SfxName, c.at, 0.4)); // the three delta chips
ticks(BEAT.days, 5, 0.3); // calendar scrubber
add('hit_med', Math.max(BEAT.date, BEAT.days + BAR_DUR), 0.5); // flag on the date

export const philadelphiaCues: Cue[] = out.sort((a, b) => a.at - b.at);
