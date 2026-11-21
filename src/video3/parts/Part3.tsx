/**
 * Part 3 of video 3 (clips v3_10 to v3_11): Washington, New York. Each scene wraps itself in a Sequence at its own clip offset
 * and in a Shot3. New York ends on a held frame (no exit transition) so the part cuts cleanly into Part 4's "Wait. Is this fair?".
 * Composition "V3-P3" (Root.tsx), duration partFrames(3).
 */
import React from 'react';
import {Sequence} from 'remotion';
import {Background3} from '../components/Background3';
import {HERO_BEATS_P3} from '../sfx3';
import {Grade} from '../../components/Grade';
import {partFrames} from '../layout3';
import {Washington} from './p3/Washington';
import {NewYork} from './p3/NewYork';

export const PART3_FRAMES = partFrames(3);

export const Part3: React.FC = () => (
  <Grade>
    <Background3 part={3} reveals={HERO_BEATS_P3}>
      <Sequence from={0} durationInFrames={PART3_FRAMES}>
        <Washington />
        <NewYork />
      </Sequence>
    </Background3>
  </Grade>
);
