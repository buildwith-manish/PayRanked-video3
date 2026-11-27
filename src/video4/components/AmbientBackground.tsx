/**
 * AmbientBackground: Video 4's "always alive" background layer. Replaces HookScene's previously-static
 * `linear-gradient(160deg, navy3 -> navy2 -> navy1)` with the same base gradient plus 2-3 soft radial-gradient
 * "blobs" that each drift independently (different idleDrift() period/phase, so they never move in sync), and a
 * subtle animated grain on top.
 *
 * The grain technique (a tiled feTurbulence SVG, shifted a couple of pixels every other frame) is not new: it
 * reuses src/video3/components/Background3.tsx's GRAIN_SVG approach rather than pulling in @remotion/noise for
 * something this file already solves.
 *
 * Pure function of `frame` only — no useCurrentFrame() inside this file — so it is safe for Remotion's parallel
 * (multi-process) renderer, same as every other Video 4 motion primitive.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../../theme';
import {idleDrift} from '../motion4';

export interface AmbientBackgroundProps {
  /** Current render frame (Video 4's 60fps clock). */
  frame: number;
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

const BLOBS: Blob[] = [
  {color: C.navy1, cx: 22, cy: 24, rangeX: 7, rangeY: 5, periodSeconds: 26, phaseFrames: 0, width: 1100, height: 820},
  {color: C.emerald, cx: 78, cy: 76, rangeX: 6, rangeY: 6, periodSeconds: 19, phaseFrames: 140, width: 980, height: 760},
  {color: C.mint, cx: 54, cy: 46, rangeX: 5, rangeY: 4, periodSeconds: 33, phaseFrames: 260, width: 820, height: 620},
];

export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({frame}) => {
  // Grain: shifts a couple of pixels every other frame, same cadence Background3 uses.
  const gx = Math.floor(frame / 2) * 37;
  const gy = Math.floor(frame / 2) * 53;

  return (
    <AbsoluteFill style={{background: `linear-gradient(160deg, ${C.navy3} 0%, ${C.navy2} 55%, ${C.navy1} 100%)`}}>
      <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen'}}>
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
