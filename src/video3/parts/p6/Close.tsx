/**
 * Clip v3_23: "A city can be cheap on paper and still hard on a paycheck. You need both numbers."
 * The final image: a large SPLIT SCREEN, two halves of the frame (the halves wipe in over Flip's final order in the first WIPE frames), the two numbers side by side for the city that fell furthest (facts.biggestRankFall, Atlanta): its price level
 * (priceLevel, BEA all-items, US average = 100) and its typical pay (wageYearly, with neededPay and shortBy). Every figure from data.ts.
 * Beats (cue() on v3_23): cheap -> left card "Cheap on paper" (price level counts up); hard -> right card "Hard on a paycheck"
 * (pay counts up, then the shortfall chip); need -> "+" between the cards and the line "You need both numbers."; both -> both cards lit.
 * The scene HOLDS (Freeze) once the last motion has finished, for the rest of the clip (CLOSE_HOLD_FROM / CLOSE_HOLD_FRAMES), then Part 7 cuts in.
 * iOS look (step 10): each half carries one glass card (squircle, role-colour ring) that enters on the spring; the join "+" is a glass circle, the closing line and the
 * shortfall chip are glass; every ramp is EASE3 (count = EASE3.count over the same countFrames). No start, end or hold frame moved.
 * No camera drift. Not rendered; card sizes and positions are estimates.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {HoldFrame} from '../../components/HoldFrame';
import {Cue, SfxName} from '../../../audio/cues';
import {toReal, useDesignFrame} from '../../../clock';
import {byName, facts, round0, round1} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {EASE3, FONT3, MOTION, NUM3, ROLE3, SAFE, TRACK3, TYPE, TYPE3, WEIGHT3, glassStyle3, usd} from '../../system3';
import {Presence, ramp} from './ios6';

const ID = 'v3_23';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const closeBeats = {
  cheap: w('cheap'),
  paper: w('paper'),
  hard: w('hard'),
  paycheck: w('paycheck'),
  need: w('need'),
  both: w('both'),
  numbers: w('numbers'),
} as const;
const b = closeBeats;

export const CLOSE_CLIP_FRAMES = localEnd(ID) - localStart(ID);
export const CLOSE_HOLD_FROM = Math.min(CLOSE_CLIP_FRAMES, Math.ceil(b.both + MOTION.enterFrames));
export const CLOSE_HOLD_FRAMES = CLOSE_CLIP_FRAMES - CLOSE_HOLD_FROM;

const city = byName[facts.biggestRankFall];
const PRICE_COLOR = '#7DD3FC';
const US_AVERAGE_LEVEL = 100; // the BEA index base: the price level of the US average
const WIPE = 14; // design frames the two halves take to cover Flip's final order
const DIV = 8; // divider width, px
const HALF = (1920 - DIV) / 2;

const count = (f: number, at: number) => ramp(f, at, MOTION.countFrames, EASE3.count);
const PILL: React.CSSProperties = {borderRadius: 999, ...({cornerShape: 'round'} as React.CSSProperties)}; // squircle on a full-round end draws a squarish shape
const hex2 = (n: number) => Math.round(n).toString(16).padStart(2, '0');

/** The glass card inside a half: enters at `at` on the spring. Its slots are kept (opacity 0) so it never changes size. */
const Card: React.FC<{at: number; accent: string; children: React.ReactNode}> = ({at, accent, children}) => (
  <Presence at={at} dy={24} scaleFrom={0.97}>
    <div style={{...glassStyle3({level: 2, radius: 'lg', accent}), padding: '40px 56px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, textAlign: 'center'}}>{children}</div>
  </Presence>
);

/** One half of the split: fills its side of the frame from top to bottom. `side` -1 = left, 1 = right. */
const Half: React.FC<{side: -1 | 1; color: string; wipe: number; lit: number; children: React.ReactNode}> = ({side, color, wipe, lit, children}) => (
  <div
    style={{
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: side === -1 ? 0 : HALF + DIV,
      width: HALF,
      transform: `translateX(${side * (1 - wipe) * HALF}px)`,
      background: `linear-gradient(180deg, ${color}${hex2(31 + 15 * lit)} 0%, rgba(6,10,20,0.97) 70%), rgb(6,10,20)`,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 18,
      textAlign: 'center',
    }}
  >
    {children}
  </div>
);

const Scene: React.FC = () => {
  const f = useDesignFrame();
  const wipe = ramp(f, 0, WIPE);
  const lit = ramp(f, b.both, MOTION.enterFrames);
  const big = (color: string, size: number): React.CSSProperties => ({...NUM3, fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, letterSpacing: `${TRACK3.hero}em`, fontSize: size, lineHeight: 1, color, whiteSpace: 'nowrap'});
  const head = (color: string): React.CSSProperties => ({fontFamily: FONT3.num, fontSize: TYPE.title - 20, fontWeight: WEIGHT3.hero, letterSpacing: `${TRACK3.support}em`, color, lineHeight: 1.05});
  const small: React.CSSProperties = {fontFamily: FONT3.label, fontSize: TYPE3.label, fontWeight: WEIGHT3.label, letterSpacing: `${TRACK3.label}em`, color: ROLE3.ghost};
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Half side={-1} color={PRICE_COLOR} wipe={wipe} lit={lit}>
        <Card at={b.cheap} accent={PRICE_COLOR}>
          <div style={head(PRICE_COLOR)}>Cheap on paper</div>
          <div style={small}>price level</div>
          <div style={big(PRICE_COLOR, TYPE.hero)}>{round1(city.priceLevel * count(f, b.cheap)).toFixed(1)}</div>
          <Presence at={b.paper} dy={10} keep>
            <div style={small}>US average = {US_AVERAGE_LEVEL}</div>
          </Presence>
        </Card>
      </Half>

      <Half side={1} color={ROLE3.earn} wipe={wipe} lit={lit}>
        <Card at={b.hard} accent={ROLE3.earn}>
          <div style={head(ROLE3.earn)}>Hard on a paycheck</div>
          <div style={small}>typical pay</div>
          <div style={big(ROLE3.earn, TYPE.number + 36)}>{usd(round0(city.wageYearly * count(f, b.hard)))}</div>
          <Presence at={b.paycheck} dy={10} keep>
            <div style={{display: 'flex', gap: 22, alignItems: 'center'}}>
              <span style={{...small, ...NUM3, color: ROLE3.need}}>needs {usd(city.neededPay)}</span>
              <span style={{...glassStyle3({level: 1, accent: ROLE3.gap}), ...PILL, display: 'inline-block', padding: '6px 26px', color: ROLE3.gap, ...NUM3, fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE3.label}}>{usd(city.shortBy)} short</span>
            </div>
          </Presence>
        </Card>
      </Half>

      <div style={{position: 'absolute', top: 0, bottom: 0, left: HALF, width: DIV, background: 'rgba(255,255,255,0.22)', opacity: wipe}} />
      <Presence at={b.need} dy={0} scaleFrom={0.85} style={{...glassStyle3({level: 2, accent: '#E8EEF7'}), ...PILL, position: 'absolute', left: 960 - 64, top: 540 - 64, width: 128, height: 128, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE.stat, color: '#E8EEF7', zIndex: 5}}>
        +
      </Presence>

      <Presence at={b.cheap} dy={10} style={{position: 'absolute', left: 0, right: 0, top: SAFE.top + 16, textAlign: 'center', fontFamily: FONT3.label, fontSize: TYPE.name, fontWeight: WEIGHT3.support, letterSpacing: `${TRACK3.caps}em`, color: '#E8EEF7', textTransform: 'uppercase', zIndex: 5}}>
        {city.name}
      </Presence>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: SAFE.top + 6, display: 'flex', justifyContent: 'center', zIndex: 5}}>
        <Presence at={b.need} dy={14} scaleFrom={0.97} style={{...glassStyle3({level: 2, radius: 'lg'}), padding: '18px 56px', textAlign: 'center', fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, letterSpacing: `${TRACK3.support}em`, fontSize: TYPE.title, color: '#E8EEF7'}}>
          You need both numbers.
        </Presence>
      </div>
    </div>
  );
};

