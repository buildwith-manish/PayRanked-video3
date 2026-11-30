/** Composition "Thumb3" (1280x720 still): face with soft rim light, "THE 30% LIE", house icon with a red down arrow, faint skyline. */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {F, tabular} from '../theme';
import {COLORS, COPY, UNKNOWN} from './content';

export const THUMB_W = 1280;
export const THUMB_H = 720;
const X = 650; // left edge of the text column

// Deterministic skyline (no randomness): building width, height in px.
const SKY = [[70, 150], [60, 230], [80, 120], [55, 300], [75, 190], [65, 260], [90, 140], [60, 340], [80, 210], [70, 170], [60, 280], [85, 130]];
const Skyline: React.FC = () => {
  let x = 560;
  return (
    <svg width={THUMB_W} height={THUMB_H} style={{position: 'absolute', left: 0, top: 0, opacity: 0.17}}>
      {SKY.map(([w, h], i) => {
        const r = <rect key={i} x={x} y={THUMB_H - h} width={w - 4} height={h} fill="#8FB2E8" />;
        x += w;
        return r;
      })}
    </svg>
  );
};

const Face: React.FC = () => (
  <Img
    src={staticFile('thumbnail-assets/face/face_blazerWhite_concern_right.png')}
    style={{position: 'absolute', left: -224, top: 6, height: THUMB_H, filter: `drop-shadow(5px 0 9px ${COLORS.rim}88) drop-shadow(-4px -2px 8px ${COLORS.rim}44)`}}
  />
);

/** House with a red arrow pointing down: "rent is falling out of reach". */
const HouseDown: React.FC = () => (
  <svg width={300} height={250} viewBox="0 0 300 250" style={{position: 'absolute', left: X, top: 410}}>
    <path d="M20 120 L120 30 L220 120" fill="none" stroke="#fff" strokeWidth={16} strokeLinejoin="round" strokeLinecap="round" />
    <path d="M45 105 V215 H195 V105" fill="none" stroke="#fff" strokeWidth={16} strokeLinejoin="round" />
    <rect x={105} y={150} width={30} height={65} fill="#fff" />
    <path d="M255 60 V190 M215 150 L255 192 L295 150" fill="none" stroke={COLORS.red} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Thumb3: React.FC = () => {
  if (COPY.headline.some((l) => l.includes(UNKNOWN))) throw new Error('Thumb3: the rule percentage is UNKNOWN in affordability.json');
  const [top, red] = COPY.headline;
  const line: React.CSSProperties = {color: COLORS.text, fontFamily: F.display, fontWeight: 700, fontSize: 128, lineHeight: 1.0, whiteSpace: 'nowrap', ...tabular};
  return (
    <AbsoluteFill style={{background: 'linear-gradient(90deg, #12264A 0%, #08142A 35%, #03070F 100%)', overflow: 'hidden'}}>
      <Skyline />
      <Face />
      <div style={{position: 'absolute', left: X, top: 70}}>
        <div style={line}>{top}</div>
        <div style={{...line, color: COLORS.red}}>{red}</div>
      </div>
      <HouseDown />
    </AbsoluteFill>
  );
};
