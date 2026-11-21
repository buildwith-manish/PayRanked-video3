import React from 'react';
import {useDesignFrame} from '../../clock';
import {glide, roll, tween} from '../../motion';
import {C, mix} from '../../theme';
import {CountMoney} from '../../video2/parts';
import {BAR3, EASE3, FONT, MOTION, NUM3, ROLE3, TYPE, TYPE3, barThickness3, gapGlow3, usd, xFor} from '../system3';

export interface GhostCity {
  /** Dollars earned (wageYearly) and needed (neededPay) of the second city, from data.ts. */
  earned: number;
  needed: number;
  /** Short name drawn OUTSIDE the bar (in its own row above it, right-aligned to the ghost's need marker), e.g. the city name. */
  label?: string;
}

export interface GapBarProps {
  /** Dollars earned a year (data.ts wageYearly). */
  earned: number;
  /** Dollars needed a year (data.ts neededPay). */
  needed: number;
  /** Design frame (30 fps, in the caller's timeline) when the earned bar starts to grow. */
  at: number;
  /** Design frames the earned bar takes to grow. Default MOTION.countFrames. */
  dur?: number;
  /** When the need marker drops in. Default: right after the earned bar has grown (at + dur). Pass a cueFrame to sync to a word. */
  needAt?: number;
  /** When the gap segment starts filling and its value counts. Default: needAt + MOTION.enterFrames. */
  gapAt?: number;
  /** Design frames for the gap fill and its count. Default MOTION.countFrames. */
  gapDur?: number;
  /** full: tall bar with the earned figure and big gap figure; compact: slimmer row for lists (still >= BAR3.minThickness). */
  variant?: 'full' | 'compact';
  /** Total width in px. The scale fits the largest of earned, needed and the ghost's values into it. Default 1200 (full) / 800 (compact), or BAR3.fullWidth with `fullWidth`. */
  width?: number;
  /** NEW. Run the bar the full width between the margins (BAR3.fullWidth). Ignored when `width` is given. */
  fullWidth?: boolean;
  /** Fix the dollar value that fills `width` (so several bars share one scale). Default: the largest value on this bar. */
  scaleMax?: number;
  /** A second city drawn faintly behind this one, on the same scale. */
  ghost?: GhostCity;
  /** Design frame when the ghost city fades in. Default: `at`. */
  ghostAt?: number;
  /** Word after the amount in the need label. Default "needed". */
  needWord?: string;
  /** Word after the gap amount. Default "short". */
  gapWord?: string;
  /** Word after the earned amount (full only). Default "earned". */
  earnWord?: string;
  /** NEW. The gap glow swells once when the segment finishes filling. Default true. */
  pulse?: boolean;
  /**
   * NEW. Gap-as-hero mode (the payoff beat). The gap segment is hatched red, the shortfall figure is set in the biggest
   * type (TYPE3.heroMax) on its own row under the bar, and everything else (earned bar, labels, need marker) dims and
   * shrinks as the gap lands. No glow swell. Default false: every other GapBar looks exactly as before.
   */
  gapHero?: boolean;
  /**
   * NEW. Earn-beat layout: a "$0" anchor at the left end of the bar and headroom on the right, so the need marker never sits
   * on the margin. `headroom` is the extra scale as a fraction of the largest value (0.12 = the scale runs 12 % past it).
   * Default 0 / false: every other GapBar looks exactly as before.
   */
  anchor?: boolean;
  headroom?: number;
  /**
   * EARNBAR look (opt-in, default false: every other GapBar is unchanged). Flat fills, no glow anywhere: the earned bar is a solid
   * colour and grows from $0 in EARN_GROW_FRAMES on EASE3.enter while its figure counts in step (NUM3); the need marker is exactly
   * the bar's height (NEED_MARKER_W wide, no overhang) and drops in at `needAt` (default: one enter before `at`, so before the green
   * bar grows); the gap between the green end and the marker is a flat red at SHORT_FILL_ALPHA with the shortfall figure and word.
   */
  flat?: boolean;
  /**
   * NEW, opt-in (default false: every other GapBar is unchanged; only acts when earned >= needed). Calm surplus: the earned bar is
   * drawn ONCE as a pill, and the surplus is a striped mint band INSIDE it from the need marker to the bar end (clipped by the
   * pill, no second box, no second glow). The need marker is exactly the bar's height, the white end highlight fades out before the
   * bar stops growing and the gap-edge highlight is not drawn, and the earned label and the surplus figure never share a row.
   */
  surplusBand?: boolean;
  /** NEW, with `surplusBand`: do not draw the bar's own surplus figure (the caller shows one "+$X" line itself, so only one figure is on screen). */
  hideSurplusFigure?: boolean;
  style?: React.CSSProperties;
}

