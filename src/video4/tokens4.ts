/**
 * Video 4 design tokens. Every colour, radius, blur and shadow used by src/video4 components lives here so no
 * component hard-codes a value. Additive: imports from src/theme.ts but never changes it.
 *
 * Colour roles
 *  - navy: the base. mint: the single accent that leads.
 *  - amber: DAYCARE ONLY (the daycare figure and nothing else).
 *  - red: SHORTFALL ONLY (the "money left" figure and nothing else).
 *  - teal / violet: background-orb tints only. They exist so the glass has real colour to blur; never use them on
 *    text, icons or data.
 */
import type {CSSProperties} from 'react';
import {C, F, tabular} from '../theme';

export {tabular};

/** '#rrggbb' + alpha 0-1 -> 'rgba(r,g,b,a)'. Pure. */
export const rgba = (hex: string, alpha: number): string => {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
};

const WHITE = '#FFFFFF';
const BLACK = '#000000';

export const COLOR = {
  navy: {deep: C.navy3, base: C.navy2, lift: C.navy1},
  mint: C.mint,
  /** Background-orb tints (not for foreground use). */
  teal: '#2AA7D6',
  violet: '#7A5CF0',
  /** Daycare only. */
  amber: C.amber,
  /** Shortfall only. */
  red: C.red,
  text: C.text,
  textMuted: C.muted,
  white: WHITE,
  black: BLACK,
} as const;

/** Font stacks: display (Clash Display) for numbers, body (Satoshi) for labels and chrome. */
export const FONT = {display: F.display, body: F.body} as const;

/** Two weights only. 600 for labels and chrome, 700 for numbers. */
export const WEIGHT = {label: 600, number: 700} as const;

/** Type scale in px at 1920x1080. Numbers use WEIGHT.number + `tabular`; labels use WEIGHT.label. */
export const TYPE = {
  label: {size: 24, tracking: '0.08em'},
  labelWide: {size: 28, tracking: '0.12em'},
  pill: {size: 28, tracking: '-0.02em'},
  numberM: {size: 56, tracking: '-0.02em'},
  numberL: {size: 88, tracking: '-0.02em'},
  numberXL: {size: 112, tracking: '-0.02em'},
} as const;

/** Tabular figures for money, as a style patch. */
export const MONEY: CSSProperties = {...tabular};

/**
 * Radius scale. card is the anchor; chip is half of it; a pill is always height / 2 (fully rounded at any width).
 * innerRadius(outer, inset) keeps nested corners concentric (outer radius minus the gap to the inner element).
 */
export const RADIUS = {
  card: 32,
  chip: 16,
  pill: (height: number): number => height / 2,
} as const;
export const innerRadius = (outer: number, inset: number): number => Math.max(0, outer - inset);

export interface GlassTier {
  /** Faint dark underlay so text stays readable when a bright orb sits behind the glass. */
  underlay: string;
  /** Translucent white gradient laid over the underlay (135deg, top-left brighter). */
  fillFrom: string;
  fillTo: string;
  blurPx: number;
  saturatePct: number;
  /** 1px specular rim: gradient from bright top-left to ~0 bottom-right. */
  rimFrom: string;
  rimMid: string;
  rimTo: string;
  /** inset top highlight, a full box-shadow value. */
  insetHighlight: string;
  /** Tight contact shadow + wide soft shadow. */
  shadowTight: string;
  shadowWide: string;
}

const insetTop = `inset 0 1px 0 ${rgba(WHITE, 0.35)}`;
const shadowInk = BLACK;

