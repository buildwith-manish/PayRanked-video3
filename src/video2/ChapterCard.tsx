import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useDesignFrame} from '../clock';
import {C} from '../theme';
import {exitIn, glide, snap, tween} from '../motion';
import {MaskLine} from '../components/MaskText';
import {FONT, ROLE, TYPE, heroShadow} from './system';

/** The four chapters, in order. `sub` is the one line that says what the viewer is about to see. */
export const CHAPTER_LIST = [
  {id: 'chapter1', n: 1, title: 'The method', sub: 'How we measure what a dollar buys'},
  {id: 'chapter2', n: 2, title: 'The countdown', sub: 'Ten metro areas, ranked by buying power'},
  {id: 'chapter3', n: 3, title: 'The twist', sub: 'Now add what people actually earn'},
  {id: 'chapter4', n: 4, title: 'The takeaway', sub: 'What to remember when you compare'},
] as const;

const TITLE = 176; // one-off hero size for the full-screen card (the type scale tops out at 220 for a single numeral)
const NODE = 56;
const STRIP_Y = 826;
const NODE_X = (i: number) => 420 + i * 360; // 4 nodes centred on x = 960

/**
 * Full-screen chapter card, a "roadmap strip": all four chapters sit in a row, the ones already seen are filled in, the current
 * one lights up, and the title rises from behind a clip line over a ghost numeral. It lasts CHAPTER_SECONDS (2.5 s) and is a
 * silent slot in the voiceover layout (scripts/vo_layout.py), so it never cuts into the narration. All motion is a pure
 * function of the (design) frame. `frames` is the card's length; it leaves in the last 12 frames, sliding out to the left as
 * the next scene whips in from the right.
 */
