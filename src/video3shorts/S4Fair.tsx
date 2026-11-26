/**
 * Video 3 Short 4, "is this fair?": native 1080x1920 redesign of the long video's fairness beat (clips v3_12, v3_13, v3_16, v3_17,
 * long-video chapter "Four ways to fix it", 2:59), cut to about 37.6 s of voice plus the 2.5 s end card. Composition id Video3-Short4.
 *
 *   0 to 1.9 s    full-frame glitch cut "WAIT. IS THIS FAIR?", then a hard cut to the Miami bars (one wage against a whole home's rent),
 *                 the -$37,400 gap, one earner / two earners, then the four ways
 *   10 to 19.8 s  the burden stat: 9 of 10 cities (more than half of renters over 30%), then Miami as a 10 x 10 grid of people, 67 red
 *   20 to 33 s    the roommate flip: one tall bar splits in two halves, the needed line drops, the wage bar overtakes it, the red gap
 *                 flips to green, ten dots flip, then Chicago +$22,320 and Miami +$5,620 as two big stacked numbers
 *   33 to 37.6 s  "Rent alone: none clear it. Split it: all do." and the open loop (ways 2 and 3)
 *   last 2.5 s    end card, "Full video, 2:59"
 *
 * Rules: docs/video3-shorts-rules.md. Every figure comes from src/video3/data.ts, every beat from s4Timing.ts (cut.fLocal on the word
 * the recogniser heard), nothing is scaled from a 1920x1080 scene. Text and graphics sit inside x 60..1020, y 220..1500 (captions
 * y 1296..1444, source line y 1456..1492). Nothing has been rendered: how it looks is unchecked.
 */
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {Background} from '../components/Background';
import {Grade} from '../components/Grade';
import {C, F, tabular} from '../theme';
import {toReal, useDesignFrame} from '../clock';
import {exitIn, glide, ramp, slam, tween} from '../motion';
import type {Cue, SfxName} from '../audio/cues';
import {ROLE3, usd, xFor} from '../video3/system3';
import {
  A2_START, A_EXIT, B2_START, B_EXIT, B_START, C2_START, C_EXIT, C_START, D_START, EXIT, GLITCH_END, LONG_STAMP,
  S4_CUT as cut, S4_FRAMES, S4_VOICE_FRAMES, T, chicago, miami,
} from './s4Timing';
import {ShortMusic, ShortSfx, ShortVoice, voiceEnv} from './shortAudio';
import {Captions3} from './Captions3';
import {S4_TOKENS} from './s4Tokens';
import {END3_FRAMES, EndCard3, endCardCues} from './EndCard3';

export {S4_CUT, S4_VOICE_FRAMES, S4_FRAMES} from './s4Timing';

// ------------------------------------------------------------------------------------------------------------------
// layout (px, 1080x1920; safe x 60..1020, y 220..1500)
// ------------------------------------------------------------------------------------------------------------------
const X0 = 60, W0 = 960;
const SOURCE = 'Census ACS 2025 · BLS OEWS May 2025 · our calculation';
const MINUS = '\u2212';

const pulse = (f: number, t: number, len = 10) => (f >= t ? Math.max(0, 1 - (f - t) / len) : 0);
const abs = (style: React.CSSProperties): React.CSSProperties => ({position: 'absolute', ...style});
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** deterministic noise 0..1 (a pure function of the seed, safe for parallel rendering) */
const rnd = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
/** how far a scene has left: 0 = present, 1 = gone (opacity and lift), over EXIT frames from `at` */
const leave = (f: number, at: number) => tween(f, at, EXIT, exitIn);

