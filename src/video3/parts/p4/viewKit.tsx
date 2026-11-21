/**
 * Shared kit for the four views of Part 4: accent colours, the view-number strip, the hero box that fills the frame, and the
 * ghost list that carries every other city at low weight on the side.
 * All frame props are DESIGN frames in the caller's timeline.
 * Layout (px, 1920x1080): strip at the top, hero box left of the ghost column, ghost column on the right, footer below.
 */
import React from 'react';
import {useDesignFrame} from '../../../clock';
import {CARD, FONT, FOOTER, MOTION, ROLE3, SAFE, TYPE} from '../../system3';
import {Presence, ramp} from './presence';

/** How many views there are (the four lenses). */
export const VIEW_COUNT = 4;

/** One accent per view. None of them is a meaning colour (earn / need / gap / clear): sky, violet, pink, lime. */
export const VIEW_ACCENT = ['#38BDF8', '#8B7CF6', '#F472B6', '#BEF264'] as const;
export type ViewNumber = 1 | 2 | 3 | 4;
export const accentOf = (view: ViewNumber): string => VIEW_ACCENT[view - 1];

export const STRIP_H = 132;
/** Ghost column width. 360 (the max) = 28 px padding + 5 px rail + 327 px of text: lit "Washington" (800 weight, 160 px) + 24 px gap + "+$27,700" (800 weight, widest tabular digits, 143 px) = 327 px, the tightest pair. */
export const GHOST_W = 360;
/** Minimum clear space between a ghost row's name and its value. */
export const GHOST_NAME_VALUE_GAP = 24;
export const GHOST_ROW_H = 54;
export const GHOST_FONT = 28;

/** The hero fills this box: everything left of the ghost column, between the strip and the footer. */
export const HERO_BOX = {
  left: SAFE.left,
  top: SAFE.top + STRIP_H + 24,
  width: SAFE.right - SAFE.left - GHOST_W - 48,
  height: FOOTER.top - (SAFE.top + STRIP_H + 24) - 24,
};

/** The ghost column sits under the corner counter (which ends about 110 px below SAFE.top). */
export const GHOST_BOX = {right: 1920 - SAFE.right, top: SAFE.top + STRIP_H + 40, width: GHOST_W};

/**
 * Part 4's hero never sits still: a slow breathing push (scale 0 to 1.2 % and back over 20 s, inside the 1.5 % camera limit, PUSH3)
 * plus a 5 px float (3 s period). Pure functions of the design frame, so a view that holds one hero for many seconds still moves
 * on every frame (design rule: something moves at least every 75 frames).
 */
const BREATH_SCALE = 0.012;
const BREATH_FRAMES = 600;
const FLOAT_PX = 5;
const FLOAT_FRAMES = 90;
export const HeroBox: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useDesignFrame();
  const scale = 1 + (BREATH_SCALE * (1 - Math.cos((2 * Math.PI * f) / BREATH_FRAMES))) / 2;
  const dy = FLOAT_PX * Math.sin((2 * Math.PI * f) / FLOAT_FRAMES);
  return (
    <div style={{position: 'absolute', left: HERO_BOX.left, top: HERO_BOX.top, width: HERO_BOX.width, height: HERO_BOX.height, transform: `translateY(${dy}px) scale(${scale})`, transformOrigin: '50% 50%'}}>{children}</div>
  );
};

/** One beat of the hero: fills the hero box, centres its children, fades in at `at` and out at `outAt`. */
export const Phase: React.FC<{at: number; outAt?: number; dy?: number; gap?: number; children: React.ReactNode}> = ({at, outAt, dy = 20, gap = 28, children}) => (
  // `outAt` is the NEXT phase's entry frame (the spoken word); the fade-out is pulled forward by exitFrames so it has finished
  // (opacity 0) on that frame. The next phase's own `at` does not move. A last phase passes no outAt and stays.
  <Presence at={at} outAt={outAt === undefined ? undefined : Math.max(outAt - MOTION.exitFrames, at)} dy={dy} style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap}}>
    {children}
  </Presence>
);

/** A frame number that never arrives (lets a GapBar show only its earned bar in a beat that ends before the need is spoken). */
export const NEVER = 1_000_000;

