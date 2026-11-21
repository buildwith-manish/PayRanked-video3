/**
 * Clip v3_11: "Number six. New York. Short by ... Rent freedom day: May eighteenth, the same date as Houston. Different city,
 * different rent, the same date. And twenty-nine percent of New York renters pay more than half their income on rent."
 * Order: rank slam -> compact gap bar -> two freedom calendars landing on the same date -> dot grid (share paying over half).
 * The scene ends on a held frame (Freeze) so it cuts cleanly into Part 4's "Wait. Is this fair?" beat: no exit transition,
 * nothing moving for the last NEWYORK_HOLD_FRAMES design frames, camera drift frozen too.
 */
import React from 'react';
import {Easing, interpolate, Sequence} from 'remotion';
import {HoldFrame} from '../../components/HoldFrame';
import {Cue, SfxName} from '../../../audio/cues';
import {toReal, useDesignFrame} from '../../../clock';
import {byName} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {MOTION, ROLE3, SAFE, TYPE, TYPE3, usd} from '../../system3';
import {Shot3} from '../../scene3';
import {CityFrame, CITY_FRAME} from '../../components/CityFrame';
import {GapBar} from '../../components/GapBar';
import {RankBadge} from '../../components/RankBadge';
import {CountdownRail} from '../../components/CountdownRail';
import {CityMapCredit, CityMapLayer, cityZoomAt, footerSourceMaxWidth, secondLookInset} from '../../map/CityMapLayer';
import {FreedomCalendar} from '../../components/FreedomCalendar';
import {DotGrid100} from '../../components/DotGrid100';
import {SecondLookPin} from '../../components/SecondLookPin';
import {SECOND_LOOK_POS} from './Washington';

const ID = 'v3_11';
const city = byName['New York'];
const houston = byName['Houston'];
const D = MOTION.countFrames;
const CAL_W = CITY_FRAME.width; // calendars run the full width, stacked

const w = (word: string, nth = 1) => cueFrame(ID, word, nth);
/** Clip-relative beat frames (design frames from the clip start), all from cue(). */
export const newYorkBeats = {
  number: w('number'),
  york: w('york'),
  short: w('short'), // gap lands, punch-in
  rent: w('rent'), // "Rent freedom day": calendar strip + scrubber start
  freedom: w('freedom'),
  may: w('may'), // New York flag
  sameFirst: w('same'), // "the same date as Houston": Houston calendar starts
  houston: w('houston'),
  different: w('different'), // "different city"
  differentRent: w('rent', 2), // "different rent"
  sameDate: w('same', 2), // "the same date"
  percent: w('percent'), // dot grid lights
  half: w('half'), // "more than half": caption
} as const;
const b = newYorkBeats;

// Derived beats (still no typed times)
const nyFlagAt = Math.max(b.may, b.freedom + D);
const hCalAt = b.sameFirst;
const hFlagAt = Math.max(b.houston, hCalAt + D);
const gridDur = D;
const captionAt = b.half;
const gapBarOutAt = b.freedom; // compact gap bar leaves as the calendars arrive
const sameDate = city.freedomDay === houston.freedomDay;

/** Last frame (design, clip-relative) on which anything still moves; the scene is frozen from here to the clip end. */
const lastMotion = Math.max(nyFlagAt + MOTION.enterFrames, hFlagAt + MOTION.enterFrames, b.sameDate + MOTION.enterFrames, b.percent + gridDur, captionAt + MOTION.enterFrames);
export const NEWYORK_CLIP_FRAMES = localEnd(ID) - localStart(ID);
export const NEWYORK_HOLD_FROM = Math.min(NEWYORK_CLIP_FRAMES, Math.ceil(lastMotion));
export const NEWYORK_HOLD_FRAMES = NEWYORK_CLIP_FRAMES - NEWYORK_HOLD_FROM;

