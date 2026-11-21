/**
 * Part 8 motion + material helpers (iOS migration, step 12). Local, so p4 .. p7 helpers stay untouched.
 * All frames are DESIGN frames in the caller's timeline. Same start and end frames as the code they replace: only the curve changes.
 *   in: EASE3.enter for opacity, EASE3.settle (spring, OVERSHOOT) for translate / scale;   out: EASE3.exit;   counts: EASE3.count;   zooms / pushes: EASE3.camera.
 */
import React from 'react';
import {useDesignFrame} from '../../../clock';
import {EASE3, FONT3, MOTION, NUM3, OVERSHOOT, RADIUS3, ROLE3, TYPE3, WEIGHT3, glassStyle3, heroSize3, spring3} from '../../system3';
import type {Radius3, ShadowLevel3} from '../../system3';
import {Blur3} from '../../components/Blur3';

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 0 -> 1 over `dur` design frames from `at`, through an EASE3 curve (default: the iOS enter curve). */
export const ramp = (f: number, at: number, dur: number = MOTION.enterFrames, ease: (t: number) => number = EASE3.enter): number =>
  ease(clamp01((f - at) / dur));
/** 0 -> 1 from frame `at` to frame `to` (a count that ends on a cue), on EASE3.count. */
export const rampTo = (f: number, at: number, to: number, ease: (t: number) => number = EASE3.count): number => ease(clamp01((f - at) / Math.max(1, to - at)));

/** Fade + small rise (+ optional scale) in at `at`; optional fade out at `outAt`. `keep` renders the slot at opacity 0 instead of nothing. */
export const Presence: React.FC<{
  at: number;
  outAt?: number;
  dy?: number;
  scaleFrom?: number;
  keep?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({at, outAt, dy = 14, scaleFrom = 1, keep = false, style, children}) => {
  const f = useDesignFrame();
  const inP = ramp(f, at);
  const rise = ramp(f, at, MOTION.enterFrames, EASE3.settle);
  const outP = outAt === undefined ? 0 : ramp(f, outAt, MOTION.exitFrames, EASE3.exit);
  const o = inP * (1 - outP);
  if (o <= 0 && !keep) return null;
  const tf = dy === 0 && scaleFrom === 1 ? undefined : `translateY(${(1 - rise) * dy}px) scale(${scaleFrom + (1 - scaleFrom) * rise})`;
  return <div style={{opacity: o, transform: tf, ...style}}>{children}</div>;
};

/** A glass plate BEHIND a shared component (same layout size as its children; drawn padX / padY outside; spring settle in, EASE3.exit out). */
export const GlassPlate: React.FC<{
  at: number;
  outAt?: number;
  padX?: number;
  padY?: number;
  level?: ShadowLevel3;
  radius?: Radius3 | number;
  accent?: string;
  children: React.ReactNode;
}> = ({at, outAt, padX = 48, padY = 32, level = 2, radius = 'card', accent, children}) => {
  const f = useDesignFrame();
  const inP = ramp(f, at);
  const settle = ramp(f, at, MOTION.enterFrames, EASE3.settle);
  const outP = outAt === undefined ? 0 : ramp(f, outAt, MOTION.exitFrames, EASE3.exit);
  const o = inP * (1 - outP);
  return (
    <div style={{position: 'relative', isolation: 'isolate'}}>
      {o > 0 && (
        <div style={{position: 'absolute', left: -padX, right: -padX, top: -padY, bottom: -padY, zIndex: -1, opacity: o, transform: `translateY(${(1 - settle) * 20}px) scale(${0.97 + 0.03 * settle})`, ...glassStyle3({level, radius, accent})}} />
      )}
      {children}
    </div>
  );
};

/** Round corners for pills and circles (squircle on a full-round end draws a squarish shape). */
export const PILL: React.CSSProperties = {borderRadius: RADIUS3.pill, ...({cornerShape: 'round'} as React.CSSProperties)};

const SHAKE_FRAMES = 12;
const SHAKE_PX = 16;

/** The slamming numeral of MiamiSlam. Computes its own motion from its own frame so the slam can be motion-blurred (Blur3). */
const SlamNumeral: React.FC<{text: string; at: number; px: number; color: string}> = ({text, at, px, color}) => {
  const f = useDesignFrame();
  const since = f - at;
  const scale = since < 0 ? 1.9 : spring3(since, 1.9, 1, {response: (0.6 * MOTION.slamFrames) / 30, damping: OVERSHOOT});
  const o = ramp(f, at, 3);
  const k = f - (at + MOTION.slamFrames * 0.5); // frames since the hit
  const shaking = k > 0 && k < SHAKE_FRAMES;
  const amp = shaking ? (px / 200) * SHAKE_PX * Math.exp(-k / 3.5) : 0;
  const dx = shaking ? Math.sin(k * 2.6) * amp : 0;
  const dyy = shaking ? Math.cos(k * 3.1) * amp * 0.45 : 0;
  const settled = f > at + MOTION.slamFrames;
  const breathe = settled ? Math.sin((f - at) / 30) * 0.008 : 0;
  const blur = (1 - ramp(f, at, MOTION.slamFrames)) * 6;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, ...NUM3, fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: px, lineHeight: 1, color, opacity: o, WebkitTextStroke: '2px rgba(255,255,255,0.22)', transform: `translate(${dx}px, ${dyy}px) scale(${scale + breathe})`, transformOrigin: '50% 50%', filter: blur > 0.2 ? `blur(${blur}px)` : undefined, textShadow: '0 10px 30px rgba(2,6,14,0.65)'}}>
      {text}
    </div>
  );
};

