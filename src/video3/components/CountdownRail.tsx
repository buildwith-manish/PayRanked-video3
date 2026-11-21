import React from 'react';
import {useDesignFrame} from '../../clock';
import {glide, tween} from '../../motion';
import {C, W as FRAME_W, mix} from '../../theme';
import {countdown} from '../data';
import {EASE3, FONT3, MOTION, NUM3, RAIL_STRIP3 as RAIL3, ROLE3, TYPE3} from '../system3';

export interface CountdownRailProps {
  /** The number now lit (data.ts countdownNumber of the city on screen). */
  current: number;
  /** Design frame (30 fps, in the caller's timeline) when `current` lights. Pass localStart(id) + cueFrame(id, word). */
  at: number;
  /** Design frames the connector takes to draw and the new circle takes to scale in. Default RAIL_DRAW_FRAMES (18). */
  dur?: number;
  /** The number that was lit before. The connector to `current` draws from it. Omit on the first appearance (the rail fades in instead). */
  prev?: number;
  /** The numbers on the rail, first to last. Default every countdownNumber from data.ts (10 ... 1). */
  numbers?: readonly number[];
  /** Layout. Default 'horizontal'. */
  orientation?: 'horizontal' | 'vertical';
  /** Space the rail may use along its axis, in px, from the first circle's edge to the last one's. Default: the whole strip (horizontal RAIL3.width minus one active circle, vertical 640). */
  length?: number;
  /** Colour of the active circle and of the part of the rail already passed. Default ROLE3.need. */
  color?: string;
  /** Design frame when the rail leaves (fades over MOTION.exitFrames). Omit to stay. */
  exitAt?: number;
  /**
   * Snap into the reserved corner strip (RAIL3 here = RAIL_STRIP3: top-right, 64 px high) whatever top / right / left the caller gave.
   * Default: on when `style.position` is 'absolute' (every scene places it that way), off otherwise (the component sheet's grid cell).
   */
  corner?: boolean;
  style?: React.CSSProperties;
}

/** Design frames the connector to the next circle takes to draw (EASE3.enter) while the new circle scales in. */
export const RAIL_DRAW_FRAMES = 18;
export const RAIL_GAP_MIN = 14;      // every pair of circles is at least this far apart, edge to edge
const GAP_MAX = 24;                  // when the rail has room to spare (fewer numbers) the gap stops growing here
const NODE = 40;                     // diameter of a circle that is not active
const ACTIVE = RAIL3.height;         // the active circle is the strip's height (64), ring included
const LINE = 3;                      // connector thickness
const RING = 4;                      // dark band between the active circle's outer ring and its fill
const DEFAULT_LEN = {horizontal: RAIL3.width - ACTIVE, vertical: 640} as const;

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);

/**
 * A persistent progress rail, 10 to 1. Circles sit edge to edge with one equal gap (>= RAIL_GAP_MIN, 14 px) and a 3 px connector
 * line in each gap: muted for the part still to come, the role colour for the part already passed. The active circle is larger
 * and ringed. When the rank advances, the connector to the new circle draws over `dur` (18) design frames on EASE3.enter while
 * that circle scales up and the old one scales down; because one grows exactly as the other shrinks, the rail's total length
 * never changes. The whole rail is 64 px high and fits the reserved strip (560 px wide, top-right). Numerals are 28 px (the floor)
 * and 36 px on the active circle. Keep it mounted across the whole countdown.
 */