/** Big view number tile + "View n of 4" + four progress pips + the view title, at the top left. */
export const ViewStrip: React.FC<{view: ViewNumber; at: number; title: string; titleAt?: number; icon?: React.ReactNode}> = ({view, at, title, titleAt, icon}) => {
  const f = useDesignFrame();
  const accent = accentOf(view);
  const slam = ramp(f, at, MOTION.slamFrames);
  return (
    <Presence at={at} dy={12} style={{position: 'absolute', left: SAFE.left, top: SAFE.top, display: 'flex', alignItems: 'center', gap: 28, height: STRIP_H}}>
      <div
        style={{
          width: 150,
          height: STRIP_H,
          borderRadius: CARD.radius,
          background: accent,
          color: '#06101F',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT.num,
          fontWeight: 800,
          fontSize: 120,
          lineHeight: 1,
          boxShadow: `0 0 ${40 * slam}px ${accent}66`,
          transform: `scale(${1.2 - 0.2 * slam})`,
        }}
      >
        {view}
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
          <span style={{fontFamily: FONT.text, fontSize: TYPE.name, fontWeight: 800, letterSpacing: 3, color: accent, textTransform: 'uppercase', whiteSpace: 'nowrap'}}>
            View {view} of {VIEW_COUNT}
          </span>
          <span style={{display: 'flex', gap: 8}}>
            {VIEW_ACCENT.map((c, i) => (
              <span key={c} style={{width: 44, height: 10, borderRadius: 5, background: i < view ? c : 'rgba(255,255,255,0.14)', opacity: i === view - 1 ? 1 : i < view ? 0.55 : 1}} />
            ))}
          </span>
        </div>
        <Presence at={titleAt ?? at} dy={10} style={{display: 'flex', alignItems: 'center', gap: 20, fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.title, lineHeight: 1.05, color: '#E8EEF7', whiteSpace: 'nowrap'}}>
          {icon}
          {title}
        </Presence>
      </div>
    </Presence>
  );
};

export type GhostRow = {name: string; value: string; at: number};

/** Every other city, small and quiet, on the right. `lit` names the row that is currently the hero (accent colour, full opacity). */
export const GhostList: React.FC<{rows: GhostRow[]; header: string; headerAt: number; lit?: string; litColor?: string}> = ({rows, header, headerAt, lit, litColor = '#E8EEF7'}) => {
  const f = useDesignFrame();
  return (
    <div style={{position: 'absolute', right: GHOST_BOX.right, top: GHOST_BOX.top, width: GHOST_BOX.width}}>
      <div style={{height: 44, fontFamily: FONT.text, fontSize: GHOST_FONT, fontWeight: 600, color: ROLE3.ghost, opacity: 0.8 * ramp(f, headerAt), whiteSpace: 'nowrap'}}>{header}</div>
      {rows.map((r) => {
        const on = r.name === lit;
        const vis = ramp(f, r.at);
        return (
          <div
            key={r.name}
            style={{
              height: GHOST_ROW_H,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 14px',
              borderRadius: 12,
              fontFamily: FONT.text,
              fontSize: GHOST_FONT,
              fontWeight: on ? 800 : 500,
              color: on ? litColor : ROLE3.ghost,
              background: on ? 'rgba(255,255,255,0.08)' : 'transparent',
              borderLeft: `5px solid ${on ? litColor : 'transparent'}`,
              opacity: vis * (on ? 1 : 0.5),
              transform: `translateX(${(1 - vis) * 16}px)`,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <span style={{flex: 1, whiteSpace: 'nowrap'}}>{r.name}</span>
            <span style={{marginLeft: GHOST_NAME_VALUE_GAP, whiteSpace: 'nowrap', textAlign: 'right', fontVariantNumeric: 'tabular-nums'}}>{r.value}</span>
          </div>
        );
      })}
    </div>
  );
};

/** The row of the ghost list that has the footer-side source line. */
export const SourceLine: React.FC<{at: number; text: string}> = ({at, text}) => (
  <Presence at={at} dy={6} style={{position: 'absolute', left: FOOTER.left, top: FOOTER.top, fontFamily: FONT.text, fontSize: TYPE.source, color: ROLE3.ghost}}>
    {text}
  </Presence>
);
