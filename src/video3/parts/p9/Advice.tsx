/**
 * Clip v3_34: "And if you are choosing a city, here is my read. Do not compare rents, or even prices, on their own. Compare rent
 * against what people there earn, and ask whether you would be paying it alone. The same rent is a different life on a different
 * paycheck."
 * Closing advice as three short lines, then the last sentence takes the screen alone. Text only, no figures.
 *   1 "choosing"   kicker "Choosing a city?"
 *   2 "not"        line A "Don't compare rents or prices alone", struck through on "own"
 *   3 "compare" 2  line B "Compare rent against what people there earn" ("against" lights "rent", "what" lights the earnings)
 *   4 "ask"        line C "Ask whether you'd be paying it alone" ("paying" lights "alone")
 *   5 "same"       the three lines cross-fade out over 6 frames, starting ON \"same\" while drifting up (no empty gap); the closing line "The same rent is a different life on a different paycheck"
 *                  comes in on two lines ("different" nth 2 lights "paycheck" in emerald)
 * Alignment notes: "rent" (second compare) is aligned as "rant" and "alone" as "a lot on", so those beats ride on neighbouring
 * words ("against", "paying"). Not rendered: line widths (64 px type, about 45 characters) and the closing line's size are unchecked.
 * iOS look (step 13): each of the three lines is a glass card on the spring (they already arrive on three cue words, which is the stagger), the cross-fade
 * leaves on EASE3.exit over the same OUT_FRAMES, and the closing line sits on one glass card. Cues, starts and ends are unchanged.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {C} from '../../../theme';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {EASE3, FONT3, MOTION, ROLE3, SAFE, TRACK3, TYPE, WEIGHT3, glassStyle3} from '../../system3';
import {ramp} from './ios9';

const ID = 'v3_34';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const adviceBeats = {
  kicker: w('choosing'),
  notCompare: w('not'),
  strike: w('own'),
  compare: w('compare', 2),
  rent: w('against'),
  earn: w('what'),
  ask: w('ask'),
  alone: w('paying'),
  same: w('same'),
  paycheck: w('paycheck'),
} as const;
const b = adviceBeats;

export const ADVICE_FRAMES = localEnd(ID) - localStart(ID);

const cues: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.4, hero = false) => cues.push({sfx, at: localStart(ID) + at, gain, hero});
add('pop', b.kicker, 0.25);
add('chip_0', b.notCompare, 0.3);
add('swish', b.strike, 0.25);
add('chip_1', b.compare, 0.35);
add('chip_2', b.ask, 0.3);
add('hit_big', b.same, 0.55, true);
add('shimmer', b.paycheck, 0.2);
export const adviceCues: Cue[] = cues.sort((x, y) => x.at - y.at);

/** Design frames the three lines take to leave; the closing line is already entering from the first of them (overlap <= 6). */
const OUT_FRAMES = 6;
const OUT_LIFT = 60; // px the lines drift up while leaving
const glassCard = (accent?: string): React.CSSProperties => glassStyle3({level: 2, radius: 'lg', accent});

/** One advice line on its own glass card: enters on the spring at `at`, leaves with the cross-fade (`out` 0 -> 1, EASE3.exit) while drifting up. */
const Line: React.FC<{at: number; accent?: string; out: number; children: React.ReactNode}> = ({at, accent, out, children}) => {
  const f = useDesignFrame();
  const p = ramp(f, at, MOTION.enterFrames);
  const settle = ramp(f, at, MOTION.enterFrames, EASE3.settle);
  return (
    <div style={{opacity: p * (1 - out), transform: `translateY(${(1 - settle) * 24 - out * OUT_LIFT}px) scale(${0.97 + 0.03 * settle})`}}>
      <div style={{position: 'relative', boxSizing: 'border-box', padding: '20px 48px', ...glassCard(accent), fontFamily: FONT3.num, fontWeight: WEIGHT3.support, fontSize: TYPE.stat, letterSpacing: TRACK3.support, lineHeight: 1.2, color: C.text, textAlign: 'center', whiteSpace: 'nowrap'}}>
        {children}
      </div>
    </div>
  );
};

const Inner: React.FC = () => {
  const f = useDesignFrame();
  // P9C-FIX: cross-fade, not fade-then-wait. The three lines start to leave ON b.same (the frame the closing line starts to enter), over
  // OUT_FRAMES (6), drifting up and out; the closing line (drawn after them, so on top) rises from b.same on its own spring.
  const out = ramp(f, b.same, OUT_FRAMES, EASE3.exit);
  const strike = ramp(f, b.strike - 6, 14);
  const rentOn = ramp(f, b.rent, 10) > 0.5;
  const earnOn = ramp(f, b.earn, 10) > 0.5;
  const aloneOn = ramp(f, b.alone, 10) > 0.5;
  const closeP = ramp(f, b.same, MOTION.slamFrames);
  const closeS = ramp(f, b.same, MOTION.slamFrames, EASE3.settle);
  const payOn = ramp(f, b.paycheck - 4, 10) > 0.5;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {/* three lines, one centred stack (the old "Choosing a city?" kicker is gone: at most three lines on screen) */}
      <div style={{position: 'absolute', left: SAFE.left, right: 1920 - SAFE.right, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40}}>
        <Line at={b.notCompare} out={out}>
          <span style={{position: 'relative', color: C.muted}}>
            Don{'\u2019'}t compare rents or prices alone
            <span style={{position: 'absolute', left: 0, top: '56%', height: 5, width: `${strike * 100}%`, background: ROLE3.gap, borderRadius: 3}} />
          </span>
        </Line>
        <Line at={b.compare} out={out}>
          Compare <span style={{color: rentOn ? ROLE3.need : C.text}}>rent</span> against <span style={{color: earnOn ? ROLE3.earn : C.text}}>what people there earn</span>
        </Line>
        <Line at={b.ask} out={out}>
          Ask whether you{'\u2019'}d be paying it <span style={{color: aloneOn ? ROLE3.gap : C.text}}>alone</span>
        </Line>
      </div>
      <div style={{position: 'absolute', left: SAFE.left, right: 1920 - SAFE.right, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: closeP, transform: `translateY(${(1 - closeS) * 24}px) scale(${1.08 - 0.08 * closeS})`}}>
        <div style={{...glassCard(), padding: '40px 56px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
          <div style={{fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE.title, letterSpacing: TRACK3.hero, lineHeight: 1.1, color: C.text, whiteSpace: 'nowrap'}}>The same rent is a different life</div>
          <div style={{fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE.title, letterSpacing: TRACK3.hero, lineHeight: 1.1, color: C.text, whiteSpace: 'nowrap'}}>
            on a different <span style={{color: payOn ? ROLE3.earn : C.text}}>paycheck</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const Advice: React.FC = () => {
  const frames = localEnd(ID) - localStart(ID);
  return (
    <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
      <Shot3 frames={frames} enter="none" exit="none" punchAts={[b.compare, b.same]}>
        <Inner />
      </Shot3>
    </Sequence>
  );
};
