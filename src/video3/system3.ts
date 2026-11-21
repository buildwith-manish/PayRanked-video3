/**
 * Video 3 visual system. Builds on src/video2/system.ts (re-exported, not edited) and adds only the colour roles
 * this video needs. One meaning per colour, everywhere.
 */
import type {CSSProperties} from 'react';
import {C, H, W} from '../theme';
import {camEase, iosEnter, iosExit, iosSettle, roll, slam, snap} from '../motion';
export {OVERSHOOT, spring3} from '../motion';
import {CARD as CARD2, FOOTER, MOTION, SAFE} from '../video2/system';
import {INTER_STACK} from './fonts3';
import {RENT_SHARE_RULE} from './data';

export {TYPE, SAFE, FOOTER, MOTION, heroShadow, defocus} from '../video2/system';

/**
 * Video 3's fonts: Inter for numbers AND labels (iOS look). Same export name and shape as video 2's FONT ({num, text}), so every scene that
 * imports FONT from this file gets Inter without an edit; video 2 keeps its own FONT. One family, so weight and size carry the hierarchy.
 */
export const FONT = {num: INTER_STACK, text: INTER_STACK} as const;

/**
 * Glass card for every video 3 scene that imports CARD from here: video 2's card plus a thin (1 px) highlight edge drawn as a box-shadow
 * ring, so cards that set their own border still get it. Video 2's own CARD is not edited.
 */
export const CARD = {
  ...CARD2,
  rim: 'rgba(255,255,255,0.22)',
  shadow: `${CARD2.shadow}, 0 0 0 1px rgba(255,255,255,0.2)`,
} as const;

/** Colour roles for video 3. */
export const ROLE3 = {
  earn: C.emerald,   // what the typical worker earns (the bar that grows)
  need: C.amber,     // the pay needed to keep rent under the 30% rule (the marker / line)
  gap: C.red,        // the shortfall
  clear: C.mint,     // clears the line (a surplus, a city that affords it)
  ghost: C.muted,    // a second city drawn behind, reference marks
} as const;
export type Role3 = keyof typeof ROLE3;

/** Dollar text, e.g. "$64,800". Round here, never in data.ts. */
export const usd = (n: number): string => '$' + Math.round(n).toLocaleString('en-US');

/** The rule as spoken and shown: "30% line". Derived from data.ts, never typed. */
export const RULE_LABEL = `${Math.round(RENT_SHARE_RULE * 100)}% line`;

/** Linear scale for horizontal bars: value -> px, where `max` fills `width`. */
export const xFor = (value: number, max: number, width: number): number => (max > 0 ? (value / max) * width : 0);

/* =====================================================================================================================
 * DESIGN RULES (docs/video3-design-rules.md). Everything below is ADDED: nothing above was removed or changed.
 * Units: px in the 1920 x 1080 design space; frames are design frames (30 fps). Tokens only: nothing here draws anything.
 * ===================================================================================================================== */

/* ---- type ---- */
/** One display font for numbers, one for labels. Never a third. */
export const FONT3 = {num: FONT.num, label: FONT.text} as const;
/**
 * Tracking (letter-spacing) by job. Inter is drawn for small text, so it wants tighter spacing as it gets bigger (iOS does the same)
 * and a little air on small caps. Spread `letterSpacing: TRACK3.x` into the style; values are em, so they scale with the font size.
 */
export const TRACK3 = {
  hero: '-0.035em',     // 120 px and up
  support: '-0.025em',  // 64 px numbers
  label: '-0.005em',    // 36 to 40 px labels
  caps: '0.06em',       // small caps / overlines
  footer: '0em',        // 28 px source line
} as const;
/** Weights by job (Inter is variable, 100 to 900): the hierarchy is carried by weight and size, not by a second family. */
export const WEIGHT3 = {hero: 700, support: 600, label: 500, footer: 400} as const;
/** Spread into the style of every number so digits do not jitter while they count. */
export const NUM3 = {fontVariantNumeric: 'tabular-nums', fontFeatureSettings: '"tnum" 1, "lnum" 1'} as const;
export const TYPE3 = {
  labelMin: 36,     // a label is never smaller than this
  label: 40,        // bars, chips, captions that carry meaning
  support: 64,      // supporting number: minimum size (use 64 or bigger)
  heroMin: 120,     // hero number: 120 to 200
  hero: 160,        // default hero number
  heroMax: 200,
  footer: 28,       // footer / source line: minimum size
  floor: 28,        // nothing on screen is ever smaller than this
} as const;
/** Clamp a hero number size into its 120 to 200 range. */
export const heroSize3 = (px: number): number => Math.min(TYPE3.heroMax, Math.max(TYPE3.heroMin, px));

