/**
 * AmbientBackground v3: Video 4's "always alive" background layer. Built so the glass in front of it has real
 * colour and contrast to blur, while the palette stays restrained (navy base, mint-led, teal and violet as quiet
 * supporting tints):
 *  - 4 colour orbs (navy depth, mint, teal/blue, faint violet) at ~35-45% alpha, each with its own drift period
 *    (14-20s) and an amplitude of 10-14% of the layer width, so the motion reads on a phone-sized screen
 *  - NO layer-wide filter: blur(). Every orb softens itself with a multi-stop radial-gradient falloff, which is
 *    much cheaper to render and avoids a full-layer filter pass every frame
 *  - a single key light whose centre can move on both axes (glowX/glowY) to follow the current hero element
 *  - vignette and animated grain (grain also breaks up gradient banding)
 *
 * Pure function of (frame, glowX, glowY, glowColor) only — no useCurrentFrame() inside this file — so it is safe
 * for Remotion's parallel (multi-process) renderer, same as every other Video 4 motion primitive.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {W, H} from '../../theme';
import {idleDrift} from '../motion4';
import {AMBIENT, COLOR, rgba} from '../tokens4';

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

interface Orb {
  color: string;
  /** Peak alpha at the orb's centre (0-1). */
  alpha: number;
  /** Base position, in % of the layer. */
  cx: number;
  cy: number;
  /** Drift amplitude (idleDrift's [-1,1] times this), in % of the layer. X is 10-14% of layer width. */
  rangeX: number;
  rangeY: number;
  /** Drift period for X in seconds (14-20s). Y runs on 1.3x this so the path doesn't repeat quickly. */
  periodSeconds: number;
  /** Frame offset so orbs don't drift in lockstep. */
  phaseFrames: number;
  /** Radial extent in px. */
  width: number;
  height: number;
}

// Navy gives far-plane depth, mint leads, teal and violet are quiet supporting tints so the glass has colour to blur.
const ORBS: Orb[] = [
  {color: AMBIENT.orbNavy, alpha: 0.45, cx: 22, cy: 24, rangeX: 10, rangeY: 8, periodSeconds: 20, phaseFrames: 0, width: 1300, height: 950},
  {color: AMBIENT.orbMint, alpha: 0.42, cx: 76, cy: 76, rangeX: 12, rangeY: 9, periodSeconds: 16, phaseFrames: 140, width: 1000, height: 760},
  {color: AMBIENT.orbTeal, alpha: 0.38, cx: 66, cy: 40, rangeX: 14, rangeY: 10, periodSeconds: 18, phaseFrames: 420, width: 920, height: 700},
  {color: AMBIENT.orbViolet, alpha: 0.35, cx: 26, cy: 68, rangeX: 11, rangeY: 8, periodSeconds: 14, phaseFrames: 700, width: 860, height: 660},
];

/** Smooth, multi-stop falloff (centre -> transparent) so the orb needs no filter blur and has no visible edge. */
const orbGradient = (o: Orb, x: number, y: number): string => {
  const c = (a: number) => rgba(o.color, o.alpha * a);
  return `radial-gradient(ellipse ${o.width}px ${o.height}px at ${x}% ${y}%, ${c(1)} 0%, ${c(0.78)} 14%, ${c(0.5)} 30%, ${c(0.24)} 48%, ${c(0.08)} 62%, ${c(0)} 74%)`;
};

export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({frame, glowX = W / 2, glowY = H / 2, glowColor = COLOR.mint}) => {
  // Grain: shifts a couple of pixels every other frame, same cadence Background3 uses.
  const gx = Math.floor(frame / 2) * 37;
  const gy = Math.floor(frame / 2) * 53;

  return (
    <AbsoluteFill
      style={{
        // Extra stops in the base gradient keep an 8-bit dark ramp from banding.
        background: `linear-gradient(160deg, ${AMBIENT.baseFrom} 0%, ${AMBIENT.baseMid} 42%, ${AMBIENT.baseMid} 58%, ${AMBIENT.baseTo} 100%)`,
      }}
    >
      {/* Colour orbs: one layer, one blend, no filter. Each orb is a radial-gradient that fades itself out. */}
      <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen'}}>
        {ORBS.map((o, i) => {
          const dx = idleDrift(frame + o.phaseFrames, o.periodSeconds) * o.rangeX;
          const dy = idleDrift(frame + o.phaseFrames, o.periodSeconds * 1.3) * o.rangeY;
          return <div key={i} style={{position: 'absolute', inset: 0, background: orbGradient(o, o.cx + dx, o.cy + dy)}} />;
        })}
      </AbsoluteFill>

      {/* Key light: one soft glow, aimed behind whatever the current hero element is. Moves on both axes. */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: `radial-gradient(circle at ${glowX}px ${glowY}px, ${glowColor} 0%, transparent 42%)`,
          opacity: 0.16,
        }}
      />

      {/* Vignette: pulls the eye back to centre every frame. */}
      <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(ellipse at center, transparent 58%, ${AMBIENT.vignette} 100%)`}} />

      {/* Grain: barely perceptible, sells "shot on camera" and breaks up banding on the dark gradient. */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          opacity: AMBIENT.grainOpacity,
          mixBlendMode: 'overlay',
          backgroundImage: `url("${GRAIN_SVG}")`,
          backgroundSize: '240px 240px',
          backgroundPosition: `${gx}px ${gy}px`,
        }}
      />
    </AbsoluteFill>
  );
};
