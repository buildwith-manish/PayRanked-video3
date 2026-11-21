import React from 'react';
import {useDesignFrame} from '../../clock';
import {glide, tween} from '../../motion';
import {C, mix} from '../../theme';
import {DAYS_IN_YEAR, dayOfYearLabel} from '../data';
import {FONT3, MOTION, NUM3, ROLE3, TYPE, TYPE3, xFor} from '../system3';

export interface FreedomCalendarProps {
  /** Day of the year rent is paid off (data.ts freedomDay). */
  freedomDay: number;
  /** Design frame (30 fps, in the caller's timeline) when the scrubber starts to fill. */
  at: number;
  /** Design frames the scrubber takes to reach freedomDay. Default MOTION.countFrames. */
  dur?: number;
  /** When the flag drops in. Default: right after the scrubber arrives (at + dur). Pass a cueFrame to sync to a word. */
  flagAt?: number;
  /** When the year-end marker appears. Default: at (it is part of the frame of the strip). */
  endAt?: number;
  /** full: tall strip with month names, flag date and day count; compact: slimmer strip for lists, month ticks only. */
  variant?: 'full' | 'compact';
  /** Total width in px. Default 1500 (full) / 900 (compact). */
  width?: number;
  /** Flag text. Default dayOfYearLabel(freedomDay) (data.ts). */
  flagLabel?: string;
  /** Text after the flag date (full only), e.g. the day count. Default `day ${freedomDay}`; '' for none. */
  flagSub?: string;
  /** Year-end marker label. Default dayOfYearLabel(DAYS_IN_YEAR); '' for none. */
  endLabel?: string;
  /** Scrubber colour (the days you work just for rent). Default ROLE3.gap. */
  color?: string;
  /** NEW. Larger full strip for a hero beat: thicker strip, bigger flag date, month names and labels. Ignored for compact. Default false. */
  big?: boolean;
  style?: React.CSSProperties;
}

const DEFAULT_WIDTH = {full: 1500, compact: 900} as const;
const STRIP_H = {full: 72, compact: 40} as const;
const MONTH_COLOR = mix(C.muted, '#ffffff', 0.5);

/**
 * Month start days (0-based day-of-year offsets), derived from calendar month lengths of a non-leap year so the strip
 * matches DAYS_IN_YEAR. Nothing typed: lengths come from Date.
 */
const NON_LEAP = new Date(Date.UTC(2023, 0, 1)).getUTCFullYear();
const MONTHS = Array.from({length: 12}, (_, m) => m);
const monthLen = (m: number): number => new Date(Date.UTC(NON_LEAP, m + 1, 0)).getUTCDate();
const monthStart = (m: number): number => MONTHS.slice(0, m).reduce((s, k) => s + monthLen(k), 0);
const monthName = (m: number): string => new Date(Date.UTC(NON_LEAP, m, 1)).toLocaleString('en-US', {month: 'short', timeZone: 'UTC'});

/**
 * One year as a strip: month ticks, a scrubber that fills to freedomDay, a flag with the date, and a year-end marker.
 * Order of motion: strip + year-end marker (endAt) -> scrubber fills (at, dur) -> flag drops in (flagAt).
 * Every label is at least 36 px. Vertical stack, top to bottom: flag text, the year-end label row, the strip, the month names.
 * The year-end label never shares a row with the flag text; if the flag pole would cross it (freedom day near the year end)
 * the year-end label moves under the strip instead, so nothing overlaps.
 */
