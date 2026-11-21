/**
 * Clip v3_32: "Take your own rent, multiply it by forty. That is the pay that keeps rent at thirty percent."
 * The rule as one clean formula card: your rent x 40 = pay needed, then the note "keeps rent at the 30% line".
 * The multiplier (NEEDED_PAY_MULTIPLE) and the line (RENT_SHARE_RULE via RULE_LABEL) come from data.ts. FormulaCard is new in
 * Task 10b (no Part 1 formula component exists on this branch).
 *   1 "take"       card enters
 *   2 "rent"       term "your rent" (label "monthly")
 *   3 "multiplied" operator; "forty" the multiplier lands with a hit (punch)
 *   4 "that"       "=" ; "pay" the result term "pay needed"
 *   5 "thirty"     note "keeps rent at the 30% line"
 * "multiply" is a chars estimate in the alignment, so the operator rides on "multiplied" (word match).
 * Not rendered: term widths and the card's vertical position are unchecked by eye. No end hold here (the Part 9 composition decides).
 * iOS look (step 13): FormulaCard is shared (Parts 1 and 9 may use it) and not edited, so this scene draws the same formula with a local glass card
 * (FormulaGlass below): same terms, same order, same cue frames; terms rise on the spring, labels and the note are 36 px or more.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {C} from '../../../theme';
import {useDesignFrame} from '../../../clock';
import {Cue, SfxName} from '../../../audio/cues';
import {NEEDED_PAY_MULTIPLE} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {EASE3, FONT3, MOTION, NUM3, ROLE3, RULE_LABEL, SAFE, TRACK3, TYPE, TYPE3, WEIGHT3} from '../../system3';
import {GlassCard, PILL, Presence9, ramp} from './ios9';

const ID = 'v3_32';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const ruleBeats = {
  take: w('take'),
  rent: w('rent'),
  times: w('multiplied'),
  forty: w('forty'),
  equals: w('that'),
  pay: w('pay'),
  thirty: w('thirty'),
} as const;
const b = ruleBeats;

export const RULE_FRAMES = localEnd(ID) - localStart(ID);

const cues: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.4, hero = false) => cues.push({sfx, at: localStart(ID) + at, gain, hero});
add('pop', b.take, 0.3);
add('chip_0', b.rent, 0.3);
add('pop', b.times, 0.25);
add('hit_med', b.forty, 0.5);
add('chip_1', b.pay, 0.35);
add('hit_big', b.thirty, 0.55, true);
export const ruleCues: Cue[] = cues.sort((x, y) => x.at - y.at);

interface Term {text: string; at: number; kind?: 'term' | 'op' | 'result'; label?: string; color?: string; slam?: boolean}

/** The formula on one glass card: terms and operators arrive one by one on their cue frames (spring), the note pill last. */
const FormulaGlass: React.FC<{at: number; terms: Term[]; note: {text: string; at: number; color: string}; width: number; size: number; accent: string}> = ({at, terms, note, width, size, accent}) => {
  const f = useDesignFrame();
  return (
    <GlassCard at={at} dy={28} scaleFrom={0.97} level={3} radius="lg" accent={accent} padding="52px 44px 44px" style={{width}}>
      <div style={{display: 'flex', alignItems: 'flex-start', justifyContent: 'center', gap: 32, whiteSpace: 'nowrap'}}>
        {terms.map((t, i) => {
          const dur = t.slam ? MOTION.slamFrames : MOTION.enterFrames;
          const p = ramp(f, t.at, dur);
          const settle = ramp(f, t.at, dur, EASE3.settle);
          const kind = t.kind ?? 'term';
          const color = t.color ?? (kind === 'op' ? C.muted : kind === 'result' ? ROLE3.need : C.text);
          const scale = t.slam ? 1.35 - 0.35 * settle : 0.94 + 0.06 * settle;
          return (
            <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: p, transform: `translateY(${(1 - settle) * 14}px) scale(${scale})`}}>
              <div style={{fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: size, letterSpacing: TRACK3.hero, ...NUM3, lineHeight: 1.05, color}}>{t.text}</div>
              <div style={{fontFamily: FONT3.label, fontWeight: WEIGHT3.label, fontSize: TYPE3.labelMin, letterSpacing: TRACK3.label, color: C.muted, marginTop: 10, minHeight: TYPE3.labelMin + 4}}>{t.label ?? ''}</div>
            </div>
          );
        })}
      </div>
      <div style={{display: 'flex', justifyContent: 'center', marginTop: 18}}>
        <Presence9 at={note.at} dy={10}>
          <div style={{...PILL, fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: TYPE.name, letterSpacing: TRACK3.label, color: note.color, padding: '10px 32px', background: `${note.color}1F`, boxShadow: `inset 0 0 0 1px ${note.color}66`}}>
            {note.text}
          </div>
        </Presence9>
      </div>
    </GlassCard>
  );
};

export const Rule: React.FC = () => {
  const frames = localEnd(ID) - localStart(ID);
  return (
    <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
      <Shot3 frames={frames} enter="none" exit="none" punchAts={[b.forty, b.thirty]}>
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <FormulaGlass
            at={b.take}
            size={TYPE.figure}
            width={SAFE.right - SAFE.left}
            accent={ROLE3.need}
            terms={[
              {text: 'your rent', at: b.rent, label: 'every month'},
              {text: '\u00D7', at: b.times, kind: 'op'},
              {text: String(NEEDED_PAY_MULTIPLE), at: b.forty, color: ROLE3.need, slam: true},
              {text: '=', at: b.equals, kind: 'op'},
              {text: 'pay needed', at: b.pay, kind: 'result', label: 'every year'},
            ]}
            note={{text: `keeps rent at the ${RULE_LABEL}`, at: b.thirty, color: ROLE3.clear}}
          />
        </div>
      </Shot3>
    </Sequence>
  );
};
