/**
 * Video 3 reference scene: one countdown city (Houston, clip v3_09) built from CityFrame + GapBar, every motion cued to a
 * spoken word with cueFrame(). Copy this file as the starting point for a city scene. It is documented in docs/video3-context.md.
 *
 * Pattern:
 *   1. A Sequence puts the scene on the clip: from = localStartReal(id), duration = clip length (render frames).
 *   2. Inside the Sequence the frame restarts at 0 = clip start, so every cue is just cueFrame(id, word) (design frames).
 *   3. Shot3 (SceneCamera) gives the whip in/out and drift; `frames` is the clip length in design frames.
 *   4. Every figure comes from data.ts (byName), never typed. Which word cues which stat is an editorial choice, change it freely;
 *      cue() throws if the word is not in the clip text.
 *
 * Mount it inside the composition of the part that contains the clip (see layout3.ts parts). Not registered as a composition.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {byName} from './data';
import {CityFrame} from './components/CityFrame';
import {GapBar} from './components/GapBar';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from './layout3';
import {Shot3} from './scene3';
import {MOTION} from './system3';

const ID = 'v3_09'; // "Number eight. Houston. Short by ... dollars. ..."
const city = byName['Houston'];

export const HoustonGapScene: React.FC = () => {
  const frames = localEnd(ID) - localStart(ID); // clip length, design frames
  const w = (word: string, nth = 1) => cueFrame(ID, word, nth); // design frames from the clip start (= Sequence start)
  const short = w('short');

  return (
    <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
      <Shot3 frames={frames} punchAts={[short]}>
        <CityFrame
          metro={city}
          at={w('number')} // header (badge + name) enters on "Number"
          statAt={{rent: w('lowest'), needed: w('still'), actual: w('wage'), gap: short}}
          source="Sources: Census ACS (rent), BLS OEWS (wages)"
          hero={
            <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <GapBar
                earned={city.wageYearly}
                needed={city.neededPay}
                at={w('houston')} // earned bar grows on the city name
                needAt={short - MOTION.enterFrames} // need marker lands just before the gap is spoken
                gapAt={short} // red gap fills on "short"
              />
            </div>
          }
        />
      </Shot3>
    </Sequence>
  );
};
