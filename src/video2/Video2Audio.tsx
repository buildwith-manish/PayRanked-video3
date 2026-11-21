import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {MasterAudio, SfxTrack} from '../audio/Sfx';
import {toReal} from '../clock';
import {VIDEO2_CUES} from './sfx2';
import {d, section} from './layout';

/**
 * The soundtrack of Video2 and nothing else, for the CI "audio" job (render.yml / render-resume.yml).
 *
 * Why it exists: rendering the audio of the real composition is as slow as rendering the whole video, because Remotion still steps
 * through every one of the 32,908 frames of the heavy visuals (map, 3D coins, blur) to collect the audio. This composition has the
 * SAME three sound sources as Video2 on the SAME timeline, but no visuals, so the frames are free and the soundtrack renders in minutes:
 *   1. MasterAudio  - the voice-over clips and the music bed (ducked by the voice envelope)
 *   2. SfxTrack     - the sound-effect cue sheet (VIDEO2_CUES)
 *   3. the intro clip's own audio (intro.mp4 has an AAC track; Video2 plays it through OffthreadVideo)
 * If a sound source is ever added to Video2.tsx, add it here too, or it will be missing from the final mix.
 */
export const Video2Audio: React.FC = () => {
  const intro = section('intro');
  return (
    <AbsoluteFill>
      <MasterAudio />
      <SfxTrack cues={VIDEO2_CUES} offset={0} />
      <Sequence from={toReal(d(intro.start))} durationInFrames={toReal(d(intro.seconds))} name="intro">
        <Audio src={staticFile('intro.mp4')} />
      </Sequence>
    </AbsoluteFill>
  );
};