/* ---- layout ---- */
export const MARGIN3 = {left: SAFE.left, right: SAFE.right, top: SAFE.top, bottom: SAFE.bottom} as const;
export interface Rect3 {left: number; top: number; width: number; height: number}
const rect3 = (left: number, top: number, width: number, height: number) => ({left, top, width, height, right: left + width, bottom: top + height});
/** The reserved rail strip (560 x 64, top-right): the CountdownRail component draws here. */
export const RAIL_STRIP3 = rect3(SAFE.right - 560, SAFE.top, 560, 64);
/**
 * Reserved top-right zone, 420 x 260 (it held the persistent map dock; the map is removed but the zone stays reserved). The export keeps
 * the name RAIL3 so every importer still compiles (CityFrame's chip slot ends 24 px left of it). DOCK3 is the same rectangle.
 * NOTE: HERO_ZONE3 (below) is unchanged and its top-right corner (x 1404 to 1824, y 136 to 314) lies inside this zone. clearOfStrips3 reports it.
 */
export const RAIL3 = rect3(SAFE.right - 420, SAFE.top, 420, 260);
/**
 * Where the small country map sits at the start of a city scene (StreetMap's `from`). Same size as before (420 x 260) but it now starts
 * BELOW the rail strip (RAIL_STRIP3.bottom + 16), so nothing shares space with the CountdownRail. RAIL3 itself is unchanged.
 */
export const DOCK3 = rect3(SAFE.right - 420, RAIL_STRIP3.bottom + 16, 420, 260);
/**
 * The street-map background behind the city scenes (StreetMap `dim`; every city scene gets it through CityMapLayer).
 * `opacity`: overall opacity of the whole map layer. `roads`: extra factor on the motorway and trunk lines only.
 * Old values 0.25 / 0.55; raised about 36 % (opacity) and a touch (roads) so the lines read, still far dimmer than the foreground.
 */
export const STREETMAP_DIM3 = {opacity: 0.34, roads: 0.7} as const;
/** Reserved footer strip: the source line (>= TYPE3.footer) lives here and nothing else does. Same top as FOOTER.top. */
export const FOOTER_STRIP3 = rect3(SAFE.left, FOOTER.top, SAFE.right - SAFE.left, SAFE.bottom - FOOTER.top);
/** The hero zone: between the margins, under the rail, above the footer strip. The hero fills it; it is >= 60 % of the frame. */
const HERO_TOP = RAIL_STRIP3.bottom + 18; // 136
export const HERO_ZONE3 = rect3(SAFE.left, HERO_TOP, SAFE.right - SAFE.left, FOOTER_STRIP3.top - 24 - HERO_TOP);
/** Share of the 1920 x 1080 frame the hero zone covers (must stay >= HERO_MIN_SHARE3). */
export const HERO_ZONE_SHARE3 = (HERO_ZONE3.width * HERO_ZONE3.height) / (W * H);
export const HERO_MIN_SHARE3 = 0.6;
/** At most this many secondary elements (cards, chips, captions, marks) next to the hero in one scene. */
export const MAX_SECONDARY3 = 3;
/** True when two rectangles share any area. */
export const overlaps3 = (a: Rect3, b: Rect3): boolean =>
  a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;
/** True when `r` stays out of the rail and footer strips and inside the margins. */
export const clearOfStrips3 = (r: Rect3): boolean =>
  !overlaps3(r, RAIL3) && !overlaps3(r, FOOTER_STRIP3) && r.left >= MARGIN3.left && r.left + r.width <= MARGIN3.right && r.top >= MARGIN3.top && r.top + r.height <= MARGIN3.bottom;

/* ---- bars ---- */
export const BAR3 = {
  minThickness: 56,                          // a hero bar is at least this thick
  fullWidth: SAFE.right - SAFE.left,         // and runs the full width between the margins
  ghostLabelGap: 16,                         // a ghost label sits this far OUTSIDE the bar edge (above or below), never on it
} as const;
export const barThickness3 = (px: number): number => Math.max(BAR3.minThickness, px);
/** The gap segment: a lit gradient with a glow around it, never a flat fill. `strength` 0 to 1 scales the glow (e.g. as it fills). */
export const gapGlow3 = (color: string = ROLE3.gap, strength = 1): CSSProperties => ({
  background: `linear-gradient(90deg, ${color}CC 0%, ${color} 100%)`,
  boxShadow: `0 0 ${Math.round(24 * strength)}px ${color}99, 0 0 ${Math.round(64 * strength)}px ${color}55, inset 0 0 18px rgba(255,255,255,0.22)`,
});

