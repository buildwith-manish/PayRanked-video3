/**
 * Clip v3_24, number three: "Number three. Phoenix. Short by $22,060. A typical Phoenix worker spends about seventeen hours of every
 * forty-hour week just to pay the rent. That is more than two full working days every week, before food, transport or anything else.
 * Rent freedom day: June 6."
 * Same frame as every countdown city (CityFrame) with CountdownRail (3, gliding from 4). Every figure from data.ts (byName, WEEK_HOURS);
 * every timing from cue() on v3_24. Hero phases:
 *   A number..phoenix   RankBadge "NUMBER 3" alone (slam, deep red)
 *   B phoenix..seventeen Phoenix GapBar (compact): earned bar, need marker, red gap fills at "short" (punch)
 *   C seventeen..when    FULL-FRAME WeekStrip overlay (WeekOverlay, 1600 px wide, slow push to 1.1x, red vignette): red fills to hoursOfFortyHourWeek, Mon + Tue lit (the two working days); at "two" the days figure
 *                        (hours / one working day) appears; at "before" the line "before food, transport or anything else"
 *   D when..             FreedomCalendar (compact) at "when", flag at "day" ("June sixth" has no word timing; clamped inside the clip)
 * Intensity (raised on purpose): deeper red (DEEP_RED) on the badge, week fill and calendar flag; Shot3 drift 1.1 (default 0.7);
 * extra camera punches on the slam and on "two". GapBar and the CityFrame gap card have no colour prop, so their red is unchanged.
 * iOS look (step 11): the days figure and the "before food..." line are glass, the gap bar and the calendar sit on glass plates, the overlay push and fade run on
 * EASE3 (camera / enter / exit), entrances on the settle spring (local helpers in p7/ios7.tsx). No start, end or duration moved.
 * Not rendered. Caption widths, strip size inside the hero slot and the punch strength are unchecked by eye.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {useDesignFrame} from '../../../clock';
import {Cue, SfxName} from '../../../audio/cues';
import {CountdownRail} from '../../components/CountdownRail';
import {CityMapCredit, CityMapLayer, cityZoomAt} from '../../map/CityMapLayer';
import {CityFrame, CITY_FRAME} from '../../components/CityFrame';
import {FreedomCalendar} from '../../components/FreedomCalendar';
import {GapBar} from '../../components/GapBar';
import {RankBadge} from '../../components/RankBadge';
import {byName, round1, WEEK_HOURS} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {EASE3, FONT3, MOTION, NUM3, ROLE3, SAFE, TRACK3, TYPE, TYPE3, WEIGHT3, glassStyle3} from '../../system3';
import {GlassPlate, Presence, ramp} from './ios7';
import {WeekStrip} from '../../components/WeekStrip';

const ID = 'v3_24';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const phoenixBeats = {
  number: w('number'),
  phoenix: w('phoenix', 1),
  short: w('short'),
  seventeen: w('seventeen'),
  rent: w('rent'),
  two: w('two', 2), // nth 2: the first "two" is inside "twenty-two thousand"
  before: w('before'),
  when: w('when'),
  freedom: w('freedom'),
  day: w('day'),
} as const;
export const PHOENIX_FRAMES = localEnd(ID) - localStart(ID);
// "June sixth" has no word timing (the alignment stops at "day", about 10 design frames before the clip ends), so the flag lands on "day",
// pulled earlier if needed so its entrance finishes inside the clip.
const FLAG_AT = Math.min(w("day"), PHOENIX_FRAMES - MOTION.enterFrames - 4);

const b = {...phoenixBeats, june: FLAG_AT} as const;

const city = byName['Phoenix'];
export const DEEP_RED = '#C8101F'; // deeper than ROLE3.gap (and than the first pass, #E0202E), for these scenes' own pieces
const WORK_DAY_HOURS = WEEK_HOURS / 5; // Mon to Fri
const workDays = city.hoursOfFortyHourWeek / WORK_DAY_HOURS;
const CAL_W = 900;
const STRIP_W = 1600; // fills the screen; the push below scales it to about 1760 px, inside the 1920 frame
const PUSH_TO = 1.1;

/**
 * Phase C as a FULL-FRAME overlay (not in the hero slot): the week strip fills the screen, Monday and Tuesday (the two working days)
 * lit in deep red, a slow push-in (scale 1 -> PUSH_TO, linear) from `seventeen` to `when`, a red vignette that deepens with the fill.
 * Sits above CityFrame and below the rail.
 */
