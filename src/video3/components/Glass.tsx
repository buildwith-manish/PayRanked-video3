import React from 'react';
import {GLASS3, RADIUS3, SHADOW3, glassStyle3} from '../system3';
import type {Radius3, ShadowLevel3} from '../system3';

export interface GlassProps {
  /** Shadow level: 1 resting (chips), 2 raised (cards, default), 3 floating (hero panel). See SHADOW3. */
  level?: ShadowLevel3;
  /** Corner radius: a RADIUS3 key or px. Default 'card' (24, squircle). */
  radius?: Radius3 | number;
  /** Role colour for a thin inner ring (use ROLE3.*). Omit for none. */
  accent?: string;
  /** Inner padding in px. Default 0 (the caller lays out its own content). */
  padding?: number | string;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

/**
 * The video 3 glass surface (iOS migration, step 4): squircle corners, translucent fill, 1 px inner top highlight, soft layered shadow
 * (all from system3.ts: RADIUS3, SHADOW3, GLASS3). Static: it does not animate; wrap it in whatever enters or exits it.
 * No backdrop blur (GLASS3.blur is 0), so text on or behind it is never blurred. position: relative with the size its content or `style`
 * gives it; place it with `style`. No scene uses it yet.
 */
export const Glass: React.FC<GlassProps> = ({level = 2, radius = 'card', accent, padding = 0, children, style}) => (
  <div style={{position: 'relative', boxSizing: 'border-box', padding, ...glassStyle3({level, radius, accent}), ...style}}>{children}</div>
);

/** Re-exported so a caller can size a Glass from the same scale without a second import. */
export {GLASS3, RADIUS3, SHADOW3};
