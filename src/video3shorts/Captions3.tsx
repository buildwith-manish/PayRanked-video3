/**
 * Word-synced captions for a Short: the spoken words in chunks of up to 5, large, in the bottom third above the YouTube UI zone
 * (box y 1296 to 1444, x 60 to 1020). The word being spoken is mint, words not yet spoken are dim; layout never moves.
 */
import React from 'react';
import {useDesignFrame} from '../clock';
import {C, F} from '../theme';

export interface CapToken {
  text: string;
  /** design frame at which the word starts */
  at: number;
  /** true when the word ends the piece it is in (the chunk breaks after it) */
  brk?: boolean;
}
interface Chunk {
  tokens: CapToken[];
  from: number;
  to: number;
}

export const CAPTION_BOX = {left: 60, top: 1296, width: 960, height: 148} as const;

export const chunkTokens = (tokens: readonly CapToken[], maxWords = 5, maxChars = 26, hold = 24): Chunk[] => {
  const groups: CapToken[][] = [];
  let cur: CapToken[] = [];
  const chars = () => cur.reduce((n, t) => n + t.text.length + 1, 0);
  tokens.forEach((t, i) => {
    cur.push(t);
    const endsPhrase = /[.,?!]$/.test(t.text) && cur.length >= 2;
    const next = tokens[i + 1];
    if (t.brk || endsPhrase || cur.length >= maxWords || (next && chars() + next.text.length > maxChars)) {
      groups.push(cur);
      cur = [];
    }
  });
  if (cur.length) groups.push(cur);
  return groups.map((g, i) => {
    const nextAt = groups[i + 1] ? groups[i + 1][0].at : Infinity;
    return {tokens: g, from: g[0].at - 1, to: Math.min(nextAt, g[g.length - 1].at + hold)};
  });
};

export const Captions3: React.FC<{tokens: readonly CapToken[]}> = ({tokens}) => {
  const f = useDesignFrame();
  const chunks = React.useMemo(() => chunkTokens(tokens), [tokens]);
  const ch = chunks.find((c) => f >= c.from && f < c.to);
  if (!ch) return null;
  const k = Math.min(1, (f - ch.from) / 3);
  return (
    <div style={{position: 'absolute', ...CAPTION_BOX, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', opacity: k}}>
      <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 64, lineHeight: 1.15, color: C.text, textShadow: '0 3px 14px rgba(2,6,14,0.85), 0 0 2px rgba(2,6,14,0.9)'}}>
        {ch.tokens.map((t, i) => {
          const spoken = f >= t.at;
          const active = spoken && (i === ch.tokens.length - 1 || f < ch.tokens[i + 1].at);
          return (
            <span key={i} style={{color: active ? C.mint : C.text, opacity: spoken ? 1 : 0.45}}>
              {t.text}
              {i < ch.tokens.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};
