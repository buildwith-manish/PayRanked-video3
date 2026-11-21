/**
 * Burned-in captions for a Short: most people watch with the sound off, so the voice-over is shown as short 3-4 word chunks.
 * Timing: each chunk gets a share of its shot's speech window (speechStart..speechEnd) in proportion to its characters. That is
 * steadier than the recognised word times, which can miss or mis-hear a word; the text is the real script (vo-layout.json `text`).
 * `from` is the design frame of the Short's first frame on the long video's timeline, so a chunk shows at d(time) - from.
 */
import React from 'react';
import {useDesignFrame} from '../../clock';
import {C} from '../../theme';
import {tween} from '../../motion';
import {FONT, TYPE} from '../system';
import {Shot, d} from '../layout';

type Chunk = {text: string; a: number; b: number};

const MAX_WORDS = 4, MAX_CHARS = 26;

export const captionChunks = (shots: Shot[], from: number): Chunk[] => {
  const out: Chunk[] = [];
  for (const sh of shots) {
    const words = sh.text.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
    const groups: string[][] = [];
    let cur: string[] = [];
    for (const w of words) {
      const len = [...cur, w].join(' ').length;
      if (cur.length && (cur.length >= MAX_WORDS || len > MAX_CHARS)) { groups.push(cur); cur = []; }
      cur.push(w);
      if (/[.?!]$/.test(w)) { groups.push(cur); cur = []; }
    }
    if (cur.length) groups.push(cur);
    const total = groups.reduce((s, g) => s + g.join(' ').length, 0) || 1;
    let t = sh.speechStart;
    for (const g of groups) {
      const dur = ((sh.speechEnd - sh.speechStart) * g.join(' ').length) / total;
      out.push({text: g.join(' '), a: d(t) - from, b: d(t + dur) - from});
      t += dur;
    }
  }
  return out;
};

export const Captions: React.FC<{shots: Shot[]; from: number; y?: number; after?: number}> = ({shots, from, y = 1486, after = 0}) => {
  const f = useDesignFrame();
  const chunks = React.useMemo(() => captionChunks(shots, from), [shots, from]);
  const c = chunks.find((k) => f >= k.a && f < k.b + 2 && f >= after);
  if (!c) return null;
  const on = tween(f, c.a, 4);
  return (
    <div style={{position: 'absolute', left: 60, width: 900, top: y, height: 54, display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: on, transform: `translateY(${(1 - on) * 8}px)`, pointerEvents: 'none'}}>
      <span style={{fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.label, color: C.text, whiteSpace: 'nowrap', textShadow: '0 2px 0 rgba(2,6,14,0.9), 0 0 18px rgba(2,6,14,0.95), 0 4px 22px rgba(2,6,14,0.8)', padding: '2px 18px', borderRadius: 14, background: 'rgba(5,14,29,0.55)'}}>{c.text}</span>
    </div>
  );
};
