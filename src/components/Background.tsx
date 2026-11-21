import React from 'react';
import {AbsoluteFill, interpolate, random, useVideoConfig} from 'remotion';
import {C, F} from '../theme';
import {K, useDesignFrame} from '../clock';

/* ------------------------------------------------------------------ colour helpers */
const hex = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const mixHex = (a: string, b: string, t: number) => {
  const [r1, g1, b1] = hex(a);
  const [r2, g2, b2] = hex(b);
  const m = (x: number, y: number) => Math.round(x + (y - x) * t).toString(16).padStart(2, '0');
  return `#${m(r1, r2)}${m(g1, g2)}${m(b1, b2)}`;
};

/**
 * One lighting mood per section. `mood` runs 0 -> 1 over the video: 0 is the cool method look, about 0.65 is the warmer
 * reveal (countdown end, rent break, twist) and 1 is the calm mint of the takeaway and outro. The base gradient and the
 * single key light both interpolate between these stops, so the change is gradual and adds no new element.
 */
const MOOD_STOPS = [
  {at: 0, top: '#133A6B', mid: '#0A1D38', key: '#3DF0A8', keyOpacity: 0.2},
  {at: 0.65, top: '#2A3358', mid: '#12192F', key: '#E9C27A', keyOpacity: 0.15},
  {at: 1, top: '#0F4448', mid: '#08202A', key: '#3DF0A8', keyOpacity: 0.19},
];
const moodLook = (mood: number) => {
  const m = Math.min(1, Math.max(0, mood));
  const i = m <= MOOD_STOPS[1].at ? 0 : 1;
  const a = MOOD_STOPS[i];
  const b = MOOD_STOPS[i + 1];
  const t = (m - a.at) / (b.at - a.at);
  return {
    top: mixHex(a.top, b.top, t),
    mid: mixHex(a.mid, b.mid, t),
    key: mixHex(a.key, b.key, t),
    keyOpacity: a.keyOpacity + (b.keyOpacity - a.keyOpacity) * t,
  };
};

/**
 * Navy gradient, one soft key light that follows the hero element, a grid that fades toward the edges, a slow low-contrast
 * depth layer, a faint brand coin-ring, vignette and fine grain. Layers move at different speeds against the camera.
 */
