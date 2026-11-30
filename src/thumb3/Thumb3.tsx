/** Composition "Thumb3" (1280x720 still): face left, "0/10 CITIES AFFORDABLE", wage vs needed bars, red gap. */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {F, tabular} from '../theme';
import {COLORS, COPY, needed, UNKNOWN, wage} from './content';

export const THUMB_W = 1280;
export const THUMB_H = 720;
const X = 520; // left edge of the text column
const COL = 720;
const PANEL_W = 480;
const o = 3; // outline thickness in px

/** Cut-out on the left (about a third of the frame), with a thin light outline. */
const Face: React.FC = () => (
  <div style={{position: 'absolute', left: 0, top: 0, width: PANEL_W, height: THUMB_H, background: COLORS.panel, overflow: 'hidden'}}>
    <Img
      src={staticFile('thumbnail-assets/face/face_blazerWhite_concern_right.png')}
      style={{
        position: 'absolute', left: -200, top: 40, height: THUMB_H,
        filter: [[o, 0], [-o, 0], [0, o], [0, -o]].map(([x, y]) => `drop-shadow(${x}px ${y}px 0 ${COLORS.outline})`).join(' '),
      }}
    />
  </div>
);

export const Thumb3: React.FC = () => {
  if (wage === null || needed === null || COPY.figure === UNKNOWN) throw new Error('Thumb3: a figure is UNKNOWN in affordability.json');
  const share = wage / needed;
  const bar: React.CSSProperties = {position: 'absolute', left: X, height: 64, borderRadius: 10};
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <Face />
      <div style={{position: 'absolute', left: X, top: 44, width: COL, color: COLORS.text, fontFamily: F.display, fontWeight: 700, fontSize: 98, lineHeight: 1.04, whiteSpace: 'nowrap', ...tabular}}>
        {COPY.headline.map((l) => (
          <div key={l}>{l}</div>
        ))}
      </div>
      <div style={{...bar, top: 312, width: COL, background: COLORS.text}} />
      <div style={{...bar, top: 390, width: COL, background: COLORS.red}} />
      <div style={{...bar, top: 390, width: COL * share, background: COLORS.wage}} />
      <div style={{position: 'absolute', left: X, top: 480, width: COL, textAlign: 'left', color: COLORS.red, fontFamily: F.display, fontWeight: 700, fontSize: 120, lineHeight: 1, ...tabular}}>{COPY.figure}</div>
    </AbsoluteFill>
  );
};