/** a small person: head and shoulders, drawn with two divs (size = width in px) */
const Person: React.FC<{size: number; color: string; outline?: boolean; style?: React.CSSProperties}> = ({size, color, outline, style}) => {
  const head = size * 0.42, bodyH = size * 0.5;
  const fill = outline ? {background: 'transparent', border: `${Math.max(2, size * 0.07)}px dashed ${color}`, boxSizing: 'border-box' as const} : {background: color};
  return (
    <div style={{position: 'relative', width: size, height: head + bodyH + size * 0.06, ...style}}>
      <div style={{position: 'absolute', left: (size - head) / 2, top: 0, width: head, height: head, borderRadius: head / 2, ...fill}} />
      <div style={{position: 'absolute', left: size * 0.1, top: head + size * 0.06, width: size * 0.8, height: bodyH, borderRadius: `${size * 0.4}px ${size * 0.4}px ${size * 0.08}px ${size * 0.08}px`, ...fill}} />
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// scene A1: 0 to 1.9 s, full-frame glitch cut "WAIT. IS THIS FAIR?"
// ------------------------------------------------------------------------------------------------------------------
const GLITCH_LINES = [
  {text: 'WAIT.', size: 260, top: 330, at: T.wait},
  {text: 'IS THIS', size: 190, top: 620, at: T.is},
  {text: 'FAIR?', size: 260, top: 850, at: T.fair},
] as const;
const BANDS = 8, BAND_TOP = 300, BAND_H = 115; // the stack is sliced in 8 horizontal bands that shift sideways

const GlitchOpen: React.FC = () => {
  const f = useDesignFrame();
  if (f > GLITCH_END + 0.5) return null;
  const seed = Math.floor(f);
  const cutUp = ramp(f, GLITCH_END - 8, GLITCH_END); // heavy glitch just before the hard cut
  const g = clamp01(0.32 + 0.5 * (pulse(f, T.wait, 7) + pulse(f, T.is, 7) + pulse(f, T.fair, 9)) + 0.9 * cutUp);
  const enter = ramp(f, 0, 2);
  const stack = (color: (i: number) => string) => (
    <>
      {GLITCH_LINES.map((l, i) => (
        <div key={l.text} style={abs({left: X0, width: W0, top: l.top, textAlign: 'center', fontFamily: F.display, fontWeight: 700, fontSize: l.size, lineHeight: 1, whiteSpace: 'nowrap', letterSpacing: '0.02em', color: color(i)})}>{l.text}</div>
      ))}
    </>
  );
  const spoken = (i: number) => (f >= GLITCH_LINES[i].at ? '#FFFFFF' : ROLE3.gap);
  const flash = f >= GLITCH_END - 4 && seed % 2 === 0 ? 0.5 : 0;
  return (
    <div style={abs({inset: 0, opacity: enter})}>
      <div style={abs({inset: 0, background: ROLE3.gap, opacity: 0.1 * g * rnd(seed * 3.1)})} />
      {/* colour split: red left, mint right, under the main text */}
      <div style={abs({inset: 0, transform: `translateX(${-(5 + 14 * g)}px)`, opacity: 0.8})}>{stack(() => ROLE3.gap)}</div>
      <div style={abs({inset: 0, transform: `translateX(${5 + 14 * g}px)`, mixBlendMode: 'screen', opacity: 0.8})}>{stack(() => C.mint)}</div>
      {/* the main text in 8 bands, each shifted sideways by the noise of this frame */}
      {Array.from({length: BANDS}).map((_, k) => {
        const y0 = BAND_TOP + k * BAND_H;
        const dx = (rnd(seed * 7 + k) - 0.5) * 2 * 30 * g * (rnd(seed * 5 + k * 3) > 0.35 ? 1 : 0.2);
        const dy = (rnd(seed * 11 + k) - 0.5) * 8 * g;
        return (
          <div key={k} style={abs({inset: 0, clipPath: `inset(${y0}px 0 ${1920 - (y0 + BAND_H)}px 0)`, transform: `translate(${dx}px, ${dy}px)`})}>{stack(spoken)}</div>
        );
      })}
      <div style={abs({inset: 0, background: 'repeating-linear-gradient(0deg, rgba(2,6,14,0.22) 0px, rgba(2,6,14,0.22) 2px, transparent 2px, transparent 6px)', opacity: 0.6})} />
      <div style={abs({inset: 0, background: '#FFFFFF', opacity: flash})} />
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// scene A2: Miami bars, one wage against a whole home's rent (hard cut in at GLITCH_END, out at "So")
// ------------------------------------------------------------------------------------------------------------------
const BAR_H = 110;
const SHORT_ALPHA = 0.35;
const BarsA: React.FC = () => {
  const f = useDesignFrame();
  if (f < GLITCH_END - 0.5 || f > A2_START + EXIT + 1) return null;
  const out = leave(f, A2_START);
  const jolt = 1 - ramp(f, GLITCH_END, GLITCH_END + 8); // the cut arrives with a decaying sideways shake
  const dx = (rnd(Math.floor(f) * 13) - 0.5) * 60 * jolt;
  const needed = miami.neededPay, earned = miami.wageYearly;
  const earnedW = xFor(earned, needed, W0);
  const grow = (at: number, dur = 14) => tween(f, at, dur, glide);
  const heroP = tween(f, T.overstate, 12, slam);
  const row = (top: number, name: string, value: string, color: string, at: number, icon?: React.ReactNode) => (
    <div style={abs({left: X0, top, width: W0, height: 64, display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: tween(f, at, 8)})}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, fontFamily: F.body, fontWeight: 700, fontSize: 44, color: C.muted, letterSpacing: '0.06em'}}>{icon}{name}</div>
      <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 64, color, ...tabular}}>{value}</div>
    </div>
  );
  return (
    <div style={abs({inset: 0, opacity: (1 - out) * ramp(f, GLITCH_END - 0.5, GLITCH_END + 1.5), transform: `translate(${dx}px, ${-70 * out}px)`})}>
      <div style={abs({left: X0, top: 226, width: W0, textAlign: 'center'})}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 130, lineHeight: 1, color: C.text}}>MIAMI</div>
        <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 44, lineHeight: 1, color: C.muted, marginTop: 14}}>typical worker, per year</div>
      </div>
      {/* one wage */}
      {row(470, 'ONE WAGE', usd(earned), ROLE3.earn, T.one - 4, <Person size={52} color={ROLE3.earn} />)}
      <div style={abs({left: X0, top: 548, width: earnedW * grow(T.wage), height: BAR_H, borderRadius: 14, background: ROLE3.earn, transform: `scale(${1 + 0.02 * pulse(f, T.wage, 10)})`, transformOrigin: '0% 50%'})} />
      {/* the rent of a whole home: the pay needed to keep rent under 30% */}
      {row(700, 'PAY NEEDED', usd(needed), ROLE3.need, T.rent - 4)}
      <div style={abs({left: X0, top: 778, width: W0 * grow(T.rent, 16), height: BAR_H, borderRadius: 14, background: ROLE3.need, opacity: 0.95, transform: `scale(${1 + 0.02 * pulse(f, T.against, 10)})`, transformOrigin: '0% 50%'})} />
      <div style={abs({left: X0 + 26, top: 778, height: BAR_H, display: 'flex', alignItems: 'center', opacity: tween(f, T.whole, 8), transform: `translateX(${(1 - tween(f, T.whole, 12, glide)) * -30}px)`})}>
        <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 48, color: C.navy3, letterSpacing: '0.08em'}}>WHOLE HOME RENT</div>
      </div>
      {/* the gap: the end of the wage bar to the needed line */}
      <div style={abs({left: X0 + earnedW, top: 548, width: (W0 - earnedW) * tween(f, T.overstate, 10, glide), height: BAR_H, background: ROLE3.gap, opacity: SHORT_ALPHA, borderRadius: '0 14px 14px 0'})} />
      <div style={abs({left: X0 + W0 - 6, top: 548, width: 6, height: BAR_H, background: ROLE3.need, opacity: tween(f, T.rent, 6)})} />
      <div style={abs({left: X0, top: 920, width: W0, textAlign: 'center', opacity: tween(f, T.overstate, 3, glide), transform: `translateY(${(1 - heroP) * -40}px) scale(${1 + (1 - heroP) * 0.12 + 0.05 * pulse(f, T.problem, 10)})`})}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 168, lineHeight: 1, color: ROLE3.gap, whiteSpace: 'nowrap', textShadow: `0 0 ${(24 + 26 * pulse(f, T.overstate, 18)).toFixed(1)}px ${ROLE3.gap}77`, ...tabular}}>{MINUS}{usd(miami.shortBy)}</div>
      </div>
      {/* one earner, then two */}
      <div style={abs({left: X0, top: 1120, width: W0, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, opacity: tween(f, T.problem, 8)})}>
        <Person size={72} color={ROLE3.earn} />
        <div style={{opacity: tween(f, T.two - 4, 8), transform: `scale(${1 + 0.18 * pulse(f, T.earners, 10)})`}}>
          <Person size={72} color={C.text} outline />
        </div>
        <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 48, color: C.text, marginLeft: 8}}>
          {f >= T.two - 4 ? '2 earners?' : '1 earner'}
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// scene A3: "So let's look at it four other ways": four chips
// ------------------------------------------------------------------------------------------------------------------
const WAYS = [
  {n: 1, text: 'Ask the renters', at: T.look, here: true},
  {n: 2, text: 'Renter household income', at: T.at, here: false},
  {n: 3, text: 'Rent a smaller place', at: T.it, here: false},
  {n: 4, text: 'Split the rent', at: T.four, here: true},
] as const;
const FourWays: React.FC = () => {
  const f = useDesignFrame();
  if (f < A2_START - 1 || f > A_EXIT + EXIT + 1) return null;
  const out = leave(f, A_EXIT);
  const enter = tween(f, A2_START, 12, glide);
  return (
    <div style={abs({inset: 0, opacity: 1 - out, transform: `translateY(${-70 * out}px)`})}>
      <div style={abs({left: X0, top: 226, width: W0, textAlign: 'center', opacity: enter, transform: `translateY(${(1 - enter) * 40}px)`})}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 130, lineHeight: 1, color: C.text}}>4 other ways</div>
        <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 44, lineHeight: 1, color: C.muted, marginTop: 14}}>to look at the same rent</div>
      </div>
      {WAYS.map((w, i) => {
        const p = tween(f, w.at, 12, slam);
        return (
          <div key={w.n} style={abs({left: X0, top: 470 + i * 178, width: W0, height: 142, borderRadius: 28, boxSizing: 'border-box', background: w.here ? 'rgba(61,240,168,0.10)' : 'rgba(255,255,255,0.06)', border: w.here ? `3px solid ${C.mint}` : '1.5px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', gap: 26, padding: '0 32px', opacity: p * (w.here ? 1 : 0.55), transform: `translateX(${(1 - p) * 60}px)`})}>
            <div style={{width: 82, height: 82, borderRadius: 41, flex: 'none', background: w.here ? C.mint : 'rgba(255,255,255,0.18)', color: C.navy3, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontWeight: 700, fontSize: 56}}>{w.n}</div>
            <div style={{flex: 1, fontFamily: F.body, fontWeight: 700, fontSize: 52, color: C.text, whiteSpace: 'nowrap'}}>{w.text}</div>
            {w.here && <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 40, color: C.mint, letterSpacing: '0.06em'}}>NEXT</div>}
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// scene B: the burden stat. B1 = 9 of 10 cities, more than half of renters over 30%; B2 = Miami, 67 of 100 people
// ------------------------------------------------------------------------------------------------------------------
const GRID = {top: 650, colW: 96, rowH: 54, person: 44};
const BURDEN_PCT = Math.round(miami.shareRentersOver30); // 67
const SceneB: React.FC = () => {
  const f = useDesignFrame();
  if (f < B_START - 1 || f > B_EXIT + EXIT + 1) return null;
  const out = leave(f, B_EXIT);
  const out1 = leave(f, B2_START);
  const in2 = tween(f, B2_START, 12, glide);
  // B1
  const dotsAt = (i: number) => T.nine + (i * (T.cities - T.nine)) / 8;
  const focus = 1 - 0.55 * ramp(f, T.thirty - 4, T.thirty + 4);
  const barX = X0 + W0 * 0.3;
  const rentFill = ramp(f, T.thirty, T.percent1 + 4, glide);
  const over = ramp(f, T.rentB - 4, T.rentB + 8, glide);
  // B2
  const fillA = T.sixty - 2, fillB = T.percent2 + 4;
  const fillP = ramp(f, fillA, fillB);
  const n = Math.round(BURDEN_PCT * fillP);
  return (
    <div style={abs({inset: 0, opacity: 1 - out, transform: `translateY(${-70 * out}px)`})}>
      {f < B2_START + EXIT + 2 && (
        <div style={abs({inset: 0, opacity: 1 - out1, transform: `translateY(${-60 * out1}px)`})}>
          <div style={abs({left: X0, top: 226, width: W0, textAlign: 'center', opacity: tween(f, B_START, 8) * focus})}>
            <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 200, lineHeight: 1, color: ROLE3.gap, transform: `scale(${1 + 0.06 * pulse(f, T.nine, 10)})`, ...tabular}}>9 of 10</div>
            <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 64, lineHeight: 1, color: C.text, marginTop: 6}}>cities</div>
          </div>
          {Array.from({length: 10}).map((_, i) => {
            const lit = i < 9;
            const p = tween(f, lit ? dotsAt(i) : T.cities, 8, slam);
            return <div key={i} style={abs({left: X0 + (i * (W0 - 44)) / 9, top: 530, width: 44, height: 44, borderRadius: 22, boxSizing: 'border-box', background: lit ? ROLE3.gap : 'transparent', border: lit ? 'none' : `4px solid ${C.muted}`, opacity: p * focus, transform: `scale(${0.3 + 0.7 * p})`})} />;
          })}
          <div style={abs({left: X0, top: 610, width: W0, textAlign: 'center', opacity: tween(f, T.half - 6, 8) * focus, transform: `translateY(${(1 - tween(f, T.half - 6, 12, glide)) * 30}px)`})}>
            <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 92, lineHeight: 1, color: C.text}}>More than half</div>
            <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 56, lineHeight: 1, color: C.muted, marginTop: 12, opacity: tween(f, T.renters - 4, 8)}}>of all renters</div>
          </div>
          <div style={abs({left: X0, top: 820, width: W0, textAlign: 'center', opacity: tween(f, T.thirty - 2, 6), transform: `scale(${1 + (1 - tween(f, T.thirty - 2, 12, slam)) * 0.12})`})}>
            <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 210, lineHeight: 1, color: ROLE3.gap, textShadow: `0 0 30px ${ROLE3.gap}66`, ...tabular}}>30%+</div>
          </div>
          <div style={abs({left: X0, top: 1050, width: W0, textAlign: 'center', opacity: tween(f, T.income - 4, 8), fontFamily: F.body, fontWeight: 700, fontSize: 56, lineHeight: 1, color: C.text})}>of income goes to rent</div>
          {/* income bar: the 30% line, the rent block runs past it */}
          <div style={abs({left: X0, top: 1140, width: W0, height: 80, borderRadius: 14, background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.2)', boxSizing: 'border-box', overflow: 'hidden', opacity: tween(f, T.percent1 - 8, 8)})}>
            <div style={abs({left: 0, top: 0, height: '100%', width: W0 * 0.3 * rentFill, background: ROLE3.gap})} />
            <div style={abs({left: W0 * 0.3, top: 0, height: '100%', width: W0 * 0.14 * over, background: ROLE3.gap, opacity: 0.55})} />
          </div>
          <div style={abs({left: barX - 3, top: 1124, width: 6, height: 112, background: ROLE3.need, opacity: tween(f, T.percent1 - 8, 8)})} />
          <div style={abs({left: X0 + W0 * 0.3 + 18, top: 1140, height: 80, display: 'flex', alignItems: 'center', opacity: tween(f, T.percent1 - 4, 8)})}>
            <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 40, color: C.text, letterSpacing: '0.08em'}}>{`30% LINE`}</div>
          </div>
          <div style={abs({left: X0 + 22, top: 1140, height: 80, display: 'flex', alignItems: 'center', opacity: tween(f, T.rentB - 4, 8)})}>
            <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 40, color: '#FFFFFF', letterSpacing: '0.1em'}}>RENT</div>
          </div>
        </div>
      )}
      {f >= B2_START - 1 && (
        <div style={abs({inset: 0, opacity: in2, transform: `translateY(${(1 - in2) * 50}px)`})}>
          <div style={abs({left: X0, top: 226, width: W0, textAlign: 'center'})}>
            <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 110, lineHeight: 1, color: C.text, transform: `scale(${1 + 0.1 * pulse(f, T.miamiB, 10)})`}}>MIAMI</div>
          </div>
          <div style={abs({left: X0, top: 346, width: W0, textAlign: 'center'})}>
            <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 210, lineHeight: 1, color: ROLE3.gap, textShadow: `0 0 ${(24 + 26 * pulse(f, T.percent2, 18)).toFixed(1)}px ${ROLE3.gap}77`, transform: `scale(${1 + 0.05 * pulse(f, T.sixty, 8) + 0.05 * pulse(f, T.seven, 8) + 0.08 * pulse(f, T.percent2, 12)})`, ...tabular}}>{n}%</div>
          </div>
          <div style={abs({left: X0, top: 568, width: W0, textAlign: 'center', fontFamily: F.body, fontWeight: 700, fontSize: 44, lineHeight: 1, color: C.muted})}>of renters pay 30%+ of income on rent</div>
          {Array.from({length: 100}).map((_, i) => {
            const r = Math.floor(i / 10), c = i % 10;
            const appear = tween(f, B2_START + 2 + i * 0.18, 8, glide);
            const filled = i < n;
            const fillAt = fillA + (i / BURDEN_PCT) * (fillB - fillA);
            const pop = filled ? 1 + 0.4 * pulse(f, fillAt, 6) : 1;
            const hot = 1 + 0.06 * pulse(f, T.twoB, 12) * (filled ? 1 : 0);
            return (
              <div key={i} style={abs({left: X0 + c * GRID.colW + (GRID.colW - GRID.person) / 2, top: GRID.top + r * GRID.rowH, opacity: appear, transform: `scale(${pop * hot})`})}>
                <Person size={GRID.person} color={filled ? ROLE3.gap : 'rgba(141,162,187,0.42)'} />
              </div>
            );
          })}
          <div style={abs({left: X0, top: 1206, width: W0, textAlign: 'center', opacity: tween(f, T.twoB, 8), transform: `scale(${1 + (1 - tween(f, T.twoB, 12, slam)) * 0.12})`})}>
            <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 64, lineHeight: 1, color: C.text}}>2 in 3 renters</div>
          </div>
        </div>
      )}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// scene C: the roommate flip. C1 = one tall bar splits, the needed line drops, the wage bar overtakes it, red flips to green;
