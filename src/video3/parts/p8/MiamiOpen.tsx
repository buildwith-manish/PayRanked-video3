/**
 * Clip v3_26, number one: "Number one. Miami. Short by $37,400. The biggest gap of the ten. A typical Miami worker covers only 57 percent
 * of the salary needed. Rent takes 53.1 percent of their pay. That is the Monday-to-Wednesday week from the start. In monthly terms, rent
 * is $935 a month more than thirty percent of that wage pays for. Rent freedom day: July 13. More than half the year is gone before the
 * rent is paid."
 * The biggest scene of the countdown: CityFrame + CountdownRail (1, gliding from 2), a bigger rank slam (1.4 x TYPE.hero), the FULL GapBar,
 * Shot3 drift 1.4 (Phoenix / Los Angeles use 1.1) with six punches, and a red flash on "short". Every figure from data.ts (byName, RENT_SHARE_RULE);
 * every timing from cue() on v3_26. Hero beats:
 *   1 number..miami     RankBadge "NUMBER 1" alone (slam, deep red, large)
 *   2 miami..covers     Miami GapBar (full): red gap fills at "short" (punch + flash); "The biggest gap of the ten" at "biggest" (punch)
 *   3 covers..rent      CoverageGauge: the worker covers coveragePct of the needed salary (fills to "percent", punch)
 *   4 rent..monday      RentShare: bar filled to rentShareOfPay, the 30% line (RENT_SHARE_RULE) next to it (fills to the second "percent")
 *   5 monday..freedom   WeekStrip (shared component, hoursOfFortyHourWeek, Monday-Wednesday lit, as in Part 1's cold open: Part 1 is not built
 *                       yet, so "same look" = the props documented for it); "monthly": the monthly gap line
 *   6 freedom..end      FreedomCalendar (full): scrubber to the flag at "july"; "More than half the year is gone..." at "more" (punch at "half")
 * Alignment: "June twentieth" (Los Angeles's date) is aligned at the start of this clip (frames 0 to about 20); nothing here is cued on it.
 * iOS look (step 12): the "NUMBER 1" numeral settles on spring3 with OVERSHOOT (MiamiSlam in ios8.tsx, same frame, size and hero hit as before; RankBadge is shared and not edited),
 * the gap bar, the dial, the monthly block and the calendar sit on glass, every ramp is EASE3 (counts on EASE3.count, the part's pushes on EASE3.camera), no glow anywhere.
 * No start, end or duration moved. Not rendered. Gauge and bar sizes, caption widths and the strength of the punches / flash are unchecked by eye.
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
import {NeedLine} from '../../components/NeedLine';
import {WeekStrip} from '../../components/WeekStrip';
import {byName, DAYS_IN_YEAR, RENT_SHARE_RULE, round0, round1} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {BAR3, EASE3, FONT3, MOTION, NUM3, ROLE3, RULE_LABEL, SAFE, TRACK3, TYPE, TYPE3, WEIGHT3, glassStyle3, squircle3, usd, xFor} from '../../system3';
import {CountMoney} from '../../../video2/parts';
import {GlassPlate, MiamiSlam, Presence, ramp} from './ios8';
import {DEEP_RED} from '../p7/Phoenix';
import {FinaleLight, SlowPush} from './finale';

const ID = 'v3_26';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const miamiOpenBeats = {
  number: w('number'),
  miami: w('miami', 1),
  short: w('short'),
  biggest: w('biggest'),
  covers: w('covers'),
  coverPct: w('percent', 1),
  rent: w('rent', 1),
  rentPct: w('percent', 2),
  monday: w('monday'),
  week: w('week'),
  monthly: w('monthly'),
  freedom: w('freedom'),
  july: w('july'),
  more: w('more', 2), // "More than half the year" (the first "more" is "more than thirty percent")
  half: w('half'),
} as const;
const b = miamiOpenBeats;

export const MIAMI_OPEN_FRAMES = localEnd(ID) - localStart(ID);

const city = byName['Miami'];
const TRACK_W = Math.min(CITY_FRAME.width - 200, 1300);
const TRACK_H = 70;
const countTo = (f: number, at: number, dur: number) => ramp(f, at, dur, EASE3.count);
const centered: React.CSSProperties = {position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'};

/** Beat 3: a big dial (270 degree arc, 720 px): fills to coveragePct, the amber end marks the salary needed. */
const DIAL = 720;
const DIAL_R = 300;
const DIAL_STROKE = 60;
const polar = (deg: number) => {
  const r = (deg * Math.PI) / 180;
  return {x: DIAL / 2 + DIAL_R * Math.cos(r), y: DIAL / 2 + DIAL_R * Math.sin(r)};
};
const arc = (a0: number, a1: number) => {
  const p0 = polar(a0);
  const p1 = polar(a1);
  return `M ${p0.x} ${p0.y} A ${DIAL_R} ${DIAL_R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p1.x} ${p1.y}`;
};
const DIAL_START = 135; // bottom left; the dial sweeps 270 degrees clockwise to 45 (bottom right)
const DIAL_SWEEP = 270;

