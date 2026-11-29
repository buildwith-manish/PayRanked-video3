/** Composition "Thumb3" (1280x720 still). Variants: "strip" (work week) and "gap" (wage bar against needed bar). */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {F, tabular} from '../theme';
import {COLORS, COPY, needed, rentDays, UNKNOWN, wage, WORK_DAYS, type Thumb3Variant} from './content';

export const THUMB_W = 1280;
export const THUMB_H = 720;
const X = 540; // left edge of the text and graphic column
const COL = 690;

/** Cutout on the left, about a third of the frame wide, cropped tight (head and collar). */
const Face: React.FC = () => (
  <>
    <div style={{position: 'absolute', left: 0, top: 0, width: 470, height: THUMB_H, background: COLORS.panel}} />
    <Img src={staticFile('avatar-b.png')} style={{position: 'absolute', left: -80, top: 8, width: 636}} />
  </>
);

const Headline: React.FC<{lines: string[]; top: number; size: number}> = ({lines, top, size}) => (
  <div style={{position: 'absolute', left: X, top, width: COL, color: COLORS.text, fontFamily: F.display, fontWeight: 700, fontSize: size, lineHeight: 1.04, whiteSpace: 'nowrap', ...tabular}}>
    {lines.map((l) => (
      <div key={l}>{l}</div>
    ))}
  </div>
);

const Strip: React.FC = () => {
  const gapPx = 14;
  const w = (COL - gapPx * (WORK_DAYS.length - 1)) / WORK_DAYS.length;
  return (
    <>
      {WORK_DAYS.map((day, i) => {
        const fill = Math.min(1, Math.max(0, (rentDays ?? 0) - i));
        return (
          <div key={day} style={{position: 'absolute', left: X + i * (w + gapPx), top: 430, width: w, height: 190, borderRadius: 14, overflow: 'hidden', background: COLORS.base}}>
            <div style={{width: w * fill, height: '100%', background: COLORS.red}} />
          </div>
        );
      })}
    </>
  );
};

const GapBars: React.FC<{figure: string}> = ({figure}) => {
  const share = wage !== null && needed !== null ? wage / needed : 0;
  const bar: React.CSSProperties = {position: 'absolute', left: X, height: 64, borderRadius: 10};
  return (
    <>
      <div style={{...bar, top: 390, width: COL, background: COLORS.text}} />
      <div style={{...bar, top: 468, width: COL, background: COLORS.red}} />
      <div style={{...bar, top: 468, width: COL * share, background: COLORS.wage}} />
      <div style={{position: 'absolute', left: X, top: 548, width: COL, textAlign: 'right', color: COLORS.red, fontFamily: F.display, fontWeight: 700, fontSize: 104, lineHeight: 1, ...tabular}}>{figure}</div>
    </>
  );
};

export const Thumb3: React.FC<{variant: Thumb3Variant}> = ({variant}) => {
  const copy = COPY[variant];
  const missing = [...copy.headline, copy.figure ?? '', variant === 'strip' ? String(rentDays ?? UNKNOWN) : String(wage ?? UNKNOWN) + String(needed ?? UNKNOWN)];
  if (missing.some((s) => s.includes(UNKNOWN))) throw new Error(`Thumb3 ${variant}: a figure is UNKNOWN in affordability.json`);
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <Face />
      {variant === 'strip' ? (
        <>
          <Headline lines={copy.headline} top={146} size={106} />
          <Strip />
        </>
      ) : (
        <>
          <Headline lines={copy.headline} top={48} size={150} />
          <GapBars figure={copy.figure ?? UNKNOWN} />
        </>
      )}
    </AbsoluteFill>
  );
};