// C2 = Chicago and Miami as two big stacked numbers
// ------------------------------------------------------------------------------------------------------------------
const CH = {base: 1240, scale: 540 / miami.neededPay, needX: 150, wageX: 650, barW: 280};
const SceneC: React.FC = () => {
  const f = useDesignFrame();
  if (f < C_START - 1 || f > C_EXIT + EXIT + 1) return null;
  const out = leave(f, C_EXIT);
  const out1 = leave(f, C2_START);
  const in2 = tween(f, C2_START, 12, glide);
  const needed = miami.neededPay, wage = miami.wageYearly, half = needed / 2;
  const needH = needed * CH.scale, wageH = wage * CH.scale, halfH = half * CH.scale;
  // the split: the top half lifts away, the dashed needed line drops to the top of what is left
  const pSplit = tween(f, T.twoC - 4, 24, glide);
  const lineY = CH.base - needH + (needH - halfH) * pSplit;
  const flipP = ramp(f, T.clears - 2, T.clears + 8, glide); // red -$37,400 flips to green
  const surplusP = tween(f, T.clears, 10, glide);
  const dotFlip = (i: number) => ramp(f, T.every + (i * (T.city - T.every)) / 9, T.every + (i * (T.city - T.every)) / 9 + 6);
  // C2
  const cRow = (top: number, name: string, target: number, at: number, countFrom: number, countTo: number, m: typeof miami, pills?: React.ReactNode) => {
    const p = tween(f, at - 2, 12, slam);
    const k = ramp(f, countFrom, countTo, glide);
    const shown = Math.round(target * k);
    const maxW = Math.max(chicago.wageYearly, miami.wageYearly);
    const wageW = xFor(m.wageYearly, maxW, W0), needW = xFor(m.neededPay / 2, maxW, W0);
    return (
      <div style={abs({left: X0, top, width: W0, height: 400, opacity: tween(f, at - 2, 6), transform: `translateY(${(1 - p) * 50}px)`})}>
        <div style={abs({left: 0, top: 0, width: W0, height: 56, display: 'flex', alignItems: 'center', gap: 22})}>
          <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 60, lineHeight: 1, color: C.text, letterSpacing: '0.04em'}}>{name}</div>
          {pills}
        </div>
        <div style={abs({left: 0, top: 62, width: W0, height: 190, textAlign: 'center'})}>
          <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 184, lineHeight: '190px', color: ROLE3.clear, whiteSpace: 'nowrap', textShadow: `0 0 ${(22 + 28 * pulse(f, countTo, 18)).toFixed(1)}px ${ROLE3.clear}66`, transform: `scale(${1 + 0.04 * pulse(f, countFrom + 6, 8) + 0.06 * pulse(f, countTo, 12)})`, ...tabular}}>+{usd(shown)}</div>
        </div>
        <div style={abs({left: 0, top: 282, width: wageW * tween(f, at, 14, glide), height: 62, borderRadius: 12, background: ROLE3.earn})} />
        <div style={abs({left: needW, top: 282, width: Math.max(0, wageW - needW) * tween(f, at + 8, 14, glide), height: 62, borderRadius: '0 12px 12px 0', background: ROLE3.clear})} />
        <div style={abs({left: needW - 3, top: 270, width: 6, height: 86, background: ROLE3.need, opacity: tween(f, at + 4, 8)})} />
        <div style={abs({left: 0, top: 360, width: W0, display: 'flex', justifyContent: 'space-between', fontFamily: F.body, fontWeight: 700, fontSize: 40, lineHeight: 1, opacity: tween(f, at + 10, 8)})}>
          <div style={{color: ROLE3.need}}>half the rent: {usd(m.neededPay / 2)}</div>
          <div style={{color: ROLE3.earn}}>wage: {usd(m.wageYearly)}</div>
        </div>
      </div>
    );
  };
  return (
    <div style={abs({inset: 0, opacity: 1 - out, transform: `translateY(${-70 * out}px)`})}>
      {f < C2_START + EXIT + 2 && (
        <div style={abs({inset: 0, opacity: 1 - out1, transform: `translateY(${-60 * out1}px)`})}>
          <div style={abs({left: X0, top: 226, width: W0, textAlign: 'center', opacity: tween(f, C_START, 6), transform: `translateY(${(1 - tween(f, C_START, 12, glide)) * 30}px)`})}>
            <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 72, lineHeight: 1, color: C.text, letterSpacing: '0.02em'}}>SPLIT THE RENT 2 WAYS</div>
          </div>
          {/* the sign: red gap flips to green */}
          <div style={abs({left: X0, top: 330, width: W0, height: 170, textAlign: 'center', opacity: tween(f, C_START + 4, 8) * (1 - flipP), transform: `perspective(900px) rotateX(${flipP * 90}deg)`})}>
            <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 150, lineHeight: '170px', color: ROLE3.gap, whiteSpace: 'nowrap', ...tabular}}>{MINUS}{usd(miami.shortBy)}</div>
          </div>
          <div style={abs({left: X0, top: 330, width: W0, height: 170, textAlign: 'center', opacity: flipP, transform: `perspective(900px) rotateX(${(1 - flipP) * -90}deg) scale(${1 + 0.06 * pulse(f, T.line, 12)})`})}>
            <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 100, lineHeight: '170px', color: ROLE3.clear, whiteSpace: 'nowrap'}}>CLEARS THE LINE</div>
          </div>
          {/* ten dots: every city flips from red to green */}
          <div style={abs({left: X0, top: 530, width: W0, textAlign: 'center', opacity: tween(f, T.every - 6, 8), fontFamily: F.body, fontWeight: 700, fontSize: 40, lineHeight: 1, color: C.muted, letterSpacing: '0.12em'})}>ALL 10 CITIES</div>
          {Array.from({length: 10}).map((_, i) => {
            const k = dotFlip(i);
            return (
              <div key={i} style={abs({left: X0 + (i * (W0 - 44)) / 9, top: 584, width: 44, height: 44, borderRadius: 22, background: k > 0.5 ? ROLE3.clear : ROLE3.gap, opacity: tween(f, T.every - 6, 8), transform: `scale(${(1 + 0.4 * Math.sin(Math.PI * k)) * (0.4 + 0.6 * tween(f, T.every - 6 + i, 8, slam))})`})} />
            );
          })}
          {/* the chart: the tall bar splits into two halves */}
          <div style={abs({left: X0, top: lineY - 2, width: W0, height: 0, borderTop: `4px dashed ${ROLE3.need}`, opacity: tween(f, C_START + 6, 8)})} />
          {/* needed: bottom half stays, top half lifts away */}
          <div style={abs({left: CH.needX, top: CH.base - halfH, width: CH.barW, height: halfH, borderRadius: '0 0 16px 16px', background: ROLE3.need, opacity: tween(f, C_START + 2, 12, glide), transform: `scaleY(${tween(f, C_START + 2, 14, glide)})`, transformOrigin: '50% 100%'})} />
          <div style={abs({left: CH.needX, top: CH.base - needH - 90 * pSplit, width: CH.barW, height: needH - halfH - 4, borderRadius: '16px 16px 0 0', background: ROLE3.need, opacity: tween(f, C_START + 2, 12, glide) * (1 - ramp(pSplit, 0.35, 1)), transform: `translateX(${-26 * pSplit}px)`})} />
          <div style={abs({left: CH.needX, top: CH.base - halfH, width: CH.barW, height: halfH, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: C.navy3, fontFamily: F.display, fontWeight: 700, opacity: tween(f, C_START + 8, 8)})}>
            <div style={{fontSize: 52, lineHeight: 1, ...tabular}}>{usd(pSplit > 0.5 ? half : needed)}</div>
            <div style={{fontFamily: F.body, fontSize: 40, lineHeight: 1, marginTop: 10, letterSpacing: '0.04em'}}>{pSplit > 0.5 ? 'YOUR HALF' : 'PAY NEEDED'}</div>
          </div>
          <div style={abs({left: CH.needX - 6, top: CH.base - needH - 90 * pSplit - 64, width: CH.barW + 12, textAlign: 'center', fontFamily: F.body, fontWeight: 700, fontSize: 40, lineHeight: 1, color: C.text, opacity: ramp(pSplit, 0.1, 0.4) * (1 - ramp(pSplit, 0.6, 1))})}>ROOMMATE'S HALF</div>
          {/* wage bar */}
          <div style={abs({left: CH.wageX, top: CH.base - wageH, width: CH.barW, height: wageH, borderRadius: '16px 16px 0 0', background: ROLE3.earn, opacity: tween(f, C_START + 6, 12, glide), transform: `scaleY(${tween(f, C_START + 6, 16, glide)}) scale(${1 + 0.03 * pulse(f, T.typical, 10)})`, transformOrigin: '50% 100%'})} />
          <div style={abs({left: CH.wageX, top: CH.base - wageH, width: CH.barW, height: wageH, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: C.navy3, fontFamily: F.display, fontWeight: 700, opacity: tween(f, C_START + 12, 8)})}>
            <div style={{fontSize: 52, lineHeight: 1, ...tabular}}>{usd(wage)}</div>
            <div style={{fontFamily: F.body, fontSize: 40, lineHeight: 1, marginTop: 10, letterSpacing: '0.04em'}}>ONE WAGE</div>
          </div>
          {/* the part of the wage bar above the new line: the margin */}
          <div style={abs({left: CH.wageX, top: CH.base - wageH, width: CH.barW, height: Math.max(0, lineY - (CH.base - wageH)) * surplusP, background: ROLE3.clear, borderRadius: '16px 16px 0 0', opacity: surplusP > 0 ? 1 : 0})} />
        </div>
      )}
      {f >= C2_START - 1 && (
        <div style={abs({inset: 0, opacity: in2})}>
          {cRow(290, 'CHICAGO', chicago.splitRentSurplus, T.chicago, T.twenty1 - 4, T.dollars1 - 2, chicago)}
          {cRow(740, 'MIAMI', miami.splitRentSurplus, T.miamiC, T.five - 4, T.dollars2 - 2, miami, (
            <div style={{padding: '8px 26px', borderRadius: 999, background: ROLE3.need, color: C.navy3, fontFamily: F.body, fontWeight: 700, fontSize: 48, lineHeight: 1, letterSpacing: '0.1em', opacity: tween(f, T.only, 6), transform: `scale(${0.6 + 0.4 * tween(f, T.only, 12, slam)})`}}>ONLY</div>
          ))}
        </div>
      )}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// scene D: the close and the open loop
