/**
 * Chapters: a zero-duration overlay for V3-Full. Mounted ONCE in Full3.tsx above the parts, on the MASTER timeline (design frame 0 =
 * start of the voiceover), so it adds no frame and moves nothing. At each chapter start, for CHAPTER_TIMING.total (2 s):
 * a thin amber vertical line (the 30% line motif) with a short fading tail sweeps left to right, and the tag "CHAPTER 02 OF 06" and the
 * title rise from behind a mask line in the lower third, over a soft dark gradient that sits behind the text only (no full-screen
 * scrim, no blur). Nothing of it stays after the 2 s. (The top progress hairline was removed.)
 *
 * Keep-clear zones (never drawn on): the countdown rail strip (top right), the kicker (top left, y < HERO_ZONE3.top) and the footer
 * strip (y >= FOOTER_STRIP3.top). The line spans only HERO_ZONE3's y range; the gradient ends above the footer strip.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useDesignFrame} from '../clock';
import {C} from '../theme';
import {ramp} from '../motion';
import {MaskLine} from '../components/MaskText';
import {CHAPTERS, CHAPTER_STARTS, CHAPTER_TIMING as T} from './chapters';
import {EASE3, FONT3, FOOTER_STRIP3, HERO_ZONE3, NUM3, ROLE3, SAFE, TYPE, TYPE3} from './system3';

/**
 * Text block anchored by its BOTTOM edge (so a font-metric error cannot push it out of the lower third): the title's line box ends at
 * TITLE_BOTTOM, which puts its baseline at about y 938 (inside y 880 to 970, clear of the footer strip at 998).
 */
const TITLE_BOTTOM = 952;
const TITLE_TOP = TITLE_BOTTOM - TYPE.title;
const TAG_GAP = 18;
const TAG_TOP = TITLE_TOP - TAG_GAP - TYPE3.labelMin;
/** Gradient box: starts above the tag, ends 6 px above the footer strip. Wide and tall enough for the longest title. */
const GRAD_TOP = TAG_TOP - 110;
const GRAD_H = FOOTER_STRIP3.top - 6 - GRAD_TOP;
const GRAD_W = 1680;
const TAIL_W = 140; // fading tail behind the line

const pad2 = (n: number) => String(n).padStart(2, '0');

const Overlay: React.FC<{start: number; local: number; n: number; title: string}> = ({start, local, n, title}) => {
  // MaskLine reads the master clock itself, so its start / leaveAt are MASTER design frames (chapter start + offset).
  // line: enters across the frame, then leaves
  const sweepP = ramp(local, 0, T.sweep, EASE3.enter);
  const lineOut = ramp(local, T.sweep, T.sweep + T.lineOut, EASE3.exit);
  const lineX = sweepP * (SAFE.right - SAFE.left) + SAFE.left - 2; // from the left margin to the right margin
  const lineA = (1 - lineOut) * (sweepP > 0 ? 1 : 0);
  // gradient: in with the sweep, out with the text
  const gradIn = ramp(local, 0, T.sweep, EASE3.enter);
  const gradOut = ramp(local, T.total - T.lineOut - 4, T.total - 4, EASE3.exit);
  const gradA = gradIn * (1 - gradOut);
  // text leaves behind its mask so everything is hidden at T.total
  const titleLeave = T.total - Math.round(T.titleDur * 0.7);
  const tagLeave = T.total - Math.round(T.tagDur * 0.7) - 4;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* soft dark gradient behind the text only: dense core (reads over bright scenes), long soft falloff (scene stays visible) */}
      <div
        style={{
          position: 'absolute', left: 0, top: GRAD_TOP, width: GRAD_W, height: GRAD_H, opacity: gradA,
          background: `radial-gradient(ellipse 100% 100% at 5% 64%, ${C.navy3}F2 0%, ${C.navy3}D9 34%, ${C.navy3}80 62%, ${C.navy3}00 100%)`,
        }}
      />
      {/* the amber line + its tail: only inside the hero zone's y range, so they never cross the rail, the kicker or the footer */}
      <div
        style={{
          position: 'absolute', left: lineX - TAIL_W, top: HERO_ZONE3.top, width: TAIL_W, height: HERO_ZONE3.height,
          background: `linear-gradient(90deg, ${ROLE3.need}00 0%, ${ROLE3.need}40 100%)`, opacity: lineA,
        }}
      />
      <div
        style={{
          position: 'absolute', left: lineX, top: HERO_ZONE3.top, width: 4, height: HERO_ZONE3.height,
          background: ROLE3.need, opacity: lineA, borderRadius: 2, boxShadow: `0 0 18px ${ROLE3.need}66`,
        }}
      />
      {/* tag + title, left aligned at the margin */}
      <div style={{position: 'absolute', left: SAFE.left, top: TAG_TOP, whiteSpace: 'nowrap', fontFamily: FONT3.label, fontWeight: 700, fontSize: TYPE3.labelMin, lineHeight: 1, letterSpacing: 8, textTransform: 'uppercase', color: ROLE3.need, textShadow: '0 2px 12px rgba(2,6,14,0.7)', ...NUM3}}>
        <MaskLine start={start + T.tagAt} dur={T.tagDur} leaveAt={start + tagLeave}>
          {`Chapter ${pad2(n)} of ${pad2(CHAPTERS.length)}`}
        </MaskLine>
      </div>
      <div style={{position: 'absolute', left: SAFE.left, top: TITLE_TOP, whiteSpace: 'nowrap', fontFamily: FONT3.num, fontWeight: 700, fontSize: TYPE.title, lineHeight: 1, color: C.text, textShadow: '0 2px 10px rgba(2,6,14,0.75), 0 6px 28px rgba(2,6,14,0.6)'}}>
        <MaskLine start={start + T.titleAt} dur={T.titleDur} leaveAt={start + titleLeave}>{title}</MaskLine>
      </div>
    </AbsoluteFill>
  );
};

export const Chapters: React.FC = () => {
  const f = useDesignFrame(); // master design frame (the component is mounted outside every Sequence)
  const i = CHAPTERS.findIndex((_, k) => f >= CHAPTER_STARTS[k] && f < CHAPTER_STARTS[k] + T.total);
  if (i < 0) return null; // outside the 2 s windows nothing is drawn
  const c = CHAPTERS[i];
  return <Overlay start={CHAPTER_STARTS[i]} local={f - CHAPTER_STARTS[i]} n={c.n} title={c.title} />;
};
