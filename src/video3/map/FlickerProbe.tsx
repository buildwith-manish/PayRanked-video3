/**
 * Composition "V3-Flicker-Probe" (CI only, docs/previews/citymap-flicker): Philadelphia's street-map dim window with the
 * layers above the map switchable, to isolate what makes the street map vanish on single frames of the 4K chunk renders.
 *
 * It reproduces Part 2's stack at Philadelphia's exact frames (same clip and cues, same Sequence offsets, Background3 and
 * Grade at their real part-timeline state) minus the CityFrame content. Probe frame 0 = frame 0 of Part 2, so the
 * Philadelphia scene sits at probe frames 1678..3003: the dim ramp ends at probe frame 1678 + 2*76.2 = 1830. During that
 * window no other Part 2 scene is mounted (Chicago ends at 1678, Houston starts at 3356), so the tree below the switched
 * layers is the real one. Use the V3-Full composition for the scene with its content.
 *
 * Layers, switched by env REMOTION_V3_PROBE_LAYERS (Remotion exposes REMOTION_* to the browser):
 *   map            Shot3 (SceneCamera) + CityMapLayer + CityMapCredit (the map inside its real camera wrapper)
 *   map+bg         + Background3 (part 2 mesh, vignette, moving grain)
 *   map+bg+grade   + Grade (bloom / S-curve / split tone)
 */
import React from 'react';
import {Sequence} from 'remotion';
import {byName} from '../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal, partFrames} from '../layout3';
import {MOTION} from '../system3';
import {Shot3} from '../scene3';
import {Background3} from '../components/Background3';
import {HERO_BEATS_P2} from '../sfx3';
import {Grade} from '../../components/Grade';
import {CityMapCredit, CityMapLayer, cityZoomAt} from './CityMapLayer';

const ID = 'v3_08';
const city = byName['Philadelphia'];
/** Scene length in design frames, exactly as Philadelphia.tsx computes it. */
const FRAMES = localEnd(ID) - localStart(ID);
export const FLICKER_PROBE_FRAMES = partFrames(2);

export const FlickerProbe: React.FC = () => {
  const layers = process.env.REMOTION_V3_PROBE_LAYERS ?? 'map';
  const w = (word: string) => cueFrame(ID, word);
  const scene = (
    <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
      <Shot3 frames={FRAMES} punchAts={[w('number'), w('short'), w('adds')]}>
        <CityMapLayer metro={city} zoomAt={cityZoomAt(w('philadelphia'))} dimAt={w('short') - MOTION.enterFrames} />
        <CityMapCredit zoomAt={w('philadelphia')} />
      </Shot3>
    </Sequence>
  );
  const withBg = layers.includes('bg') ? (
    <Background3 part={2} reveals={HERO_BEATS_P2}>
      {scene}
    </Background3>
  ) : (
    scene
  );
  return layers.includes('grade') ? <Grade>{withBg}</Grade> : withBg;
};