const CoverageDial: React.FC = () => {
  const f = useDesignFrame();
  const p = countTo(f, b.covers, b.coverPct - b.covers);
  const shown = city.coveragePct * p;
  const end = polar(DIAL_START + DIAL_SWEEP);
  return (
    <div style={{...centered, gap: 0}}>
      <GlassPlate at={b.covers} padX={90} padY={70} level={3} radius="lg">
      <div style={{position: 'relative', width: DIAL, height: DIAL}}>
        <svg width={DIAL} height={DIAL} viewBox={`0 0 ${DIAL} ${DIAL}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <path d={arc(DIAL_START, DIAL_START + DIAL_SWEEP)} fill="none" stroke={`${ROLE3.ghost}44`} strokeWidth={DIAL_STROKE} strokeLinecap="round" />
          {shown > 0.2 && <path d={arc(DIAL_START, DIAL_START + (DIAL_SWEEP * shown) / 100)} fill="none" stroke={ROLE3.earn} strokeWidth={DIAL_STROKE} strokeLinecap="round" />}
          <circle cx={end.x} cy={end.y} r={DIAL_STROKE / 2 + 8} fill={`${ROLE3.need}26`} stroke={ROLE3.need} strokeWidth={6} />
        </svg>
        <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6}}>
          <div style={{...NUM3, fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, letterSpacing: `${TRACK3.hero}em`, fontSize: TYPE.hero, lineHeight: 1, color: ROLE3.earn}}>{round0(shown)}%</div>
          <div style={{fontFamily: FONT3.label, fontSize: TYPE.label, fontWeight: WEIGHT3.support, letterSpacing: `${TRACK3.caps}em`, color: ROLE3.ghost, textTransform: 'uppercase'}}>of the salary needed</div>
        </div>
        {/* the label sits directly under the amber end marker (it used to be centred far below, away from it) */}
        <div style={{position: 'absolute', left: end.x, top: end.y + DIAL_STROKE / 2 + 8 + 6 + 14, transform: 'translateX(-50%)', textAlign: 'center', whiteSpace: 'nowrap', ...NUM3, fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE.label, lineHeight: 1.1, color: ROLE3.need}}>needed: {usd(round0(city.neededPay))}</div>
      </div>
      </GlassPlate>
    </div>
  );
};

/**
 * Beat 5b (`monthly` to `freedom`, about 7 s): the monthly gap made visible instead of one static sentence.
 * Two bars on ONE scale (rent per month): "30% of pay" (what the wage can pay) and "rent"; the rent bar is the same length as the 30% bar
 * in white, then the extra is filled red while the figure above counts up to monthlyGap. The week strip behind steps back (dims) so the
 * eye moves to the new block; after the count the red extension breathes slowly (a quiet glow) until the next beat. All figures from data.ts.
 * Timings are offsets from the spoken `monthly`, not new cue words.
 */
const MG_W = 1300;
const MG_ROW_GAP = 22;
const MonthlyGap: React.FC = () => {
  const f = useDesignFrame();
  const m = b.monthly;
  const inP = ramp(f, m);
  const rise = ramp(f, m, MOTION.enterFrames, EASE3.settle);
  const grow = countTo(f, m, MOTION.countFrames);
  const gapAt = m + MOTION.countFrames - 6;
  const gapK = countTo(f, gapAt, MOTION.countFrames);
  const settled = gapAt + MOTION.countFrames;
  const breathe = f > settled ? 0.5 + 0.5 * Math.sin(((f - settled) / 90) * 2 * Math.PI) : 0;
  const rent = city.rentMonthly;
  const fair = (city.wageYearly * RENT_SHARE_RULE) / 12; // what 30% of the monthly wage pays for
  const fairPx = (fair / rent) * MG_W;
  const barH = BAR3.minThickness;
  const head = (label: string, value: number, color: string): React.ReactNode => (
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', height: TYPE3.label + 6, marginBottom: 8, fontWeight: WEIGHT3.support, fontSize: TYPE3.label, lineHeight: 1.1, color, ...NUM3}}>
      <span style={{fontFamily: FONT3.label}}>{label}</span>
      <span style={{fontFamily: FONT3.num, opacity: grow}}>{usd(round0(value * grow))}</span>
    </div>
  );
  return (
    <div style={{...glassStyle3({level: 2, radius: 'lg', accent: DEEP_RED}), padding: '28px 48px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: inP, transform: `translateY(${(1 - rise) * 12}px) scale(${0.97 + 0.03 * rise})`}}>
      <CountMoney from={0} to={city.monthlyGap} at={gapAt} dur={MOTION.countFrames} color={DEEP_RED} size={TYPE.figure} prefix="+" />
      <div style={{fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: TYPE.name, lineHeight: 1.1, color: '#E8EEF7', textAlign: 'center'}}>
        a month more than {round0(RENT_SHARE_RULE * 100)}% of that wage pays for
      </div>
      <div style={{width: MG_W, marginTop: 14}}>
        <div style={{marginBottom: MG_ROW_GAP}}>
          {head(`${round0(RENT_SHARE_RULE * 100)}% of pay`, fair, ROLE3.need)}
          <div style={{width: MG_W, height: barH, ...squircle3(barH / 2), background: 'rgba(255,255,255,0.05)', position: 'relative', overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 0, top: 0, height: barH, width: fairPx * grow, background: ROLE3.need}} />
          </div>
        </div>
        <div>
          {head('rent', rent, '#E8EEF7')}
          <div style={{width: MG_W, height: barH, ...squircle3(barH / 2), background: 'rgba(255,255,255,0.05)', position: 'relative', overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 0, top: 0, height: barH, width: fairPx * grow, background: '#E8EEF7'}} />
            <div style={{position: 'absolute', left: fairPx, top: 0, height: barH, width: (MG_W - fairPx) * gapK, background: DEEP_RED, opacity: 1 - 0.12 * breathe}} />
          </div>
        </div>
      </div>
    </div>
  );
};

/** The week strip steps back when the monthly block takes over (`monthly`). */
const WeekDim: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useDesignFrame();
  return <div style={{opacity: 1 - 0.6 * ramp(f, b.monthly, MOTION.enterFrames)}}>{children}</div>;
};

/** Full-frame overlay used by beats 3 and 5 (above CityFrame, below the rail): scrim + the piece. */
const Overlay: React.FC<{at: number; outAt: number; children: React.ReactNode}> = ({at, outAt, children}) => (
  <Presence at={at} outAt={outAt} dy={0} style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(8,12,24,0.9) 0%, rgba(4,6,12,0.96) 75%)'}}>
    {children}
  </Presence>
);

/**
 * CityFrame that is fully gone (opacity 0) before each full-frame overlay starts to enter, so no bar, city name or stat shows through the
 * 0.9 to 0.96 scrim: it fades out over MOTION.exitFrames ending exactly on the overlay's `at`, stays at 0 while the overlay is up, and
 * fades back in over MOTION.exitFrames from the overlay's `outAt` (the overlay's own fade-out). The overlay windows are the ones below.
 */
const OVERLAY_WINDOWS = [
  {at: b.covers, outAt: b.rent},
  {at: b.monday, outAt: b.freedom},
] as const;
const FadingCityFrame: React.FC<React.ComponentProps<typeof CityFrame>> = (props) => {
  const f = useDesignFrame();
  const o = OVERLAY_WINDOWS.reduce(
    (acc, win) => acc * (f < win.outAt ? 1 - ramp(f, win.at - MOTION.exitFrames, MOTION.exitFrames, EASE3.exit) : ramp(f, win.outAt, MOTION.exitFrames, EASE3.enter)),
    1,
  );
  return <CityFrame {...props} style={{...props.style, opacity: o}} />;
};

/** The "30% line" label (NeedLine, above the line) spans NEED_LINE_TOP + TYPE3.labelMin + 18 px above the track. The big % figure sits at least
 *  RULE_LABEL_GAP px above that box: extra margin under the figure on top of the column gap (26). Vertical clearance, so it holds for any width of "53.1%". */
const NEED_LINE_TOP = 30; // NeedLine top={-30}
const RULE_LABEL_GAP = 24;
const RULE_LABEL_CLEAR = NEED_LINE_TOP + TYPE3.labelMin + 18 + RULE_LABEL_GAP - 26;

/** Beat 4: a track of the whole paycheck; rent fills to rentShareOfPay, the 30% line marks the rule. */
const RentShare: React.FC = () => {
  const f = useDesignFrame();
  const p = countTo(f, b.rent, b.rentPct - b.rent);
  const shown = city.rentShareOfPay * p;
  return (
    <div style={{...centered, gap: 26}}>
      <div style={{...NUM3, fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, letterSpacing: `${TRACK3.hero}em`, fontSize: TYPE.hero * 0.9, lineHeight: 1, color: DEEP_RED, marginBottom: RULE_LABEL_CLEAR}}>{round1(shown)}%</div>
      <div style={{position: 'relative', width: TRACK_W, height: TRACK_H}}>
        <div style={{position: 'absolute', inset: 0, ...glassStyle3({level: 1, radius: 'md'})}} />
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${shown}%`, ...squircle3('md'), background: DEEP_RED}} />
        <NeedLine x={xFor(RENT_SHARE_RULE * 100, 100, TRACK_W)} top={-NEED_LINE_TOP} height={TRACK_H + 2 * NEED_LINE_TOP} at={b.rent + MOTION.enterFrames} label={RULE_LABEL} />
      </div>
      <div style={{fontFamily: FONT3.label, fontSize: TYPE3.labelMin, fontWeight: WEIGHT3.support, letterSpacing: `${TRACK3.caps}em`, color: ROLE3.ghost, textTransform: 'uppercase'}}>of a typical Miami paycheck goes to rent</div>
    </div>
  );
};

