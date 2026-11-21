/**
 * Part 2, "Number ten. Chicago." (clips v3_06 + v3_07).
 *
 * Mount inside the Part 2 composition. Chicago wraps itself in one Sequence that starts at the start of v3_06 and runs
 * to the end of v3_07, so inside it frame 0 = start of v3_06 and v3_07 starts at T7 (design frames).
 *
 * Nothing here is rendered or checked by eye. Every figure comes from data.ts, every spoken-word time from cue().
 */
import React from 'react';
import {Sequence} from 'remotion';
import {useDesignFrame, toReal} from '../../../clock';
import {Cue, SfxName} from '../../../audio/cues';
import {byName, dayOfYearLabel} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {EASE3, FONT3, MOTION, ROLE3, SAFE, TRACK3, TYPE, TYPE3, WEIGHT3, glassStyle3, usd} from '../../system3';
import {Shot3} from '../../scene3';
import {CityFrame, CITY_FRAME} from '../../components/CityFrame';
import {EarnGapBar} from '../../components/EarnGapBar';
import {CityIntroNumber} from '../../components/CityIntroNumber';
import {FreedomCalendar} from '../../components/FreedomCalendar';
import {RentEquation} from '../../components/RentEquation';
import {CountdownRail} from '../../components/CountdownRail';
import {CityMapCredit, CityMapLayer, mapDimAt} from '../../map/CityMapLayer';
import {C} from '../../../theme';
import {GlassPlate, PILL, ramp} from './ios2';

const A = 'v3_06';
const B = 'v3_07';
const city = byName['Chicago'];

/** Design frames from the start of v3_06 to the start of v3_07 (the scene's own timeline). */
const T7 = localStart(B) - localStart(A);
const SCENE_FRAMES = localEnd(B) - localStart(A);

const wa = (word: string, nth = 1) => cueFrame(A, word, nth); // scene timeline, clip A words
const wb = (word: string, nth = 1) => T7 + cueFrame(B, word, nth); // scene timeline, clip B words

/** Beats in the scene timeline. All from cue(). */
const BEAT = {
  rank: wa('number'),
  city: wa('chicago'), // the spoken city name: the street-map zoom starts here
  rent: wa('rent'),
  month: wa('month'), // the x12 step lands as "a month" is finished
  need: wa('need'),
  sixty: wa('sixty'), // "sixty-four thousand ...": the answer counts
  worker: wa('worker'), // "the typical worker earns": the equation hands over to the bar
  earn: wa('earns'),
  gap: wa('short'),
  smallest: wa('smallest'),
  calStrip: wb('new'),
  calDate: wb('tenth'),
  remember: wb('remember'),
};

/* ------------------------------------------------------------------------------------------------ */
/* RememberDateFlag: the callback marker. Mount it again in later parts at the moment the date returns. */
/* ------------------------------------------------------------------------------------------------ */

export type RememberDateFlagProps = {
  /** design frame (caller's timeline) the flag drops in */
  at: number;
  /** date text; default is Chicago's freedom date from data.ts */
  label?: string;
  /** design frame it fades out; omit to stay */
  exitAt?: number;
  style?: React.CSSProperties;
};

export const RememberDateFlag: React.FC<RememberDateFlagProps> = ({at, label = city.freedomLabel, exitAt, style}) => {
  const f = useDesignFrame();
  const p = ramp(f, at); // opacity
  const settle = ramp(f, at, MOTION.enterFrames, EASE3.settle); // spring: drop + scale
  const out = exitAt === undefined ? 0 : ramp(f, exitAt, MOTION.exitFrames, EASE3.exit);
  // centred in the hero zone (the top-right corner belongs to the rail)
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: CITY_FRAME.width, top: CITY_FRAME.heroTop + 200, display: 'flex', justifyContent: 'center', opacity: p * (1 - out), transform: `translateY(${(1 - settle) * -24}px) scale(${1.2 - 0.2 * settle})`, ...style}}>
      <div style={{padding: '24px 64px', ...glassStyle3({level: 2, radius: 'card', accent: ROLE3.gap}), textAlign: 'center'}}>
        <div style={{fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: TYPE.name, color: ROLE3.ghost, letterSpacing: TRACK3.caps, textTransform: 'uppercase'}}>Remember this date</div>
        <div style={{fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, letterSpacing: TRACK3.hero, fontSize: TYPE.hero, color: ROLE3.gap, lineHeight: 1.05}}>{label}</div>
      </div>
    </div>
  );
};

