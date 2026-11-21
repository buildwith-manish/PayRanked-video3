import React from 'react';
import {useDesignFrame} from '../../clock';
import {glide, tween} from '../../motion';
import {C, H, W as FRAME_W, mix} from '../../theme';
import {CountMoney} from '../../video2/parts';
import type {Metro} from '../data';
import {CARD, CHIP3, EASE3, FONT3, FOOTER_STRIP3, MOTION, NUM3, RAIL3, ROLE3, SAFE, TYPE3, cardStyle3, usd} from '../system3';

export interface CityFrameStatAt {
  /** Design frames (30 fps, caller's timeline) when each stat drops in and its figure counts. Pass localStart(id) + cueFrame(id, word). */
  rent: number;
  needed: number;
  actual: number;
  gap: number;
}

/** One delta chip ("+$3,600"). Chips show ONE AT A TIME in the secondary slot; see `chips` below. */
export interface CityFrameChip {
  /** Design frame (caller's timeline) when the chip should appear. Pass localStart(id) + cueFrame(id, word). */
  at: number;
  /** The chip text, short (about 10 characters; longer text is cut with an ellipsis). */
  text: string;
  /** Text and edge colour. Default ROLE3.need. */
  color?: string;
}

export interface CityFrameProps {
  /** The city (a Metro from data.ts). Name, badge number and all four stats come from it. */
  metro: Metro;
  /** Design frame when the header (badge + name) enters. */
  at: number;
  /** Per-stat entrance frames (a scene passes the cue of the word that says each one). Default: STAT_STAGGER (7) frames apart after the header, in the order rent, needed, actual, gap. */
  statAt?: Partial<CityFrameStatAt>;
  /** Design frames each stat's figure takes to count. Default MOTION.countFrames. */
  dur?: number;
  /** Stat captions. Defaults: "rent / yr", "needed", "earned", "short" (or "surplus" if earned covers rent). */
  words?: Partial<Record<keyof CityFrameStatAt, string>>;
  /** The hero slot: anything (a GapBar, a FreedomCalendar ...). Rendered in the box at SAFE.left, CITY_FRAME.heroTop, CITY_FRAME.width x CITY_FRAME.heroH (60 % of the frame). */
  hero?: React.ReactNode;
  /** Source footer text, the full line as it should read. Default none. Drawn in the reserved footer strip at 28 px. */
  source?: string;
  /** Design frame when the footer appears. Default at + MOTION.enterFrames. */
  sourceAt?: number;
  /** Max width (px) of the footer source line. Default 940 (unchanged). Pin scenes pass footerSourceMaxWidth(...) from map/CityMapLayer. */
  sourceMaxWidth?: number;
  /**
   * Lines the footer source may take. Default 1 (one nowrap line, as before). 2 = the line wraps inside `sourceMaxWidth`, never an ellipsis, and the
   * footer stays anchored to the bottom safe margin so the extra line grows UPWARD. The stat strip is then lifted by the same growth (plus FOOT_CLEAR)
   * so the second line never sits on it. Scenes pick 2 only when measured text width > sourceMaxWidth.
   */
  sourceLines?: 1 | 2;
  /** Frame (design) when the whole frame leaves (fades over MOTION.exitFrames). Omit to stay. */
  exitAt?: number;
  /**
   * For scenes with a FULL-FRAME overlay above the frame: the whole frame (header, hero, stats, footer) fades to opacity 0 over MOTION.exitFrames
   * starting at `outAt` (pass the overlay's entrance frame minus MOTION.exitFrames, so nothing is left to ghost through its scrim), and fades back
   * in over MOTION.enterFrames from `backAt` (pass the frame the scene shows the frame again). Animations inside keep running on their own timing.
   */
  veil?: {outAt: number; backAt: number};
  /**
   * NEW. Delta chips for the secondary slot (header row, between the city name and the rail strip). One shows at a time: each
   * fades out (CHIP3.exitFrames) before the next enters. If two `at`s are too close the later chip waits until the earlier one is gone.
   */
  chips?: readonly CityFrameChip[];
  /**
   * NEW. Quiet-scoreboard mode. When set, the four-stat strip is NOT drawn; instead a small, dim three-cell scoreboard
   * (rent / needed / earned, no count-up, no gap cell: the hero already shows it) fades in at this design frame.
   * Pass the frame the gap figure has finished counting, so the numbers never sit beside the bar while it plays.
   */
  scoreboardAt?: number;
  /** NEW. Design frames a chip stays after it has arrived, when nothing follows soon. Default CHIP3.holdFrames. */
  chipHold?: number;
  style?: React.CSSProperties;
}

