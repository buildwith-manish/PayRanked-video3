/**
 * Part 9 of video 3 (clips v3_30 to v3_35): the close. Recap (v3_30), SplitRent (v3_31), Rule (v3_32), Worked (v3_33), Advice (v3_34),
 * EndCard (v3_35). Each scene wraps itself in a Sequence at its own clip offset (localStartReal), so they only need to be mounted here.
 * Camera: Recap enters with Shot3's whip (Part 8's held frame -> Recap); the other scenes have no transition of their own, so
 * BoundaryKick (same idea as Part 8: a 5 % push that settles over about 6 design frames, with a whoosh, boundaryCues in sfx3.ts) covers
 * the five cuts.
 * End: the composition is END_TAIL_FRAMES design frames LONGER than partFrames(9): the voiceover ends about 0.4 s after the last word
 * ("video"), too soon for a fade. EndCard keeps running through the tail; then the whole part fades to the background colour over the
 * last FADE_FRAMES design frames. Anything that assembles the parts by partFrames(n) must add this tail after Part 9's audio.
 * iOS look (step 13): the boundary kick settles on EASE3.camera (same 5 %, same boundaries, gone after about 18 design frames; it was exp(-f / 6)) and the
 * final fade runs on EASE3.enter over the same FADE_FRAMES. PART9_FRAMES, the boundaries and the tail are unchanged. The scenes' own pieces are in p9.
 * Composition "V3-P9" (Root.tsx), duration PART9_FRAMES.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {Background3} from '../components/Background3';
import {HERO_BEATS_P9} from '../sfx3';
import {Grade} from '../../components/Grade';
import {toReal, useDesignFrame} from '../../clock';
import {C} from '../../theme';
import {EASE3, MOTION_BLUR, PUSH3} from '../system3';
import {BlurWhile} from '../components/Blur3';
import {localStart, partFrames, partDesignFrames} from '../layout3';
import {Recap} from './p9/Recap';
import {SplitRent} from './p9/SplitRent';
import {Rule} from './p9/Rule';
import {Worked} from './p9/Worked';
import {Advice} from './p9/Advice';
import {EndCard, END_TAIL_FRAMES} from './p9/EndCard';

/** Render frames: the part's own length plus the held tail. */
export const PART9_FRAMES = partFrames(9) + toReal(END_TAIL_FRAMES);
/** Clip boundaries inside the part, design frames (the five cuts). */
export const PART9_BOUNDARIES = ['v3_31', 'v3_32', 'v3_33', 'v3_34', 'v3_35'].map((id) => localStart(id));
const KICK = PUSH3.boundaryKick; // 0.05
const KICK_SETTLE = PUSH3.kickDecayFrames * 3; // the kick is gone after about 18 design frames
/** The final fade (design frames), ending on the last frame of the part. */
export const FADE_FRAMES = 18;
const TOTAL_DESIGN = partDesignFrames(9) + END_TAIL_FRAMES;

const kickAt = (f: number) => PART9_BOUNDARIES.reduce((s, at) => (f >= at ? s + KICK * (1 - EASE3.camera(Math.min(1, (f - at) / KICK_SETTLE))) : s), 0); // iOS camera ease back to 1

/** The push itself. Computes its own scale from its own frame, so inside BlurWhile the kick is motion-blurred. */
const KickScale: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useDesignFrame();
  return <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + kickAt(f)})`, transformOrigin: '50% 50%'}}>{children}</div>;
};

/** Motion blur only while a kick is in its first KICK_BLUR_FRAMES design frames (the fast part); the rest of the time the part is rendered once, as before. */
const KICK_BLUR_FRAMES = 6;
const BoundaryKick: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useDesignFrame();
  const fast = MOTION_BLUR.enabled && PART9_BOUNDARIES.some((at) => f >= at && f <= at + KICK_BLUR_FRAMES);
  return (
    <BlurWhile active={fast}>
      <KickScale>{children}</KickScale>
    </BlurWhile>
  );
};

const FinalFade: React.FC = () => {
  const f = useDesignFrame();
  const o = EASE3.enter(Math.min(1, Math.max(0, (f - (TOTAL_DESIGN - FADE_FRAMES)) / FADE_FRAMES)));
  return <div style={{position: 'absolute', inset: 0, background: C.navy3, opacity: o, pointerEvents: 'none'}} />;
};

export const Part9: React.FC = () => (
  <Grade>
    <Background3 part={9} reveals={HERO_BEATS_P9}>
      <Sequence from={0} durationInFrames={PART9_FRAMES}>
        <BoundaryKick>
          <Recap />
          <SplitRent />
          <Rule />
          <Worked />
          <Advice />
          <EndCard />
        </BoundaryKick>
        <FinalFade />
      </Sequence>
    </Background3>
  </Grade>
);