const RedFlash: React.FC = () => {
  const f = useDesignFrame();
  const o = f < b.short ? 0 : 0.32 * (1 - ramp(f, b.short, 14));
  return <div style={{position: 'absolute', inset: 0, background: DEEP_RED, opacity: o, pointerEvents: 'none', mixBlendMode: 'screen'}} />;
};

const Scene: React.FC = () => (
  <>
  <SlowPush frames={MIAMI_OPEN_FRAMES}>
  <Shot3 frames={MIAMI_OPEN_FRAMES} enter="whip" exit="none" drift={0.64} punchAts={[b.number, b.short, b.half]}>
    <CityMapLayer metro={city} zoomAt={cityZoomAt(b.miami)} dimAt={b.short - MOTION.enterFrames} />
    <FinaleLight />
    <FadingCityFrame
      metro={city}
      at={b.number}
      statAt={{rent: b.miami, needed: b.short - MOTION.enterFrames, actual: b.miami + MOTION.stagger * 2, gap: b.short}}
      source="Sources: Census ACS 2025 (rent), BLS OEWS May 2025 (wages)"
      hero={
        <div style={{position: 'absolute', inset: 0}}>
          {/* 1 */}
          <div style={{...centered, flexDirection: 'row'}}>
            <MiamiSlam number={city.countdownNumber} at={b.number} size={TYPE.hero * 1.4} color={DEEP_RED} dur={Math.max(MOTION.slamFrames + 6, b.miami - b.number - MOTION.exitFrames)} />
          </div>
          {/* 2 */}
          <Presence at={b.miami} outAt={b.covers} style={centered}>
            <GlassPlate at={b.miami} padX={48} padY={32} level={3}>
              <GapBar earned={city.wageYearly} needed={city.neededPay} at={b.miami} needAt={b.short - MOTION.enterFrames} gapAt={b.short} />
            </GlassPlate>
            <Presence at={b.biggest} dy={10} scaleFrom={0.97} style={{marginTop: 58}}>
              <div style={{...glassStyle3({level: 2, radius: 'lg', accent: DEEP_RED}), padding: '12px 48px', fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE.title, letterSpacing: `${TRACK3.caps}em`, color: DEEP_RED, textAlign: 'center', textTransform: 'uppercase'}}>The biggest gap of the ten</div>
            </Presence>
          </Presence>
          {/* 4 */}
          <Presence at={b.rent} outAt={b.monday} dy={0} style={{position: 'absolute', inset: 0}}>
            <RentShare />
          </Presence>
          {/* 6 */}
          <Presence at={b.freedom} dy={10} style={centered}>
            <GlassPlate at={b.freedom} padX={48} padY={36}>
              <FreedomCalendar freedomDay={city.freedomDay} at={b.freedom} dur={b.july - b.freedom} endAt={b.freedom} flagAt={b.july} color={DEEP_RED} width={Math.min(CITY_FRAME.width, 1500)} />
            </GlassPlate>
            <Presence at={b.more} dy={10} scaleFrom={0.97} style={{marginTop: 64}}>
              <div style={{...glassStyle3({level: 2, radius: 'lg', accent: DEEP_RED}), maxWidth: 1500, padding: '14px 48px', fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, letterSpacing: `${TRACK3.support}em`, fontSize: TYPE.title - 8, color: '#E8EEF7', textAlign: 'center'}}>
                More than half the year is gone before the rent is paid
              </div>
            </Presence>
          </Presence>
        </div>
      }
    />
    <Overlay at={b.covers} outAt={b.rent}>
      <CoverageDial />
    </Overlay>
    <Overlay at={b.monday} outAt={b.freedom}>
      <div style={{...centered, gap: 28}}>
        <WeekDim>
          <WeekStrip hours={city.hoursOfFortyHourWeek} at={b.monday} dur={b.week - b.monday} highlight={[0, 1, 2]} color={DEEP_RED} width={SAFE.right - SAFE.left} />
        </WeekDim>
        <MonthlyGap />
      </div>
    </Overlay>
    <CityMapCredit zoomAt={b.miami} />
    <CountdownRail
      current={city.countdownNumber}
      prev={city.countdownNumber + 1}
      at={b.number}
      style={{position: 'absolute', right: 1920 - SAFE.right, top: CITY_FRAME.heroTop - 60}}
    />
    <RedFlash />
  </Shot3>
  </SlowPush>
  </>
);

export const MiamiOpen: React.FC = () => (
  <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
    <Scene />
  </Sequence>
);

/* SFX cues: design frames from the START OF THE PART (localStart + beat). */
const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.5, hero = false) => out.push({sfx, at: o + at, gain, hero});
add('whoosh_m', b.number, 0.5);
add('hit_big', b.number, 0.7, true); // the number-one slam
add('pop', b.miami, 0.3);
add('chip_0', b.short - MOTION.enterFrames, 0.35);
add('hit_big', b.short, 0.8, true); // the biggest gap
add('hit_med', b.biggest, 0.5);
add('whoosh_m', b.covers, 0.35);
add('tick_0', b.covers, 0.3);
add('hit_med', b.coverPct, 0.55);
add('whoosh_m', b.rent, 0.35);
add('tick_1', b.rent, 0.3);
add('hit_med', b.rentPct, 0.55);
add('pop', b.monday, 0.35);
add('tick_2', b.monday, 0.3);
add('chip_1', b.monthly, 0.35);
add('chip_0', b.freedom, 0.4);
add('tick_0', b.july, 0.3);
add('hit_med', b.half, 0.6);
export const miamiOpenCues: Cue[] = out.sort((a, c) => a.at - c.at);
