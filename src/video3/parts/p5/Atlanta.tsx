/**
 * Clip v3_20, number four: "Number four. Atlanta. Short by $21,350. And here is the twist. In our last video, Atlanta ranked number two
 * in the whole list for buying power. On a paycheck, it is the fourth worst. Rent freedom day: June 5. Let me show you what happened
 * to the whole list."
 * CityFrame + CountdownRail (4, gliding from 5). Every figure from data.ts (byName Atlanta: videoTwoBuyingPowerRank, newRankByGap,
 * rankChange, countdownNumber, freedomDay); every timing from cue() on v3_20. "Fourth worst" is read from countdownNumber (the
 * clip's own claim: cityCount - newRankByGap + 1 equals it), not typed.
 * Hero phases:
 *   A number..atlanta  RankBadge "NUMBER 4"
 *   B atlanta..last    GapBar (compact), red gap fills at "short" (punch); "the twist" tag from "twist"
 *   (P8: C is the main event, both ranks as huge numerals side by side; the glitch also hits the whole frame; D uses the full calendar)
 *   C video..freedom   rank card: "VIDEO 2" and the old rank (slams at "two"); at "paycheck" a GLITCH (RGB split + jitter, GLITCH_FRAMES)
 *                      and the numeral turns into the new rank; "fourth worst" chip at "fourth", the places lost at "worst"
 *   D freedom..when    FreedomCalendar (compact), flag at "june" (date from data)
 *   E show..           the whole CityFrame fades at "when"; OldOrderList (ten chips, video 2 order) staggers in from "show" to the 2nd "list"
 * The scene HOLDS (Freeze) from the moment the list has settled until the clip ends, no motion, so Part 5 cuts into Part 6, whose first
 * frame is the same OldOrderList with `settled` (ATLANTA_HOLD_FROM, ATLANTA_HOLD_FRAMES). Not rendered; positions are estimates.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {HoldFrame} from '../../components/HoldFrame';
import {Aberration} from '../../../components/Grade';
import {Cue, SfxName} from '../../../audio/cues';
import {toReal, useDesignFrame} from '../../../clock';
import {CountdownRail} from '../../components/CountdownRail';
import {CityMapCredit, CityMapLayer, cityZoomAt, FOOTER_SLOT_GAP, OSM_CREDIT_W} from '../../map/CityMapLayer';
import {CityFrame, CITY_FRAME} from '../../components/CityFrame';
import {FreedomCalendar} from '../../components/FreedomCalendar';
import {GapBar} from '../../components/GapBar';
import {RankBadge} from '../../components/RankBadge';
import {byName, facts} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {EASE3, FONT3, FOOTER_STRIP3, MOTION, NUM3, ROLE3, SAFE, TRACK3, TYPE, TYPE3, WEIGHT3, glassStyle3} from '../../system3';
import {Presence, ramp} from './ios5';
import {OldOrderList, oldOrderAt, OLD_ORDER} from './OldOrderList';

const ID = 'v3_20';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const atlantaBeats = {
  number: w('number', 1),
  atlanta: w('atlanta', 1),
  short: w('short'),
  twist: w('twist'),
  last: w('last'),
  video: w('video'),
  oldRank: w('two', 1),
  paycheck: w('paycheck'),
  fourth: w('fourth'),
  worst: w('worst'),
  freedom: w('freedom'),
  june: w('june'),
  when: w('when'),
  show: w('show'),
  list: w('list', 2),
} as const;
const b = atlantaBeats;

export const ATLANTA_CLIP_FRAMES = localEnd(ID) - localStart(ID);
/** Everything has settled once the last chip of the list has entered; nothing moves after this. */
export const ATLANTA_HOLD_FROM = Math.min(ATLANTA_CLIP_FRAMES, Math.ceil(b.list + MOTION.enterFrames));
export const ATLANTA_HOLD_FRAMES = ATLANTA_CLIP_FRAMES - ATLANTA_HOLD_FROM;