// ------------------------------------------------------------------------------------------------------------------
const SceneD: React.FC = () => {
  const f = useDesignFrame();
  if (f < D_START - 1) return null;
  const dots = (top: number, at: number, filled: boolean, color: string) => (
    <>
      {Array.from({length: 10}).map((_, i) => {
        const p = tween(f, at + i, 8, slam);
        return <div key={i} style={abs({left: X0 + (i * (W0 - 44)) / 9, top, width: 44, height: 44, borderRadius: 22, boxSizing: 'border-box', background: filled ? color : 'transparent', border: filled ? 'none' : `4px solid ${color}`, opacity: p, transform: `scale(${0.3 + 0.7 * p})`})} />;
      })}
    </>
  );
  const l1 = tween(f, T.real - 2, 12, slam), l2 = tween(f, T.depends - 2, 12, slam);
  const loop = tween(f, T.rentD - 8, 12, glide);
  return (
    <div style={abs({inset: 0})}>
      <div style={abs({left: X0, top: 290, width: W0, textAlign: 'center', opacity: tween(f, D_START + 2, 8)})}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 76, lineHeight: 1, color: C.muted, letterSpacing: '0.02em'}}>Rent alone:</div>
      </div>
      <div style={abs({left: X0, top: 390, width: W0, textAlign: 'center', opacity: tween(f, T.real - 2, 4), transform: `scale(${1 + (1 - l1) * 0.14})`})}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 124, lineHeight: 1, color: ROLE3.gap, whiteSpace: 'nowrap', textShadow: `0 0 ${(20 + 24 * pulse(f, T.real, 16)).toFixed(1)}px ${ROLE3.gap}66`}}>none clear it.</div>
      </div>
      {dots(540, T.real + 4, false, ROLE3.gap)}
      <div style={abs({left: X0, top: 660, width: W0, textAlign: 'center', opacity: tween(f, T.depends - 6, 8)})}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 76, lineHeight: 1, color: C.muted, letterSpacing: '0.02em'}}>Split it:</div>
      </div>
      <div style={abs({left: X0, top: 750, width: W0, textAlign: 'center', opacity: tween(f, T.depends - 2, 4), transform: `scale(${1 + (1 - l2) * 0.14})`})}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 200, lineHeight: 1, color: ROLE3.clear, whiteSpace: 'nowrap', textShadow: `0 0 ${(20 + 24 * pulse(f, T.depends, 16)).toFixed(1)}px ${ROLE3.clear}66`}}>all do.</div>
      </div>
      {dots(980, T.depends + 6, true, ROLE3.clear)}
      {/* open loop: the two ways this Short skipped */}
      <div style={abs({left: X0, top: 1090, width: W0, textAlign: 'center', opacity: loop, transform: `translateY(${(1 - loop) * 30}px)`})}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 104, lineHeight: 1, color: ROLE3.need}}>Ways 2 and 3?</div>
        <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 48, lineHeight: 1, color: C.text, marginTop: 14}}>only in the full video</div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// source line, captions, sound
