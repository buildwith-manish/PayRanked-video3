import React from 'react';
import type {CSSProperties} from 'react';
import {useTheme} from '../tokens/ThemeProvider';
import {safeRect, unit} from '../tokens/helpers';
import {textStyle} from '../tokens/text';
import type {Theme, TypeRole} from '../tokens/types';
import {layoutText} from './layout';
import {detectDirection, hasConnectedScript, metricsForWeight, type FontMetrics} from './metrics';
import type {Direction, RevealMode, TextAlign} from './types';
import {unitEnter, unitStyle, type UnitMotion} from './unitMotion';

/** Props for {@link RevealText}. */
export interface RevealTextProps {
  /** The text. "\n" forces a line break. */
  text: string;
  /** Current frame number (passed in; no Remotion hook is read). */
  frame: number;
  /** What enters as one unit. Default 'words'. 'chars' falls back to words for connected scripts (Arabic, Indic). */
  mode?: RevealMode;
  /** Second the first unit begins. Default 0. */
  start?: number;
  /** Seconds between consecutive units. Default 0.12 lines / 0.07 words / 0.025 chars. */
  gap?: number;
  /** Spring response in seconds. Default theme.motion.spring.SMOOTH. */
  response?: number;
  /** Rise distance in px at the 1080 design size, scaled to the canvas; 12-24 recommended. Default 18. */
  rise?: number;
  /** Starting blur in px. Default 8. */
  blur?: number;
  /** Starting scale. Default 1. */
  scale?: number;
  /** Clip each line so units rise out of a baseline (iOS title style). Default false. */
  mask?: boolean;
  /** 'ltr' | 'rtl' | 'auto'. Default 'auto'. */
  direction?: Direction;
  /** Logical alignment inside the box. Default 'start'. */
  align?: TextAlign;
  /** Theme type role. Default 'display'. */
  role?: TypeRole;
  /** Theme colour name or any CSS colour. Default 'primary'. */
  color?: 'primary' | 'secondary' | 'tertiary' | 'accent' | (string & {});
  /** Overrides the role's weight. */
  weight?: 'regular' | 'bold';
  /** Font size in canvas px. Default: the role's size scaled to the canvas. */
  fontSize?: number;
  /** Unitless line-height multiplier. Default: the role's. */
  lineHeight?: number;
  /** Box width in canvas px. Default: the width of the theme's title safe area. */
  maxWidth?: number;
  /** Line limit used for the overflow flag and wrapping decisions. */
  maxLines?: number;
  /** Width table of the font. Default: the shipped Inter table nearest the weight. */
  metrics?: FontMetrics;
  /** Overrides the theme (default: nearest ThemeProvider). */
  theme?: Theme;
  /** Frame rate override (default theme.canvas.fps). */
  fps?: number;
  style?: CSSProperties;
  className?: string;
}

const DEFAULT_GAP: Record<RevealMode, number> = {lines: 0.12, words: 0.07, chars: 0.025};
const MASK_PAD_Y = 0.12;
const MASK_PAD_X = 0.5;

/**
 * Staggered text reveal with the standard enter (opacity, rise 12-24 px, blur 8 -> 0) on an iOS spring.
 * Line breaks come from a precomputed width table (no DOM measurement), so the same lines appear in every render
 * worker. Pure: a function of `frame`.
 *
 * @example
 * <RevealText text="Where your paycheck goes furthest" frame={frame} mode="lines" mask start={0.4} maxWidth={1400} />
 */
export const RevealText: React.FC<RevealTextProps> = (props) => {
  const ctx = useTheme();
  const theme = props.theme ?? ctx;
  const {text, frame, start = 0, mask = false, align = 'start', role = 'display', maxWidth, maxLines, style, className} = props;
  const fps = props.fps ?? theme.canvas.fps;
  const time = frame / fps;
  const u = unit(theme);

  const base = textStyle(theme, role, {color: props.color, weight: props.weight});
  const fontSize = props.fontSize ?? (base.fontSize as number);
  const lineHeight = props.lineHeight ?? (base.lineHeight as number);
  const numericWeight = theme.weights[props.weight ?? theme.type[role].weight];
  const metrics = props.metrics ?? metricsForWeight(numericWeight);
  const trackingEm = theme.type[role].tracking;
  const width = maxWidth ?? safeRect(theme, 'title').width;

  const dir = !props.direction || props.direction === 'auto' ? detectDirection(text) : props.direction;
  const requested = props.mode ?? 'words';
  const mode: RevealMode = requested === 'chars' && hasConnectedScript(text) ? 'words' : requested;
  const gap = props.gap ?? DEFAULT_GAP[mode];

  const lineBox = fontSize * lineHeight;
  const motion: UnitMotion = {
    response: props.response ?? theme.motion.spring.SMOOTH,
    rise: mask ? lineBox * (1 + MASK_PAD_Y) : (props.rise ?? 18) * u,
    blur: props.blur ?? 8,
    scale: props.scale ?? 1,
    fastFade: mask,
  };

  const layout = layoutText(text, {fontSize, metrics, letterSpacingEm: trackingEm, maxWidth: width, maxLines, lineHeight});
  let wordCounter = 0;
  let charCounter = 0;

  const lines = layout.lines.map((line, li) => {
    const words = line.words.map((w, wi) => {
      const isLast = wi === line.words.length - 1;
      const space = isLast ? null : ' ';
      if (mode === 'words') {
        const s = unitEnter(time, start + wordCounter++ * gap, motion);
        return (
          <React.Fragment key={wi}>
            <span style={{display: 'inline-block', ...unitStyle(s)}}>{w.text}</span>
            {space}
          </React.Fragment>
        );
      }
      if (mode === 'chars') {
        const chars = Array.from(w.text).map((ch, ci) => {
          const s = unitEnter(time, start + charCounter++ * gap, motion);
          return (
            <span key={ci} style={{display: 'inline-block', ...unitStyle(s)}}>
              {ch}
            </span>
          );
        });
        return (
          <React.Fragment key={wi}>
            <span style={{display: 'inline-block'}}>{chars}</span>
            {space}
          </React.Fragment>
        );
      }
      return (
        <React.Fragment key={wi}>
          {w.text}
          {space}
        </React.Fragment>
      );
    });
    const lineStyle: CSSProperties = {whiteSpace: 'nowrap'};
    const inner =
      mode === 'lines' ? (
        <div style={{...lineStyle, ...unitStyle(unitEnter(time, start + li * gap, motion))}}>{words}</div>
      ) : (
        <div style={lineStyle}>{words}</div>
      );
    if (!mask) return <React.Fragment key={li}>{inner}</React.Fragment>;
    return (
      <div
        key={li}
        style={{
          overflow: 'hidden',
          padding: `${MASK_PAD_Y}em ${MASK_PAD_X}em`,
          margin: `${-MASK_PAD_Y}em ${-MASK_PAD_X}em`,
        }}
      >
        {inner}
      </div>
    );
  });

  return (
    <div
      className={className}
      dir={dir}
      style={{
        ...base,
        fontSize,
        lineHeight,
        width,
        direction: dir,
        textAlign: align === 'start' ? 'start' : align === 'end' ? 'end' : 'center',
        ...style,
      }}
    >
      {lines}
    </div>
  );
};
