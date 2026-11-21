/**
 * Part 5 of video 3 (clips v3_18 to v3_20): the halfway scoreboard, Dallas (number five), Atlanta (number four).
 * Each scene wraps itself in a Sequence at its own clip offset and in a Shot3. Atlanta ends on a held frame (the ten-chip list in
 * video 2's order, OldOrderList) that Part 6 must open on, with `settled`.
 * Composition "V3-P5" (Root.tsx), duration partFrames(5).
 */
import React from 'react';
import {Sequence} from 'remotion';
import {Background3} from '../components/Background3';
import {HERO_BEATS_P5} from '../sfx3';
import {Grade} from '../../components/Grade';
import {partFrames} from '../layout3';
import {Scoreboard} from './p5/Scoreboard';
import {Dallas} from './p5/Dallas';
import {Atlanta} from './p5/Atlanta';

export const PART5_FRAMES = partFrames(5);

export const Part5: React.FC = () => (
  <Grade>
    <Background3 part={5} reveals={HERO_BEATS_P5}>
      <Sequence from={0} durationInFrames={PART5_FRAMES}>
        <Scoreboard />
        <Dallas />
        <Atlanta />
      </Sequence>
    </Background3>
  </Grade>
);
