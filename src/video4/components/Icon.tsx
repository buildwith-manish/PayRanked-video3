import React from 'react';
import {COLOR, ICON} from '../tokens4';

export type IconName = 'people' | 'home' | 'baby' | 'dollar';

export interface IconProps {
  name: IconName;
  /** Rendered size in px (square). Default 32. */
  size?: number;
  /** Stroke colour. Defaults to the text colour. */
  color?: string;
  style?: React.CSSProperties;
}

/** Path data on a 24x24 grid. Only strokes — no fills — so every icon shares one weight. */
const PATHS: Record<IconName, React.ReactNode> = {
  // kids / people: two figures, the smaller one behind
  people: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <circle cx="17" cy="9.5" r="2.5" />
      <path d="M16.2 14.2c2.9.3 4.8 2.5 4.8 5.8" />
    </>
  ),
  // home / rent
  home: (
    <>
      <path d="M3 11.5 12 4l9 7.5" />
      <path d="M5.5 10v10h13V10" />
      <path d="M10 20v-5.5h4V20" />
    </>
  ),
  // daycare / baby face with a forehead curl
  baby: (
    <>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 5c0-1.6 1-2.6 2.4-2.6" />
      <path d="M9 12.2h.01M15 12.2h.01" />
      <path d="M9 15.6c.8 1 1.8 1.6 3 1.6s2.2-.6 3-1.6" />
    </>
  ),
  // dollar
  dollar: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M14.8 9.3c-.4-1-1.4-1.7-2.8-1.7-1.6 0-2.7.8-2.7 2 0 1.2 1 1.7 2.8 2.1 1.7.4 2.7.9 2.7 2.1 0 1.2-1.1 2.1-2.8 2.1-1.4 0-2.5-.7-2.9-1.8" />
      <path d="M12 6v1.6M12 16.4V18" />
    </>
  ),
};

/** Inline-SVG line icon. One 2px stroke at the 24px grid (scales with `size`), rounded caps and joins. Pure. */
export const Icon: React.FC<IconProps> = ({name, size = 32, color = COLOR.text, style}) => (
  <svg
    width={size}
    height={size}
    viewBox={`0 0 ${ICON.viewBox} ${ICON.viewBox}`}
    fill="none"
    stroke={color}
    strokeWidth={ICON.stroke}
    strokeLinecap={ICON.cap}
    strokeLinejoin={ICON.join}
    aria-hidden
    style={{display: 'block', flex: 'none', ...style}}
  >
    {PATHS[name]}
  </svg>
);