// ------------------------------------------------------------------------------------------------------------------
const SourceLine: React.FC = () => {
  const f = useDesignFrame();
  return (
    <div style={abs({left: X0, top: 1456, width: W0, height: 36, textAlign: 'center', opacity: ramp(f, GLITCH_END, GLITCH_END + 6) * (1 - tween(f, S4_VOICE_FRAMES - 6, 6))})}>
      <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 32, lineHeight: '36px', color: C.muted, whiteSpace: 'nowrap'}}>{SOURCE}</div>
    </div>
  );
};

/** the glitch cut IS the caption of "Wait. Is this fair?", so the caption strip starts with the next word */
const CAP_TOKENS = S4_TOKENS.filter((t) => t.at >= GLITCH_END - 1);

const cues: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.3, hero = false) => cues.push({sfx, at, gain, hero});
// glitch cut
add('glitch', 1, 0.45, true);
add('hit_big', T.wait + 1, 0.5, true);
add('glitch', GLITCH_END - 5, 0.45, true);
add('hit_med', GLITCH_END, 0.4, true);
// bars
add('pop', T.one - 2, 0.25);
add('tick_0', T.wage, 0.2);
add('chip_0', T.rent, 0.25);
add('chip_1', T.whole, 0.25);
add('hit_med', T.overstate, 0.4, true);
add('pop', T.two - 3, 0.25);
add('whoosh_m', A2_START, 0.35);
WAYS.forEach((w, i) => add(('chip_' + (i % 3)) as SfxName, w.at, 0.28));
add('whoosh_m', A_EXIT, 0.35);
// burden
for (let i = 0; i < 9; i++) add(('tick_' + (i % 3)) as SfxName, Math.round(T.nine + (i * (T.cities - T.nine)) / 8), 0.15);
add('chip_1', T.half - 4, 0.25);
add('hit_med', T.thirty, 0.4, true);
add('pop', T.rentB, 0.25);
add('whoosh_s', B2_START, 0.3);
for (let i = 0; i < 8; i++) add(('tick_' + (i % 3)) as SfxName, Math.round(T.sixty - 2 + (i * (T.percent2 + 4 - (T.sixty - 2))) / 8), 0.17);
add('hit_big', T.percent2, 0.45, true);
add('chip_2', T.twoB, 0.28);
add('whoosh_m', B_EXIT, 0.35);
// roommate flip
add('pop', C_START + 4, 0.25);
add('stamp', T.twoC, 0.4, true);
add('whoosh_s', T.now, 0.25);
add('gain_pair', T.clears, 0.4, true);
for (let i = 0; i < 10; i++) add(('tick_' + (i % 3)) as SfxName, Math.round(T.every + (i * (T.city - T.every)) / 9), 0.15);
add('whoosh_m', C2_START, 0.35);
add('hit_med', T.chicago, 0.45, true);
[T.twenty1, T.thousand1, T.hundred1, T.twenty2].forEach((t, i) => add(('tick_' + (i % 3)) as SfxName, t, 0.25));
add('pop', T.only, 0.3);
add('hit_big', T.miamiC, 0.4, true);
[T.five, T.thousand2, T.hundred2, T.twenty3].forEach((t, i) => add(('tick_' + (i % 3)) as SfxName, t, 0.25));
add('ding', T.dollars2, 0.3);
add('whoosh_m', C_EXIT, 0.35);
// close
add('hit_med', T.real, 0.4, true);
add('chip_0', T.depends, 0.35);
add('shimmer', T.rentD - 6, 0.25);
export const S4_CUES: Cue[] = [...cues, ...endCardCues(S4_VOICE_FRAMES)].sort((a, b) => a.at - b.at);
const HERO_BEATS = S4_CUES.filter((c) => c.hero).map((c) => c.at);
const ENV = voiceEnv(cut.placed);

