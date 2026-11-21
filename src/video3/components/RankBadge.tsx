import React from 'react';
import {useDesignFrame} from '../../clock';
import {glide, slam, tween} from '../../motion';
import {C} from '../../theme';
import {FONT3, MOTION, NUM3, ROLE3, TYPE, TYPE3, heroSize3} from '../system3';
import {Blur3} from './Blur3';

export interface RankBadgeProps {
  /** The countdown number (data.ts countdownNumber). */
  number: number;
  /** Design frame (30 fps, in the caller's timeline) when the numeral slams in. Pass localStart(id) + cueFrame(id, word). */
  at: number;
  /** Design frames the badge stays before it leaves over MOTION.exitFrames. Omit to stay for the whole Sequence. */
  dur?: number;
  /** Word above the numeral. Default "NUMBER". '' for none. */
  word?: string;
  /** When the word fades in. Default: at - MOTION.stagger (just before the slam). */
  wordAt?: number;
  /** Numeral size in px. Default TYPE.hero; always clamped into the hero range (TYPE3.heroMin to heroMax, 120 to 200). */
  size?: number;
  /** Numeral colour. Default ROLE3.gap. */
  color?: string;
  /** NEW. Strength of the shake on impact, 0 (none) to 1 (default). */
  shake?: number;
  style?: React.CSSProperties;
}

const SHAKE_FRAMES = 12;   // the shake is short: it is over 12 design frames (0.4 s) after the hit
const SHAKE_PX = 16;       // peak sideways travel at size 200 (scaled with the numeral)

/** The slamming numeral. Computes its own motion from its own frame so that the slam can be motion-blurred (Blur3 renders it at earlier times). */
const Numeral: React.FC<{text: string; at: number; px: number; color: string; shake: number}> = ({text, at, px, color, shake}) => {
  const f = useDesignFrame();
  const p = tween(f, at, MOTION.slamFrames, slam);          // 0 -> 1 with overshoot
  const o = tween(f, at, 3);
  const k = f - (at + MOTION.slamFrames * 0.5);              // frames since the hit
  const shaking = k > 0 && k < SHAKE_FRAMES;
  const decay = shaking ? Math.exp(-k / 3.5) : 0;
  const amp = (px / 200) * SHAKE_PX * shake * decay;
  const dx = shaking ? Math.sin(k * 2.6) * amp : 0;
  const dy = shaking ? Math.cos(k * 3.1) * amp * 0.45 : 0;
  const flash = k > 0 ? Math.exp(-Math.max(k, 0) / 7) : 0;   // glow burst that fades after the hit
  const settled = f > at + MOTION.slamFrames;
  const breathe = settled ? Math.sin((f - at) / 30) * 0.008 : 0;
  const blur = Math.max(0, 1 - p) * 6;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, fontFamily: FONT3.num, fontWeight: 800, fontSize: px, lineHeight: 1, color, opacity: o, ...NUM3,
      WebkitTextStroke: '2px rgba(255,255,255,0.22)',
      transform: `translate(${dx}px, ${dy}px) scale(${1 + (1 - p) * 0.9 + breathe})`, transformOrigin: '50% 50%', filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
      textShadow: `0 10px 30px rgba(2,6,14,0.65), 0 0 ${48 + flash * 64}px ${color}${flash > 0.25 ? 'EE' : 'AA'}`}}>
      {text}
    </div>
  );
};

/**
 * "NUMBER 10": a small word over a numeral that slams in HEAVY: it starts 2x size and blurred, hits with an overshoot, a flash
 * of glow, and a short decaying shake, then breathes. Drawn here (not with RankSlam, which is video 2's and stays lighter).
 * The element is position: relative; place it with `style`. The shake moves only the numeral, inside the badge's own box
 * plus a few px, so it cannot reach other text.
 */
export const RankBadge: React.FC<RankBadgeProps> = ({number, at, dur, word = 'NUMBER', wordAt, size = TYPE.hero, color = ROLE3.gap, shake = 1, style}) => {
  const f = useDesignFrame();
  const px = heroSize3(size);
  const text = String(number);
  const wordP = tween(f, wordAt ?? at - MOTION.stagger, MOTION.enterFrames, glide);
  const out = dur === undefined ? 0 : tween(f, at + dur, MOTION.exitFrames, glide);
  const wordH = word ? TYPE3.label + 18 : 0;
  const w = Math.max(px * 0.62 * text.length, TYPE3.label * word.length * 0.7);

  const hit = at + MOTION.slamFrames * 0.5;                  // the numeral is at full size around here
  const k = f - hit;                                         // frames since the hit
  const ringP = k >= 0 ? Math.min(1, k / 18) : 0;
  const ringShow = k >= 0 && ringP < 1;

  return (
    <div style={{position: 'relative', width: w, height: wordH + px, opacity: 1 - out, transform: `translateY(${out * -12}px)`, ...style}}>
      {ringShow && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: wordH + px / 2,
            width: px * 1.15,
            height: px * 1.15,
            marginLeft: -(px * 1.15) / 2,
            marginTop: -(px * 1.15) / 2,
            borderRadius: '50%',
            border: `4px solid ${color}`,
            opacity: (1 - ringP) * 0.75,
            transform: `scale(${0.65 + ringP * 1.05})`,
            boxShadow: `0 0 28px ${color}88`,
            pointerEvents: 'none',
          }}
        />
      )}
      {word && (
        <div style={{position: 'absolute', left: 0, top: 0, opacity: wordP, transform: `translateY(${(1 - wordP) * -8}px)`, fontFamily: FONT3.label, fontWeight: 800, fontSize: TYPE3.label, lineHeight: 1.1, letterSpacing: `${0.24 - 0.06 * wordP}em`, color: C.muted, whiteSpace: 'nowrap'}}>{word}</div>
      )}
      <div style={{position: 'absolute', left: 0, top: wordH, width: w, height: px}}>
        <Blur3 at={at} dur={MOTION.slamFrames}>
          <Numeral text={text} at={at} px={px} color={color} shake={shake} />
        </Blur3>
      </div>
    </div>
  );
};
