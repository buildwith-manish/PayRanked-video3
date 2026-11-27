import React from 'react';
import type {ReactNode} from 'react';
import {C} from '../../theme';
import {iosSpring, SPRING} from '../motion4';
import {sec} from '../clock4';

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

export interface MorphPillProps {
  /** Compact content: shown collapsed (e.g. an icon + short label). */
  compact: ReactNode;
  /** Expanded content: shown once morphed open (e.g. icon + fuller label + detail). */
  expanded: ReactNode;
  /** Current render frame (Video 4's 60fps clock). */
  frame: number;
  /** Render frame the pill starts expanding. Before this, shows `compact` at rest. */
  expandAtFrame: number;
  /** Render frame the pill starts collapsing back, if any. Omit to stay expanded once opened. */
  collapseAtFrame?: number;
  compactWidth?: number;
  expandedWidth?: number;
  height?: number;
  /** Spring response in seconds. Default SPRING.SNAPPY (quick, chip-sized element). */
  response?: number;
  background?: string;
}

/**
 * Dynamic-Island-style pill: morphs its width (and cross-fades compact <-> expanded content) on an iOS critically
 * damped spring — no bounce, no hard overshoot, by construction of iosSpring(). Pure function of (frame,
 * expandAtFrame, collapseAtFrame); safe for Remotion's parallel renderer.
 */
export const MorphPill: React.FC<MorphPillProps> = ({
  compact,
  expanded,
  frame,
  expandAtFrame,
  collapseAtFrame,
  compactWidth = 220,
  expandedWidth = 560,
  height = 72,
  response = SPRING.SNAPPY,
  background = 'rgba(20,20,22,0.72)',
}) => {
  // openness: 0 = fully compact, 1 = fully expanded.
  let openness: number;
  if (frame < expandAtFrame) {
    openness = 0;
  } else if (collapseAtFrame !== undefined && frame >= collapseAtFrame) {
    const tClose = (frame - collapseAtFrame) / sec(response * 1.6);
    openness = clamp01(1 - iosSpring(tClose, response));
  } else {
    const tOpen = (frame - expandAtFrame) / sec(response * 1.6);
    openness = clamp01(iosSpring(tOpen, response));
  }

  const width = compactWidth + (expandedWidth - compactWidth) * openness;
  const radius = height / 2; // pill stays fully rounded at every width, like the Dynamic Island

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        borderRadius: radius,
        background,
        border: '1px solid rgba(255,255,255,0.12)',
        boxShadow: '0 12px 32px rgba(0,0,0,0.45)',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: C.text,
      }}
    >
      <div style={{position: 'absolute', opacity: clamp01(1 - openness * 1.6), transform: `scale(${1 - openness * 0.08})`}}>{compact}</div>
      <div style={{position: 'absolute', opacity: clamp01(openness * 1.6 - 0.6), transform: `scale(${0.92 + openness * 0.08})`}}>{expanded}</div>
    </div>
  );
};
