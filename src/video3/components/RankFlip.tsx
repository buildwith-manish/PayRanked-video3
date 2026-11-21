/**
 * RankFlip: ten city chips with rank numbers that animate between two orders (FLIP-style layout animation).
 * Each chip is measured in its FIRST position (index in `from`) and its LAST (index in `to`); the chip is placed at its last
 * layout and travels between them by transform only, so layout never reflows mid-motion.
 * Motion language (all in DESIGN frames, 30 fps, in the caller's timeline; wrap in a Sequence yourself):
 *   - travel: one eased curve per chip (bezier with a 6-7% overshoot, MOTION.overshoot), start = moveAt[name], length = moveDur
 *   - lift while moving: scale up to +4.5%, a sideways drift (climbers right, fallers left), a glow in the movement colour,
 *     bigger movers sit on top of smaller ones (z-index) so crossings read cleanly
 *   - the rank number rolls from the old rank to the new one over the same curve
 *   - on landing the chip keeps a faint tint of its movement colour; the delta arrow (▲ n / ▼ n / –) pops in beside it
 *   - `emphasis`: one or more highlight windows per chip (glow + scale + optional side label), also used for scanner waves
 *   - `steps`: instead of one straight move per chip, a list of orders reached one after another (insert-moves), so a permutation reads
 *     as a story ("Chicago climbs, the others make room; Atlanta falls..."). Chips shift together per step, the named mover first (stepDelays).
 * Colour: up = C.emerald, down = C.red (the video 2 convention; mint is reserved for "clears the line").
 * Resting state with no emphasis is exactly FlipChip at the first position, which is what Part 5's last frame (OldOrderList) draws.
 * Geometry (CHIP) and FlipChip are shared with OldOrderList. Positions are estimates; nothing has been rendered.
 */
import React from 'react';
import {Easing, interpolate} from 'remotion';
import {useDesignFrame} from '../../clock';
import {C, mix} from '../../theme';
import {FONT, MOTION, ROLE3, TYPE} from '../system3';
import {Cue, SfxName} from '../../audio/cues';

// Phone-legible list that fills the frame: 10 rows from y 140 to y 1010 (SAFE.bottom 1032). Shared with OldOrderList.
export const CHIP = {top: 140, rowH: 88, width: 900, height: 78} as const;
export const CHIP_LEFT = (1920 - CHIP.width) / 2;
export const RANK_UP = C.emerald;
export const RANK_DOWN = C.red;
/** Sideways drift of a moving chip at mid-swap (climbers right, fallers left), px. The two crossing chips are 2 x this apart. */
export const SWAP_DX = 70;
/** Opaque card colour for a chip that is mid-swap (navy2 + the same 6 % white as the resting glass fill). */
const CHIP_SOLID = mix(C.navy2, '#ffffff', 0.06);

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const settle = Easing.bezier(0.5, 0, 0.15, 1 + MOTION.overshoot + 0.01);
const out = (f: number, at: number, dur: number) =>
  interpolate(f, [at, at + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

export interface FlipChipProps {
  rank: number;
  name: string;
  /** top edge in px */
  y: number;
  dx?: number;
  ty?: number;
  scale?: number;
  opacity?: number;
  /** 0..1 highlight strength and its colour */
  glow?: number;
  tint?: string;
  z?: number;
  /** draw only the box (motion trail) */
  bare?: boolean;
  /** 0..1: how opaque the card is (0 = the resting translucent glass, exactly as before; 1 = solid, hides what is behind it) */
  solid?: number;
  /** CSS box-shadow of the card (mid-swap lift) */
  shadow?: string;
}

/** One chip. With glow 0, scale 1, dx 0, ty 0 this is the plain resting chip of Part 5's last frame. */
export const FlipChip: React.FC<FlipChipProps> = ({rank, name, y, dx = 0, ty = 0, scale = 1, opacity = 1, glow = 0, tint = ROLE3.need, z = 0, bare = false, solid = 0, shadow}) => (
  <div
    style={{
      position: 'absolute',
      left: CHIP_LEFT,
      top: y,
      width: CHIP.width,
      height: CHIP.height,
      display: 'flex',
      alignItems: 'center',
      gap: 26,
      padding: '0 34px',
      boxSizing: 'border-box',
      borderRadius: 18,
      background: glow > 0.002 ? `rgba(255,255,255,${0.06 + 0.05 * glow})` : 'rgba(255,255,255,0.06)',
      border: `2px solid ${ROLE3.ghost}55`,
      opacity,
      transform: `translate(${dx}px, ${ty}px) scale(${scale})`,
      zIndex: z,
      boxShadow: shadow,
    }}
  >
    {solid > 0.002 && <div style={{position: 'absolute', inset: -2, borderRadius: 18, background: mix(C.navy2, '#ffffff', 0.06 + 0.05 * glow), opacity: solid, zIndex: -1, pointerEvents: 'none'}} />}
    {glow > 0.002 && <div style={{position: 'absolute', inset: -2, borderRadius: 18, border: `2px solid ${tint}`, opacity: glow, boxShadow: `0 0 ${30 * glow}px ${tint}`, pointerEvents: 'none'}} />}
    {!bare && <span style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.name + 8, color: ROLE3.need, minWidth: 84, fontVariantNumeric: 'tabular-nums'}}>{rank}</span>}
    {!bare && <span style={{fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.name, color: '#E8EEF7'}}>{name}</span>}
  </div>
);

