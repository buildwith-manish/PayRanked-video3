/**
 * The hook: the first 2.5 s of every Short. A viewer decides in about a second whether to stay, so the first frame already carries a
 * claim, and a number moves right away (it counts, then lands with a small impact) instead of a title that just sits there.
 *
 *   - lines rise from behind a mask one after another (4 frames apart), the first one immediately
 *   - a line with `count` races from one dollar figure to another on the `roll` curve and lands with a pulse and a glow
 *   - the block pushes in slowly while it is on screen, sits on a soft scrim so it reads over the map, then lifts away as the scene's
 *     own content takes over (the voice-over starts under it at about 1.5 s)
 *   - hookCues(): a soft swish as it arrives and one impact as the number lands, on the same frames as the picture
 *
 * `top` is chosen per Short so the hook sits in free space (above the coin stack in a city Short, above the cards in Short 1,
 * in the gap between the dial and its reading in Short 2).
 */
import React from 'react';
import {useDesignFrame} from '../../clock';
import {C} from '../../theme';
import {ramp, roll, tween} from '../../motion';
import {MaskLine} from '../../components/MaskText';
import {Cue} from '../../audio/cues';
import {FONT} from '../system';
import {money} from '../layout';

export type HookLine = {
  /** `{n}` is replaced by the animated dollar figure when `count` is set */
  text: string;
  size: number;
  color?: string;
  caps?: boolean;
  count?: {from: number; to: number};
  /** the line that lands with a pulse and a glow */
  hot?: boolean;
};

export const HOOK_FRAMES = 74; // design frames the hook is fully on screen (about 2.5 s), then 12 frames to leave
const COUNT_FRAMES = 30;
const LEAD = 7; // the hook's clock runs this many frames ahead, so frame 0 already shows the first line
const LAND = 12; // frames after a count starts when the `roll` curve has covered ~all of its distance

/** Sound for the hook, on the Short's own clock: a swish as the first line arrives and one impact as the number lands. */
export const hookCues = (): Cue[] => [
  {sfx: 'swish', at: 0, gain: 0.35, hero: false},
  {sfx: 'hit_med', at: 4 + LAND, gain: 0.5, hero: false},
];

const Row: React.FC<{line: HookLine; i: number; f: number}> = ({line, i, f}) => {
  const start = i === 0 ? 0 : 3 + i * 4;
  const v = line.count ? line.count.from + (line.count.to - line.count.from) * tween(f, start + 2, COUNT_FRAMES, roll) : 0;
  const land = start + 2 + LAND;
  const t = Math.max(0, f - land);
  const pulse = line.hot && f > land ? Math.exp(-t / 5) * Math.sin(t * 1.2) : 0; // a damped bounce after the figure lands
  const text = line.text.replace('{n}', money(v));
  return (
    <div
      style={{
        fontFamily: line.size >= 64 ? FONT.num : FONT.text,
        fontWeight: 700,
        fontSize: line.size,
        lineHeight: 1.08,
        color: line.color ?? C.text,
        letterSpacing: line.caps ? '0.12em' : '-0.01em',
        textTransform: line.caps ? 'uppercase' : undefined,
        fontVariantNumeric: 'tabular-nums',
        whiteSpace: 'nowrap',
        textShadow: `0 6px 26px rgba(2,6,14,0.6)${line.hot ? `, 0 0 ${34 + 30 * Math.max(0, pulse)}px ${line.color ?? C.text}88` : ''}`,
        transform: line.hot ? `scale(${1 + 0.06 * pulse})` : undefined,
        padding: '0 0.04em',
      }}
    >
      <MaskLine start={start - LEAD} dur={i === 0 ? 8 : 14}>{text}</MaskLine>
    </div>
  );
};

export const ShortHook: React.FC<{lines: HookLine[]; top: number; hold?: number}> = ({lines, top, hold = HOOK_FRAMES}) => {
  const f0 = useDesignFrame();
  const f = f0 + LEAD;
  const out = tween(f0, hold, 12, (x) => x * x);
  if (out >= 1) return null;
  const push = 1 + 0.035 * ramp(f0, 0, hold + 12);
  return (
    <div style={{position: 'absolute', left: 0, top, width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, opacity: 1 - out, transform: `translateY(${-out * 28}px) scale(${push})`, transformOrigin: '50% 50%', pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: -60, right: -60, top: -70, bottom: -70, background: 'radial-gradient(ellipse 60% 58% at 50% 50%, rgba(5,14,29,0.74) 0%, rgba(5,14,29,0.46) 62%, rgba(5,14,29,0) 100%)'}} />
      {lines.map((l, i) => (
        <div key={i} style={{position: 'relative'}}><Row line={l} i={i} f={f} /></div>
      ))}
    </div>
  );
};
