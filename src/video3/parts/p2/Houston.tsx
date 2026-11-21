/**
 * Part 2, "Number eight. Houston." (clip v3_09).
 *
 * Mount inside the Part 2 composition (Part2.tsx). Wraps itself in a Sequence from the start of v3_09.
 * Hero: tug-of-war between the lowest rent of the ten (pulls toward "cheap") and the second-lowest wage (wins), plus a chip
 * for Houston's Video 2 buying-power rank. Every figure from data.ts, every timing from cue(). Not rendered or checked by eye.
 */
import React from 'react';
import {Sequence, interpolate} from 'remotion';
import {useDesignFrame} from '../../../clock';
import {Cue, SfxName} from '../../../audio/cues';
import {byName} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {CARD, FONT, MOTION, ROLE3, SAFE, TYPE, TYPE3, usd} from '../../system3';
import {Shot3} from '../../scene3';
import {CityFrame, CITY_FRAME} from '../../components/CityFrame';
import {FreedomCalendar} from '../../components/FreedomCalendar';
import {GapBar} from '../../components/GapBar';
import {RankBadge} from '../../components/RankBadge';
import {CountdownRail} from '../../components/CountdownRail';
import {CityMapCredit, CityMapLayer, cityZoomAt} from '../../map/CityMapLayer';
import {Presence} from '../p4/presence';

const ID = 'v3_09';
const city = byName['Houston'];
const FRAMES = localEnd(ID) - localStart(ID);
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

const BEAT = {
  rank: w('number'),
  city: w('houston'), // the spoken city name: the street-map zoom starts here
  gap: w('short'),
  rent: w('lowest', 1),
  best: w('best'),
  still: w('still'),
  wage: w('wage'),
  wageTag: w('second'),
  freedom: w('freedom'),
  date: w('eighteenth'),
};
const D = MOTION.countFrames;
const E = MOTION.enterFrames;
const clamp01 = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const CARD_W2 = 740;
const ROPE_W = 1480;

/** One side of the tug-of-war: a large card, kicker on top, the figure at TYPE.number. */
const Side: React.FC<{at: number; kicker: string; figure: string; unit: string; color: string; from: 'left' | 'right'}> = ({at, kicker, figure, unit, color, from}) => {
  const f = useDesignFrame();
  const p = interpolate(f, [at, at + E], [0, 1], clamp01);
  const e = 1 - Math.pow(1 - p, 3);
  return (
    <div style={{width: CARD_W2, boxSizing: 'border-box', opacity: p, transform: `translateX(${(from === 'left' ? -1 : 1) * (1 - e) * 80}px)`, padding: '28px 36px 30px', borderRadius: CARD.radius, background: CARD.fill, border: `3px solid ${color}`, boxShadow: `${CARD.shadow}, 0 0 40px ${color}33`, textAlign: 'center'}}>
      <div style={{fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.name, color: ROLE3.ghost}}>{kicker}</div>
      <div style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.number, color, lineHeight: 1.1}}>{figure}</div>
      <div style={{fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.label, color: ROLE3.ghost}}>{unit}</div>
    </div>
  );
};

/** The rope between the two sides. The knot starts centred and is dragged toward the wage side at `pullAt`. */
const Rope: React.FC<{at: number; pullAt: number; width: number}> = ({at, pullAt, width}) => {
  const f = useDesignFrame();
  const inP = interpolate(f, [at, at + E], [0, 1], clamp01);
  const t = interpolate(f, [pullAt, pullAt + D], [0, 1], clamp01);
  const e = 1 - Math.pow(1 - t, 3);
  const knot = width * (0.5 + 0.3 * e); // layout only: how far the knot is dragged (0.5 = centre, 1 = wage side)
  return (
    <div style={{position: 'relative', width, height: 56, opacity: inP}}>
      <div style={{position: 'absolute', left: 0, top: 22, width: width * inP, height: 12, borderRadius: 6, background: 'rgba(255,255,255,0.28)'}} />
      <div style={{position: 'absolute', left: width * 0.5 - 2, top: 0, width: 4, height: 56, background: ROLE3.ghost, opacity: 0.7}} />
      <div style={{position: 'absolute', left: knot - 28, top: 0, width: 56, height: 56, borderRadius: 28, background: ROLE3.gap, boxShadow: `0 0 34px ${ROLE3.gap}99`}} />
    </div>
  );
};

/** Small chip for the Video 2 rank, in the top-right corner of the hero box. */
const RankChip: React.FC<{at: number; text: string}> = ({at, text}) => {
  const f = useDesignFrame();
  const p = interpolate(f, [at, at + E], [0, 1], clamp01);
  return (
    <div style={{position: 'absolute', right: 0, top: 0, opacity: p, transform: `translateY(${(1 - p) * 16}px)`, padding: '6px 24px', borderRadius: 999, border: `2px solid ${ROLE3.clear}`, color: ROLE3.clear, fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE3.labelMin, whiteSpace: 'nowrap'}}>
      {text}
    </div>
  );
};

