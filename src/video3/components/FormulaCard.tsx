/**
 * FormulaCard: a clean one-line formula on a card (terms and operators that arrive one by one, an optional note line under it).
 * Built in Task 10b because no Part 1 formula component exists on this branch (Part 1 is not built). Part 1 / Task 11b can reuse it.
 * All animation props are DESIGN frames in the caller's timeline; the caller wraps it in a Sequence. Position: relative; place it
 * with `style`. Text and numbers are passed in by the caller (figures from data.ts, never typed here).
 * Props:
 *   at       card enters
 *   terms    [{text, at, kind? 'term' | 'op' | 'result' (term), label? (small caption under the term), color?, slam? (the term lands with a hit)}]
 *   note?    {text, at, color?} a pill under the formula
 *   width?   (1560), size? (TYPE.title), accent? (card rim colour), exitAt? (fades the card), style?
 * Not rendered: term widths are not measured; check the longest line fits the card.
 */
import React from 'react';
import {Easing, interpolate} from 'remotion';
import {useDesignFrame} from '../../clock';
import {C} from '../../theme';
import {CARD, FONT, MOTION, ROLE3, TYPE} from '../system3';

export interface FormulaTerm {
  text: string;
  at: number;
  kind?: 'term' | 'op' | 'result';
  label?: string;
  color?: string;
  slam?: boolean;
}

export interface FormulaCardProps {
  at: number;
  terms: FormulaTerm[];
  note?: {text: string; at: number; color?: string};
  width?: number;
  size?: number;
  accent?: string;
  exitAt?: number;
  style?: React.CSSProperties;
}

const ramp = (f: number, at: number, dur: number) =>
  interpolate(f, [at, at + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

export const FormulaCard: React.FC<FormulaCardProps> = ({at, terms, note, width = 1560, size = TYPE.title, accent, exitAt, style}) => {
  const f = useDesignFrame();
  const cardP = ramp(f, at, MOTION.enterFrames);
  const out = exitAt === undefined ? 0 : ramp(f, exitAt, MOTION.exitFrames);
  return (
    <div style={{position: 'relative', width, opacity: cardP * (1 - out), transform: `translateY(${(1 - cardP) * 28}px)`, ...style}}>
      <div style={{borderRadius: CARD.radius, background: CARD.fill, boxShadow: CARD.shadow, border: `2px solid ${accent ?? CARD.rim}`, padding: '56px 48px 48px', boxSizing: 'border-box'}}>
        <div style={{display: 'flex', alignItems: 'flex-start', justifyContent: 'center', gap: 32, whiteSpace: 'nowrap'}}>
          {terms.map((t, i) => {
            const p = ramp(f, t.at, t.slam ? MOTION.slamFrames : MOTION.enterFrames);
            const kind = t.kind ?? 'term';
            const color = t.color ?? (kind === 'op' ? C.muted : kind === 'result' ? ROLE3.need : C.text);
            const scale = t.slam ? 1.35 - 0.35 * p : 0.94 + 0.06 * p;
            return (
              <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: p, transform: `translateY(${(1 - p) * 14}px) scale(${scale})`}}>
                <div style={{fontFamily: FONT.num, fontWeight: 800, fontSize: size, lineHeight: 1.05, color}}>{t.text}</div>
                <div style={{fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.caption, color: C.muted, marginTop: 10, minHeight: TYPE.caption + 4}}>{t.label ?? ''}</div>
              </div>
            );
          })}
        </div>
        {note && (
          <div style={{display: 'flex', justifyContent: 'center', marginTop: 18, opacity: ramp(f, note.at, MOTION.enterFrames), transform: `translateY(${(1 - ramp(f, note.at, MOTION.enterFrames)) * 10}px)`}}>
            <div style={{fontFamily: FONT.text, fontWeight: 800, fontSize: TYPE.name, color: note.color ?? ROLE3.clear, padding: '10px 28px', borderRadius: 999, background: 'rgba(255,255,255,0.06)', border: `2px solid ${(note.color ?? ROLE3.clear)}88`}}>
              {note.text}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