const city = byName['Atlanta'];
const GLITCH_FRAMES = 16; // design frames the glitch lasts
const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
/** Same on every render: a cheap per-frame hash for jitter. */
const noise = (f: number, salt: number) => {
  const x = Math.sin(Math.floor(f) * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const CAL_W = CITY_FRAME.width - 160;
const NUM_SIZE = Math.min(TYPE.hero * 1.8, 400);

const Numeral: React.FC<{text: string; color: string; dx?: number; opacity?: number; blend?: boolean}> = ({text, color, dx = 0, opacity = 1, blend}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 0, textAlign: 'center', fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, letterSpacing: TRACK3.hero, ...NUM3, fontSize: NUM_SIZE, lineHeight: 1, whiteSpace: 'nowrap', color, opacity, transform: `translateX(${dx}px)`, mixBlendMode: blend ? 'screen' : undefined}}>
    {text}
  </div>
);

/** A numeral that jitters, splits into red / cyan and slices sideways while `g` (frames since the glitch began) is inside the glitch. */
const GlitchNumeral: React.FC<{text: string; color: string; f: number; g: number; amp?: number}> = ({text, color, f, g, amp = 1}) => {
  const on = g >= 0 && g < GLITCH_FRAMES;
  const fade = on ? Math.exp(-g / 8) : 0;
  const jitter = on ? (noise(f, 1) - 0.5) * 140 * fade * amp : 0;
  const split = on ? (20 + noise(f, 2) * 40) * fade * amp : 0;
  const slices: [number, number][] = [[0, 30], [30, 55], [55, 80], [80, 100]];
  return (
    <div style={{position: 'relative', width: NUM_SIZE * 1.5, height: NUM_SIZE * 1.02, transform: `translateX(${jitter}px) skewX(${on ? jitter * 0.12 : 0}deg)`}}>
      {on && <Numeral text={text} color="#FF2D55" dx={-split} opacity={0.85} blend />}
      {on && <Numeral text={text} color="#22E1FF" dx={split} opacity={0.85} blend />}
      {on
        ? slices.map(([a0, z], i) => (
            <div key={i} style={{position: 'absolute', inset: 0, clipPath: `inset(${a0}% 0 ${100 - z}% 0)`, transform: `translateX(${(noise(f, 5 + i) - 0.5) * 220 * fade * amp}px)`}}>
              <Numeral text={text} color={color} />
            </div>
          ))
        : <Numeral text={text} color={color} />}
    </div>
  );
};

/** Full-frame burst on the glitch: white flash, two black dropout frames, sliced colour bars thrown sideways. */
const GlitchBurst: React.FC<{at: number}> = ({at}) => {
  const f = useDesignFrame();
  const age = f - at;
  if (age < 0 || age > 12) return null;
  const step = Math.floor(age);
  const decay = Math.exp(-age / 6);
  const colours = ['rgba(255,60,90,0.6)', 'rgba(60,220,255,0.55)', 'rgba(255,255,255,0.7)'];
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none'}}>
      {(step === 2 || step === 5) && <div style={{position: 'absolute', inset: 0, background: '#000', opacity: 0.85}} />}
      {Array.from({length: 12}, (_, i) => {
        const r = noise(at + step * 7 + i * 13, 3);
        const r2 = noise(at + step * 3 + i * 5, 4);
        return <div key={i} style={{position: 'absolute', left: 0, right: 0, top: `${r * 100}%`, height: 8 + r2 * 70, background: colours[i % 3], transform: `translateX(${(r2 - 0.5) * 900 * decay}px)`, mixBlendMode: 'screen'}} />;
      })}
      {age < 2 && <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: 0.55}} />}
    </div>
  );
};

