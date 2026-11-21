/**
 * Clip v3_23: "A city can be cheap on paper and still hard on a paycheck. You need both numbers."
 * The final image: a large SPLIT SCREEN, two halves of the frame (the halves wipe in over Flip's final order in the first WIPE frames), the two numbers side by side for the city that fell furthest (facts.biggestRankFall, Atlanta): its price level
 * (priceLevel, BEA all-items, US average = 100) and its typical pay (wageYearly, with neededPay and shortBy). Every figure from data.ts.
 * Beats (cue() on v3_23): cheap -> left card "Cheap on paper" (price level counts up); hard -> right card "Hard on a paycheck"
 * (pay counts up, then the shortfall chip); need -> "+" between the cards and the line "You need both numbers."; both -> both cards lit.
 * The scene HOLDS (Freeze) once the last motion has finished, for the rest of the clip (CLOSE_HOLD_FROM / CLOSE_HOLD_FRAMES), then Part 7 cuts in.
 * No camera drift. Not rendered; card sizes and positions are estimates.
 */
import React from 'react';
import {Easing, interpolate, Sequence} from 'remotion';
import {HoldFrame} from '../../components/HoldFrame';
import {Cue, SfxName} from '../../../audio/cues';
import {toReal, useDesignFrame} from '../../../clock';
import {byName, facts, round0, round1} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {FONT, MOTION, ROLE3, SAFE, TYPE, usd} from '../../system3';
import {Presence, ramp} from '../p4/presence';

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

const count = (f: number, at: number) =>
  interpolate(f, [at, at + MOTION.countFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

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
      background: `linear-gradient(180deg, ${color}${lit > 0.01 ? '2E' : '1F'} 0%, rgba(6,10,20,0.97) 70%), rgb(6,10,20)`,
      boxShadow: lit > 0.01 ? `inset 0 0 ${160 * lit}px ${color}33` : undefined,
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
  const big = (color: string, size: number): React.CSSProperties => ({fontFamily: FONT.num, fontWeight: 800, fontSize: size, lineHeight: 1, color, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'});
  const head = (color: string): React.CSSProperties => ({fontFamily: FONT.text, fontSize: TYPE.title - 20, fontWeight: 800, color, lineHeight: 1.05});
  const small: React.CSSProperties = {fontFamily: FONT.text, fontSize: TYPE.label, fontWeight: 600, color: ROLE3.ghost};
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Half side={-1} color={PRICE_COLOR} wipe={wipe} lit={lit}>
        <Presence at={b.cheap} dy={14}>
          <div style={head(PRICE_COLOR)}>Cheap on paper</div>
        </Presence>
        <Presence at={b.cheap} dy={14}>
          <div style={small}>price level</div>
        </Presence>
        <div style={{...big(PRICE_COLOR, TYPE.hero), opacity: ramp(f, b.cheap, 6)}}>{round1(city.priceLevel * count(f, b.cheap)).toFixed(1)}</div>
        <Presence at={b.paper} dy={10}>
          <div style={small}>US average = {US_AVERAGE_LEVEL}</div>
        </Presence>
      </Half>

      <Half side={1} color={ROLE3.earn} wipe={wipe} lit={lit}>
        <Presence at={b.hard} dy={14}>
          <div style={head(ROLE3.earn)}>Hard on a paycheck</div>
        </Presence>
        <Presence at={b.hard} dy={14}>
          <div style={small}>typical pay</div>
        </Presence>
        <div style={{...big(ROLE3.earn, TYPE.number + 36), opacity: ramp(f, b.hard, 6)}}>{usd(round0(city.wageYearly * count(f, b.hard)))}</div>
        <Presence at={b.paycheck} dy={10}>
          <div style={{display: 'flex', gap: 22, alignItems: 'center'}}>
            <span style={{...small, color: ROLE3.need}}>needs {usd(city.neededPay)}</span>
            <span style={{display: 'inline-block', padding: '6px 26px', borderRadius: 999, border: `3px solid ${ROLE3.gap}`, background: `${ROLE3.gap}26`, color: ROLE3.gap, fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.label}}>{usd(city.shortBy)} short</span>
          </div>
        </Presence>
      </Half>

      <div style={{position: 'absolute', top: 0, bottom: 0, left: HALF, width: DIV, background: 'rgba(255,255,255,0.22)', opacity: wipe}} />
      <Presence at={b.need} dy={0} style={{position: 'absolute', left: 960 - 64, top: 540 - 64, width: 128, height: 128, borderRadius: 64, background: '#0B1426', border: '4px solid #E8EEF7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.stat, color: '#E8EEF7', zIndex: 5}}>
        +
      </Presence>

      <Presence at={b.cheap} dy={10} style={{position: 'absolute', left: 0, right: 0, top: SAFE.top + 16, textAlign: 'center', fontFamily: FONT.text, fontSize: TYPE.name, fontWeight: 700, letterSpacing: 4, color: '#E8EEF7', textTransform: 'uppercase', zIndex: 5}}>
        {city.name}
      </Presence>
      <Presence at={b.need} dy={14} style={{position: 'absolute', left: 0, right: 0, bottom: SAFE.top + 6, textAlign: 'center', fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.title, color: '#E8EEF7', zIndex: 5}}>
        You need both numbers.
      </Presence>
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