export const Background: React.FC<{
  /** Key light centre: put it behind whatever the hero element is. */
  glowX?: number;
  glowY?: number;
  glowColor?: string;
  tint?: number;
  children?: React.ReactNode;
  drift?: boolean;
  /** Camera position in px (world units). Layers behind the action slide the opposite way at different rates, for parallax. */
  parallax?: [number, number];
  /** 0 cool (method) .. 0.65 warm (reveal) .. 1 mint (end). */
  mood?: number;
  /** 0..1: how much of the grid shows. Full in data scenes, faint elsewhere. */
  grid?: number;
  /** 0..1: how much of the faint "P" coin ring shows. 0 in data-dense scenes (twist, takeaway) where it would sit behind numbers. */
  brand?: number;
}> = ({glowX: glowXProp, glowY: glowYProp, glowColor, tint = 0, children, drift = true, parallax = [0, 0], mood = 0, grid = 1, brand = 1}) => {
  const frame = useDesignFrame();
  const {durationInFrames, width: W, height: H} = useVideoConfig(); // composition size: the same background serves 1920x1080 and 1080x1920
  const glowX = glowXProp ?? W / 2, glowY = glowYProp ?? H / 2;
  const camera = drift ? interpolate(frame, [0, durationInFrames / K], [1, 1.04], {extrapolateRight: 'clamp'}) : 1;
  const gridShift = (frame * 0.25) % 80;
  const look = moodLook(mood);
  const keyColor = glowColor ?? look.key;
  const pulse = look.keyOpacity + 0.03 * Math.sin(frame / 18);
  // the grid is drawn through a radial mask, so it is strongest around the key light and gone at the frame edges
  const gridMask = `radial-gradient(ellipse 62% 66% at ${glowX}px ${glowY}px, #000 0%, transparent 100%)`;
  return (
    <AbsoluteFill style={{background: `linear-gradient(160deg, ${look.top} 0%, ${look.mid} 55%, ${C.navy3} 100%)`}}>
      <DepthLayer frame={frame} parallax={parallax} W={W} H={H} />
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
          backgroundPosition: `${gridShift - parallax[0] * 0.12}px ${gridShift * 0.6 + parallax[1] * 0.12}px`,
          opacity: grid,
          WebkitMaskImage: gridMask,
          maskImage: gridMask,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${glowX + Math.sin(frame / 90) * 20 - parallax[0] * 0.25}px ${glowY + parallax[1] * 0.25}px, ${keyColor} 0%, transparent 38%)`,
          opacity: pulse + tint,
        }}
      />
      <BrandRing frame={frame} parallax={parallax} show={brand} W={W} H={H} />
      <AbsoluteFill style={{transform: `scale(${camera})`, transformOrigin: '50% 50%'}}>{children}</AbsoluteFill>
      <AbsoluteFill
        style={{background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}}
      />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.025, mixBlendMode: 'overlay'}}>
        <filter id="grain">
          {/* `frame` is already the 30fps design clock; floor it so grain reseeds once per design frame
              (~30/s) instead of every render frame (60/s), which read as busy/flickery. */}
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.floor(frame) % 7} />
        </filter>
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ depth layer */
/** Large, very low-contrast, slow shapes in blue-teal navy tones. They shift less than the foreground when the camera moves,
 *  so the scene reads as having a far plane. No warm colours and no bright centres: they should read as air, not stains. */
const depthFor = (W: number, H: number) => Array.from({length: 6}, (_, i) => ({
  x: 160 + random(`dx${i}`) * (W - 320),
  y: 120 + random(`dy${i}`) * (H - 240),
  r: 280 + random(`dr${i}`) * 200,
  depth: 0.12 + random(`dd${i}`) * 0.18,
  o: 0.05 + random(`do${i}`) * 0.035,
  color: i % 2 ? '#2F6F9E' : '#1F8F8A',
}));

const DepthLayer: React.FC<{frame: number; parallax: [number, number]; W: number; H: number}> = ({frame, parallax, W, H}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {depthFor(W, H).map((b, i) => (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: b.x - b.r - parallax[0] * b.depth * 0.5 + Math.sin(frame / (420 + i * 40) + i) * 40,
          top: b.y - b.r + parallax[1] * b.depth * 0.5 + Math.cos(frame / (480 + i * 35) + i) * 30,
          width: b.r * 2,
          height: b.r * 2,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${b.color} 0%, transparent 70%)`,
          opacity: b.o,
        }}
      />
    ))}
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ brand shape */
/** A faint coin ring with a "P" in it, bottom right, far behind everything. A signature, not a graphic: about 4 % opacity. */
const BrandRing: React.FC<{frame: number; parallax: [number, number]; show: number; W: number; H: number}> = ({frame, parallax, show, W, H}) => show < 0.005 ? null : (
  <svg
    width={560}
    height={560}
    viewBox="-380 -380 760 760"
    style={{
      position: 'absolute',
      // whole ring inside the 1920x1080 frame (centre 1604, 764; outer circle radius 258 px, so >= 50 px from the edges even with parallax)
      left: W - 596 - parallax[0] * 0.06, // 1324 / 484 at 1920x1080: the same corner placement in any frame size
      top: H - 596 + parallax[1] * 0.06,
      opacity: 0.045 * show,
      pointerEvents: 'none',
      transform: `rotate(${frame * 0.02}deg)`,
    }}
  >
    <circle r={350} fill="none" stroke="#E8EEF7" strokeWidth={5} />
    <circle r={318} fill="none" stroke="#E8EEF7" strokeWidth={2} strokeDasharray="3 14" />
    <circle r={250} fill="none" stroke="#E8EEF7" strokeWidth={3} />
    <g transform={`rotate(${-frame * 0.02})`}>
      <text x={0} y={92} textAnchor="middle" fontFamily={F.display} fontWeight={700} fontSize={290} fill="#E8EEF7">P</text>
    </g>
  </svg>
);
