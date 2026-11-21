/**
 * Part 2 of video 3 (clips v3_06 to v3_09): Chicago, Philadelphia, Houston. Each scene wraps itself in a Sequence at its own
 * clip offset (localStartReal from layout3.ts) and in a Shot3 (SceneCamera: whip in, whip out), so this composition only mounts them
 * over the real Background + Grade. Composition "V3-P2" (Root.tsx), duration partFrames(2).
 */
import React from 'react';
import {Sequence} from 'remotion';
import {Background3} from '../components/Background3';
import {HERO_BEATS_P2} from '../sfx3';
import {Grade} from '../../components/Grade';
import {partFrames} from '../layout3';
import {Chicago} from './p2/Chicago';
import {Philadelphia} from './p2/Philadelphia';
import {Houston} from './p2/Houston';

export const PART2_FRAMES = partFrames(2);

export const Part2: React.FC = () => (
  <Grade>
    <Background3 part={2} reveals={HERO_BEATS_P2}>
      <Sequence from={0} durationInFrames={PART2_FRAMES}>
        <Chicago />
        <Philadelphia />
        <Houston />
      </Sequence>
    </Background3>
  </Grade>
);
