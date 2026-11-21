/**
 * Part 7 of video 3 (clips v3_24 to v3_25): Phoenix (number three), Los Angeles (number two).
 * Each scene wraps itself in Sequence(s) at its own clip offset and in a Shot3. Los Angeles ends on a held (frozen) frame for the cut into
 * Miami (Part 8). LosAngeles must sit directly in the Sequence from 0 below (its Freeze depends on it).
 * Composition "V3-P7" (Root.tsx), duration partFrames(7).
 */
import React from 'react';
import {Sequence} from 'remotion';
import {Background3} from '../components/Background3';
import {HERO_BEATS_P7} from '../sfx3';
import {Grade} from '../../components/Grade';
import {partFrames} from '../layout3';
import {Phoenix} from './p7/Phoenix';
import {LosAngeles} from './p7/LosAngeles';

export const PART7_FRAMES = partFrames(7);

export const Part7: React.FC = () => (
  <Grade>
    <Background3 part={7} reveals={HERO_BEATS_P7}>
      <Sequence from={0} durationInFrames={PART7_FRAMES}>
        <Phoenix />
        <LosAngeles />
      </Sequence>
    </Background3>
  </Grade>
);