export const FreedomCalendar: React.FC<FreedomCalendarProps> = ({
  freedomDay, at, dur = MOTION.countFrames, flagAt, endAt, variant = 'full', width, flagLabel, flagSub, endLabel,
  color = ROLE3.gap, big = false, style,
}) => {
  const f = useDesignFrame();
  const full = variant === 'full';
  const W = width ?? DEFAULT_WIDTH[variant];
  const grand = full && big;
  const stripH = grand ? 112 : STRIP_H[variant];
  const labelSize = TYPE3.labelMin + (full ? 4 : 0) + (grand ? 8 : 0); // 40 full, 36 compact, 48 big
  const monthSize = TYPE3.labelMin + (grand ? 8 : 0);                  // month names: 36, 44 big
  const subSize = TYPE3.label + (grand ? 8 : 0);                       // day count after the flag date: 40, 48 big
  const flagSize = grand ? TYPE3.hero - 16 : full ? TYPE.figure : TYPE3.support; // flag date: 144 big, 104 full, 64 compact

  const tFlag = flagAt ?? at + dur;
  const tEnd = endAt ?? at;
  const fLabel = flagLabel ?? dayOfYearLabel(freedomDay);
  const fSub = flagSub ?? `day ${freedomDay}`;
  const eLabel = endLabel ?? dayOfYearLabel(DAYS_IN_YEAR);

  const freedomPx = xFor(freedomDay, DAYS_IN_YEAR, W);
  const grow = tween(f, at, dur, glide);
  const flagP = tween(f, tFlag, MOTION.enterFrames, glide);
  const endP = tween(f, tEnd, MOTION.enterFrames, glide);
  const stripIn = tween(f, tEnd, MOTION.enterFrames, glide);

  const eW = eLabel.length * labelSize * 0.6;
  const endClash = !!eLabel && W - freedomPx < eW + 28;      // the flag pole would cross the year-end label
  const endRow = eLabel && !endClash ? labelSize + 18 : 0;   // year-end label row above the strip
  const flagRoom = flagSize + 12 + endRow;                   // everything above the strip
  const top = flagRoom;
  const monthRow = full ? monthSize + 18 : 0;
  const endBelow = endClash ? labelSize + 12 : 0;            // year-end label under the strip (only when it clashes)
  const height = top + stripH + 10 + monthRow + endBelow;
  const flipFlag = freedomPx > W * 0.6; // flag text hangs to the left of the pole when near the right edge
  const fill = `linear-gradient(180deg, ${mix(color, '#ffffff', 0.25)} 0%, ${color} 50%, ${mix(color, C.navy3, 0.25)} 100%)`;

  return (
    <div style={{position: 'relative', width: W, height, fontFamily: FONT3.label, ...style}}>
      {/* year rail */}
      <div style={{position: 'absolute', left: 0, top, width: W * stripIn, height: stripH, borderRadius: stripH / 2, background: 'rgba(255,255,255,0.12)', border: '2px solid rgba(255,255,255,0.32)', boxSizing: 'border-box', overflow: 'hidden'}} />

      {/* scrubber: fills from day 0 to freedomDay */}
      <div style={{position: 'absolute', left: 0, top, width: freedomPx * grow, height: stripH, borderRadius: stripH / 2, background: fill, boxShadow: `inset 0 2px 0 rgba(255,255,255,0.4), inset 0 -6px 12px rgba(0,0,0,0.16), 0 0 34px ${color}66`}} />
      {grow > 0.02 && grow < 0.99 && (
        <div style={{position: 'absolute', left: freedomPx * grow - 3, top: top - 4, width: 6, height: stripH + 8, borderRadius: 3, background: '#fff', boxShadow: `0 0 18px ${color}`, opacity: 0.9}} />
      )}

      {/* month ticks (+ names in full) */}
      {MONTHS.map((m) => {
        const x = xFor(monthStart(m), DAYS_IN_YEAR, W);
        return (
          <React.Fragment key={m}>
            {m > 0 && <div style={{position: 'absolute', left: x - 1, top: top + stripH * 0.5, width: 2, height: stripH * 0.5, background: 'rgba(255,255,255,0.6)', opacity: stripIn}} />}
            {full && (
              <div style={{position: 'absolute', left: x + 6, top: top + stripH + 10, fontWeight: 600, fontSize: monthSize, lineHeight: 1, color: MONTH_COLOR, opacity: stripIn, whiteSpace: 'nowrap'}}>{monthName(m)}</div>
            )}
          </React.Fragment>
        );
      })}

      {/* year-end marker */}
      <div style={{position: 'absolute', left: W - 3, top: top - 10, width: 6, height: (stripH + 20) * endP, background: MONTH_COLOR, borderRadius: 3, transformOrigin: 'top'}} />
      {eLabel && (
        <div style={{position: 'absolute', left: W, top: endClash ? top + stripH + 10 + monthRow : top - 10 - labelSize - 8, transform: 'translateX(-100%)', opacity: endP, paddingRight: 4, whiteSpace: 'nowrap', fontWeight: 700, fontSize: labelSize, lineHeight: 1, color: MONTH_COLOR, ...NUM3}}>{eLabel}</div>
      )}

      {/* flag at freedomDay */}
      <div style={{position: 'absolute', left: freedomPx - 3, top: top - flagRoom + 10, width: 6, height: (flagRoom + stripH - 10) * flagP, background: C.text, borderRadius: 3, transformOrigin: 'top', boxShadow: '0 0 14px rgba(232,238,247,0.4)'}} />
      <div style={{position: 'absolute', left: freedomPx, top: top - flagRoom, transform: `translateX(${flipFlag ? '-100%' : '0'}) translateY(${(1 - flagP) * -14}px) scale(${0.92 + 0.08 * flagP})`, opacity: flagP, padding: '0 16px', whiteSpace: 'nowrap', textAlign: flipFlag ? 'right' : 'left', lineHeight: 1}}>
        <span style={{fontWeight: 800, fontSize: flagSize, color, ...NUM3, textShadow: `0 0 28px ${color}55`}}>{fLabel}</span>
        {full && fSub && <span style={{marginLeft: 16, fontWeight: 600, fontSize: subSize, color: MONTH_COLOR}}>{fSub}</span>}
      </div>
    </div>
  );
};
