/**
 * Clip v3_19, number five: "Number five. Dallas. Short by $18,320. Look at its Texas neighbour. Dallas pays $2,030 more than Houston,
 * but its rent is higher too: the salary you need is $7,760 more. A raise of $2,030 against a bill of $7,760. Rent freedom day: May 29."
 * Same frame as every countdown city (CityFrame) with CountdownRail (5, gliding from 6). Every figure from data.ts (byName,
 * dallasVsHouston); every timing from cue() on v3_19. Hero phases (P8: phase C is two big bars with the figure above each, nothing else; the Texas caption and the wage pairs are gone):
 *   A number..dallas   RankBadge "NUMBER 5" alone
 *   B dallas..look     Dallas GapBar (compact): earned bar, need marker, red gap fills at "short" (punch)
 *   C look..when       "Raise vs bill": two vertical bars side by side, DIFFERENT HEIGHTS on one scale (scale = the bigger one):
 *                        left  = how much more Dallas PAYS than Houston (earn colour), grows at "two"; its Dallas vs Houston wages appear at "houston"
 *                        right = how much more salary Dallas NEEDS (need colour), grows at "seven"; its needed-pay pair appears with it
 *                        "raise" lights the left bar, "bill" lights the right bar (the closing comparison)
 *   D freedom..        FreedomCalendar (compact) at "freedom", flag at "may" (the date from data, not typed)
 * Not rendered. Bar heights and caption widths are estimates.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {CountdownRail} from '../../components/CountdownRail';
import {CityMapCredit, CityMapLayer, cityZoomAt} from '../../map/CityMapLayer';
import {CityFrame, CITY_FRAME} from '../../components/CityFrame';
import {FreedomCalendar} from '../../components/FreedomCalendar';
import {GapBar} from '../../components/GapBar';
import {RankBadge} from '../../components/RankBadge';
import {byName, dallasVsHouston, round0} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {EASE3, FONT3, MOTION, NUM3, RADIUS3, ROLE3, SAFE, SHADOW3, TRACK3, TYPE, WEIGHT3, squircle3, usd} from '../../system3';
import {Presence, ramp} from './ios5';

const ID = 'v3_19';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const dallasBeats = {
  number: w('number'),
  dallas: w('dallas', 1),
  short: w('short'),
  look: w('look'),
  texas: w('texas'),
  raiseFigure: w('two', 1),
  houston: w('houston'),
  need: w('need'),
  billFigure: w('seven', 1),
  raise: w('raise'),
  bill: w('bill'),
  when: w('when'),
  freedom: w('freedom'),
  may: w('may'),
} as const;
const b = dallasBeats;

export const DALLAS_FRAMES = localEnd(ID) - localStart(ID);

const city = byName['Dallas'];
const BAR_MAX_PX = CITY_FRAME.heroH - 280;
const SCALE_MAX = Math.max(dallasVsHouston.wageHigher, dallasVsHouston.neededPayHigher);
const barPx = (v: number) => (v / SCALE_MAX) * BAR_MAX_PX;
const COL_W = 620;
const BAR_W = 360;
const CAL_W = 900;

/** Bars grow and their figures count on EASE3.count over MOTION.countFrames. */
const grow = (f: number, at: number) => ramp(f, at, MOTION.countFrames, EASE3.count);