/* ---- delta chips: one at a time, each fades out before the next appears ---- */
export const CHIP3 = {holdFrames: 30, enterFrames: MOTION.enterFrames, exitFrames: MOTION.exitFrames} as const;
export interface ChipSlot3 {at: number; exitAt: number; doneAt: number}
/** Back-to-back slots for `count` chips starting at `at`: chip i+1 enters only after chip i has fully faded out. */
export const chipSlots3 = (count: number, at: number, hold: number = CHIP3.holdFrames): ChipSlot3[] => {
  const out: ChipSlot3[] = [];
  let t = at;
  for (let i = 0; i < count; i++) {
    const exitAt = t + CHIP3.enterFrames + hold;
    const doneAt = exitAt + CHIP3.exitFrames;
    out.push({at: t, exitAt, doneAt});
    t = doneAt;
  }
  return out;
};

/* ---- motion ---- */
/** Easing curves by job (all from src/motion.ts). */
/** enter / exit: iOS cubic-bezier family (0.32, 0.72, 0, 1 and its accelerating partner); settle: damped spring (damping = OVERSHOOT in motion.ts). Same names and (t) => number signature as before. */
export const EASE3 = {enter: iosEnter, settle: iosSettle, exit: iosExit, count: roll, hit: slam, snap, camera: camEase} as const;
export const MOTION3 = {
  enterFrames: MOTION.enterFrames,
  exitFrames: MOTION.exitFrames,
  staggerFrames: MOTION.stagger,      // between siblings
  countFrames: MOTION.countFrames,    // every number that counts, on EASE3.count
  beatEvery: MOTION.beatEvery,        // something moves at least this often
} as const;
/** Camera push amounts (fractions of scale; the values the scenes already use). */
export const PUSH3 = {
  drift: 0.56,          // Shot3's default drift (SHOT3_DRIFT in scene3.tsx). Gentler camera: was 0.7 (-20 %)
  boundaryKick: 0.04,   // the 4 % push at a clip cut (BoundaryKick in Parts 1, 8, 9). Gentler camera: was 0.05 (-20 %)
  kickDecayFrames: 6,   // the kick settles on EASE3.camera over kickDecayFrames * 3 = 18 frames (it was exp(-f / 6))
  holdPush: 0.05,       // slow push-in over a held shot (video 2's map hold)
} as const;

/**
 * Optional motion blur (@remotion/motion-blur CameraMotionBlur), used ONLY on fast moves: number slams (RankBadge, MiamiSlam, the Part 9 zero)
 * and the Part 9 boundary kicks, each only inside its own short window (components/Blur3.tsx). Never wraps a whole part.
 * One switch: set `enabled: false` and every wrapper renders its children untouched. `samples` is the copies rendered per frame (keep 4 or fewer:
 * each sample renders the wrapped subtree once more); `shutterAngle` is the fraction of a render frame the blur spans (360 = one full frame).
 */
export const MOTION_BLUR = {enabled: true, samples: 4, shutterAngle: 240} as const;

/* ---- depth ---- */
/** Background layers, back to front: gradient, soft vignette, grain that parallaxes against the camera. */
export const BACKDROP3 = {
  gradient: `radial-gradient(ellipse at 50% 38%, ${C.navy1} 0%, ${C.navy2} 55%, ${C.navy3} 100%)`,
  vignette: 'radial-gradient(ellipse at 50% 45%, rgba(2,6,14,0) 55%, rgba(2,6,14,0.55) 100%)',
  grain: {opacity: 0.05, size: 3},
  /** How far each layer slides against the camera (1 = moves with it). Back layers move least. */
  parallax: {gradient: 0.05, grain: 0.12, vignette: 0},
} as const;
/** The one card material: glass fill, a 1 px highlight edge, a soft shadow. No backdrop blur (too slow in software GL). */
export const CARD3 = {
  radius: CARD2.radius,
  fill: CARD2.fill,
  edge: '1px solid rgba(255,255,255,0.22)',
  shadow: 'inset 0 1px 0 rgba(255,255,255,0.30), 0 18px 40px -16px rgba(0,0,0,0.55), 0 2px 6px rgba(0,0,0,0.35)',
} as const;
/** Style for a card; `accent` tints the edge with a role colour. */
export const cardStyle3 = (accent?: string): CSSProperties => ({
  borderRadius: CARD3.radius,
  background: CARD3.fill,
  border: accent ? `1px solid ${accent}99` : CARD3.edge,
  boxShadow: CARD3.shadow,
});