/** The main event: the old rank and the new rank, both as huge numerals. The new one arrives through the glitch. */
const RankCard: React.FC = () => {
  const f = useDesignFrame();
  const g = f - b.paycheck;
  const turned = g >= GLITCH_FRAMES / 3;
  const placesLost = Math.abs(city.rankChange);
  const oldIn = ramp(f, b.oldRank, MOTION.slamFrames);
  const oldHit = ramp(f, b.oldRank, MOTION.slamFrames, EASE3.hit);
  const kick = g >= 0 && g < GLITCH_FRAMES / 2 ? 1 : 0;
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18}}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 60}}>
        {/* old rank: slams on "two", takes a glitch hit and dims when the new rank arrives */}
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: (f >= b.oldRank ? oldIn : 0) * (turned ? 0.55 : 1), transform: `scale(${1.25 - 0.25 * oldHit})`}}>
          <div style={{fontFamily: FONT3.label, fontSize: TYPE.name, fontWeight: WEIGHT3.support, letterSpacing: TRACK3.caps, color: ROLE3.ghost, textTransform: 'uppercase', whiteSpace: 'nowrap'}}>video 2: buying power</div>
          {g >= 0 && g < GLITCH_FRAMES / 2 ? (
            <GlitchNumeral text={`#${city.videoTwoBuyingPowerRank}`} color={ROLE3.earn} f={f} g={g} amp={0.6} />
          ) : (
            <div style={{position: 'relative', width: NUM_SIZE * 1.5, height: NUM_SIZE * 1.02}}>
              <Numeral text={`#${city.videoTwoBuyingPowerRank}`} color={ROLE3.earn} />
            </div>
          )}
        </div>
        <div style={{fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: NUM_SIZE * 0.4, color: ROLE3.ghost, opacity: turned ? 1 : 0}}>▶</div>
        {/* new rank: not there until the glitch */}
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: turned || kick ? 1 : 0}}>
          <div style={{fontFamily: FONT3.label, fontSize: TYPE.name, fontWeight: WEIGHT3.support, letterSpacing: TRACK3.caps, color: ROLE3.gap, textTransform: 'uppercase', whiteSpace: 'nowrap'}}>on a paycheck</div>
          <GlitchNumeral text={`#${city.newRankByGap}`} color={ROLE3.gap} f={f} g={g} />
        </div>
      </div>
      <div style={{display: 'flex', gap: 20, height: 64}}>
        <Presence at={b.fourth} dy={10}>
          <span style={{display: 'inline-block', padding: '8px 26px', ...glassStyle3({level: 1, radius: 'pill', accent: ROLE3.gap}), cornerShape: 'round', color: ROLE3.gap, fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, letterSpacing: TRACK3.label, fontSize: TYPE3.label} as React.CSSProperties}>
            {ordinal(city.countdownNumber)} worst of {facts.cityCount}
          </span>
        </Presence>
        <Presence at={b.worst} dy={10}>
          <span style={{display: 'inline-block', padding: '8px 26px', ...glassStyle3({level: 1, radius: 'pill', accent: ROLE3.ghost}), cornerShape: 'round', color: ROLE3.ghost, fontFamily: FONT3.num, fontWeight: WEIGHT3.support, letterSpacing: TRACK3.label, fontSize: TYPE3.label} as React.CSSProperties}>
            ▼ {placesLost} places
          </span>
        </Presence>
      </div>
    </div>
  );
};

// P5-FIX: free width left of the right-aligned OSM credit (Atlanta has no SecondLookPin): strip width - credit - gap = 1190 px. The line measures
// about 1207 px in Satoshi 500 at 28 px, so it does not fit on one line: it wraps to two (CityFrame sourceLines 2), full text, no ellipsis.
const ATLANTA_SOURCE_W = FOOTER_STRIP3.right - FOOTER_STRIP3.left - OSM_CREDIT_W - FOOTER_SLOT_GAP;