export const CountdownRail: React.FC<CountdownRailProps> = ({
  current, at, dur = RAIL_DRAW_FRAMES, prev, numbers, orientation = 'horizontal', length, color = ROLE3.need, exitAt, corner, style,
}) => {
  const f = useDesignFrame();
  const list = numbers ?? countdown.map((m) => m.countdownNumber);
  const horizontal = orientation === 'horizontal';
  const n = list.length;
  const idxOf = (v: number) => Math.max(list.indexOf(v), 0);
  const fromIdx = prev === undefined ? idxOf(current) : idxOf(prev);
  const toIdx = idxOf(current);
  const pos = fromIdx + (toIdx - fromIdx) * tween(f, at, dur, EASE3.enter); // fractional index of the active circle; connectors fill up to it
  const enter = prev === undefined ? tween(f, at, MOTION.enterFrames, glide) : 1;
  const exit = exitAt === undefined ? 0 : tween(f, exitAt, MOTION.exitFrames, glide);
  const opacity = enter * (1 - exit);

  // equal gap: whatever the strip has left after the circles, shared by the n - 1 gaps (never below 14, never above 24)
  const room = (length ?? DEFAULT_LEN[orientation]) + ACTIVE;
  const gap = n > 1 ? Math.min(Math.max((room - (n - 1) * NODE - ACTIVE) / (n - 1), RAIL_GAP_MIN), GAP_MAX) : 0;

  // how active each circle is (1 on the active one, falling to 0 a step away) and its size; the sizes always add up to the same total
  const act = list.map((_, i) => Math.max(1 - Math.abs(i - pos), 0));
  const size = act.map((s) => NODE + (ACTIVE - NODE) * s);
  const start: number[] = [];
  size.reduce((x, s, i) => { start[i] = x; return x + s + gap; }, 0);
  const span = size.reduce((a, b) => a + b, 0) + Math.max(n - 1, 0) * gap;

  const place = (m: number, sz: number): React.CSSProperties =>
    horizontal ? {left: m, top: (ACTIVE - sz) / 2, width: sz, height: sz} : {top: m, left: (ACTIVE - sz) / 2, width: sz, height: sz};

  const upcoming = mix(C.muted, C.navy3, 0.35);

  const snapped = corner ?? style?.position === 'absolute';
  const cornerStyle: React.CSSProperties = snapped && horizontal
    ? {position: 'absolute', left: 'auto', bottom: 'auto', right: FRAME_W - RAIL3.right, top: RAIL3.top}
    : {};

  return (
    <div style={{position: 'relative', width: horizontal ? span : ACTIVE, height: horizontal ? ACTIVE : span, opacity, fontFamily: FONT3.num, ...style, ...cornerStyle}}>
      {/* connectors: one per gap, muted underneath, the role colour drawn over it up to the active circle */}
      {list.slice(0, -1).map((v, k) => {
        const m = start[k] + size[k];
        const fill = clamp01(pos - k);
        const along = (p: number, len: number): React.CSSProperties =>
          horizontal ? {left: m + p, top: (ACTIVE - LINE) / 2, width: len, height: LINE} : {top: m + p, left: (ACTIVE - LINE) / 2, height: len, width: LINE};
        return (
          <React.Fragment key={`c${v}`}>
            <div style={{position: 'absolute', ...along(0, gap), background: upcoming, borderRadius: LINE / 2}} />
            {fill > 0 && <div style={{position: 'absolute', ...along(0, gap * fill), background: color, borderRadius: LINE / 2}} />}
          </React.Fragment>
        );
      })}
      {list.map((v, i) => {
        const s = act[i];
        const reached = clamp01(pos - i + 1); // 1 once the rail has arrived at this circle (stays 1 after it has passed)
        const pulse = s > 0.8 ? 0.5 + 0.5 * Math.sin(f / 9) : 0;
        return (
          <div key={v} style={{position: 'absolute', ...place(start[i], size[i]), borderRadius: '50%', boxSizing: 'border-box',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: mix(C.navy3, color, Math.max(s, reached * 0.28)),
            border: `3px solid ${mix(ROLE3.ghost, color, reached)}`,
            boxShadow: `inset 0 0 0 ${Math.round(RING * s)}px ${C.navy3}${s > 0 ? `, 0 0 ${Math.round((14 + 10 * pulse) * s)}px ${color}${s > 0.8 ? 'BB' : '99'}` : ''}`,
            color: mix(mix(ROLE3.ghost, C.text, reached), C.navy3, s), fontWeight: 700, lineHeight: 1,
            fontSize: TYPE3.floor + s * (TYPE3.labelMin - TYPE3.floor), ...NUM3}}>
            {v}
          </div>
        );
      })}
    </div>
  );
};