/** Fade/slide in at `at`; optional fade out at `outAt`. */
const Presence: React.FC<{at: number; outAt?: number; dy?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({at, outAt, dy = 14, style, children}) => {
  const f = useDesignFrame();
  const inP = interpolate(f, [at, at + MOTION.enterFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const outP = outAt === undefined ? 1 : interpolate(f, [outAt, outAt + MOTION.exitFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const o = inP * outP;
  if (o <= 0) return null;
  return <div style={{opacity: o, transform: `translateY(${(1 - inP) * dy}px)`, ...style}}>{children}</div>;
};

const Tag: React.FC<{name: string; rent: string; at: number; color: string}> = ({name, rent, at, color}) => (
  <Presence at={at} style={{display: 'flex', gap: 24, alignItems: 'baseline', width: CAL_W}}>
    <span style={{fontSize: TYPE.name, fontWeight: 800, color}}>{name}</span>
    <span style={{fontSize: TYPE3.label, color: ROLE3.ghost}}>{rent}</span>
  </Presence>
);

const Chip: React.FC<{at: number; text: string; color: string}> = ({at, text, color}) => (
  <Presence at={at} dy={10}>
    <div style={{padding: '6px 24px', borderRadius: 999, border: `2px solid ${color}`, color, fontSize: TYPE3.labelMin, fontWeight: 600, whiteSpace: 'nowrap', background: 'rgba(10,14,22,0.7)'}}>{text}</div>
  </Presence>
);

const GRID = 480; // the dot grid: large, 10 x 10, centred; its count label (104 px) sits under it and the caption under that

const Scene: React.FC = () => {
  return (
    <Shot3 frames={NEWYORK_CLIP_FRAMES} exit="none" punchAts={[b.short]}>
      <CityMapLayer metro={city} zoomAt={cityZoomAt(b.york)} dimAt={b.short - MOTION.enterFrames} />
      <CityFrame
        metro={city}
        at={b.number}
        statAt={{rent: b.york, needed: b.short - MOTION.enterFrames, actual: b.york + MOTION.stagger * 2, gap: b.short}}
        source="Sources: Census ACS 2025, BLS OEWS May 2025"
        sourceMaxWidth={footerSourceMaxWidth(secondLookInset(byName['Washington'].name))}
        hero={
          <div style={{position: 'absolute', inset: 0}}>
            {/* rank slam alone until the city name is spoken */}
            <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <RankBadge number={city.countdownNumber} at={b.number} dur={Math.max(MOTION.slamFrames, b.york - b.number - MOTION.exitFrames)} />
            </div>
            {/* gap bar until the calendars take the hero */}
            <Presence at={b.york} outAt={gapBarOutAt} style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <GapBar variant="compact" earned={city.wageYearly} needed={city.neededPay} at={b.york} needAt={b.short - MOTION.enterFrames} gapAt={b.short} />
            </Presence>
            {/* two calendars, stacked, full width; they are fully gone (exit ends) when the dot grid starts to enter, b.percent - enterFrames, so the two never show together */}
            <Presence at={b.freedom} outAt={b.percent - MOTION.enterFrames - MOTION.exitFrames} dy={0} style={{position: 'absolute', left: 0, top: 0, width: CAL_W, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6}}>
              <Tag name={city.name} rent={`${usd(city.rentMonthly)} a month`} at={b.freedom} color={ROLE3.gap} />
              <FreedomCalendar variant="compact" width={CAL_W} freedomDay={city.freedomDay} at={b.freedom} dur={D} endAt={b.rent} flagAt={nyFlagAt} />
              <div style={{height: 18}} />
              <Tag name={houston.name} rent={`${usd(houston.rentMonthly)} a month`} at={hCalAt} color={ROLE3.need} />
              <FreedomCalendar variant="compact" width={CAL_W} freedomDay={houston.freedomDay} at={hCalAt} dur={D} endAt={hCalAt} flagAt={hFlagAt} color={ROLE3.need} />
              {sameDate && (
                <div style={{display: 'flex', gap: 16, marginTop: 10}}>
                  <Chip at={b.different} text="different city" color={ROLE3.ghost} />
                  <Chip at={b.differentRent} text="different rent" color={ROLE3.ghost} />
                  <Chip at={b.sameDate} text="the same date" color={ROLE3.gap} />
                </div>
              )}
            </Presence>
            {/* the dot grid, centred in the hero zone, number counting under it */}
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12}}>
              <DotGrid100 n={city.shareRentersOver50} at={b.percent} dur={gridDur} size={GRID} />
              <Presence at={captionAt}>
                <div style={{fontSize: TYPE3.label, color: ROLE3.gap, fontWeight: 700, textAlign: 'center', whiteSpace: 'nowrap'}}>of New York renters pay over half their income on rent</div>
              </Presence>
            </div>
          </div>
        }
      />
      <CityMapCredit zoomAt={b.york} rightInset={secondLookInset(byName['Washington'].name)} />
      <CountdownRail
        current={city.countdownNumber}
        prev={city.countdownNumber + 1}
        at={b.number}
        style={{position: 'absolute', right: 1920 - SAFE.right, top: CITY_FRAME.heroTop - 60}}
      />
      {/* the open item from Washington stays on screen, small, in the footer strip; Part 4 picks it up */}
      <SecondLookPin name={byName['Washington'].name} at={0} style={SECOND_LOOK_POS} />
    </Shot3>
  );
};

export const NewYork: React.FC = () => {
  const clipReal = localEndReal(ID) - localStartReal(ID);
  const holdReal = Math.round(toReal(NEWYORK_HOLD_FROM));
  const frozen = NEWYORK_HOLD_FRAMES > 0 && holdReal < clipReal;
  return (
    <Sequence from={localStartReal(ID)} durationInFrames={clipReal}>
      <Sequence from={0} durationInFrames={frozen ? holdReal : clipReal}>
        <Scene />
      </Sequence>
      {frozen && (
        <Sequence from={holdReal} durationInFrames={clipReal - holdReal}>
          <HoldFrame frame={holdReal}>
            <Scene />
          </HoldFrame>
        </Sequence>
      )}
    </Sequence>
  );
};

/* SFX cues: design frames from the START OF THE PART (localStart + beat). Add partStartFrame(n) for the master timeline. */
const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.5, hero = false) => out.push({sfx, at: o + at, gain, hero});
const ticks = (start: number, n = 5, gain = 0.3, dur = D) => {
  const seen = new Set<number>();
  for (let k = 1; k <= n; k++) {
    let f = Math.round(dur * Math.pow(k / n, 1.6));
    if (seen.has(f)) f++;
    seen.add(f);
    add(`tick_${k % 3}` as SfxName, start + f, gain);
  }
};
add('hit_med', b.number, 0.55); // rank slam
ticks(b.short - MOTION.stagger); // needed card
add('chip_0', b.short - MOTION.enterFrames, 0.4); // need marker
ticks(b.short); // gap card
add('hit_big', b.short + 2, 1, true); // gap reveal (hero)
ticks(b.freedom); // New York scrubber
add('hit_med', nyFlagAt, 0.5); // New York flag
add('chip_1', hCalAt, 0.4); // Houston calendar
ticks(hCalAt); // Houston scrubber
add('hit_med', hFlagAt, 0.5); // Houston flag lands on the same date
if (sameDate) {
  add('pop', b.different, 0.35);
  add('pop', b.differentRent, 0.35);
  add('pop', b.sameDate, 0.45);
}
ticks(b.percent, 6, 0.3, gridDur); // dots light
add('pop', captionAt, 0.4); // caption

export const newYorkCues: Cue[] = out.sort((a, c) => a.at - c.at);
