/**
 * AmbientBackground: Video 4's "always alive" background layer, v2 — built to read as a top-class iOS/Apple-keynote
 * background rather than flat decorated gradient:
 *  - a restrained 2-colour palette (navy depth + a single mint accent, not three competing hues)
 *  - the accent blob is blurred so the foreground glass/text reads as genuinely in focus in front of it (real
 *    depth of field, not just layers sliding at different parallax speeds)
 *  - a single key light (glowX/glowY/glowColor) that can be aimed at whatever the current hero element is, the
 *    same technique src/components/Background.tsx already uses for video2/3
 *  - a vignette pulling the eye back to centre, same as Background.tsx / Background3.tsx
 *  - the same animated feTurbulence grain technique already used in src/video3/components/Background3.tsx (no new
 *    @remotion/noise dependency pulled in for something this file already solves)
 *
 * Pure function of (frame, glowX, glowY, glowColor) only — no useCurrentFrame() inside this file — so it is safe
 * for Remotion's parallel (multi-process) renderer, same as every other Video 4 motion primitive.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, W, H} from '../../theme';
import {idleDrift} from '../motion4';

export interface AmbientBackgroundProps {
  /** Current render frame (Video 4's 60fps clock). */
  frame: number;
  /** Key light centre, in px (Video 4's 1920x1080 frame) — aim it at whatever the current hero element is. Defaults to centre. */
  glowX?: number;
  glowY?: number;
  glowColor?: string;
}

const GRAIN_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/></filter><rect width="240" height="240" filter="url(#n)" opacity="0.9"/></svg>',
)}`;

interface Blob {
  color: string;
  /** Base position, in % of the layer. */
  cx: number;
  cy: number;
  /** How far idleDrift's [-1,1] output moves this blob, in % of the layer. */
  rangeX: number;
  rangeY: number;
  periodSeconds: number;
  /** Frame offset so blobs don't drift in lockstep. */
  phaseFrames: number;
  width: number;
  height: number;
}

// Two colours only: a deep navy blob for far-plane depth, one mint accent doing all the "colour" work — not three
// hues competing for attention. (Emerald/amber stay reserved for data semantics on the cards themselves.)
const BLOBS: Blob[] = [
  {color: C.navy1, cx: 24, cy: 26, rangeX: 7, rangeY: 5, periodSeconds: 26, phaseFrames: 0, width: 1200, height: 900},
  {color: C.mint, cx: 74, cy: 72, rangeX: 6, rangeY: 6, periodSeconds: 21, phaseFrames: 140, width: 900, height: 700},
];

export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({frame, glowX = W / 2, glowY = H / 2, glowColor = C.mint}) => {
  // Grain: shifts a couple of pixels every other frame, same cadence Background3 uses.
  const gx = Math.floor(frame / 2) * 37;
  const gy = Math.floor(frame / 2) * 53;

  return (
    <AbsoluteFill style={{background: `linear-gradient(160deg, ${C.navy3} 0%, ${C.navy2} 55%, ${C.navy1} 100%)`}}>
      {/* Depth blobs: blurred so the parallax depth is optical (simulated focus pull), not just layers sliding. */}
      <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', filter: 'blur(50px)'}}>
        {BLOBS.map((b, i) => {
          const dx = idleDrift(frame + b.phaseFrames, b.periodSeconds) * b.rangeX;
          const dy = idleDrift(frame + b.phaseFrames, b.periodSeconds * 1.3) * b.rangeY;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                inset: 0,
                background: `radial-gradient(ellipse ${b.width}px ${b.height}px at ${b.cx + dx}% ${b.cy + dy}%, ${b.color}33 0%, transparent 70%)`,
              }}
            />
          );
        })}
      </AbsoluteFill>

      {/* Key light: one soft glow, aimed behind whatever the current hero element is — not symmetric decoration. */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: `radial-gradient(circle at ${glowX}px ${glowY}px, ${glowColor} 0%, transparent 42%)`,
          opacity: 0.16,
        }}
      />

      {/* Vignette: pulls the eye back to centre every frame. */}
      <AbsoluteFill
        style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)'}}
      />

      {/* Grain: barely perceptible, sells "shot on camera" and avoids banding on the dark gradient. */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          opacity: 0.035,
          mixBlendMode: 'overlay',
          backgroundImage: `url("${GRAIN_SVG}")`,
          backgroundSize: '240px 240px',
          backgroundPosition: `${gx}px ${gy}px`,
        }}
      />
    </AbsoluteFill>
  );
};
