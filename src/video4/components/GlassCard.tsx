import React from 'react';
import type {CSSProperties, ReactNode} from 'react';
import {sec} from '../clock4';

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

const SHIMMER_DURATION_S = 0.3;

export interface GlassCardProps {
  children: ReactNode;
  width?: number | string;
  height?: number | string;
  /** Extra style, merged last (wins over the glass defaults below except where noted). */
  style?: CSSProperties;
  className?: string;
  /** Current render frame (Video 4's 60fps clock). Only required when `shimmerAtFrame` is set. */
  frame?: number;
  /**
   * Render frame a one-shot diagonal highlight sweeps across the card's surface (left-to-right, ~300ms, then
   * disappears). Omit for no shimmer. Pure function of (frame, shimmerAtFrame) — `frame` must be passed in as a
   * prop rather than read internally, so this stays safe for Remotion's parallel renderer.
   */
  shimmerAtFrame?: number;
}

/**
 * iOS "frosted glass" card: backdrop blur, translucent white fill, a 1px hairline border and a soft shadow.
 * Pure presentational component — no internal frame reads, so it composes with `enter()`/`enterStyle()` from
 * motion4.ts for its appear animation (opacity/transform/filter are left to the caller via `style`), and with the
 * optional `shimmerAtFrame` prop (driven by the `frame` prop) for a one-shot highlight sweep.
 */
export const GlassCard: React.FC<GlassCardProps> = ({children, width, height, style, className, frame, shimmerAtFrame}) => {
  let shimmerX = -20; // off the left edge, hidden
  let shimmerOpacity = 0;
  if (shimmerAtFrame !== undefined && frame !== undefined) {
    const elapsed = frame - shimmerAtFrame;
    const durationFrames = sec(SHIMMER_DURATION_S);
    if (elapsed >= 0 && elapsed <= durationFrames) {
      const t = clamp01(elapsed / durationFrames);
      shimmerX = t * 120; // sweeps from off the left edge to off the right edge
      shimmerOpacity = Math.sin(Math.PI * t); // fades in, peaks mid-sweep, fades out
    }
  }

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width,
        height,
        borderRadius: 32,
        background: 'rgba(255,255,255,0.08)',
        border: '1px solid rgba(255,255,255,0.15)',
        boxShadow: '0 24px 64px rgba(0,0,0,0.35), 0 2px 8px rgba(0,0,0,0.2)',
        backdropFilter: 'blur(30px)',
        WebkitBackdropFilter: 'blur(30px)',
        overflow: 'hidden',
        ...style,
      }}
    >
      {children}
      {shimmerOpacity > 0.001 ? (
        <div
          aria-hidden
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${shimmerX}%`,
            width: '14%',
            opacity: shimmerOpacity,
            pointerEvents: 'none',
            background: 'linear-gradient(115deg, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%)',
            mixBlendMode: 'screen',
          }}
        />
      ) : null}
    </div>
  );
};
