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
 */
import React from 'react';
import {Easing, interpolate, Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {C} from '../../../theme';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {FONT, MOTION, ROLE3, SAFE, TYPE} from '../../system3';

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

const ramp = (f: number, at: number, dur: number) =>
  interpolate(f, [at, at + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

/** Design frames the three lines take to leave; the closing line is already entering from the first of them (overlap <= 6). */
const OUT_FRAMES = 6;
const OUT_LIFT = 60; // px the lines drift up while leaving

const Line: React.FC<{f: number; at: number; size: number; color?: string; out: number; children: React.ReactNode}> = ({f, at, size, color = C.text, out, children}) => {
  const p = ramp(f, at, MOTION.enterFrames);
  return (
    <div style={{fontFamily: FONT.num, fontWeight: 800, fontSize: size, lineHeight: 1.2, color, textAlign: 'center', opacity: p * (1 - out), transform: `translateY(${(1 - p) * 22 - out * OUT_LIFT}px)`, whiteSpace: 'nowrap'}}>
      {children}
    </div>
  );
};

const Inner: React.FC = () => {
  const f = useDesignFrame();
  // P9C-FIX: cross-fade, not fade-then-wait. The three lines start to leave ON b.same (the frame the closing line starts to enter), over
  // OUT_FRAMES (6) on an ease-in, drifting up and out; the closing line (drawn after them, so on top) rises on its own out-cubic ramp from b.same.
  const out = interpolate(f, [b.same, b.same + OUT_FRAMES], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
  const strike = ramp(f, b.strike - 6, 14);
  const rentOn = ramp(f, b.rent, 10) > 0.5;
  const earnOn = ramp(f, b.earn, 10) > 0.5;
  const aloneOn = ramp(f, b.alone, 10) > 0.5;
  const closeP = ramp(f, b.same, MOTION.slamFrames);
  const payOn = ramp(f, b.paycheck - 4, 10) > 0.5;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {/* three lines, one centred stack (the old "Choosing a city?" kicker is gone: at most three lines on screen) */}
      <div style={{position: 'absolute', left: SAFE.left, right: 1920 - SAFE.right, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 72}}>
        <Line f={f} at={b.notCompare} size={TYPE.stat} color={C.muted} out={out}>
          <span style={{position: 'relative'}}>
            Don{'\u2019'}t compare rents or prices alone
            <span style={{position: 'absolute', left: 0, top: '56%', height: 5, width: `${strike * 100}%`, background: ROLE3.gap, borderRadius: 3}} />
          </span>
        </Line>
        <Line f={f} at={b.compare} size={TYPE.stat} out={out}>
          Compare <span style={{color: rentOn ? ROLE3.need : C.text}}>rent</span> against <span style={{color: earnOn ? ROLE3.earn : C.text}}>what people there earn</span>
        </Line>
        <Line f={f} at={b.ask} size={TYPE.stat} out={out}>
          Ask whether you{'\u2019'}d be paying it <span style={{color: aloneOn ? ROLE3.gap : C.text}}>alone</span>
        </Line>
      </div>
      <div style={{position: 'absolute', left: SAFE.left, right: 1920 - SAFE.right, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, opacity: closeP, transform: `scale(${1.12 - 0.12 * closeP})`}}>
        <div style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.title, color: C.text, whiteSpace: 'nowrap'}}>The same rent is a different life</div>
        <div style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.title, color: C.text, whiteSpace: 'nowrap'}}>
          on a different <span style={{color: payOn ? ROLE3.earn : C.text}}>paycheck</span>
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