// ------------------------------------------------------------------------------------------------------------------
// composition
// ------------------------------------------------------------------------------------------------------------------
export const S4Fair: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: C.navy3}}>
    <Grade>
      <Sequence from={0} durationInFrames={toReal(S4_VOICE_FRAMES)} name="S4 fair">
        <Background mood={0.3} grid={1} glowX={540} glowY={760} brand={0} />
        <GlitchOpen />
        <BarsA />
        <FourWays />
        <SceneB />
        <SceneC />
        <SceneD />
        <Captions3 tokens={CAP_TOKENS} />
        <SourceLine />
      </Sequence>
      <Sequence from={toReal(S4_VOICE_FRAMES)} durationInFrames={toReal(END3_FRAMES)} name="S4 end card">
        <Background mood={1} grid={0.3} glowX={540} glowY={760} brand={0} />
        <EndCard3
          stamp={LONG_STAMP}
          from={LONG_STAMP}
          poster={
            <div style={{position: 'absolute', inset: 0, background: `linear-gradient(160deg, ${C.navy1} 0%, ${C.navy3} 100%)`}}>
              <div style={{position: 'absolute', left: 36, top: 30, fontFamily: F.display, fontWeight: 700, fontSize: 56, color: C.text}}>Is this fair?</div>
              <div style={{position: 'absolute', left: 36, top: 130, fontFamily: F.display, fontWeight: 700, fontSize: 110, color: ROLE3.clear, whiteSpace: 'nowrap'}}>Split it: all do.</div>
            </div>
          }
        />
      </Sequence>
      <ShortVoice placed={cut.placed} />
      <ShortMusic env={ENV} heroBeats={HERO_BEATS} totalFrames={S4_FRAMES} />
      <ShortSfx cues={S4_CUES} env={ENV} />
    </Grade>
  </AbsoluteFill>
);