export interface Emphasis {
  at: number;
  /** when it starts to fade; omit to stay */
  outAt?: number;
  color?: string;
  /** text to the right of the chip while lit */
  label?: string;
  /** design frames in / out (defaults MOTION.enterFrames / MOTION.exitFrames) */
  inFrames?: number;
  outFrames?: number;
  /** peak strength 0..1 (default 1) */
  peak?: number;
}

export interface RankFlipProps {
  /** names in the first order, index 0 = rank 1 */
  from: readonly string[];
  /** names in the last order */
  to: readonly string[];
  /** rank numbers shown before / after (default: position + 1 in each order); pass data.ts ranks here */
  fromRanks?: Record<string, number>;
  toRanks?: Record<string, number>;
  /** design frame each chip starts to move; a chip not listed stays put */
  moveAt?: Record<string, number>;
  /** design frames a move takes (default MOTION.countFrames) */
  moveDur?: number;
  /** places gained (positive = climbs, negative = falls, 0 = stays); the arrow shows after the chip lands */
  deltas?: Record<string, number>;
  /** when each arrow shows (default: when the chip lands; a chip with delta 0 shows its dash when `dashAt` says) */
  arrowAt?: Record<string, number>;
  emphasis?: Record<string, Emphasis | Emphasis[]>;
  /** Successive orders (each a full list of names) reached at `at`; a chip whose index changes starts at at + delays[name]. Overrides moveAt. The last order must equal `to`. */
  steps?: readonly {order: readonly string[]; at: number; delays?: Record<string, number>}[];
  style?: React.CSSProperties;
}

/** Start delays for one step: the leader at 0, the other chips whose index changes follow by `stagger` each, nearest to the leader first. */
export const stepDelays = (prev: readonly string[], next: readonly string[], leader: string, stagger: number = MOTION.stagger): Record<string, number> => {
  const lead = prev.indexOf(leader);
  const movers = prev.filter((n) => n !== leader && next.indexOf(n) !== prev.indexOf(n)).sort((a, z) => Math.abs(prev.indexOf(a) - lead) - Math.abs(prev.indexOf(z) - lead));
  const d: Record<string, number> = {[leader]: 0};
  movers.forEach((n, i) => (d[n] = stagger * (i + 1)));
  return d;
};

const TRAIL = [{lag: 3, op: 0.3}, {lag: 6, op: 0.18}, {lag: 9, op: 0.09}] as const;