const WeekOverlay: React.FC = () => {
  const f = useDesignFrame();
  const push = 1 + (PUSH_TO - 1) * ramp(f, b.seventeen, b.when - b.seventeen, EASE3.camera);
  const deep = 0.25 + 0.45 * ramp(f, b.seventeen, b.two - b.seventeen, EASE3.enter);
  return (
    <Presence at={b.seventeen} outAt={b.when} dy={0} style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 55%, rgba(200,16,31,${0.55 * deep}) 0%, rgba(4,6,12,0.95) 72%)`}}>
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34, transform: `scale(${push})`, transformOrigin: '50% 50%'}}>
        <WeekStrip hours={city.hoursOfFortyHourWeek} at={b.seventeen} dur={b.rent - b.seventeen} labelAt={b.rent} highlight={[0, 1]} color={DEEP_RED} width={STRIP_W} />
        <Presence at={b.two} dy={12} scaleFrom={0.97} keep>
          <div style={{...glassStyle3({level: 3, radius: 'lg', accent: DEEP_RED}), ...NUM3, padding: '24px 56px', fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, letterSpacing: `${TRACK3.hero}em`, fontSize: TYPE.number, lineHeight: 1, color: DEEP_RED, textAlign: 'center'}}>
            {round1(workDays)} working days
            <span style={{display: 'block', fontFamily: FONT3.label, fontWeight: WEIGHT3.label, letterSpacing: `${TRACK3.label}em`, fontSize: TYPE.name, color: '#E8EEF7', marginTop: 10}}>of every week</span>
          </div>
        </Presence>
        <Presence at={b.before} dy={8} keep>
          <div style={{...glassStyle3({level: 1, radius: 'md'}), padding: '12px 40px', fontFamily: FONT3.label, fontSize: TYPE3.label, fontWeight: WEIGHT3.label, letterSpacing: `${TRACK3.label}em`, color: ROLE3.ghost, textAlign: 'center'}}>
            before food, transport or anything else
          </div>
        </Presence>
      </div>
    </Presence>
  );
};

const Scene: React.FC = () => (
  <Shot3 frames={PHOENIX_FRAMES} enter="whip" exit="none" drift={0.88} punchAts={[b.number, b.short, b.two]}>
    <CityMapLayer metro={city} zoomAt={cityZoomAt(b.phoenix)} dimAt={b.short - MOTION.enterFrames} />
    <CityFrame
      metro={city}
      at={b.number}
      statAt={{rent: b.phoenix, needed: b.short - MOTION.enterFrames, actual: b.phoenix + MOTION.stagger * 2, gap: b.short}}
      source="Sources: Census ACS 2025 (rent), BLS OEWS May 2025 (wages)"
      veil={{outAt: b.seventeen - MOTION.exitFrames, backAt: b.when}} // P7-FIX: nothing of the frame ghosts through WeekOverlay's 0.95 scrim; back with the calendar
      hero={
        <div style={{position: 'absolute', inset: 0}}>
          {/* A */}
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <RankBadge number={city.countdownNumber} at={b.number} color={DEEP_RED} dur={Math.max(MOTION.slamFrames, b.phoenix - b.number - MOTION.exitFrames)} />
          </div>
          {/* B */}
          <Presence at={b.phoenix} outAt={b.seventeen} style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <GlassPlate at={b.phoenix} padX={48} padY={32}>
              <GapBar variant="compact" earned={city.wageYearly} needed={city.neededPay} at={b.phoenix} needAt={b.short - MOTION.enterFrames} gapAt={b.short} />
            </GlassPlate>
          </Presence>
          {/* D */}
          <Presence at={b.when} dy={10} style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <GlassPlate at={b.when} padX={48} padY={40}>
              <FreedomCalendar variant="compact" width={CAL_W} freedomDay={city.freedomDay} at={b.when} endAt={b.when} flagAt={b.june} color={DEEP_RED} />
            </GlassPlate>
          </Presence>
        </div>
      }
    />
    <WeekOverlay />
    <CityMapCredit zoomAt={b.phoenix} />
    <CountdownRail
      current={city.countdownNumber}
      prev={city.countdownNumber + 1}
      at={b.number}
      style={{position: 'absolute', right: 1920 - SAFE.right, top: CITY_FRAME.heroTop - 60}}
    />
  </Shot3>
);

export const Phoenix: React.FC = () => (
  <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
    <Scene />
  </Sequence>
);

/* SFX cues: design frames from the START OF THE PART (localStart + beat). */
const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.5, hero = false) => out.push({sfx, at: o + at, gain, hero});
add('whoosh_m', b.number, 0.45);
add('hit_med', b.number, 0.6); // rank slam
add('pop', b.phoenix, 0.3);
add('chip_0', b.phoenix + MOTION.enterFrames, 0.35);
add('hit_big', b.short, 0.7, true);
add('pop', b.seventeen, 0.3);
add('tick_0', b.seventeen, 0.3);
add('chip_1', b.rent, 0.35);
add('hit_med', b.two, 0.55); // the two working days land
add('pop', b.before, 0.25);
add('chip_0', b.when, 0.4);
add('tick_2', b.june, 0.3);
export const phoenixCues: Cue[] = out.sort((a, c) => a.at - c.at);
