/**
 * Part 6 of video 3 (clips v3_21 to v3_23): the ranking flip. Order (opens on Part 5's last frame), Flip, Close.
 * No camera on any of the three, so the first frame equals the held last frame of Part 5 (Atlanta + OldOrderList). Close ends on a
 * brief held frame for the cut into Part 7.
 * Composition "V3-P6" (Root.tsx), duration partFrames(6).
 */
import React from 'react';
import {Sequence} from 'remotion';
import {Background3} from '../components/Background3';
import {HERO_BEATS_P6} from '../sfx3';
import {Grade} from '../../components/Grade';
import {partFrames} from '../layout3';
import {Order} from './p6/Order';
import {Flip} from './p6/Flip';
import {Close} from './p6/Close';

export const PART6_FRAMES = partFrames(6);

export const Part6: React.FC = () => (
  <Grade>
    <Background3 part={6} reveals={HERO_BEATS_P6}>
      <Sequence from={0} durationInFrames={PART6_FRAMES}>
        <Order />
        <Flip />
        <Close />
      </Sequence>
    </Background3>
  </Grade>
);
