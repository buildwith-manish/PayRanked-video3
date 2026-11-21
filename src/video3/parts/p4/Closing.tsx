/**
 * Clip v3_17: "So the problem is real. It just depends on whether you pay rent alone."
 * The ClearingCounter is large and central here: it slams in on "depends" and counts from the one-paycheck result up to the
 * split-rent result ("10 of 10", both numbers from data.ts). The two lines sit above and below it.
 * Beats (cue() on v3_17): problem -> "The problem is real." ; depends -> the counter slams in and counts; alone -> "alone" lit.
 * The clip's recognised words differ from its text in places ("how"/"what"), so only 'problem', 'real', 'depends', 'alone' are cued
 * (all 'word' matches). Not rendered.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {FONT, ROLE3, SAFE, TYPE} from '../../system3';
import {ClearingCounter, CLEARING_VALUES} from './ClearingCounter';
import {Presence, ramp} from './presence';

const ID = 'v3_17';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const closingBeats = {problem: w('problem'), real: w('real'), depends: w('depends'), alone: w('alone')} as const;
const b = closingBeats;
export const CLOSING_FRAMES = localEnd(ID) - localStart(ID);

const Scene: React.FC = () => {
  const f = useDesignFrame();
  const lit = ramp(f, b.alone);
  return (
    // fixed-height slots, so nothing shifts when the next piece arrives
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36, paddingLeft: SAFE.left, paddingRight: 1920 - SAFE.right}}>
      <div style={{height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Presence at={b.problem} dy={16} style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.number, color: '#E8EEF7', textAlign: 'center', lineHeight: 1.1}}>
          The problem is real.
        </Presence>
      </div>
      <div style={{height: 470, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <ClearingCounter variant="center" value={CLEARING_VALUES.splitRent} from={CLEARING_VALUES.onePaycheck} at={b.depends} changeAt={b.depends} />
      </div>
      <div style={{height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Presence at={b.depends} dy={16} style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.title, color: ROLE3.ghost, textAlign: 'center', lineHeight: 1.15}}>
          It just depends on whether you pay{' '}
          <span style={{color: lit > 0.5 ? ROLE3.need : ROLE3.ghost, fontWeight: 800}}>alone</span>.
        </Presence>
      </div>
    </div>
  );
};

export const Closing: React.FC = () => (
  <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
    <Shot3 frames={CLOSING_FRAMES} enter="none" exit="none" punchAts={[b.depends]}>
      <Scene />
    </Shot3>
  </Sequence>
);

const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.4, hero = false) => out.push({sfx, at: o + at, gain, hero});
add('pop', b.problem, 0.3);
add('hit_big', b.depends, 0.6, true);
add('chip_0', b.alone, 0.35);
export const closingCues: Cue[] = out.sort((a, c) => a.at - c.at);