export const ChapterCard: React.FC<{n: number; frames: number}> = ({n, frames}) => {
  const f = useDesignFrame();
  const ch = CHAPTER_LIST[n - 1];
  const out = tween(f, frames - 12, 12, exitIn);
  const inP = tween(f, 0, 10, glide);
  const nn = String(n).padStart(2, '0');
  const progress = tween(f, 8, 34, glide); // the mint line fills from node 1 up to the current node
  const lineTo = NODE_X(0) + (NODE_X(n - 1) - NODE_X(0)) * progress;
  const breathe = 1 + 0.05 * tween(f, 0, frames, (t) => t); // slow push over the whole card
  return (
    <AbsoluteFill>
      {/* dim the persistent background so the type reads, but let its grid and light show through */}
      <AbsoluteFill style={{opacity: inP * (1 - out), background: 'radial-gradient(ellipse at 50% 44%, rgba(10,29,56,0.80) 0%, rgba(5,14,29,0.95) 72%)'}} />
      <AbsoluteFill style={{transform: `translateX(${-out * 240}px)`, opacity: 1 - out, filter: out > 0.05 ? `blur(${(out * 7).toFixed(1)}px)` : undefined}}>
        {/* mint key light behind the title */}
        <div style={{position: 'absolute', left: 960 - 620, top: 480 - 330, width: 1240, height: 660, borderRadius: '50%', background: `radial-gradient(closest-side, ${ROLE.buying}26, transparent)`, opacity: tween(f, 2, 24), transform: `scale(${breathe})`}} />

        {/* ghost numeral */}
        <div style={{position: 'absolute', left: 0, width: 1920, top: 130, textAlign: 'center', fontFamily: FONT.num, fontWeight: 700, fontSize: 720, lineHeight: 1, color: 'transparent', WebkitTextStroke: `2px ${ROLE.buying}`, opacity: 0.2 * tween(f, 0, 18), transform: `scale(${breathe * (1.1 - 0.1 * tween(f, 0, 22))})`, whiteSpace: 'nowrap'}}>{nn}</div>

        {/* kicker */}
        <div style={{position: 'absolute', left: 0, width: 1920, top: 336, textAlign: 'center', fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.caption, letterSpacing: 10, textTransform: 'uppercase', color: C.muted}}>
          <MaskLine start={5} dur={16}>
            Chapter <span style={{color: ROLE.buying, fontFamily: FONT.num}}>{nn}</span> of 04
          </MaskLine>
        </div>

        {/* title */}
        <div style={{position: 'absolute', left: 0, width: 1920, top: 392, textAlign: 'center', fontFamily: FONT.num, fontWeight: 700, fontSize: TITLE, lineHeight: 1.05, color: C.text, textShadow: heroShadow(ROLE.buying)}}>
          <MaskLine start={9} dur={22}>{ch.title}</MaskLine>
        </div>

        {/* accent rule */}
        {(() => { const w = 260 * tween(f, 20, 22, glide); return <div style={{position: 'absolute', left: 960 - w / 2, top: 620, width: w, height: 4, borderRadius: 2, background: ROLE.buying, boxShadow: `0 0 18px ${ROLE.buying}88`}} />; })()}

        {/* subtitle */}
        <div style={{position: 'absolute', left: 0, width: 1920, top: 660, textAlign: 'center', fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.name, color: C.muted}}>
          <MaskLine start={22} dur={18}>{ch.sub}</MaskLine>
        </div>

        {/* roadmap strip */}
        <div style={{position: 'absolute', left: NODE_X(0), top: STRIP_Y + NODE / 2 - 1.5, width: NODE_X(3) - NODE_X(0), height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.14)', opacity: tween(f, 3, 12)}} />
        <div style={{position: 'absolute', left: NODE_X(0), top: STRIP_Y + NODE / 2 - 1.5, width: lineTo - NODE_X(0), height: 3, borderRadius: 2, background: ROLE.buying, boxShadow: `0 0 14px ${ROLE.buying}99`}} />
        {CHAPTER_LIST.map((c, i) => {
          const pop = tween(f, 4 + i * 4, 16, snap);
          const done = i < n - 1;
          const active = i === n - 1;
          const lit = active ? tween(f, 8 + 34 * 0.9, 10, glide) : done ? tween(f, 8 + (34 * i) / Math.max(1, n - 1), 10, glide) : 0;
          const ring = active ? ((f - 26) % 34) / 34 : -1; // a soft pulse leaving the active node, looping
          return (
            <React.Fragment key={c.id}>
              <div style={{position: 'absolute', left: NODE_X(i) - NODE / 2, top: STRIP_Y, width: NODE, height: NODE, opacity: Math.min(1, pop * 1.4), transform: `scale(${0.4 + 0.6 * pop + (active ? 0.18 * lit : 0)})`}}>
                {active && ring >= 0 && f > 26 && (
                  <div style={{position: 'absolute', inset: 0, borderRadius: '50%', border: `2px solid ${ROLE.buying}`, opacity: 0.55 * (1 - ring), transform: `scale(${1 + ring * 1.1})`}} />
                )}
                <div style={{position: 'absolute', inset: 0, borderRadius: '50%', boxSizing: 'border-box', border: `3px solid ${lit > 0.01 || active || done ? ROLE.buying : 'rgba(141,162,187,0.55)'}`, background: active ? `linear-gradient(rgba(61,240,168,${0.25 + 0.75 * lit}), rgba(61,240,168,${0.25 + 0.75 * lit})), ${C.navy3}` : done ? `linear-gradient(rgba(61,240,168,${0.16 * lit}), rgba(61,240,168,${0.16 * lit})), ${C.navy3}` : C.navy3, boxShadow: active ? `0 0 ${34 * lit}px ${ROLE.buying}aa` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.num, fontWeight: 700, fontSize: 26, fontVariantNumeric: 'tabular-nums', color: active ? (lit > 0.5 ? C.navy3 : ROLE.buying) : done ? ROLE.buying : C.muted}}>
                  {String(c.n).padStart(2, '0')}
                </div>
              </div>
              <div style={{position: 'absolute', left: NODE_X(i) - 170, width: 340, top: STRIP_Y + NODE + 18, textAlign: 'center', fontFamily: FONT.text, fontWeight: active ? 700 : 600, fontSize: TYPE.caption, letterSpacing: 1, color: active ? C.text : C.muted, opacity: (active ? 1 : done ? 0.85 : 0.55) * tween(f, 8 + i * 4, 14)}}>{c.title}</div>
            </React.Fragment>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