/** One big bar with its figure ABOVE it. The only other thing is a one-word label under the bar, cued on the spoken word. */
const Column: React.FC<{at: number; value: number; color: string; lit: number; word: string; wordAt: number}> = ({at, value, color, lit, word, wordAt}) => {
  const f = useDesignFrame();
  const k = grow(f, at);
  const h = barPx(value) * k;
  return (
    <div style={{width: COL_W, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: ramp(f, at, MOTION.enterFrames)}}>
      <div style={{fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, letterSpacing: TRACK3.hero, ...NUM3, fontSize: TYPE.number, lineHeight: 1.05, color, whiteSpace: 'nowrap', transform: `scale(${1 + 0.08 * lit})`}}>
        +{usd(round0(value * k))}
      </div>
      <div style={{width: BAR_W, height: h, marginTop: 14, ...squircle3(RADIUS3.card), background: color, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.28), ${SHADOW3[2]}`, opacity: 0.6 + 0.4 * lit}} />
      <Presence at={wordAt} dy={6}>
        <div style={{marginTop: 16, fontFamily: FONT3.label, fontSize: TYPE.name, fontWeight: WEIGHT3.support, letterSpacing: TRACK3.label, color: '#E8EEF7', textAlign: 'center'}}>{word}</div>
      </Presence>
    </div>
  );
};

/** Two big bars side by side on ONE scale. Nothing else. */
const RaiseVsBill: React.FC = () => {
  const f = useDesignFrame();
  const raiseLit = ramp(f, b.raise, MOTION.enterFrames) * (1 - ramp(f, b.bill, MOTION.enterFrames, EASE3.exit));
  const billLit = ramp(f, b.bill, MOTION.enterFrames);
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 140, paddingBottom: 10}}>
      <Column at={b.raiseFigure} value={dallasVsHouston.wageHigher} color={ROLE3.earn} lit={raiseLit} word="raise" wordAt={b.raise} />
      <Column at={b.billFigure} value={dallasVsHouston.neededPayHigher} color={ROLE3.need} lit={billLit} word="bill" wordAt={b.bill} />
    </div>
  );
};

const Scene: React.FC = () => (
  <Shot3 frames={DALLAS_FRAMES} enter="whip" exit="none" punchAts={[b.short]}>
    <CityMapLayer metro={city} zoomAt={cityZoomAt(b.dallas)} dimAt={b.short - MOTION.enterFrames} />
    <CityFrame
      metro={city}
      at={b.number}
      statAt={{rent: b.dallas, needed: b.short - MOTION.enterFrames, actual: b.dallas + MOTION.stagger * 2, gap: b.short}}
      source="Sources: Census ACS 2025 (rent), BLS OEWS May 2025 (wages)"
      hero={
        <div style={{position: 'absolute', inset: 0}}>
          {/* A */}
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <RankBadge number={city.countdownNumber} at={b.number} dur={Math.max(MOTION.slamFrames, b.dallas - b.number - MOTION.exitFrames)} />
          </div>
          {/* B */}
          <Presence at={b.dallas} outAt={b.look} style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <GapBar variant="compact" earned={city.wageYearly} needed={city.neededPay} at={b.dallas} needAt={b.short - MOTION.enterFrames} gapAt={b.short} />
          </Presence>
          {/* C */}
          <Presence at={b.look} outAt={b.when} dy={0} style={{position: 'absolute', inset: 0}}>
            <RaiseVsBill />
          </Presence>
          {/* D */}
          <Presence at={b.freedom} dy={10} style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <FreedomCalendar variant="compact" width={CAL_W} freedomDay={city.freedomDay} at={b.freedom} endAt={b.freedom} flagAt={b.may} />
          </Presence>
        </div>
      }
    />
    <CityMapCredit zoomAt={b.dallas} />
    <CountdownRail
      current={city.countdownNumber}
      prev={city.countdownNumber + 1}
      at={b.number}
      style={{position: 'absolute', right: 1920 - SAFE.right, top: CITY_FRAME.heroTop - 60}}
    />
  </Shot3>
);

export const Dallas: React.FC = () => (
  <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
    <Scene />
  </Sequence>
);

/* SFX cues: design frames from the START OF THE PART (localStart + beat). */
const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.5, hero = false) => out.push({sfx, at: o + at, gain, hero});
add('whoosh_m', b.number, 0.45);
add('hit_med', b.number, 0.55); // rank slam
add('pop', b.dallas, 0.3);
add('chip_0', b.dallas + MOTION.enterFrames, 0.35);
add('hit_big', b.short, 0.65, true);
add('tick_0', b.raiseFigure, 0.3);
add('chip_1', b.billFigure, 0.4);
add('tick_1', b.billFigure, 0.3);
add('pop', b.raise, 0.3);
add('hit_med', b.bill, 0.5);
add('chip_0', b.freedom, 0.4);
add('tick_2', b.may, 0.3);
export const dallasCues: Cue[] = out.sort((a, c) => a.at - c.at);