/** Fades its children out from `at` (design frames in the enclosing Sequence's timeline). */
const FadeOut: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const f = useDesignFrame();
  const o = 1 - ramp(f, at, MOTION.exitFrames, EASE3.exit);
  return <div style={{position: 'absolute', inset: 0, opacity: o}}>{children}</div>;
};

/* ------------------------------------------------------------------------------------------------ */
/* "smallest gap of the ten" pill (scene timeline)                                                   */
/* ------------------------------------------------------------------------------------------------ */

const SmallestPill: React.FC<{at: number}> = ({at}) => {
  const f = useDesignFrame();
  const p = ramp(f, at);
  const settle = ramp(f, at, MOTION.enterFrames, EASE3.settle);
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${(1 - settle) * 18}px)`,
        padding: '10px 28px',
        ...glassStyle3({level: 1, radius: 'pill', accent: ROLE3.clear}),
        ...PILL,
        color: ROLE3.clear,
        fontFamily: FONT3.label,
        fontWeight: WEIGHT3.support,
        letterSpacing: TRACK3.label,
        fontSize: TYPE3.labelMin,
      }}
    >
      smallest gap of the ten
    </div>
  );
};

/** Quieter during the zoom (before the hard cut to the dim variant); after the cut the dim variant is shown as is, at STREETMAP_DIM3 like every other city scene. */
const MapTexture: React.FC<{zoomAt: number; children: React.ReactNode}> = ({zoomAt, children}) => {
  const f = useDesignFrame();
  return <div style={{position: 'absolute', inset: 0, opacity: f < mapDimAt(zoomAt) ? 0.55 : 1}}>{children}</div>;
};

/** The action title: the point of the scene in one line, before the chart is read. Recedes when the gap lands. */
const ActionTitle: React.FC<{at: number; dimAt: number}> = ({at, dimAt}) => {
  const f = useDesignFrame();
  const p = ramp(f, at);
  const rise = ramp(f, at, MOTION.enterFrames, EASE3.settle);
  const dim = ramp(f, dimAt);
  return (
    <div style={{width: '100%', textAlign: 'center', opacity: p * (1 - 0.55 * dim), transform: `translateY(${(1 - rise) * 14}px)`, fontFamily: FONT3.label, fontWeight: WEIGHT3.support, letterSpacing: TRACK3.label, fontSize: 44, lineHeight: 1.15, color: C.text, whiteSpace: 'nowrap'}}>
      {city.name} needs <span style={{color: ROLE3.need, fontWeight: WEIGHT3.hero}}>{usd(city.neededPay)}</span> to afford rent. Workers earn <span style={{color: ROLE3.earn, fontWeight: WEIGHT3.hero}}>{usd(city.wageYearly)}</span>.
    </div>
  );
};

/* ------------------------------------------------------------------------------------------------ */
/* Scene                                                                                             */
/* ------------------------------------------------------------------------------------------------ */

const BAR_DUR = MOTION.countFrames;

// v3_07 (clip-local frames): strip first, then the scrubber lands on the spoken date.
const calAt = Math.max(BEAT.calStrip - T7 + MOTION.enterFrames, BEAT.calDate - T7 - BAR_DUR);
const calFlagAt = BEAT.calDate - T7;

export const Chicago: React.FC = () => {
  const heroAReal = toReal(T7); // hero A (gap bar) lasts until v3_07 starts
  const sceneReal = localEndReal(B) - localStartReal(A);

  return (
    <Sequence from={localStartReal(A)} durationInFrames={sceneReal}>
      <Shot3 frames={SCENE_FRAMES} punchAts={[BEAT.rank, BEAT.gap]}>
        <MapTexture zoomAt={BEAT.city}>
          <CityMapLayer metro={city} zoomAt={BEAT.city} />
        </MapTexture>
        <CityFrame
          metro={city}
          at={BEAT.rank}
          scoreboardAt={BEAT.gap + MOTION.countFrames}
          source="Sources: Census ACS 2025 (rent), BLS OEWS May 2025 (wages)"
          hero={
            <>
              {/* v3_06 hero. Rank beat: nothing here (header + map + rail carry the rank). Rent beat: the equation row builds as it is
                  spoken. Earn beat: the equation hands over to the action title and the wage bar grows. Gap beat: the bar's gap is the hero. */}
              <Sequence durationInFrames={heroAReal} layout="none">
                <div style={{position: 'absolute', inset: 0}}>
                  {/* first beat: the monthly rent, big, from the rank beat; it leaves when the map zoom starts (the spoken city name) */}
                  <CityIntroNumber value={city.rentMonthly} label="typical rent a month" at={BEAT.rank} outAt={BEAT.city} />
                  <div style={{position: 'absolute', left: 0, right: 0, top: 24}}>
                    <RentEquation
                      rentMonthly={city.rentMonthly}
                      rentYearly={city.rentYearly}
                      needed={city.neededPay}
                      rentAt={BEAT.rent}
                      yearAt={BEAT.month}
                      divAt={BEAT.need}
                      needAt={BEAT.sixty}
                      goneAt={BEAT.worker}
                    />
                  </div>
                  <div style={{position: 'absolute', left: 0, right: 0, top: 24}}>
                    <ActionTitle at={BEAT.earn} dimAt={BEAT.gap} />
                  </div>
                  <div style={{position: 'absolute', inset: 0, paddingTop: 110, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36}}>
                    <GlassPlate at={BEAT.worker}>
                      <EarnGapBar earned={city.wageYearly} needed={city.neededPay} railAt={BEAT.worker} at={BEAT.earn} gapAt={BEAT.gap} />
                    </GlassPlate>
                    <SmallestPill at={BEAT.smallest} />
                  </div>
                </div>
              </Sequence>
              {/* v3_07 hero: freedom calendar (frame 0 of this Sequence = start of v3_07) */}
              <Sequence from={heroAReal} layout="none">
                <FadeOut at={BEAT.remember - T7}>
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <FreedomCalendar
                    freedomDay={city.freedomDay}
                    at={calAt}
                    dur={BAR_DUR}
                    endAt={BEAT.calStrip - T7}
                    flagAt={calFlagAt}
                    flagLabel={dayOfYearLabel(city.freedomDay)}
                    width={CITY_FRAME.width}
                    big
                  />
                </div>
                </FadeOut>
              </Sequence>
            </>
          }
        />
        <CityMapCredit zoomAt={BEAT.city} />
        {/* persistent rail at 10 across both clips */}
        <CountdownRail current={city.countdownNumber} at={BEAT.rank} style={{position: 'absolute', right: 1920 - SAFE.right, top: CITY_FRAME.heroTop - 60}} />
        {/* callback marker: lands on "remember", stays to the end of the scene */}
        <RememberDateFlag at={BEAT.remember} />
      </Shot3>
    </Sequence>
  );
};

/* ------------------------------------------------------------------------------------------------ */
/* SFX cues, in design frames from the START OF THE PART (localStart + cue). Add partStartFrame(n) for the master timeline. */
/* ------------------------------------------------------------------------------------------------ */

const o = localStart(A);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.5, hero = false) => out.push({sfx, at: o + at, gain, hero});
/** soft ticks that brake, same shape as ticks() in sfx2 (not exported there) */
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
ticks(BEAT.rent); // the $1,620 rent counts (the stat strip no longer counts)
ticks(BEAT.sixty); // the $64,800 answer counts
ticks(BEAT.earn);
add('chip_0', BEAT.earn, 0.4); // need marker lands with the bar
ticks(BEAT.gap, 5, 0.3);
add('hit_big', BEAT.gap + 2, 1, true); // gap reveal (hero)
add('pop', BEAT.smallest, 0.4);
ticks(calAt + T7, 5, 0.3); // calendar scrubber (calAt is relative to v3_07)
add('hit_med', calFlagAt + T7, 0.5); // flag lands on the date
add('pop', BEAT.remember, 0.4); // remember-this-date flag

export const chicagoCues: Cue[] = out.sort((a, b) => a.at - b.at);