/** Recedes the tug-of-war once the calendar takes over. */
const Recede: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const f = useDesignFrame();
  const r = interpolate(f, [at, at + MOTION.recedeFrames], [0, 1], clamp01);
  return <div style={{position: 'absolute', inset: 0, opacity: 1 - (1 - MOTION.recedeTo) * r}}>{children}</div>;
};

export const Houston: React.FC = () => (
  <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
    <Shot3 frames={FRAMES} punchAts={[BEAT.rank, BEAT.gap]}>
      <CityMapLayer metro={city} zoomAt={cityZoomAt(BEAT.city)} dimAt={BEAT.gap - MOTION.enterFrames} />
      <CityFrame
        metro={city}
        at={BEAT.rank}
        // "needed" has no spoken word: it drops just before "short"
        statAt={{rent: BEAT.rent, needed: BEAT.gap - MOTION.stagger, actual: BEAT.wage, gap: BEAT.gap}}
        source="Sources: Census ACS 2025 (rent), BLS OEWS May 2025 (wages)"
        hero={
          <div style={{position: 'absolute', inset: 0}}>
            {/* rank slam alone until the city name */}
            <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <RankBadge number={city.countdownNumber} at={BEAT.rank} dur={Math.max(MOTION.slamFrames, BEAT.city - BEAT.rank - MOTION.exitFrames)} />
            </div>
            {/* shortfall bar during "Houston. Short by ..." before the tug-of-war arrives */}
            <Presence at={BEAT.city} outAt={BEAT.rent - MOTION.exitFrames} style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <GapBar variant="compact" earned={city.wageYearly} needed={city.neededPay} at={BEAT.city} needAt={BEAT.gap - MOTION.enterFrames} gapAt={BEAT.gap} />
            </Presence>
            <RankChip at={BEAT.best} text={`#${city.videoTwoBuyingPowerRank} buying power, last video`} />
            {/* the tug-of-war: rent pulls left, wage pulls right; the knot goes to the wage side on "second" */}
            <Recede at={BEAT.freedom}>
              <div style={{position: 'absolute', left: (CITY_FRAME.width - ROPE_W) / 2, top: 80, width: ROPE_W, display: 'flex', justifyContent: 'space-between'}}>
                <Side at={BEAT.rent} from="left" color={ROLE3.clear} kicker="lowest rent of the ten" figure={usd(city.rentMonthly)} unit="a month" />
                <Side at={BEAT.wage} from="right" color={ROLE3.gap} kicker="second-lowest wage" figure={usd(city.wageYearly)} unit="a year" />
              </div>
              <div style={{position: 'absolute', left: (CITY_FRAME.width - ROPE_W) / 2, top: 440}}>
                <Rope at={BEAT.rent} pullAt={BEAT.wageTag} width={ROPE_W} />
              </div>
            </Recede>
            <div style={{position: 'absolute', left: (CITY_FRAME.width - 1300) / 2, top: 520}}>
              <FreedomCalendar
                variant="compact"
                width={1300}
                freedomDay={city.freedomDay}
                at={BEAT.freedom}
                dur={D}
                endAt={BEAT.freedom}
                flagAt={Math.max(BEAT.date, BEAT.freedom + D)}
              />
            </div>
          </div>
        }
      />
      <CityMapCredit zoomAt={BEAT.city} />
      <CountdownRail
        current={city.countdownNumber}
        prev={city.countdownNumber + 1}
        at={BEAT.rank}
        style={{position: 'absolute', right: 1920 - SAFE.right, top: CITY_FRAME.heroTop - 60}}
      />
    </Shot3>
  </Sequence>
);

/* SFX cues: design frames from the START OF THE PART (localStart + cue). Add partStartFrame(n) for the master timeline. */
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

add('hit_med', BEAT.rank, 0.55); // rank slam
ticks(BEAT.gap - MOTION.stagger); // needed card
ticks(BEAT.gap); // gap card
add('hit_big', BEAT.gap + 2, 1, true); // gap reveal (hero)
ticks(BEAT.rent); // rent card
add('chip_0', BEAT.rent, 0.4); // rent side of the rope
add('pop', BEAT.best, 0.4); // buying-power chip
add('chip_1', BEAT.wage, 0.4); // wage side of the rope
ticks(BEAT.wage); // earned card
add('whoosh_xs', BEAT.wageTag, 0.4); // the knot is dragged
ticks(BEAT.freedom, 5, 0.3); // calendar scrubber
add('hit_med', Math.max(BEAT.date, BEAT.freedom + D), 0.5); // flag on the date

export const houstonCues: Cue[] = out.sort((a, b) => a.at - b.at);
