import React from 'react';
import type {CSSProperties, ReactNode} from 'react';
import {sec} from '../clock4';
import {GLASS, RADIUS, SHIMMER, glassSurface, glassRim} from '../tokens4';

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
 * iOS glass card (v2), built from tokens4 `GLASS.card`:
 *  - faint dark underlay + 135deg translucent-white gradient (readable text over bright orbs)
 *  - backdrop-filter blur(24px) saturate(180%)
 *  - 1px specular rim (gradient ring via mask, bright top-left fading to ~0 bottom-right)
 *  - inset top highlight, plus a tight contact shadow and a wide soft shadow
 * Pure presentational component — no internal frame reads — so it composes with `enter()`/`enterStyle()` for its
 * appear animation. NOTE: backdrop-filter only samples what is behind the card inside the nearest "backdrop root";
 * an ancestor with opacity < 1 or a CSS filter (i.e. enterStyle() mid-entrance) is a backdrop root, so the glass
 * shows its un-blurred underlay until the entrance settles. Keep the glass itself out of those ancestors where the
 * background should show through.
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

  const tier = GLASS.card;

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width,
        height,
        borderRadius: RADIUS.card,
        overflow: 'hidden',
        ...glassSurface(tier),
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
            background: SHIMMER,
            mixBlendMode: 'screen',
          }}
        />
      ) : null}
      <div aria-hidden style={glassRim(tier)} />
    </div>
  );
};
