import React from 'react';
import type {CSSProperties, ReactNode} from 'react';

export interface GlassCardProps {
  children: ReactNode;
  width?: number | string;
  height?: number | string;
  /** Extra style, merged last (wins over the glass defaults below except where noted). */
  style?: CSSProperties;
  className?: string;
}

/**
 * iOS "frosted glass" card: backdrop blur, translucent white fill, a 1px hairline border and a soft shadow.
 * Pure presentational component — no frame reads, so it composes with `enter()`/`enterStyle()` from motion4.ts
 * for its appear animation (opacity/transform/filter are left to the caller via `style`).
 */
export const GlassCard: React.FC<GlassCardProps> = ({children, width, height, style, className}) => (
  <div
    className={className}
    style={{
      width,
      height,
      borderRadius: 32,
      background: 'rgba(255,255,255,0.08)',
      border: '1px solid rgba(255,255,255,0.15)',
      boxShadow: '0 24px 64px rgba(0,0,0,0.35), 0 2px 8px rgba(0,0,0,0.2)',
      backdropFilter: 'blur(30px)',
      WebkitBackdropFilter: 'blur(30px)',
      ...style,
    }}
  >
    {children}
  </div>
);