/**
 * "NUMBER 1" for the finale: the same frame, size, word, shake and exit as RankBadge, but the numeral's settle is spring3 with OVERSHOOT
 * (starts at 1.9 x, the slam scale RankBadge used) instead of the heavy slam curve, with no glow (design rules). `at` is the slam frame: the hero hit
 * (sfx 'hit_big', Shot3 punch) is on that same frame in MiamiOpen. RankBadge itself is shared and not edited.
 */
export const MiamiSlam: React.FC<{number: number; at: number; dur?: number; word?: string; size?: number; color?: string}> = ({number, at, dur, word = 'NUMBER', size = 200, color = ROLE3.gap}) => {
  const f = useDesignFrame();
  const px = heroSize3(size);
  const text = String(number);
  const wordP = ramp(f, at - MOTION.stagger, MOTION.enterFrames);
  const out = dur === undefined ? 0 : ramp(f, at + dur, MOTION.exitFrames, EASE3.exit);
  const wordH = word ? TYPE3.label + 18 : 0;
  const w = Math.max(px * 0.62 * text.length, TYPE3.label * word.length * 0.7);
  const k = f - (at + MOTION.slamFrames * 0.5); // frames since the hit
  const ringP = k >= 0 ? Math.min(1, k / 18) : 0;
  return (
    <div style={{position: 'relative', width: w, height: wordH + px, opacity: 1 - out, transform: `translateY(${out * -12}px)`}}>
      {k >= 0 && ringP < 1 && (
        <div style={{position: 'absolute', left: '50%', top: wordH + px / 2, width: px * 1.15, height: px * 1.15, marginLeft: -(px * 1.15) / 2, marginTop: -(px * 1.15) / 2, borderRadius: '50%', border: `4px solid ${color}`, opacity: (1 - ringP) * 0.75, transform: `scale(${0.65 + ringP * 1.05})`, pointerEvents: 'none'}} />
      )}
      {word && (
        <div style={{position: 'absolute', left: 0, top: 0, opacity: wordP, transform: `translateY(${(1 - wordP) * -8}px)`, fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: TYPE3.label, lineHeight: 1.1, letterSpacing: `${0.24 - 0.06 * wordP}em`, color: ROLE3.ghost, whiteSpace: 'nowrap'}}>{word}</div>
      )}
      <div style={{position: 'absolute', left: 0, top: wordH, width: w, height: px}}>
        <Blur3 at={at} dur={MOTION.slamFrames}>
          <SlamNumeral text={text} at={at} px={px} color={color} />
        </Blur3>
      </div>
    </div>
  );
};
