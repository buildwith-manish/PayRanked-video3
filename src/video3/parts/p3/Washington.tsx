import React from 'react';
import {Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {byName, countdown, facts, metros} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {EASE3, FONT3, FOOTER_STRIP3, MOTION, ROLE3, SAFE, TRACK3, TYPE3, WEIGHT3} from '../../system3';
import {Shot3} from '../../scene3';
import {CityFrame, CITY_FRAME} from '../../components/CityFrame';
import {GapBar} from '../../components/GapBar';
import {RankBadge} from '../../components/RankBadge';
import {CountdownRail} from '../../components/CountdownRail';
import {CityMapCredit, CityMapLayer, cityZoomAt, footerSourceMaxWidth, secondLookInset} from '../../map/CityMapLayer';
import {SecondLookPin} from '../../components/SecondLookPin';
import {GlassPlate, ramp} from './ios3';

const ID = 'v3_10';
const city = byName['Washington'];

/** Clip-relative beat frames (design frames from the clip start). Every one comes from cue(). */
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);
export const washingtonBeats = {
  number: w('number'),
  washington: w('washington'),
  short: w('short'), // "Short by ..." (first occurrence): gap lands, punch-in
  best: w('best'), // "the best wage of the ten": crown
  wage: w('wage'), // position estimate ('chars'), check by ear
  still: w('still'), // "it still falls short": needed card
  rent: w('rent'), // "because rent here is ...": rent card
  keep: w('keep'), // "Keep Washington in mind"
  second: w('second'), // "a second look": SecondLookPin enters
} as const;

/**
 * Where the pin sits; NewYork reuses it so the chip stays put across the scene change. It lives in the reserved footer strip, right-aligned
 * (the source line is on the left), and stays small: 28 px text, the strip is only FOOTER_STRIP3.height (34 px) tall, so it overhangs by a few px.
 */
export const SECOND_LOOK_POS: React.CSSProperties = {
  position: 'absolute',
  right: 1920 - FOOTER_STRIP3.right,
  top: FOOTER_STRIP3.top - 2,
  fontSize: TYPE3.footer,
  lineHeight: 1,
  padding: '4px 18px 4px 14px',
  gap: 10,
};

// The crown drops on the bar's left end (the need label owns the right end, so a crown there would collide), large, once.
const BAR_WIDTH = CITY_FRAME.width;
const CROWN_W = 200;
const CROWN_H = CROWN_W * 0.72;
const CROWN_X = 40 + CROWN_W / 2;
const BAR_TOP_IN_GAPBAR = 64; // top of the bar inside GapBar's full variant: one label row (40 + 14) + 10
const CROWN_FRAMES = 24;
const GLINT_FRAMES = 20;

const isBestWage = metros.every((m) => m.wageYearly <= city.wageYearly) && facts.highestWageCity === city.name;

/* SFX cues: design frames from the START OF THE PART (localStart + beat). Add partStartFrame(n) for the master timeline. */
const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.5, hero = false) => out.push({sfx, at: o + at, gain, hero});
const ticks = (start: number, n = 5, gain = 0.3, dur = MOTION.countFrames) => {
  const seen = new Set<number>();
  for (let k = 1; k <= n; k++) {
    let f = Math.round(dur * Math.pow(k / n, 1.6));
    if (seen.has(f)) f++;
    seen.add(f);
    add(`tick_${k % 3}` as SfxName, start + f, gain);
  }
};
{
  const b = washingtonBeats;
  add('hit_med', b.number, 0.55); // rank slam
  ticks(b.short - MOTION.enterFrames); // need marker count
  add('chip_0', b.short - MOTION.enterFrames, 0.4); // need marker
  ticks(b.short); // gap card
  add('hit_big', b.short + 2, 1, true); // gap reveal (hero)
  if (isBestWage) add('pop', b.best, 0.5); // crown lands
  ticks(b.wage); // earned card
  ticks(b.rent); // rent card
  add('pop', b.second, 0.35); // pin
}
export const washingtonCues: Cue[] = out.sort((a, b) => a.at - b.at);