/* ---- P13: background tint, camera and counter easing (used by components/Background3.tsx) ---- */
/** Accent tint per part (1 to 9): a soft colour in the background mesh and key light. Not a role colour: it never carries data meaning. */
export const PART_TINT3: Record<number, string> = {
  1: '#B3202E', // cold open: stakes
  2: '#3B7BD9', // first three cities
  3: '#1FA67A', // wage story
  4: '#7A5CE0', // the four views
  5: '#C98A1E', // halfway
  6: '#D9468F', // the ranking flip
  7: '#C8101F', // the deep reds
  8: '#C8401F', // the finale
  9: '#2FBF9A', // close
};
/** Camera: continuous drift is at most 1.5 % scale over a scene; a reveal adds a short push on top. */
export const DRIFT3 = {maxScale: 0.015, periodS: 20} as const;
export const REVEAL_PUSH3 = {scale: 0.02, decayFrames: 10, riseFrames: 3} as const;
/** Number counters: out-quart style ease with a long, soft tail (the last few percent settle slowly); no overshoot, so a shown figure never passes its real value. */
export const countEase3 = (t: number): number => {
  const x = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - x, 4);
};
/** Soft halo behind a red gap (position it behind the gap segment). */
export const gapHaloStyle3 = (color: string = ROLE3.gap, strength = 1): CSSProperties => ({
  background: `radial-gradient(ellipse at center, ${color}${Math.round(120 * strength).toString(16).padStart(2, '0')} 0%, transparent 70%)`,
  pointerEvents: 'none',
});

/* =====================================================================================================================
 * MATERIALS (iOS migration, step 4). ADDED only: CARD3, cardStyle3 and every token above are unchanged and no scene uses these yet.
 * Tokens only plus glassStyle3; the component is components/Glass.tsx.
 * ===================================================================================================================== */

/** Corner radius scale, px in the 1920 x 1080 design space. `card` equals CARD.radius (24), so a card can move to the scale without changing size. */
export const RADIUS3 = {xs: 8, sm: 12, md: 16, card: 24, lg: 32, pill: 999} as const;
export type Radius3 = keyof typeof RADIUS3;

/**
 * Continuous (squircle) corners, the iOS shape: the curve eases into the straight edge instead of meeting it at a hard tangent.
 * Uses CSS `corner-shape: squircle` (Chrome 139+). Where the browser does not know it, the same border-radius still draws a plain rounded
 * corner, so nothing breaks; whether Remotion's bundled Chrome draws the squircle is NOT verified (check one render).
 * Pass a RADIUS3 key or a px number. Pill (999) stays a plain pill: a squircle on a full-round end changes nothing.
 */
export const squircle3 = (radius: Radius3 | number = 'card'): CSSProperties =>
  ({borderRadius: typeof radius === 'number' ? radius : RADIUS3[radius], cornerShape: 'squircle'}) as CSSProperties;

/**
 * Three soft, layered shadows (box-shadow lists, tight contact shadow + mid + wide ambient; negative spread keeps them under the card).
 *   1  resting: chips, small labels, pills
 *   2  raised: cards, stat cards, panels
 *   3  floating: the hero panel, anything over the camera push
 * Darker and lower than a light-mode iOS shadow because the scene is dark navy. The big blurs cost render time: use level 3 once per scene.
 */
export const SHADOW3 = {
  1: '0 1px 2px rgba(0,0,0,0.30), 0 4px 10px -2px rgba(0,0,0,0.28)',
  2: '0 2px 4px rgba(0,0,0,0.26), 0 10px 24px -6px rgba(0,0,0,0.40), 0 24px 48px -16px rgba(0,0,0,0.32)',
  3: '0 4px 8px rgba(0,0,0,0.24), 0 20px 40px -8px rgba(0,0,0,0.42), 0 48px 96px -24px rgba(0,0,0,0.38)',
} as const;
export type ShadowLevel3 = keyof typeof SHADOW3;

/**
 * Glass surface: a translucent fill (a little brighter at the top) and a 1 px inner highlight along the top edge. NO backdrop blur,
 * ever: it is slow in software GL and it would blur whatever text sits behind the surface. Text on glass stays sharp because the fill is
 * a plain translucent layer; the background shows through, but is not blurred.
 */
export const GLASS3 = {
  fill: 'linear-gradient(180deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.06) 100%)',
  highlight: 'inset 0 1px 0 rgba(255,255,255,0.32)',   // the 1 px inner top highlight
  blur: 0,                                              // documented as 0 on purpose: no backdrop-filter
} as const;

/** Style for a glass surface: squircle corners, GLASS3 fill and highlight, SHADOW3 level; `accent` adds a 1 px inner ring in that colour at 40 %. */
export const glassStyle3 = (opts: {level?: ShadowLevel3; radius?: Radius3 | number; accent?: string} = {}): CSSProperties => {
  const {level = 2, radius = 'card', accent} = opts;
  const ring = accent ? `, inset 0 0 0 1px ${accent}66` : '';
  return {
    ...squircle3(radius),
    background: GLASS3.fill,
    boxShadow: `${GLASS3.highlight}${ring}, ${SHADOW3[level]}`,
  };
};
