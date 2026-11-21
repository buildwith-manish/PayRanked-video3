/**
 * Clip v3_30: "So, in how many of these ten cities can the typical worker afford the typical rent on their own? None. Not one.
 * The closest is Chicago, short by ten thousand eighty dollars. The furthest is Miami, short by thirty-seven thousand four
 * hundred dollars."
 * P12: ten big dots fail in turn (grey -> red + cross), the zero slams, then the closest and the furthest are named at TYPE.number. (Older text below describes the first version's rows.)
 * Recap of the ten cities, each failing the line in turn, then the closest and the furthest. Every figure from data.ts.
 *   1 "cities" -> "own"  ten rows appear in countdown order (smallest gap first); each: earned bar grows, amber need tick,
 *                        red gap fills, a red cross lands (the row fails the 30% line)
 *   2 "none"   big zero (citiesThatAffordOnOnePaycheck) slams in on the right; "not" / "one" punch it
 *   3 "closest" -> "chicago" -> "short"   other rows recede, Chicago stays lit, card "Closest" counts its shortBy on "short"
 *   4 "miami" -> second "short"           Chicago recedes, Miami lit, card "Furthest" counts its shortBy on the second "short"
 * "furthest" is a position estimate in the alignment (cueSource 'chars'), so beat 4 rides on "miami".
 * Part 9 opens after Part 8's frozen last frame: Shot3 enters with the whip (as MiamiOpen does after Part 7).
 * Not rendered: row sizes, caption widths, card positions and the recede levels are unchecked by eye.
 */
import React from 'react';
import {Easing, interpolate, Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {C} from '../../../theme';
import {facts, metros, countdown, Metro} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {FONT, MOTION, ROLE3, RULE_LABEL, SAFE, TYPE, usd} from '../../system3';

const ID = 'v3_30';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const recapBeats = {
  question: w('cities'),
  rowsEnd: w('own'),
  none: w('none'),
  not: w('not'),
  one: w('one'),
  closest: w('closest'),
  chicago: w('chicago'),
  chicagoShort: w('short'),
  miami: w('miami'),
  miamiShort: w('short', 2),
} as const;
const b = recapBeats;

export const RECAP_FRAMES = localEnd(ID) - localStart(ID);

/** Part-relative SFX cues (design frames from the part start). Not yet in a Part 9 cue list. */
const cues: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.4, hero = false) => cues.push({sfx, at: localStart(ID) + at, gain, hero});

const ROW_STEP = (b.rowsEnd - b.question - MOTION.enterFrames) / (countdown.length - 1);
const rowAt = (i: number) => b.question + i * ROW_STEP;

add('pop', 4, 0.3);
countdown.forEach((_, i) => add('tick_0', rowAt(i) + MOTION.enterFrames, 0.18));
add('hit_big', b.none, 0.6, true);
add('hit_med', b.closest, 0.4);
add('hit_big', b.chicagoShort, 0.5, true);
add('hit_med', b.miami, 0.4);
add('hit_big', b.miamiShort, 0.6, true);
export const recapCues: Cue[] = cues.sort((x, y) => x.at - y.at);

const ramp = (f: number, at: number, dur: number) =>
  interpolate(f, [at, at + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

/** A red cross, drawn from two bars. */
const Cross: React.FC<{p: number; size: number}> = ({p, size}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: size, height: size, opacity: p, transform: `scale(${0.6 + 0.4 * p})`}}>
    {[45, -45].map((deg) => (
      <div key={deg} style={{position: 'absolute', left: size * 0.18, top: size / 2 - 5, width: size * 0.64, height: 10, borderRadius: 5, background: '#fff', transform: `rotate(${deg}deg)`}} />
    ))}
  </div>
);

const DOT = 112;
const DOT_GAP = 36;
const DOTS_W = DOT * countdown.length + DOT_GAP * (countdown.length - 1);
const DOTS_TOP = 200;

/** One of the ten dots: appears grey, then fails (red + cross), in countdown order. The closest / furthest city's dot rings when it is named. */
const FailDot: React.FC<{m: Metro; i: number; f: number}> = ({m, i, f}) => {
  const t0 = rowAt(i);
  const inP = ramp(f, t0, MOTION.enterFrames);
  const failP = ramp(f, t0 + MOTION.enterFrames, MOTION.enterFrames * 0.6);
  const ringNear = m.name === facts.smallestGapCity ? ramp(f, b.closest, MOTION.enterFrames) : 0;
  const ringFar = m.name === facts.biggestGapCity ? ramp(f, b.miami, MOTION.enterFrames) : 0;
  const ring = Math.max(ringNear, ringFar);
  const ringColor = ringFar > ringNear ? ROLE3.gap : ROLE3.need;
  return (
    <div style={{position: 'relative', width: DOT, height: DOT, borderRadius: '50%', opacity: inP, transform: `scale(${(0.5 + 0.5 * inP) * (1 + 0.14 * ring)})`, background: failP > 0.01 ? ROLE3.gap : `${ROLE3.ghost}66`, boxShadow: ring > 0.01 ? `0 0 0 ${8 * ring}px ${ringColor}, 0 0 ${50 * ring}px ${ringColor}` : failP > 0.01 ? `0 0 ${24 * failP}px ${ROLE3.gap}77` : 'none'}}>
      <Cross p={failP} size={DOT} />
    </div>
  );
};