const DEFAULT_WIDTH = {full: 1200, compact: 800} as const;
const BAR_H = {full: 88, compact: BAR3.minThickness} as const;
const OVERHANG = 12; // the need marker sticks out above and below the bar by this much
const PULSE_FRAMES = 24;
/** Flat (EARNBAR) look: the earned bar's grow time (30 to 36 frames), the need marker's width (at most 8 px) and the shortfall fill's opacity (about 35 %). */
export const EARN_GROW_FRAMES = 33;
export const NEED_MARKER_W = 6;
export const SHORT_FILL_ALPHA = 0.35;
const CHAR_W = 0.6;   // rough digit-text width as a fraction of the font size, used only to place labels so they never collide

/**
 * The shortfall made visible: the earned-pay bar grows (gradient + soft inner highlight), a marker drops in at the pay
 * needed, and a glowing gap segment fills between them while its dollar value counts; the glow swells once when it is full.
 * If earned already covers needed, the bar is the "clear" colour and the segment becomes a surplus (+$) instead.
 * Text never overlaps: the need label sits in the row above the bar (flips to left-aligned if it would run off the left
 * edge), a ghost label gets its own row above that, and the earned and gap figures share the row below (they stack if the
 * two would meet).
 */
export const GapBar: React.FC<GapBarProps> = ({
  earned, needed, at, dur = MOTION.countFrames, needAt, gapAt, gapDur = MOTION.countFrames,
  variant = 'full', width, fullWidth = false, scaleMax, ghost, ghostAt, needWord = 'needed', gapWord = 'short', earnWord = 'earned', pulse = true, gapHero = false, anchor = false, headroom = 0, flat = false, surplusBand = false, hideSurplusFigure = false, style,
}) => {
  const f = useDesignFrame();
  const full = variant === 'full';
  const W = width ?? (fullWidth ? BAR3.fullWidth : DEFAULT_WIDTH[variant]);
  const barH = barThickness3(BAR_H[variant]);
  const labelSize = full ? TYPE3.label : TYPE3.labelMin;
  const figSize = full ? TYPE.figure : TYPE3.support;
  const max = scaleMax ?? Math.max(earned, needed, ghost?.earned ?? 0, ghost?.needed ?? 0) * (1 + Math.max(0, headroom));

  const growDur = flat ? EARN_GROW_FRAMES : dur;
  const band = surplusBand && earned >= needed;
  const over = flat || band ? 0 : OVERHANG;                    // flat: the need marker never sticks out of the bar
  const tNeed = needAt ?? (flat ? at - MOTION.enterFrames : at + dur);
  const tGap = gapAt ?? tNeed + MOTION.enterFrames;

  const clear = earned >= needed;
  const earnPx = xFor(earned, max, W);
  const needPx = xFor(needed, max, W);
  const gapPx = Math.abs(needPx - earnPx);

  const grow = tween(f, at, growDur, EASE3.enter);
  const markerP = tween(f, tNeed, MOTION.enterFrames - 4, glide);
  const gapP = tween(f, tGap, gapDur, roll);
  const railP = tween(f, at, MOTION.enterFrames, glide);
  const ghostP = tween(f, ghostAt ?? at, MOTION.enterFrames, glide);
  const barColor = clear ? ROLE3.clear : ROLE3.earn;
  const segColor = clear ? ROLE3.clear : ROLE3.gap;
  const hero = gapHero && full && !clear;                      // hero mode applies to a real shortfall on the full bar
  const dim = hero ? tween(f, tGap, MOTION.enterFrames, glide) : 0; // 0 to 1 as the gap lands: the rest recedes
  const recede = 1 - 0.55 * dim;                               // opacity of the dimmed elements

  // glow: grows with the fill, then swells once and settles
  const sincePulse = f - (tGap + gapDur);
  const swell = pulse && !hero && !flat && sincePulse > 0 && sincePulse < PULSE_FRAMES ? Math.sin((sincePulse / PULSE_FRAMES) * Math.PI) : 0;
  const glowStrength = gapP * (1 + 0.9 * swell);
  const earnGrowing = grow > 0.03 && grow < 0.985;
  const gapFilling = gapP > 0.03 && gapP < 0.985;
  const stripeShift = hero && f >= tGap ? ((f - tGap) * 0.45) % 34 : 0;

  // ---- vertical layout (px inside the container) ----
  const rowH = labelSize + 14;                       // one text row above the bar
  const ghostRow = ghost?.label ? rowH : 0;          // the ghost label gets its own row, above the need label
  const needTop = ghostRow;
  const top = ghostRow + rowH + 10;                  // top of the bar
  const belowTop = top + barH + over + 6;

  // ---- text placement that cannot collide ----
  const needText = `${usd(needed)} ${needWord}`;
  const needLabelW = needText.length * labelSize * CHAR_W;
  const needAlignRight = needPx - 14 >= needLabelW;  // else left-align at the marker so it never leaves the container
  const earnText = `${usd(earned)} ${earnWord}`;
  const earnLabelW = full ? earnText.length * TYPE3.label * CHAR_W : 0;
  const gapTextW = (`−${usd(Math.abs(needed - earned))}`.length * figSize * CHAR_W) + (full ? 16 + gapWord.length * TYPE3.label * CHAR_W : 0);
  const heroSize = TYPE3.heroMax;
  const bandFigW = (`+${usd(Math.abs(needed - earned))}`.length * figSize * CHAR_W) + (full ? 16 + 'clear'.length * TYPE3.label * CHAR_W : 0);
  const stack = full && (hero || (band ? !hideSurplusFigure && earnLabelW + bandFigW + 96 > needPx : earnLabelW + gapTextW + 32 > needPx)); // band: wider clearance, and no second row when the figure is hidden // earned figure and gap figure would meet (always in hero mode): gap goes on its own line
  const gapTop = belowTop + (stack ? TYPE3.label + 14 : 0) - (full ? 8 : 4);
  const belowH = (hero ? Math.round(heroSize * 1.05) + 10 : full ? TYPE.figure + 20 : figSize + 14) + (stack ? TYPE3.label + 14 : 0);
  const height = belowTop + belowH;

  const gh = ghost;
  const ghEarnPx = gh ? xFor(gh.earned, max, W) : 0;
  const ghNeedPx = gh ? xFor(gh.needed, max, W) : 0;
  const ghLabelW = gh?.label ? gh.label.length * TYPE3.labelMin * CHAR_W : 0;

  const segRadius = full ? 14 : 10;
  const earnedGrad = `linear-gradient(180deg, ${mix(barColor, '#ffffff', 0.28)} 0%, ${barColor} 48%, ${mix(barColor, C.navy3, 0.28)} 100%)`;

  return (
    <div style={{position: 'relative', width: W, height, fontFamily: FONT.text, ...style}}>
      {/* rail: the whole scale, very faint */}
      <div style={{position: 'absolute', left: 0, top, width: W, height: barH, borderRadius: barH / 2, background: 'rgba(255,255,255,0.05)', opacity: railP}} /> {/* fades in at `at`: no empty rail before the bar starts */}

      {/* ghost: a second city drawn behind on the same scale; its label sits in its own row ABOVE the bar */}
      {gh && (
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: top + barH + over, opacity: ghostP * 0.7}}>
          <div style={{position: 'absolute', left: 0, top, width: ghEarnPx * ghostP, height: barH, borderRadius: barH / 2, background: `${ROLE3.ghost}33`, border: `2px solid ${ROLE3.ghost}`, boxSizing: 'border-box'}} />
          <div style={{position: 'absolute', left: ghNeedPx - 2, top: top - over, width: 4, height: (barH + over * 2) * ghostP, background: ROLE3.ghost, opacity: 0.9}} />
          {gh.label && (
            <div style={{position: 'absolute', left: ghNeedPx, top: 0, transform: `translateX(${ghNeedPx - 8 >= ghLabelW ? '-100%' : '0'}) translateY(${(1 - ghostP) * -8}px)`, paddingRight: ghNeedPx - 8 >= ghLabelW ? 8 : 0, paddingLeft: ghNeedPx - 8 >= ghLabelW ? 0 : 8, fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE3.labelMin, lineHeight: 1.1, color: ROLE3.ghost, whiteSpace: 'nowrap'}}>{gh.label}</div>
          )}
        </div>
      )}

      {/* gap segment (between earned and needed): a lit gradient with a glow (red; mint surplus when earned covers the need) */}
      {!band && <div style={{position: 'absolute', left: clear ? needPx : earnPx, top, width: gapPx * gapP, height: barH, borderRadius: flat ? `0 ${segRadius}px ${segRadius}px 0` : segRadius, boxSizing: 'border-box', opacity: tGap <= f ? 1 : 0, ...(flat ? {background: `${segColor}${Math.round(SHORT_FILL_ALPHA * 255).toString(16).padStart(2, '0')}`} : gapGlow3(segColor, hero ? glowStrength * 0.35 : glowStrength)), ...(hero && !flat ? {background: `repeating-linear-gradient(-45deg, ${segColor}F2 0px, ${segColor}F2 12px, ${segColor}55 12px, ${segColor}55 24px)`, backgroundPosition: `${stripeShift}px 0px`, border: `3px solid ${segColor}`} : {})}} />}
      {!band && gapFilling && gapPx * gapP > 12 && (
        <div style={{position: 'absolute', left: (clear ? needPx : earnPx) + gapPx * gapP - 4, top: top + 4, width: 6, height: barH - 8, borderRadius: 3, background: '#fff', opacity: 0.85, boxShadow: `0 0 18px ${segColor}`}} />
      )}

      {/* earned bar: gradient, soft inner highlight and a gentle outer glow */}
      <div style={{position: 'absolute', left: 0, top, width: earnPx * grow, height: barH, borderRadius: flat ? `${segRadius}px 0 0 ${segRadius}px` : barH / 2, overflow: band ? 'hidden' : undefined, opacity: recede, background: flat ? barColor : earnedGrad, boxShadow: flat ? 'none' : hero ? 'inset 0 2px 0 rgba(255,255,255,0.30), inset 0 -8px 16px rgba(0,0,0,0.16)' : `inset 0 2px 0 rgba(255,255,255,0.38), inset 0 -8px 16px rgba(0,0,0,0.16), 0 0 36px ${barColor}55`}}>
        {band && (
          <div style={{position: 'absolute', left: needPx, top: 0, bottom: 0, width: Math.max(0, Math.min(gapPx * gapP, earnPx * grow - needPx)), backgroundImage: `repeating-linear-gradient(-45deg, ${mix(ROLE3.clear, '#ffffff', 0.4)} 0px, ${mix(ROLE3.clear, '#ffffff', 0.4)} 12px, ${ROLE3.clear} 12px, ${ROLE3.clear} 24px)`, backgroundPosition: '0px 0px'}} />
        )}
      </div>
      {earnGrowing && earnPx * grow > 16 && (!band || grow < 0.95) && (
        <div style={{position: 'absolute', left: earnPx * grow - 4, top: top + 6, width: 6, height: barH - 12, borderRadius: 3, background: '#fff', opacity: 0.75 * recede * (band ? Math.max(0, Math.min(1, (0.95 - grow) / 0.15)) : 1), boxShadow: `0 0 16px ${barColor}`}} />
      )}

      {/* need marker + label */}
      <div style={{position: 'absolute', left: needPx - (flat || band ? NEED_MARKER_W : 6) / 2, top: top - over, width: flat || band ? NEED_MARKER_W : 6, height: (barH + over * 2) * markerP, background: ROLE3.need, opacity: 1 - 0.35 * dim, borderRadius: flat || band ? 0 : 3, transformOrigin: 'top', boxShadow: flat || band || hero ? 'none' : `0 0 ${20 + 18 * Math.sin(markerP * Math.PI)}px ${ROLE3.need}99`}} />
      <div style={{position: 'absolute', left: needPx, top: needTop, transform: `translateX(${needAlignRight ? '-100%' : '0'}) translateY(${(1 - markerP) * -10}px)`, opacity: markerP * recede, paddingRight: needAlignRight ? 14 : 0, paddingLeft: needAlignRight ? 0 : 14, whiteSpace: 'nowrap', fontFamily: FONT.text, fontWeight: 700, fontSize: labelSize, lineHeight: 1.1, color: ROLE3.need, ...NUM3}}>
        {needText}
      </div>

      {/* $0 anchor: a tick at the left end of the scale and its label in the row above the bar */}
      {anchor && (
        <>
          <div style={{position: 'absolute', left: -1, top: top - over, width: 3, height: (barH + over * 2) * grow, background: ROLE3.ghost, opacity: 0.8 * recede, borderRadius: 2, transformOrigin: 'top'}} />
          <div style={{position: 'absolute', left: 0, top: needTop, opacity: grow * recede, fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE3.labelMin, lineHeight: 1.1, color: ROLE3.ghost, whiteSpace: 'nowrap', ...NUM3}}>$0</div>
        </>
      )}

      {/* earned figure (full only), under the bar at the left */}
      {full && (
        <div style={{position: 'absolute', left: 0, top: belowTop, opacity: Math.min(1, grow * (flat ? 6 : 1)) * recede, transform: `scale(${1 - 0.15 * dim})`, transformOrigin: 'left center', fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE3.label, lineHeight: 1.1, color: barColor, whiteSpace: 'nowrap', ...NUM3}}>
          {flat ? `${usd(Math.round(earned * grow))} ${earnWord}` : earnText}
        </div>
      )}

      {/* hero mode: a bracket under the gap segment ties the big figure to it */}
      {hero && (
        <div style={{position: 'absolute', left: earnPx, top: belowTop - 4, width: gapPx * gapP, height: 4, borderRadius: 2, background: segColor, opacity: gapP}} />
      )}

      {/* the counting gap / surplus value, right-aligned to the need marker (hero mode: the biggest type on screen) */}
      {!(band && hideSurplusFigure) && <div style={{position: 'absolute', right: W - needPx, top: gapTop, whiteSpace: 'nowrap', textAlign: 'right'}}>
        <CountMoney from={0} to={Math.abs(needed - earned)} at={tGap} dur={gapDur} color={segColor} size={hero ? heroSize : figSize} prefix={clear ? '+' : '−'} />
        {full && (
          <span style={{marginLeft: 16, opacity: tGap <= f ? 1 : 0, fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE3.label, color: C.muted, verticalAlign: 'baseline'}}>{clear ? 'clear' : gapWord}</span>
        )}
      </div>}
    </div>
  );
};
