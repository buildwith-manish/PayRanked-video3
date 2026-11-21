/**
 * Chapters: a zero-duration overlay for V3-Full. Mounted ONCE in Full3.tsx above the parts, on the MASTER timeline (design frame 0 =
 * start of the voiceover), so it adds no frame and moves nothing. Two things are drawn:
 *
 * 1. At each chapter start, for CHAPTER_TIMING.total (2 s): a thin amber vertical line (the 30% line motif) sweeps left to right, the
 *    tag "CHAPTER 02 OF 06" and the title rise from behind a mask line in the lower third, over a soft dark gradient that sits behind
 *    the text only (no full-screen scrim, no blur). Nothing of it stays after the 2 s.
 * 2. Always: a 4 px hairline along the very top edge (y 0 to 4, outside SAFE) that fills with ROLE3.need up to the current position of
 *    the video, with a small notch at each chapter start. Quiet (opacity 0.5).
 *
 * Keep-clear zones (never drawn on): the countdown rail strip (top right), the kicker (top left, y < HERO_ZONE3.top) and the footer
 * strip (y >= FOOTER_STRIP3.top). The line spans only HERO_ZONE3's y range; the gradient ends above the footer strip.
 */
import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {K, useDesignFrame} from '../clock';
import {C, W} from '../theme';
import {ramp} from '../motion';
import {MaskLine} from '../components/MaskText';
import {CHAPTERS, CHAPTER_STARTS, CHAPTER_TIMING as T} from './chapters';
import {EASE3, FONT3, FOOTER_STRIP3, HERO_ZONE3, NUM3, ROLE3, SAFE, TYPE, TYPE3} from './system3';

/** Title baseline target (px): between y 880 and 970, clear of the footer strip (998 to 1032). */
const TITLE_BASELINE = 926;
/** Distance from the top of an 84 px line box (line-height 1) to its baseline, estimated at 0.84 em. */
const TITLE_TOP = Math.round(TITLE_BASELINE - TYPE.title * 0.84);
const TAG_GAP = 18;
const TAG_TOP = TITLE_TOP - TAG_GAP - TYPE3.labelMin;
/** Gradient box: starts above the tag, ends 6 px above the footer strip. */
const GRAD_TOP = TAG_TOP - 90;
const GRAD_H = FOOTER_STRIP3.top - 6 - GRAD_TOP;
const GRAD_W = 1500;

const pad2 = (n: number) => String(n).padStart(2, '0');

const Overlay: React.FC<{start: number; local: number; n: number; title: string}> = ({start, local, n, title}) => {
  // MaskLine reads the master clock itself, so its start / leaveAt are MASTER design frames (chapter start + offset).
  // line: enters across the frame, then leaves
  const sweepP = ramp(local, 0, T.sweep, EASE3.enter);
  const lineOut = ramp(local, T.sweep, T.sweep + T.lineOut, EASE3.exit);
  const lineX = sweepP * (SAFE.right - SAFE.left) + SAFE.left - 2; // from the left margin to the right margin
  // gradient: in with the sweep, out with the text
  const gradIn = ramp(local, 0, T.sweep, EASE3.enter);
  const gradOut = ramp(local, T.total - T.lineOut - 4, T.total - 4, EASE3.exit);
  const gradA = gradIn * (1 - gradOut);
  // text leaves behind its mask so everything is hidden at T.total
  const titleLeave = T.total - Math.round(T.titleDur * 0.7);
  const tagLeave = T.total - Math.round(T.tagDur * 0.7) - 4;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* soft dark gradient behind the text only */}
      <div
        style={{
          position: 'absolute', left: 0, top: GRAD_TOP, width: GRAD_W, height: GRAD_H, opacity: gradA,
          background: `radial-gradient(ellipse 100% 100% at 6% 62%, ${C.navy3}E6 0%, ${C.navy3}B3 42%, ${C.navy3}00 100%)`,
        }}
      />
      {/* the amber line: only inside the hero zone's y range, so it never crosses the rail, the kicker or the footer */}
      <div
        style={{
          position: 'absolute', left: lineX, top: HERO_ZONE3.top, width: 4, height: HERO_ZONE3.height,
          background: ROLE3.need, opacity: (1 - lineOut) * (sweepP > 0 ? 1 : 0), borderRadius: 2,
          boxShadow: `0 0 18px ${ROLE3.need}66`,
        }}
      />
      {/* tag + title, left aligned at the margin */}
      <div style={{position: 'absolute', left: SAFE.left, top: TAG_TOP, whiteSpace: 'nowrap', fontFamily: FONT3.label, fontWeight: 700, fontSize: TYPE3.labelMin, lineHeight: 1, letterSpacing: 8, textTransform: 'uppercase', color: ROLE3.need, ...NUM3}}>
        <MaskLine start={start + T.tagAt} dur={T.tagDur} leaveAt={start + tagLeave}>
          {`Chapter ${pad2(n)} of ${pad2(CHAPTERS.length)}`}
        </MaskLine>
      </div>
      <div style={{position: 'absolute', left: SAFE.left, top: TITLE_TOP, whiteSpace: 'nowrap', fontFamily: FONT3.num, fontWeight: 700, fontSize: TYPE.title, lineHeight: 1, color: C.text, textShadow: '0 6px 24px rgba(2,6,14,0.55)'}}>
        <MaskLine start={start + T.titleAt} dur={T.titleDur} leaveAt={start + titleLeave}>{title}</MaskLine>
      </div>
    </AbsoluteFill>
  );
};

/** The hairline at the very top edge: track, fill up to the current position, one notch per chapter start. */
const Progress: React.FC<{f: number; total: number}> = ({f, total}) => {
  const p = Math.min(1, Math.max(0, f / total));
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 4, opacity: 0.5}}>
      <div style={{position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.22)'}} />
      <div style={{position: 'absolute', left: 0, top: 0, height: 4, width: p * W, background: ROLE3.need}} />
      {CHAPTER_STARTS.map((s, i) => (
        <div key={i} style={{position: 'absolute', left: Math.min(W - 3, (s / total) * W), top: 0, width: 3, height: 12, background: C.text}} />
      ))}
    </div>
  );
};

export const Chapters: React.FC = () => {
  const f = useDesignFrame(); // master design frame (the component is mounted outside every Sequence)
  const {durationInFrames} = useVideoConfig();
  const total = durationInFrames / K; // design frames of the whole video
  const active = CHAPTERS.find((c, i) => f >= CHAPTER_STARTS[i] && f < CHAPTER_STARTS[i] + T.total);
  const i = active ? CHAPTERS.indexOf(active) : -1;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <Progress f={f} total={total} />
      {active ? <Overlay start={CHAPTER_STARTS[i]} local={f - CHAPTER_STARTS[i]} n={active.n} title={active.title} /> : null}
    </AbsoluteFill>
  );
};