/** A named extreme, large: label, the city at TYPE.number, the shortfall at TYPE.figure counting on its "short". */
const Extreme: React.FC<{f: number; top: number; label: string; city: Metro; nameAt: number; countAt: number; accent: string; dim: number}> = ({f, top, label, city, nameAt, countAt, accent, dim}) => {
  const p = ramp(f, nameAt, MOTION.enterFrames);
  const cnt = ramp(f, countAt, MOTION.countFrames);
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: SAFE.right - SAFE.left, top, opacity: p * dim, transform: `translateY(${(1 - p) * 30}px)`}}>
      <div style={{fontFamily: FONT.text, fontWeight: 800, fontSize: TYPE.label, letterSpacing: '0.16em', color: accent, textTransform: 'uppercase'}}>{label}</div>
      <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 40}}>
        <span style={{fontFamily: FONT.text, fontWeight: 800, fontSize: TYPE.number, lineHeight: 1.05, color: C.text, whiteSpace: 'nowrap'}}>{city.name}</span>
        <span style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.figure, lineHeight: 1.05, color: ROLE3.gap, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', opacity: ramp(f, countAt - 4, 8)}}>
          {usd(city.shortBy * cnt)} <span style={{fontSize: TYPE.label, color: C.muted}}>short</span>
        </span>
      </div>
    </div>
  );
};

const Inner: React.FC = () => {
  const f = useDesignFrame();
  const zeroP = ramp(f, b.none, MOTION.slamFrames);
  const zeroOut = 1 - ramp(f, b.closest - MOTION.exitFrames, MOTION.exitFrames); // the zero leaves just before the extremes are named
  const pulse = (at: number) => 1 + 0.08 * Math.max(0, 1 - Math.abs(f - at - 4) / 8);
  const zeroScale = (1.25 - 0.25 * zeroP) * pulse(b.not) * pulse(b.one);
  const near = byNameOf(facts.smallestGapCity);
  const far = byNameOf(facts.biggestGapCity);
  const headP = ramp(f, 4, MOTION.enterFrames);
  const nearDim = 1 - 0.55 * ramp(f, b.miami, MOTION.recedeFrames);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top + 20, fontFamily: FONT.text, fontWeight: 800, fontSize: TYPE.name, color: C.text, opacity: headP, transform: `translateY(${(1 - headP) * -10}px)`}}>
        One paycheck, the typical rent, the {RULE_LABEL}
      </div>
      <div style={{position: 'absolute', left: (1920 - DOTS_W) / 2, top: DOTS_TOP, display: 'flex', gap: DOT_GAP}}>
        {countdown.map((m, i) => <FailDot key={m.name} m={m} i={i} f={f} />)}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 380, height: 520, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: zeroP * zeroOut}}>
        <div style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.hero * 1.7, lineHeight: 1, color: ROLE3.gap, transform: `scale(${zeroScale})`, textShadow: '0 0 70px rgba(255,92,92,0.4)'}}>{facts.citiesThatAffordOnOnePaycheck}</div>
        <div style={{fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.name, color: C.muted, textAlign: 'center', marginTop: 10}}>
          of {facts.cityCount} cities clear the {RULE_LABEL}
        </div>
      </div>
      <Extreme f={f} top={420} label="Closest" city={near} nameAt={b.closest} countAt={b.chicagoShort} accent={ROLE3.need} dim={nearDim} />
      <Extreme f={f} top={680} label="Furthest" city={far} nameAt={b.miami} countAt={b.miamiShort} accent={ROLE3.gap} dim={1} />
    </div>
  );
};

const byNameOf = (name: string): Metro => metros.find((m) => m.name === name) as Metro;

export const Recap: React.FC = () => {
  const frames = localEnd(ID) - localStart(ID);
  return (
    <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
      <Shot3 frames={frames} enter="whip" exit="none" punchAts={[b.none, b.chicagoShort, b.miamiShort]}>
        <Inner />
      </Shot3>
    </Sequence>
  );
};
