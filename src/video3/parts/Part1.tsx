/**
 * Part 1 of video 3 (clips v3_01 to v3_05): ColdOpen (v3_01 to v3_03, with its own internal kicks), Rule (v3_04), Things (v3_05).
 * Each scene wraps itself in a Sequence at its clip offset. BoundaryKick adds the same 5 % push as Parts 8 and 9 at the two new
 * cuts (v3_04, v3_05). No whip and no fade: Part 2 follows. Composition "V3-P1" (Root.tsx), duration partFrames(1).
 */
import React from 'react';
import {Sequence} from 'remotion';
import {Background3} from '../components/Background3';
import {HERO_BEATS_P1} from '../sfx3';
import {Grade} from '../../components/Grade';
import {useDesignFrame} from '../../clock';
import {localStart, partFrames} from '../layout3';
import {EASE3, PUSH3} from '../system3';
import {ColdOpen} from './p1/ColdOpen';
import {Rule} from './p1/Rule';
import {Things} from './p1/Things';

export const PART1_FRAMES = partFrames(1);
/** The two cuts this file adds (design frames from the part start). */
export const PART1_BOUNDARIES = ['v3_04', 'v3_05'].map((id) => localStart(id));
const KICK = PUSH3.boundaryKick;
const KICK_SETTLE = PUSH3.kickDecayFrames * 3; // gone after about 18 design frames (was exp(-f / 6))

const BoundaryKick: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useDesignFrame();
  const k = PART1_BOUNDARIES.reduce((s, at) => (f >= at ? s + KICK * (1 - EASE3.camera(Math.min(1, (f - at) / KICK_SETTLE))) : s), 0); // EASE3.camera back to 1
  return <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + k})`, transformOrigin: '50% 50%'}}>{children}</div>;
};

export const Part1: React.FC = () => (
  <Grade>
    <Background3 part={1} reveals={HERO_BEATS_P1}>
      <Sequence from={0} durationInFrames={PART1_FRAMES}>
        <BoundaryKick>
          <ColdOpen />
          <Rule />
          <Things />
        </BoundaryKick>
      </Sequence>
    </Background3>
  </Grade>
);
