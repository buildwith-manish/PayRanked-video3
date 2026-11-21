/**
 * Part 8 of video 3 (clips v3_26 to v3_29): Miami, number one. MiamiOpen (v3_26), MiamiRent (v3_27), MiamiHourly (v3_28),
 * MiamiWhatItTakes (v3_29). Each scene wraps itself in a Sequence at its own clip offset (localStartReal), so they only need to be mounted here.
 * Camera: MiamiOpen enters with Shot3's whip (Part 7's held frame -> Miami); the other three scenes have no transition of their own, so their
 * inner drift restarts at each clip boundary. BoundaryKick (below) hides that: at each boundary the whole part gets a short push (5 % scale)
 * that settles over about 6 design frames, with a whoosh (boundaryCues in sfx3.ts).
 * End: the last scene is frozen for its final MOTION.enterFrames design frames (Freeze with `active`, mounted directly under the Sequence
 * from 0, so its frame is the part frame) for the cut into Part 9.
 * iOS look (step 12): the boundary kick settles on EASE3.camera (same 5 %, same boundaries), the scenes' own pieces are in p8.
 * Composition "V3-P8" (Root.tsx), duration partFrames(8).
 */
import React from 'react';
import {Sequence} from 'remotion';
import {HoldFrame} from '../components/HoldFrame';
import {Background3} from '../components/Background3';
import {HERO_BEATS_P8} from '../sfx3';
import {Grade} from '../../components/Grade';
import {toReal, useDesignFrame} from '../../clock';
import {EASE3, MOTION, PUSH3} from '../system3';
import {localStart, partFrames} from '../layout3';
import {MiamiOpen} from './p8/MiamiOpen';
import {MiamiRent} from './p8/MiamiRent';
import {MiamiHourly} from './p8/MiamiHourly';
import {MiamiWhatItTakes} from './p8/MiamiWhatItTakes';

export const PART8_FRAMES = partFrames(8);
/** Clip boundaries inside the part, design frames (the three cuts). */
export const PART8_BOUNDARIES = ['v3_27', 'v3_28', 'v3_29'].map((id) => localStart(id));
const KICK = PUSH3.boundaryKick;
const KICK_SETTLE = PUSH3.kickDecayFrames * 3; // the kick is gone after about 18 design frames (it was exp(-f / 6))
const HOLD_REAL = Math.max(0, Math.round(PART8_FRAMES - toReal(MOTION.enterFrames)));

const BoundaryKick: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useDesignFrame();
  const k = PART8_BOUNDARIES.reduce((s, at) => (f >= at ? s + KICK * (1 - EASE3.camera(Math.min(1, (f - at) / KICK_SETTLE))) : s), 0); // iOS camera ease back to 1
  return <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + k})`, transformOrigin: '50% 50%'}}>{children}</div>;
};

export const Part8: React.FC = () => (
  <Grade>
    <Background3 part={8} reveals={HERO_BEATS_P8}>
      <Sequence from={0} durationInFrames={PART8_FRAMES}>
        <BoundaryKick>
          <MiamiOpen />
          <MiamiRent />
          <MiamiHourly />
          <HoldFrame frame={HOLD_REAL} active={(frame) => frame >= HOLD_REAL}>
            <MiamiWhatItTakes />
          </HoldFrame>
        </BoundaryKick>
      </Sequence>
    </Background3>
  </Grade>
);