/** The crown: drops on to the bar on a spring settle (EASE3.settle over CROWN_FRAMES), then one glint. It does not loop. */
const Crown: React.FC<{at: number; label: string}> = ({at, label}) => {
  const frame = useDesignFrame();
  if (frame < at) return null;
  const p = ramp(frame, at, CROWN_FRAMES, EASE3.settle); // drop, tilt and scale
  const op = ramp(frame, at, CROWN_FRAMES / 2); // opacity
  const g = ramp(frame, at + CROWN_FRAMES, GLINT_FRAMES, (t) => t);
  const glint = 0.75 * Math.sin(g * Math.PI);
  const d = 'M6 62 L14 18 L38 40 L50 8 L62 40 L86 18 L94 62 Z';
  return (
    <>
      <div style={{position: 'absolute', left: CROWN_X, top: BAR_TOP_IN_GAPBAR - CROWN_H + 10, width: CROWN_W, height: CROWN_H, transform: `translate(-50%, ${(1 - p) * -90}px) rotate(${(1 - p) * -14}deg) scale(${0.4 + 0.6 * p})`, transformOrigin: '50% 100%', opacity: op}}>
        {/* no glow: a soft contact shadow only; the glint is the white overlay */}
        <svg width={CROWN_W} height={CROWN_H} viewBox="0 0 100 72" style={{overflow: 'visible', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.38))'}}>
          <path d={d} fill={ROLE3.earn} stroke="#fff" strokeOpacity={0.6} strokeWidth={3} strokeLinejoin="round" />
          <circle cx="14" cy="14" r="6" fill={ROLE3.earn} />
          <circle cx="50" cy="5" r="6" fill={ROLE3.earn} />
          <circle cx="86" cy="14" r="6" fill={ROLE3.earn} />
          <path d={d} fill="#fff" opacity={glint} />
        </svg>
      </div>
      <div style={{position: 'absolute', left: CROWN_X + CROWN_W / 2 + 24, top: 0, opacity: op, fontFamily: FONT3.label, fontSize: TYPE3.label, fontWeight: WEIGHT3.hero, letterSpacing: TRACK3.label, color: ROLE3.earn, whiteSpace: 'nowrap', lineHeight: '54px'}}>{label}</div>
    </>
  );
};

export const Washington: React.FC = () => {
  const frames = localEnd(ID) - localStart(ID);
  const c = washingtonBeats;
  const prev = countdown.find((m) => m.countdownNumber === city.countdownNumber + 1);

  return (
    <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
      <Shot3 frames={frames} punchAts={[c.short]}>
        <CityMapLayer metro={city} zoomAt={cityZoomAt(c.washington)} dimAt={c.short - MOTION.enterFrames} />
        <CityFrame
          metro={city}
          at={c.number}
          statAt={{rent: c.rent, needed: c.still, actual: c.wage, gap: c.short}}
          source="Sources: Census ACS 2025, BLS OEWS May 2025"
          sourceMaxWidth={footerSourceMaxWidth(secondLookInset(city.name))}
          hero={
            <div style={{position: 'absolute', inset: 0}}>
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <RankBadge number={city.countdownNumber} at={c.number} dur={Math.max(MOTION.slamFrames, c.washington - c.number - MOTION.exitFrames)} />
              </div>
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <div style={{position: 'relative', width: BAR_WIDTH}}>
                <GlassPlate at={c.washington} padX={0} padY={28}>
                <GapBar
                  earned={city.wageYearly}
                  needed={city.neededPay}
                  at={c.washington}
                  needAt={c.short - MOTION.enterFrames}
                  gapAt={c.short}
                  width={BAR_WIDTH}
                  anchor
                  headroom={0.12}
                />
                </GlassPlate>
                {isBestWage && (
                  <Crown at={c.best} label={`Best wage of ${facts.cityCount}`} />
                )}
              </div>
              </div>
            </div>
          }
        />
        <CityMapCredit zoomAt={c.washington} rightInset={secondLookInset(city.name)} />
        <CountdownRail
          current={city.countdownNumber}
          prev={prev?.countdownNumber}
          at={c.number}
          style={{position: 'absolute', right: 1920 - SAFE.right, top: CITY_FRAME.heroTop - 60}}
        />
        <SecondLookPin name={city.name} at={c.second} style={SECOND_LOOK_POS} />
      </Shot3>
    </Sequence>
  );
};