export const GLASS: Record<'card' | 'pill' | 'chip', GlassTier> = {
  card: {
    underlay: rgba(COLOR.navy.deep, 0.34),
    fillFrom: rgba(WHITE, 0.16),
    fillTo: rgba(WHITE, 0.06),
    blurPx: 24,
    saturatePct: 180,
    rimFrom: rgba(WHITE, 0.6),
    rimMid: rgba(WHITE, 0.12),
    rimTo: rgba(WHITE, 0.0),
    insetHighlight: insetTop,
    shadowTight: `0 2px 6px ${rgba(shadowInk, 0.32)}`,
    shadowWide: `0 18px 48px ${rgba(shadowInk, 0.34)}`,
  },
  pill: {
    underlay: rgba(COLOR.navy.deep, 0.4),
    fillFrom: rgba(WHITE, 0.18),
    fillTo: rgba(WHITE, 0.07),
    blurPx: 24,
    saturatePct: 180,
    rimFrom: rgba(WHITE, 0.7),
    rimMid: rgba(WHITE, 0.16),
    rimTo: rgba(WHITE, 0.0),
    insetHighlight: insetTop,
    shadowTight: `0 2px 6px ${rgba(shadowInk, 0.36)}`,
    shadowWide: `0 12px 32px ${rgba(shadowInk, 0.38)}`,
  },
  chip: {
    underlay: rgba(COLOR.navy.deep, 0.3),
    fillFrom: rgba(WHITE, 0.14),
    fillTo: rgba(WHITE, 0.05),
    blurPx: 16,
    saturatePct: 160,
    rimFrom: rgba(WHITE, 0.5),
    rimMid: rgba(WHITE, 0.1),
    rimTo: rgba(WHITE, 0.0),
    insetHighlight: `inset 0 1px 0 ${rgba(WHITE, 0.3)}`,
    shadowTight: `0 1px 3px ${rgba(shadowInk, 0.28)}`,
    shadowWide: `0 8px 20px ${rgba(shadowInk, 0.28)}`,
  },
};

/** The glass surface recipe (everything except the rim, which needs its own element) as a style patch. */
export const glassSurface = (tier: GlassTier): CSSProperties => ({
  background: `linear-gradient(135deg, ${tier.fillFrom}, ${tier.fillTo}), ${tier.underlay}`,
  backdropFilter: `blur(${tier.blurPx}px) saturate(${tier.saturatePct}%)`,
  WebkitBackdropFilter: `blur(${tier.blurPx}px) saturate(${tier.saturatePct}%)`,
  boxShadow: `${tier.insetHighlight}, ${tier.shadowTight}, ${tier.shadowWide}`,
});

/** The 1px specular rim as a style patch for an absolutely-positioned overlay with the same border radius. */
export const glassRim = (tier: GlassTier): CSSProperties => ({
  position: 'absolute',
  inset: 0,
  borderRadius: 'inherit',
  padding: 1,
  pointerEvents: 'none',
  background: `linear-gradient(135deg, ${tier.rimFrom} 0%, ${tier.rimMid} 45%, ${tier.rimTo} 100%)`,
  // Punch out the middle so only the 1px ring remains (a gradient border; border-image would lose the radius).
  WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
  WebkitMaskComposite: 'xor',
});

/** Legacy near-black pill (MorphPill variant 'solid'). */
export const SOLID_PILL = {
  background: rgba('#141416', 0.72),
  border: `1px solid ${rgba(WHITE, 0.12)}`,
  boxShadow: `0 12px 32px ${rgba(shadowInk, 0.45)}`,
} as const;

/** One-shot card shimmer sweep colour. */
export const SHIMMER = `linear-gradient(115deg, transparent 0%, ${rgba(WHITE, 0.4)} 50%, transparent 100%)`;

/** Ambient background palette: navy base gradient + restrained orbs (mint-led). Alpha is per-orb in the component. */
export const AMBIENT = {
  baseFrom: COLOR.navy.deep,
  baseMid: COLOR.navy.base,
  baseTo: COLOR.navy.lift,
  orbNavy: COLOR.navy.lift,
  orbMint: COLOR.mint,
  orbTeal: COLOR.teal,
  orbViolet: COLOR.violet,
  vignette: rgba(BLACK, 0.42),
  grainOpacity: 0.035,
} as const;

/** Line-icon spec: one stroke weight, rounded caps/joins. */
export const ICON = {stroke: 2, cap: 'round', join: 'round', viewBox: 24} as const;