/**
 * Layout boxes in px (1920x1080, inside SAFE). Exported so scenes can size a hero to its slot.
 * Vertical budget: header 54-150, hero 156-878 (722 px x 1728 px = 60.1 % of the frame), stats 886-994, footer strip 998-1032.
 * The rail strip (RAIL3: top-right, 64 px high) sits beside the header and is not drawn here.
 */
export const CITY_FRAME = {
  headerTop: SAFE.top,
  headerH: 96,
  heroTop: SAFE.top + 96 + 6,
  heroH: 722,
  statsH: 100,
  statsGap: 0,
  width: SAFE.right - SAFE.left,
  get statsTop() { return this.heroTop + this.heroH + 8; },
} as const;
/** Share of the frame the hero slot covers. Must stay >= 0.6 (HERO_MIN_SHARE3). */
export const CITY_HERO_SHARE = (CITY_FRAME.width * CITY_FRAME.heroH) / (FRAME_W * H);

const NAME = 96;                 // city name
const BADGE = 96;                // number badge diameter
const LABEL_COLOR = mix(C.muted, '#ffffff', 0.38); // brighter than C.muted so 36 px captions stay legible
const CHIP_H = 64;
const FOOT_LH = TYPE3.footer * 1.15;                       // footer line box (px), unchanged from the old 1.15 line-height
const FOOT_BOTTOM = FOOTER_STRIP3.top + FOOT_LH;           // where the footer text's last line ends (old single-line position: 998 + 32.2)
const FOOT_CLEAR = 8;                                      // gap between the stat strip's bottom edge and the footer's first line
const CHIP_RIGHT = RAIL3.left - 24;
const CARD_GAP = 16;                                       // between the four stat cards

/** Entrance of a stat card: slides up this far while it fades in. */
const STAT_SLIDE = 24;
/** Frames between the four cards when a scene does not cue them (rent, needed, earned, short, in that order): 6 to 8. */
const STAT_STAGGER = 7;

/** One stat = one glass card of its own (no shared strip behind it, so nothing empty shows before its word). The card is invisible until
 *  `at`, then slides up STAT_SLIDE px on a spring (EASE3.snap: crisp, 4 % overshoot) over MOTION.enterFrames and fades in while its figure
 *  counts up inside it. `hit` (the gap card) lands with a bigger overshoot (EASE3.hit) and a small scale-up. */
const Stat: React.FC<{label: string; value: number; at: number; dur: number; color: string; prefix?: string; width: number; left: number; hit?: boolean}> = ({label, value, at, dur, color, prefix = '', width, left, hit = false}) => {
  const f = useDesignFrame();
  const p = tween(f, at, MOTION.enterFrames, hit ? EASE3.hit : EASE3.snap);
  const op = tween(f, at, 8, glide);
  if (f < at - 1) return null;
  return (
    <div style={{position: 'absolute', left, top: 0, width, height: CITY_FRAME.statsH, boxSizing: 'border-box', padding: '4px 24px 2px', opacity: op, transform: `translateY(${(1 - p) * STAT_SLIDE}px) scale(${hit ? 0.94 + 0.06 * p : 1})`, fontFamily: FONT3.label, ...cardStyle3(hit ? color : undefined)}}>
      <div style={{height: 34, fontWeight: 700, fontSize: TYPE3.labelMin, lineHeight: 0.95, color: LABEL_COLOR, whiteSpace: 'nowrap'}}>{label}</div>
      <div style={{height: TYPE3.support, marginTop: 0, lineHeight: 0.98, whiteSpace: 'nowrap', ...NUM3}}>
        <CountMoney from={0} to={value} at={at} dur={dur} color={color} size={TYPE3.support} prefix={prefix} />
      </div>
    </div>
  );
};

/** One cell of the quiet scoreboard: static figure, no glow, no count. */
const QuietStat: React.FC<{label: string; value: number; color: string; width: number; first?: boolean}> = ({label, value, color, width, first}) => (
  <div style={{width, height: CITY_FRAME.statsH, boxSizing: 'border-box', padding: '4px 28px 2px', borderLeft: first ? undefined : '1px solid rgba(255,255,255,0.10)', fontFamily: FONT3.label}}>
    <div style={{height: 34, fontWeight: 600, fontSize: TYPE3.labelMin, lineHeight: 0.95, color: LABEL_COLOR, whiteSpace: 'nowrap'}}>{label}</div>
    <div style={{height: TYPE3.support, marginTop: 0, fontFamily: FONT3.num, fontWeight: 700, fontSize: TYPE3.support, lineHeight: 0.98, color, whiteSpace: 'nowrap', ...NUM3}}>{usd(value)}</div>
  </div>
);

