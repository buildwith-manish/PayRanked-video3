/**
 * Composition "V3-Components": a review sheet for every video 3 component, over the real Background + Grade, with sample data
 * from data.ts. Two pages, each PAGE_FRAMES design frames long:
 *
 *   page 1 (0 s to 5 s)   CityFrame full frame (header, four stats, GapBar in the hero slot, source footer), inside Shot3.
 *   page 2 (5 s to 10 s)  a grid of the other components: GapBar (compact, and with a ghost city), NeedLine on mock bars,
 *                         FreedomCalendar, WeekStrip, DotGrid100, RankBadge, CountdownRail.
 *
 * Every animation has finished well before the end of its page, so scrub to the last second of each page for a still.
 * Shot3 exits with 'none' here so the last frame of page 1 is not mid-whip.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {toReal} from '../clock';
import {C} from '../theme';
import {Background} from '../components/Background';
import {Grade} from '../components/Grade';
import {byName, countdown} from './data';
import {CityFrame, CITY_FRAME} from './components/CityFrame';
import {CountdownRail} from './components/CountdownRail';
import {DotGrid100} from './components/DotGrid100';
import {FreedomCalendar} from './components/FreedomCalendar';
import {GapBar} from './components/GapBar';
import {NeedLine} from './components/NeedLine';
import {RankBadge} from './components/RankBadge';
import {WeekStrip} from './components/WeekStrip';
import {Shot3} from './scene3';
import {CARD, FONT, FOOTER, MOTION, ROLE3, SAFE, TYPE, xFor} from './system3';

/** Length of each page, design frames. */
export const PAGE_FRAMES = 150;
export const COMPONENT_SHEET3_FRAMES = toReal(PAGE_FRAMES * 2);

const HOU = byName['Houston'];
const DAL = byName['Dallas'];
const CHI = byName['Chicago'];

const Center: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
);

// ---------- page 1: CityFrame ----------
const PageCityFrame: React.FC = () => (
  <Shot3 frames={PAGE_FRAMES} seed={1} exit="none">
    <CityFrame
      metro={HOU}
      at={0}
      source="Sources: Census ACS (rent), BLS OEWS (wages)"
      hero={
        <Center>
          <GapBar earned={HOU.wageYearly} needed={HOU.neededPay} at={MOTION.stagger} />
        </Center>
      }
    />
  </Shot3>
);

// ---------- page 2: grid ----------
const GAP = 24;
const TOP = CITY_FRAME.headerTop + CITY_FRAME.headerH + 8;
const CELL_W = (CITY_FRAME.width - GAP * 2) / 3;
const CELL_H = (FOOTER.top - 20 - TOP - GAP * 2) / 3;

const Cell: React.FC<{i: number; name: string; children?: React.ReactNode}> = ({i, name, children}) => (
  <div style={{position: 'absolute', left: SAFE.left + (i % 3) * (CELL_W + GAP), top: TOP + Math.floor(i / 3) * (CELL_H + GAP), width: CELL_W, height: CELL_H, boxSizing: 'border-box', borderRadius: CARD.radius, background: CARD.fill, border: `2px solid ${CARD.rim}`, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 20, top: 12, fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.source, color: C.muted, whiteSpace: 'nowrap'}}>{name}</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 44, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
  </div>
);

/** Three wage bars with the NeedLine at Houston's needed pay: how NeedLine sits inside a sorted bar chart. */
const NeedMock: React.FC<{at: number}> = ({at}) => {
  const rows = [HOU, DAL, CHI];
  const W = 440, barH = 28, rowGap = 14, padTop = 30;
  const max = Math.max(...rows.flatMap((r) => [r.wageYearly, r.neededPay]));
  const H = padTop + rows.length * (barH + rowGap);
  return (
    <div style={{position: 'relative', width: W, height: H}}>
      {rows.map((r, i) => (
        <div key={r.name} style={{position: 'absolute', left: 0, top: padTop + i * (barH + rowGap), width: xFor(r.wageYearly, max, W), height: barH, borderRadius: 6, background: ROLE3.earn, color: C.navy3, fontFamily: FONT.text, fontWeight: 600, fontSize: 18, lineHeight: `${barH}px`, paddingLeft: 10, boxSizing: 'border-box', whiteSpace: 'nowrap', overflow: 'hidden'}}>{r.name}</div>
      ))}
      <NeedLine x={xFor(HOU.neededPay, max, W)} top={0} height={H} at={at} />
    </div>
  );
};

const at = (i: number) => 6 + i * MOTION.stagger;

const PageGrid: React.FC = () => (
  <>
    <div style={{position: 'absolute', left: SAFE.left, top: CITY_FRAME.headerTop, height: CITY_FRAME.headerH, display: 'flex', alignItems: 'center', fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.title, color: C.text, whiteSpace: 'nowrap'}}>Video 3 components</div>
    <Cell i={0} name="GapBar compact">
      <GapBar earned={HOU.wageYearly} needed={HOU.neededPay} at={at(0)} variant="compact" width={480} />
    </Cell>
    <Cell i={1} name="GapBar + ghost city">
      <GapBar earned={HOU.wageYearly} needed={HOU.neededPay} at={at(1)} variant="compact" width={480} ghost={{earned: DAL.wageYearly, needed: DAL.neededPay, label: DAL.name}} />
    </Cell>
    <Cell i={2} name="NeedLine (on mock bars)">
      <NeedMock at={at(2)} />
    </Cell>
    <Cell i={3} name="FreedomCalendar compact">
      <FreedomCalendar freedomDay={HOU.freedomDay} at={at(3)} variant="compact" width={520} />
    </Cell>
    <Cell i={4} name="WeekStrip compact">
      <WeekStrip hours={HOU.hoursOfFortyHourWeek} at={at(4)} variant="compact" width={520} />
    </Cell>
    <Cell i={5} name="DotGrid100">
      <DotGrid100 n={HOU.shareRentersOver30} at={at(5)} size={170} labelPlacement="right" />
    </Cell>
    <Cell i={6} name="RankBadge">
      <RankBadge number={HOU.countdownNumber} at={at(6)} size={110} />
    </Cell>
    <Cell i={7} name="CountdownRail">
      <CountdownRail current={HOU.countdownNumber} at={at(7)} length={480} numbers={countdown.map((m) => m.countdownNumber)} />
    </Cell>
    <Cell i={8} name="CityFrame + Shot3">
      <div style={{padding: '0 28px', fontFamily: FONT.text, fontWeight: 500, fontSize: TYPE.source, color: C.muted, lineHeight: 1.4}}>Page 1 (first 5 s). CityFrame in Shot3 (SceneCamera). See docs/video3-context.md.</div>
    </Cell>
  </>
);

export const ComponentSheet3: React.FC = () => (
  <Grade>
    <Background grid={1} brand={0}>
      <Sequence from={0} durationInFrames={toReal(PAGE_FRAMES)}>
        <PageCityFrame />
      </Sequence>
      <Sequence from={toReal(PAGE_FRAMES)} durationInFrames={toReal(PAGE_FRAMES)}>
        <PageGrid />
      </Sequence>
    </Background>
  </Grade>
);
