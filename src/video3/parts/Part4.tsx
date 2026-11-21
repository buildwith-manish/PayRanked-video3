/**
 * Part 4 of video 3 (clips v3_12 to v3_17): the fairness beat. Interruption, Views 1 to 4, Closing.
 * Each scene wraps itself in a Sequence at its own clip offset and in a Shot3. The ClearingCounter is mounted inside each
 * scene (same position, same value at each seam, so it reads as one persistent counter); View 4 counts it up to the full count.
 * Composition "V3-P4" (Root.tsx), duration partFrames(4).
 */
import React from 'react';
import {Sequence} from 'remotion';
import {Background3} from '../components/Background3';
import {HERO_BEATS_P4} from '../sfx3';
import {Grade} from '../../components/Grade';
import {partFrames} from '../layout3';
import {Interruption} from './p4/Interruption';
import {View1} from './p4/View1';
import {View2} from './p4/View2';
import {View3} from './p4/View3';
import {View4} from './p4/View4';
import {Closing} from './p4/Closing';

export const PART4_FRAMES = partFrames(4);

export const Part4: React.FC = () => (
  <Grade>
    <Background3 part={4} reveals={HERO_BEATS_P4}>
      <Sequence from={0} durationInFrames={PART4_FRAMES}>
        <Interruption />
        <View1 />
        <View2 />
        <View3 />
        <View4 />
        <Closing />
      </Sequence>
    </Background3>
  </Grade>
);
