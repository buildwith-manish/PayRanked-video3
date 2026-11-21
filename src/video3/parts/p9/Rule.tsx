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
 */
import React from 'react';
import {Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {FormulaCard} from '../../components/FormulaCard';
import {NEEDED_PAY_MULTIPLE} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {ROLE3, RULE_LABEL, SAFE, TYPE} from '../../system3';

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

export const Rule: React.FC = () => {
  const frames = localEnd(ID) - localStart(ID);
  return (
    <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
      <Shot3 frames={frames} enter="none" exit="none" punchAts={[b.forty, b.thirty]}>
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <FormulaCard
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