/** Back-to-back chip schedule: chip i+1 enters only after chip i has fully faded. */
const scheduleChips = (chips: readonly CityFrameChip[], hold: number) => {
  const sorted = [...chips].sort((a, b) => a.at - b.at);
  let prevDone = -Infinity;
  return sorted.map((c, i) => {
    const start = Math.max(c.at, prevDone);
    let exitAt = start + CHIP3.enterFrames + hold;
    const next = sorted[i + 1];
    if (next) exitAt = Math.max(start + CHIP3.enterFrames, Math.min(exitAt, next.at - CHIP3.exitFrames));
    const done = exitAt + CHIP3.exitFrames;
    prevDone = done;
    return {chip: c, start, exitAt, done};
  });
};

/**
 * The frame of every countdown city scene: a big header (number badge + city name) with the delta-chip slot beside it, a hero
 * slot that is 60 % of the frame, one glass strip of four stats (rent, needed, earned, gap; 36 px captions over 64 px figures)
 * in the footer zone, and the source line in the reserved footer strip. Everything is cued by design-frame props so a scene can
 * tie each stat or chip to the word that says it. Layout is absolute; render it inside the scene's SceneCamera (see scene3.tsx).
 * The rail strip (top-right) stays empty here for the CountdownRail.
 */
export const CityFrame: React.FC<CityFrameProps> = ({metro, at, statAt, dur = MOTION.countFrames, words, hero, source = '', sourceAt, sourceMaxWidth = 940, sourceLines = 1, exitAt, veil, chips, chipHold = CHIP3.holdFrames, scoreboardAt, style}) => {
  const f = useDesignFrame();
  const head = tween(f, at, MOTION.enterFrames, EASE3.enter);
  const foot = tween(f, sourceAt ?? at + MOTION.enterFrames, MOTION.enterFrames, glide);
  const exit = exitAt === undefined ? 0 : tween(f, exitAt, MOTION.exitFrames, glide);
  const veilOut = veil ? tween(f, veil.outAt, MOTION.exitFrames, glide) : 0;
  const veilBack = veil ? tween(f, veil.backAt, MOTION.enterFrames, glide) : 0;
  const veilK = veilOut * (1 - veilBack); // 0 shown .. 1 hidden
  const t0 = at + MOTION.enterFrames;
  const when: CityFrameStatAt = {
    rent: t0, needed: t0 + STAT_STAGGER, actual: t0 + STAT_STAGGER * 2, gap: t0 + STAT_STAGGER * 3, ...statAt,
  };
  const clear = metro.wageYearly >= metro.neededPay;
  const w = {rent: 'rent / yr', needed: 'needed', actual: 'earned', gap: clear ? 'surplus' : 'short', ...words};
  const cw = (CITY_FRAME.width - 3 * CARD_GAP) / 4;
  // extra footer lines push the stat strip up so the wrapped source never overlaps it (0 for the default single line)
  const footTop = FOOT_BOTTOM - sourceLines * FOOT_LH;
  const statsLift = sourceLines > 1 ? Math.max(0, Math.ceil(CITY_FRAME.statsTop + CITY_FRAME.statsH - (footTop - FOOT_CLEAR))) : 0;
  const statsTop = CITY_FRAME.statsTop - statsLift;
  const boardP = scoreboardAt === undefined ? 0 : tween(f, scoreboardAt, MOTION.enterFrames, glide);

  // chip slot: right-aligned to the rail strip's left edge, starting after the (estimated) end of the city name
  const nameEnd = SAFE.left + BADGE + 28 + metro.name.length * NAME * 0.58;
  const chipLeft = nameEnd + 28;
  const chipMaxW = Math.max(CHIP_RIGHT - chipLeft, 0);
  const plan = chips && chips.length ? scheduleChips(chips, chipHold) : [];
  const live = plan.find((s) => f >= s.start && f < s.done);
  const chipIn = live ? tween(f, live.start, CHIP3.enterFrames, EASE3.enter) : 0;
  const chipOut = live ? tween(f, live.exitAt, CHIP3.exitFrames, EASE3.exit) : 0;
  const chipColor = live?.chip.color ?? ROLE3.need;

  return (
    <div style={{position: 'absolute', inset: 0, opacity: (1 - exit) * (1 - veilK), ...style}}>
      {/* header: badge + name */}
      <div style={{position: 'absolute', left: SAFE.left, top: CITY_FRAME.headerTop, height: CITY_FRAME.headerH, display: 'flex', alignItems: 'center', gap: 28, opacity: head, transform: `translateX(${(1 - head) * -40}px)`}}>
        <div style={{width: BADGE, height: BADGE, borderRadius: '50%', background: `linear-gradient(180deg, ${mix(ROLE3.need, '#ffffff', 0.3)} 0%, ${ROLE3.need} 55%)`, color: C.navy3, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT3.num, fontWeight: 800, fontSize: 56, lineHeight: 1, boxShadow: `inset 0 2px 0 rgba(255,255,255,0.4), 0 0 40px ${ROLE3.need}66`, ...NUM3}}>{metro.countdownNumber}</div>
        <div style={{fontFamily: FONT3.num, fontWeight: 700, fontSize: NAME, lineHeight: 1, color: C.text, whiteSpace: 'nowrap', textShadow: '0 8px 24px rgba(2,6,14,0.5)'}}>{metro.name}</div>
      </div>

      {/* secondary slot: one delta chip at a time */}
      {live && chipMaxW >= 120 && (
        <div style={{position: 'absolute', right: FRAME_W - CHIP_RIGHT, top: CITY_FRAME.headerTop + (CITY_FRAME.headerH - CHIP_H) / 2, maxWidth: chipMaxW, height: CHIP_H, boxSizing: 'border-box', padding: '0 24px', display: 'flex', alignItems: 'center', opacity: chipIn * (1 - chipOut), transform: `translateY(${(1 - chipIn) * 14 - chipOut * 8}px)`, ...cardStyle3(`${chipColor}`), borderRadius: CHIP_H / 2}}>
          <span style={{fontFamily: FONT3.num, fontWeight: 800, fontSize: TYPE3.labelMin, lineHeight: 1, color: chipColor, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', ...NUM3}}>{live.chip.text}</span>
        </div>
      )}

      {/* hero slot (60 % of the frame) */}
      <div style={{position: 'absolute', left: SAFE.left, top: CITY_FRAME.heroTop, width: CITY_FRAME.width, height: CITY_FRAME.heroH}}>{hero}</div>

      {/* quiet scoreboard (opt-in): three static cells, evenly spanning full width, dim, only after the gap has landed */}
      {scoreboardAt !== undefined && (
        <div style={{position: 'absolute', left: SAFE.left, top: statsTop, width: CITY_FRAME.width, height: CITY_FRAME.statsH, display: 'flex', opacity: boardP * 0.78, transform: `translateY(${(1 - boardP) * 12}px)`, boxSizing: 'border-box', background: 'rgba(8,16,32,0.35)', border: '1px solid rgba(255,255,255,0.10)', borderRadius: CARD.radius}}>
          <QuietStat label={w.rent} value={metro.rentYearly} color={C.text} width={CITY_FRAME.width / 3} first />
          <QuietStat label={w.needed} value={metro.neededPay} color={ROLE3.need} width={CITY_FRAME.width / 3} />
          <QuietStat label={w.actual} value={metro.wageYearly} color={clear ? ROLE3.clear : ROLE3.earn} width={CITY_FRAME.width / 3} />
        </div>
      )}

      {/* four stats, each its own card in a fixed slot (slots are reserved from frame 0; a card is drawn only from its word) */}
      {scoreboardAt === undefined && (
        <div style={{position: 'absolute', left: SAFE.left, top: statsTop, width: CITY_FRAME.width, height: CITY_FRAME.statsH}}>
          <Stat label={w.rent} value={metro.rentYearly} at={when.rent} dur={dur} color={C.text} width={cw} left={0} />
          <Stat label={w.needed} value={metro.neededPay} at={when.needed} dur={dur} color={ROLE3.need} width={cw} left={cw + CARD_GAP} />
          <Stat label={w.actual} value={metro.wageYearly} at={when.actual} dur={dur} color={clear ? ROLE3.clear : ROLE3.earn} width={cw} left={2 * (cw + CARD_GAP)} />
          <Stat label={w.gap} value={Math.abs(metro.neededPay - metro.wageYearly)} at={when.gap} dur={dur} color={clear ? ROLE3.clear : ROLE3.gap} prefix={clear ? '+' : '\u2212'} width={cw} left={3 * (cw + CARD_GAP)} hit />
        </div>
      )}

      {/* source footer: 28 px, bounded so it never touches the right-side map credit or SecondLookPin. No ellipsis, no clipping: a long
          line wraps (sourceLines 2). Anchored by its BOTTOM edge to the footer strip, so a second line grows upward, not off the frame. */}
      {source && (
        <div style={{position: 'absolute', left: FOOTER_STRIP3.left, bottom: H - FOOT_BOTTOM, ...(sourceLines > 1 ? {width: sourceMaxWidth, whiteSpace: 'normal', textWrap: 'balance'} : {maxWidth: sourceMaxWidth, whiteSpace: 'nowrap'}), opacity: foot, fontFamily: FONT3.label, fontWeight: 500, fontSize: TYPE3.footer, lineHeight: 1.15, color: LABEL_COLOR}}>{source}</div>
      )}
    </div>
  );
};