export const RankFlip: React.FC<RankFlipProps> = ({from, to, fromRanks, toRanks, moveAt = {}, moveDur = MOTION.countFrames, deltas = {}, arrowAt = {}, emphasis = {}, steps, style}) => {
  const f = useDesignFrame();
  return (
    <div style={{position: 'absolute', inset: 0, ...style}}>
      {from.map((name, fi) => {
        const tiFinal = Math.max(0, to.indexOf(name));
        // the chip's path: a list of {start frame, target index}; only entries where the index really changes
        const path: {mv: number; ti: number; prev: number}[] = [];
        if (steps) {
          let prev = fi;
          for (const st of steps) {
            const ti = Math.max(0, st.order.indexOf(name));
            if (ti !== prev) path.push({mv: st.at + (st.delays?.[name] ?? 0), ti, prev});
            prev = ti;
          }
        } else if (moveAt[name] !== undefined && tiFinal !== fi) {
          path.push({mv: moveAt[name], ti: tiFinal, prev: fi});
        }
        /** position state of this chip at frame ff */
        const stateAt = (ff: number) => {
          let idx = fi;
          let lift = 0;
          let dir = 0;
          let moveColor: string = ROLE3.need;
          let shown = fi; // index whose rank number is on the badge: switches once, when the chip passes the midpoint of its move
          for (const m of path) {
            const p = clamp01((ff - m.mv) / moveDur);
            if (ff < m.mv) break;
            idx = m.prev + (m.ti - m.prev) * settle(p);
            shown = settle(p) >= 0.5 ? m.ti : m.prev;
            if (p > 0 && p < 1) {
              lift = Math.sin(Math.PI * p);
              dir = m.ti < m.prev ? 1 : -1; // climbing chips drift right, falling chips left
              moveColor = m.ti < m.prev ? RANK_UP : RANK_DOWN;
            }
          }
          return {idx, lift, dir, moveColor, shown};
        };
        const {idx, lift, dir, moveColor, shown} = stateAt(f);
        const last = path.length ? path[path.length - 1] : null;
        const landAt = last ? last.mv + moveDur : undefined;
        const landed = landAt === undefined ? 0 : out(f, landAt, MOTION.enterFrames);
        const overall = tiFinal < fi ? RANK_UP : RANK_DOWN;
        let glow = Math.max(0.95 * lift, 0.32 * landed);
        let tint: string = lift > 0 ? moveColor : last ? overall : ROLE3.need;
        // mid-swap: the chip moving up is lifted (bigger, on top, strong shadow); the chip moving down is pushed back (0.96, 85 % opacity)
        let scale = dir < 0 ? 1 - 0.04 * lift : 1 + 0.045 * lift;
        let label: {text: string; k: number; color: string} | null = null;
        const raw = emphasis[name];
        const list: Emphasis[] = raw === undefined ? [] : Array.isArray(raw) ? raw : [raw];
        for (const em of list) {
          const k = out(f, em.at, em.inFrames ?? MOTION.enterFrames) * (1 - (em.outAt === undefined ? 0 : out(f, em.outAt, em.outFrames ?? MOTION.exitFrames)));
          const g = k * (em.peak ?? 1);
          if (g > glow) {
            glow = g;
            tint = em.color ?? ROLE3.need;
          }
          scale += 0.035 * g;
          if (em.label && k > 0.01) label = {text: em.label, k, color: em.color ?? ROLE3.need};
        }
        const r0 = fromRanks?.[name] ?? fi + 1;
        const r1 = toRanks?.[name] ?? tiFinal + 1;
        const firstMv = path.length ? path[0].mv : Infinity;
        // one number at a time: the old rank until the chip passes the midpoint of its move, the new one after (no rolling through the rows)
        const rank = f < firstMv ? r0 : shown === tiFinal ? r1 : r0 + (shown - fi);
        const d = deltas[name];
        const aT = arrowAt[name] ?? landAt;
        const arrowK = d === undefined || aT === undefined ? 0 : out(f, aT, MOTION.enterFrames);
        const pop = d === undefined || aT === undefined ? 0 : settle(clamp01((f - aT) / (MOTION.enterFrames + 6)));
        const y = CHIP.top + idx * CHIP.rowH;
        const z = 10 + Math.abs(tiFinal - fi) * 2 + Math.round(lift * 20) + (lift > 0 && dir > 0 ? 50 : 0); // the chip moving up is above the one moving down
        const solid = clamp01(lift * 3);
        const shadow = lift <= 0 ? undefined : dir > 0 ? `0 ${24 * lift}px ${48 * lift}px rgba(2,6,14,${0.75 * lift})` : `0 ${8 * lift}px ${20 * lift}px rgba(2,6,14,${0.3 * lift})`;
        const fade = dir < 0 ? 1 - 0.15 * lift : 1;
        const sideX = CHIP_LEFT + CHIP.width + 34;
        const pillColor = d === undefined ? ROLE3.ghost : d > 0 ? RANK_UP : d < 0 ? RANK_DOWN : ROLE3.ghost;
        return (
          <React.Fragment key={name}>
            {lift > 0.02 &&
              TRAIL.map((t) => {
                const s = stateAt(f - t.lag);
                if (Math.abs(s.idx - idx) < 0.05) return null;
                return <FlipChip key={t.lag} rank={rank} name={name} bare y={CHIP.top + s.idx * CHIP.rowH} dx={s.dir * SWAP_DX * s.lift} glow={0.6} tint={moveColor} opacity={t.op * lift} z={z - 1} />;
              })}
            <FlipChip rank={rank} name={name} y={y} dx={dir * SWAP_DX * lift} scale={scale} opacity={fade} glow={glow} tint={tint} z={z} solid={solid} shadow={shadow} />
            {label && (
              <div style={{position: 'absolute', left: sideX, top: y, height: CHIP.height, display: 'flex', alignItems: 'center', opacity: label.k * (1 - arrowK), transform: `translateX(${(1 - label.k) * -12}px)`, fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.label, color: label.color, whiteSpace: 'nowrap'}}>
                {label.text}
              </div>
            )}
            {d !== undefined && arrowK > 0.01 && (
              <div style={{position: 'absolute', left: sideX, top: y + (CHIP.height - 66) / 2, height: 66, minWidth: 150, boxSizing: 'border-box', padding: '0 26px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 999, background: d === 0 ? 'rgba(255,255,255,0.06)' : `${pillColor}33`, border: `3px solid ${pillColor}`, opacity: arrowK, transform: `scale(${0.6 + 0.4 * pop})`, transformOrigin: 'left center', fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.name, color: pillColor, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', zIndex: 95}}>
                {d > 0 ? `▲ +${d}` : d < 0 ? `▼ −${Math.abs(d)}` : '–'}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** SFX for a flip, in the caller's frames (add the part offset yourself): one whoosh at the first move, a tick as each chip lands, a pop per arrow. */
export const rankFlipCues = (names: readonly string[], moveAt: Record<string, number>, moveDur: number = MOTION.countFrames, deltas: Record<string, number> = {}): Cue[] => {
  const cues: Cue[] = [];
  const starts = names.filter((n) => moveAt[n] !== undefined);
  if (starts.length) cues.push({sfx: 'whoosh_m', at: Math.min(...starts.map((n) => moveAt[n])), gain: 0.4});
  starts.forEach((n, i) => {
    cues.push({sfx: `tick_${i % 3}` as SfxName, at: moveAt[n] + moveDur, gain: 0.25});
    if (deltas[n] !== undefined) cues.push({sfx: 'pop', at: moveAt[n] + moveDur, gain: 0.2});
  });
  return cues.sort((a, c) => a.at - c.at);
};
