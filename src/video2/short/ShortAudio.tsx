/**
 * Sound for a Short made from a stretch of the long Video 2.
 *
 * Short clock (design frames): [0, HOOK) the silent hook, [HOOK, HOOK + frames) the scene (frame 0 of the scene = `from` on the long
 * video's timeline), then an optional open-loop text, then the end card. The voice-over and the sound cues exist only inside the scene.
 *
 *   ShortVoice  the long video's voice clips for the scene. A clip that is cut by the end of the scene (`frames`) fades out over
 *               VOICE_FADE_SECONDS ending exactly on the cut, so a cut never clicks.
 *   ShortMusic  one continuous music bed over the whole Short: level steady under the hook, ducked and dipped like the long video while the
 *               scene's voice and impacts play, back to the steady level under the open loop and the end card, faded out over the last second.
 */
import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {AUDIO} from '../../audio/config';
import {musicGainFloor} from '../../audio/duck';
import voManifestRaw from '../../audio/voiceover-manifest.json';
import {DESIGN_FPS, K, toReal} from '../../clock';
import plan from './plan.json';

type VoClip = {id: string; file: string; startFrame: number; duration: number};
const voManifest = voManifestRaw as VoClip[];

export const VOICE_FADE_SECONDS = plan.voiceFadeSeconds;
const MUSIC_FLOOR = 0.8; // the long video's section level under the countdown

/** Voice-over clips from the long video, placed so the scene's frame 0 is `offset` (design frames on the long video's timeline). */
export const ShortVoice: React.FC<{offset: number; frames: number}> = ({offset, frames}) => {
  if (!AUDIO.vo) return null;
  const fade = VOICE_FADE_SECONDS * DESIGN_FPS;
  return (
    <>
      {voManifest.map((clip) => {
        const startD = clip.startFrame - offset;
        const endD = startD + clip.duration * DESIGN_FPS;
        if (endD <= 0 || startD >= frames) return null; // before the scene, or entirely after the cut
        const trim = startD < 0 ? toReal(-startD) : 0;
        const from = Math.max(0, toReal(startD));
        const last = Math.min(endD, frames); // where this clip stops: its own end, or the cut
        const dur = Math.max(1, toReal(last) - from);
        return (
          <Sequence key={clip.id} from={from} durationInFrames={dur} layout="none" name={`vo ${clip.id}`}>
            <Audio
              src={staticFile(clip.file)}
              startFrom={trim}
              // the fade is only needed where the scene cuts the clip; a clip that ends before the cut keeps its own natural end
              volume={(f) => {
                const t = (from + f) / K; // scene design frames
                return AUDIO.voLevel * (endD > frames ? Math.max(0, Math.min(1, (frames - t) / fade)) : 1);
              }}
            />
          </Sequence>
        );
      })}
    </>
  );
};

/** The music bed over the whole Short. `offset` = the long video's design frame where the scene starts; `hook` and `frames` are design frames. */
export const ShortMusic: React.FC<{offset: number; hook: number; frames: number; total: number}> = ({offset, hook, frames, total}) => {
  if (!AUDIO.music) return null;
  const bed = Math.min(1, AUDIO.musicLevel * MUSIC_FLOOR);
  const sceneEnd = hook + frames;
  const scene = (sf: number) => musicGainFloor(offset + (sf - hook), MUSIC_FLOOR); // the long video's duck and dips, on the scene's own clock
  const blend = 15;
  const gain = (sf: number) => {
    let g: number;
    if (sf < hook) g = bed * Math.min(1, sf / 8 + 0.001); // 8 frames of fade-in, no click on the first sample
    else if (sf < sceneEnd) g = scene(sf);
    else {
      const k = Math.min(1, (sf - sceneEnd) / blend);
      g = scene(sceneEnd) * (1 - k) + bed * k; // no voice after the cut: the bed comes back up
    }
    return g * Math.max(0, Math.min(1, (total - sf) / 30)); // fade out over the last second
  };
  return <Audio src={staticFile('music.mp3')} startFrom={toReal(offset)} volume={(f) => gain(f / K)} />;
};