const Scene: React.FC = () => (
  <Shot3 frames={ATLANTA_CLIP_FRAMES} enter="whip" exit="none" punchAts={[b.short, b.paycheck]}>
    <CityMapLayer metro={city} zoomAt={cityZoomAt(b.atlanta)} dimAt={b.short - MOTION.enterFrames} />
    <Aberration at={[b.paycheck]} peak={30}>
    <CityFrame
      metro={city}
      at={b.number}
      statAt={{rent: b.atlanta, needed: b.short - MOTION.enterFrames, actual: b.atlanta + MOTION.stagger * 2, gap: b.short}}
      exitAt={b.when}
      source="Sources: Census ACS 2025 (rent), BLS OEWS May 2025 (wages); video 2 rank: BEA price levels"
      sourceMaxWidth={ATLANTA_SOURCE_W}
      sourceLines={2}
      hero={
        <div style={{position: 'absolute', inset: 0}}>
          {/* A */}
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <RankBadge number={city.countdownNumber} at={b.number} dur={Math.max(MOTION.slamFrames, b.atlanta - b.number - MOTION.exitFrames)} />
          </div>
          {/* B */}
          <Presence at={b.atlanta} outAt={b.last} style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <GapBar variant="compact" earned={city.wageYearly} needed={city.neededPay} at={b.atlanta} needAt={b.short - MOTION.enterFrames} gapAt={b.short} />
          </Presence>
          <Presence at={b.twist} outAt={b.freedom} dy={8} style={{position: 'absolute', left: 0, top: 0, padding: '6px 22px', ...glassStyle3({level: 1, radius: 'pill', accent: ROLE3.need}), cornerShape: 'round', fontFamily: FONT3.label, fontSize: TYPE3.labelMin, fontWeight: WEIGHT3.support, letterSpacing: TRACK3.label, color: ROLE3.need} as React.CSSProperties}>
            the twist
          </Presence>
          {/* C */}
          <Presence at={b.video} outAt={b.freedom} dy={14} style={{position: 'absolute', inset: 0}}>
            <RankCard />
          </Presence>
          {/* D */}
          <Presence at={b.freedom} outAt={b.when} dy={10} style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <FreedomCalendar variant="full" width={CAL_W} freedomDay={city.freedomDay} at={b.freedom} endAt={b.freedom} flagAt={b.june} />
          </Presence>
        </div>
      }
    />
    </Aberration>
    <CityMapCredit zoomAt={b.atlanta} />
    <GlitchBurst at={b.paycheck} />
    <CountdownRail
      current={city.countdownNumber}
      prev={city.countdownNumber + 1}
      at={b.number}
      exitAt={b.when}
      style={{position: 'absolute', right: 1920 - SAFE.right, top: CITY_FRAME.heroTop - 60}}
    />
  </Shot3>
);

/** E: drawn OUTSIDE Shot3 (no camera drift) so the held frame equals Part 6's first frame exactly (Order.tsx). */
const SceneWithList: React.FC = () => (
  <>
    <Scene />
    <OldOrderList at={b.show} span={b.list - b.show} />
  </>
);

export const Atlanta: React.FC = () => {
  const clipReal = localEndReal(ID) - localStartReal(ID);
  const holdReal = Math.round(toReal(ATLANTA_HOLD_FROM));
  const frozen = ATLANTA_HOLD_FRAMES > 0 && holdReal < clipReal;
  return (
    <Sequence from={localStartReal(ID)} durationInFrames={clipReal}>
      <Sequence from={0} durationInFrames={frozen ? holdReal : clipReal}>
        <SceneWithList />
      </Sequence>
      {frozen && (
        <Sequence from={holdReal} durationInFrames={clipReal - holdReal}>
          <HoldFrame frame={holdReal}>
            <SceneWithList />
          </HoldFrame>
        </Sequence>
      )}
    </Sequence>
  );
};

/* SFX cues: design frames from the START OF THE PART (localStart + beat). */
const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.5, hero = false) => out.push({sfx, at: o + at, gain, hero});
add('whoosh_m', b.number, 0.45);
add('hit_med', b.number, 0.55); // rank slam
add('pop', b.atlanta, 0.3);
add('chip_0', b.atlanta + MOTION.enterFrames, 0.35);
add('hit_big', b.short, 0.65, true);
add('chip_1', b.twist, 0.4);
add('pop', b.video, 0.3);
add('tick_0', b.oldRank, 0.3);
add('glitch', b.paycheck, 0.55, true); // the twist lands
add('chip_0', b.fourth, 0.4);
add('pop', b.worst, 0.3);
add('chip_1', b.freedom, 0.4);
add('tick_2', b.june, 0.3);
for (let i = 0; i < OLD_ORDER.length; i++) add(`tick_${i % 3}` as SfxName, oldOrderAt(i, b.show, b.list - b.show), 0.18);
export const atlantaCues: Cue[] = out.sort((a, c) => a.at - c.at);
