/**
 * Background3: the background of every video 3 part. It wraps video 2's Background (navy gradient, key light, grid, depth layer,
 * vignette, grain) and adds, behind the content: a gradient mesh of slow blobs in the part's accent tint (PART_TINT3);
 * and over it: a soft vignette and a moving grain (tiled noise that shifts every other design frame).
 * Camera: the content is scaled by a slow continuous drift (<= DRIFT3.maxScale, a 20 s sine) plus a short push on each reveal
 * (`reveals`: design frames in the PART timeline, e.g. HERO_BEATS_P4). Video 2's own 4 % whole-part drift is switched off.
 * All numbers inside the content are tabular (a scoped style rule), so counting digits do not jitter.
 * Timing and text of the scenes are untouched. Not rendered: mesh strength and grain visibility are estimates.
 */
import {fx} from '../fx';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useDesignFrame} from '../../clock';
import {Background} from '../../components/Background';
import {BACKDROP3, DRIFT3, PART_TINT3, REVEAL_PUSH3} from '../system3';

const GRAIN_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/></filter><rect width="240" height="240" filter="url(#n)" opacity="0.9"/></svg>',
)}`;

export interface Background3Props {
  /** part number 1 to 9: picks the accent tint */
  part: number;
  /** design frames (in the part timeline) of the reveals that get a push */
  reveals?: readonly number[];
  /** override the tint */
  tint?: string;
  children?: React.ReactNode;
}

export const Background3: React.FC<Background3Props> = ({part, reveals = [], tint, children}) => {
  const f = useDesignFrame();
  const color = tint ?? PART_TINT3[part] ?? PART_TINT3[1];
  const t = f / 30;
  const a = (x: number, ph = 0) => Math.sin(t * x + ph);
  // camera: slow drift (0 -> maxScale -> 0 over the period) + a decaying push per reveal
  const drift = DRIFT3.maxScale * (0.5 - 0.5 * Math.cos((2 * Math.PI * t) / DRIFT3.periodS));
  let push = 0;
  for (const at of reveals) {
    if (f < at) continue;
    const rise = Math.min(1, (f - at) / REVEAL_PUSH3.riseFrames);
    push += REVEAL_PUSH3.scale * rise * Math.exp(-(f - at) / REVEAL_PUSH3.decayFrames);
  }
  const scale = 1 + drift + Math.min(push, REVEAL_PUSH3.scale * 1.5);
  const gx = Math.floor(f / 2) * 37;
  const gy = Math.floor(f / 2) * 53;
  return (
    <Background grid={1} brand={0} drift={false} glowColor={color}>
      {/* gradient mesh, behind the content */}
      <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: fx('noblend') ? 'normal' : 'screen'}}>
        <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 1100px 800px at ${20 + 6 * a(0.17)}% ${22 + 5 * a(0.13, 1)}%, ${color}33 0%, transparent 70%)`}} />
        <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 1000px 760px at ${80 + 6 * a(0.15, 2)}% ${78 + 5 * a(0.19, 3)}%, ${color}26 0%, transparent 72%)`}} />
        <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 800px 600px at ${55 + 8 * a(0.11, 4)}% ${48 + 6 * a(0.09, 5)}%, #7DD3FC14 0%, transparent 70%)`}} />
        {[0, 1, 2, 3, 4].map((i) => {
          const mx = 14 + ((i * 21 + t * (1.2 + i * 0.25)) % 78);
          const my = 18 + Math.sin(t * (0.28 + i * 0.07) + i * 1.9) * 16 + i * 12;
          const op = 0.08 + 0.06 * Math.sin(t * 0.7 + i * 1.4);
          return <div key={i} style={{position: 'absolute', left: `${mx}%`, top: `${my}%`, width: 4 + (i % 2) * 2, height: 4 + (i % 2) * 2, borderRadius: '50%', background: color, opacity: op, boxShadow: `0 0 14px ${color}`}} />;
        })}
      </AbsoluteFill>
      <style>{'.v3-nums, .v3-nums * {font-variant-numeric: tabular-nums; font-feature-settings: "tnum" 1, "lnum" 1;}'}</style>
      <AbsoluteFill className="v3-nums" style={{transform: `scale(${scale})`, transformOrigin: '50% 50%'}}>{children}</AbsoluteFill>
      {/* soft vignette (fixed) and moving grain over everything */}
      <AbsoluteFill style={{background: BACKDROP3.vignette, pointerEvents: 'none'}} />
      <AbsoluteFill style={{pointerEvents: 'none', opacity: fx('nograin') ? 0 : BACKDROP3.grain.opacity, mixBlendMode: fx('noblend') ? 'normal' : 'overlay', backgroundImage: `url("${GRAIN_SVG}")`, backgroundSize: '240px 240px', backgroundPosition: `${gx}px ${gy}px`}} />
    </Background>
  );
};
