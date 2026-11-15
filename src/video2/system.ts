/**
 * Video 2 visual system. Defined once, used by every scene, so the 9 minutes look like one place.
 * Same base look as Video 1 (navy + emerald, metal coins, filmic Grade); this file only adds what Video 2 needs.
 */
import {C, F} from '../theme';

/** Title-safe area (px at 1920x1080): text stays inside it so the YouTube player bar and phone corners never cover it. */
export const SAFE = {left: 96, right: 1824, top: 54, bottom: 1032} as const;

/** Colour roles: one meaning each, everywhere. Never reuse a role colour for something else. */
export const ROLE = {
  // Four hues only, so a viewer can learn them in ten seconds: mint = good, red = bad, amber = the rent warning,
  // soft blue family = everything else (wages, goods, services). The old orange, purple and teal tints are gone.
  buying: C.mint,     // buying power (the $50,000 stack, the ranking number)
  rent: C.amber,      // rent price level / median rent: the one warning colour
  goods: '#7F95B2',   // goods price level (muted grey-blue)
  services: '#7F95B2',// services price level (muted grey-blue, same as goods: the label tells them apart)
  wage: '#9CC3F0',    // median wage (the twist): brighter blue, so it reads as a lead role without a new hue
  loss: C.red,        // a drop in rank or value
  neutral: C.muted,   // national average / reference
} as const;

export type Role = keyof typeof ROLE;
export const ROLE_LABEL: Record<Exclude<Role, 'neutral' | 'loss'>, string> = {
  buying: 'Buying power',
  rent: 'Rent',
  goods: 'Goods',
  services: 'Services',
  wage: 'Median wage',
};

/** Type scale (px at 1920x1080). Numbers must read on a phone: nothing important under TYPE.label. */
export const TYPE = {
  // Every font size in the video is one of these. Large to small: hero numeral, dollar figure, secondary figure, title /
  // formula, stat, name, label, caption, footnote. Do not add one-off sizes: pick the nearest step.
  hero: 220,     // rank slam
  number: 132,   // the dollar figure of a shot, big percentages
  figure: 104,   // side-by-side dollar figures
  title: 84,     // city name, formulas
  stat: 64,      // secondary numbers
  name: 48,      // long city names, card titles, chips
  label: 40,     // bars, chips
  caption: 30,   // pills, kickers, notes
  footnote: 26,  // smallest allowed: sources and fine print
  source: 26,    // source footer (same as footnote)
} as const;

/** The one place every "Source: ..." line lives (bottom-left, inside the title-safe area). */
export const FOOTER = {left: 160, top: 998} as const;

/**
 * One card style for every data container: same radius, same soft fill, a thin rim (tinted by `accent` when a card carries a
 * role colour) and the same soft shadow. Deliberately not the full Glass component: its backdrop blur is the most expensive
 * thing to render in software GL, and the background is already soft.
 */
export const CARD = {
  radius: 24,
  fill: 'linear-gradient(135deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 100%)',
  rim: 'rgba(255,255,255,0.14)',
  shadow: 'inset 0 1px 0 rgba(255,255,255,0.18), 0 18px 40px -16px rgba(0,0,0,0.55)',
} as const;

export const FONT = {num: F.display, text: F.body};

/** Motion language: the same entry and exit everywhere. Frames are design frames (30 fps). */
export const MOTION = {
  slamFrames: 14,    // rank number hit
  enterFrames: 18,   // anything that appears
  exitFrames: 10,    // anything that leaves (faster than it came)
  stagger: 4,        // between siblings
  overshoot: 0.06,   // settle past the target by 6% then return
  beatEvery: 75,     // something must move at least every ~2.5 s
  countFrames: 36,   // every number that counts up (CountMoney, percent counters, takeaway figures), on the `roll` curve
  recedeTo: 0.42,    // opacity an earlier beat settles at once the next hero has arrived: space around the hero number
  recedeFrames: 20,  // an earlier beat shrinking and softening when the next hero arrives
} as const;

/** The reference stack: $50,000 = this many coins. Every city's stack is value / DOLLARS_PER_COIN. */
export const DOLLARS_PER_COIN = 5000;
export const coinsFor = (dollars: number) => dollars / DOLLARS_PER_COIN;

/**
 * Depth: the hero gets a soft contact shadow plus a coloured rim glow; whatever is not the hero goes slightly out of focus.
 * heroShadow(color) is a text-shadow for numerals. defocus(p) is a CSS blur() for a layer that recedes (p = 0..1); it returns
 * undefined below a threshold so a layer that is not receding costs nothing.
 */
export const heroShadow = (color: string) => `0 8px 28px rgba(2,6,14,0.55), 0 2px 6px rgba(2,6,14,0.5), 0 0 44px ${color}40`;
export const defocus = (p: number, maxPx = 2.6) => (p > 0.03 ? `blur(${(p * maxPx).toFixed(2)}px)` : undefined);