/**
 * Two sibling Sequences (not nested): Remotion's Freeze sets the frame relative to the NEAREST Sequence only, so a Freeze nested under the
 * clip Sequence froze at the wrong frame. This component must sit directly in a Sequence that starts at 0 (Part6 does).
 */
export const Close: React.FC = () => {
  const start = localStartReal(ID);
  const clipReal = localEndReal(ID) - start;
  const holdReal = Math.round(toReal(CLOSE_HOLD_FROM));
  const frozen = CLOSE_HOLD_FRAMES > 0 && holdReal < clipReal;
  return (
    <>
      <Sequence from={start} durationInFrames={frozen ? holdReal : clipReal}>
        <Scene />
      </Sequence>
      {frozen && (
        <Sequence from={start + holdReal} durationInFrames={clipReal - holdReal}>
          <HoldFrame frame={holdReal}>
            <Scene />
          </HoldFrame>
        </Sequence>
      )}
    </>
  );
};

/* SFX cues: design frames from the START OF THE PART (localStart + beat). */
const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.4, hero = false) => out.push({sfx, at: o + at, gain, hero});
add('pop', b.cheap, 0.35);
add('tick_0', b.cheap, 0.25);
add('pop', b.hard, 0.35);
add('tick_1', b.hard, 0.25);
add('chip_1', b.paycheck, 0.4);
add('chip_0', b.need, 0.4);
add('hit_big', b.both, 0.6, true); // both numbers together: the closing image
export const closeCues: Cue[] = out.sort((a, c) => a.at - c.at);
