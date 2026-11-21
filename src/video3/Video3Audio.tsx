/**
 * The soundtrack of V3-Full, mounted inside it (Full3.tsx). Three sources on ONE master timeline (frame 0 = start of voiceover.wav):
 *   1. voice   public/voiceover/voiceover.wav, one track from frame 0 at AUDIO.voLevel. Not trimmed, not shifted: the voice timing is
 *              whatever the file has (594.32 s); the visuals are laid out against it by layout3.
 *   2. music   public/music.mp3, ducked by src/video3/vo-envelope3.json (duck3.ts, same formulas and AUDIO settings as duck.ts),
 *              dipped at the hero hits, faded in and out. The file is 551.5 s, SHORTER than the master (~595.5 s), so a second copy
 *              starts MUSIC_XFADE_S before the first one ends and the two crossfade; the second runs from the top of the file.
 *   3. SFX     VIDEO3_CUES (sfx3.ts: part1Cues ... part9Cues at partStartFrame(n)), each ducked by the voice (hero cues less).
 * Same start rule as Sfx.tsx: the file starts early by its `peak` so the impact lands on the cue frame.
 * The existing intro is not in V3-Full, so there is no intro audio.
 */
import React from 'react';
import {AbsoluteFill, Audio, getRemotionEnvironment, Sequence, staticFile} from 'remotion';
import {AUDIO} from '../audio/config';
import manifest from '../audio/manifest.json';
import {DESIGN_FPS, FPS, K} from '../clock';
import {musicGain3, sfxDuck3} from './duck3';
import {VIDEO3_CUES} from './sfx3';

/** Length of public/music.mp3 in seconds (ffprobe: 551.496). */
export const MUSIC_SECONDS = 551.496;
export const MUSIC_XFADE_S = 4;

const Sfx3Track: React.FC = () => {
  if (!AUDIO.sfx) return null;
  return (
    <>
      {VIDEO3_CUES.map((c, i) => {
        const m = manifest[c.sfx];
        const start = Math.round((c.at / DESIGN_FPS - m.peak) * FPS);
        const trim = Math.max(0, -start);
        const from = Math.max(0, start);
        const dur = Math.ceil(m.dur * FPS) - trim + 1;
        const gain = Math.min(1, c.gain * AUDIO.sfxLevel);
        return (
          <Sequence key={`${i}-${c.sfx}-${c.at}`} from={from} durationInFrames={dur} layout="none" name={`sfx ${c.sfx}`}>
            <Audio src={staticFile(`sfx/${c.sfx}.wav`)} startFrom={trim} volume={(f) => gain * sfxDuck3((from + f) / K, c.hero)} />
          </Sequence>
        );
      })}
    </>
  );
};

/**
 * Studio / Player only: probe a track with a plain <audio> element and report whether the browser can load it (404 and undecodable
 * files both fire `error`). Remotion's <Audio> turns such a file into an unhandled NotSupportedError overlay that blocks the preview,
 * so an unplayable track is skipped there with one console warning. While rendering this always returns true: a missing or broken
 * voiceover must still fail the render loudly instead of producing a silent video.
 */
const useTrackPlayable = (src: string): boolean => {
  const rendering = getRemotionEnvironment().isRendering;
  const [ok, setOk] = React.useState<boolean | null>(rendering ? true : null);
  React.useEffect(() => {
    if (rendering) return;
    const a = new window.Audio();
    const done = (v: boolean) => {
      if (!v) console.warn(`[V3-Full] ${src} could not be loaded by the browser (missing or unsupported file): preview plays without it.`);
      setOk(v);
      a.removeAttribute('src');
    };
    a.preload = 'metadata';
    a.addEventListener('loadedmetadata', () => done(true), {once: true});
    a.addEventListener('error', () => done(false), {once: true});
    a.src = src;
    return () => a.removeAttribute('src');
  }, [src, rendering]);
  return ok === true;
};

/** `end` = master length in render frames. */
export const Video3Audio: React.FC<{end: number}> = ({end}) => {
  const endD = end / K;
  const xfD = MUSIC_XFADE_S * DESIGN_FPS;
  const seamD = MUSIC_SECONDS * DESIGN_FPS - xfD; // design frame where the second copy starts
  const seamReal = Math.round(seamD * K);
  const fade = (fD: number) => Math.min(1, Math.max(0, (fD - seamD) / xfD)); // 0 before the seam, 1 after the crossfade
  const voSrc = staticFile('voiceover/voiceover.wav');
  const musicSrc = staticFile('music.mp3');
  const voOk = useTrackPlayable(voSrc);
  const musicOk = useTrackPlayable(musicSrc);
  return (
    <AbsoluteFill>
      {AUDIO.vo && voOk && <Audio src={voSrc} volume={AUDIO.voLevel} />}
      {AUDIO.music && musicOk && (
        <>
          <Audio src={musicSrc} volume={(f) => musicGain3(f / K, endD) * (1 - fade(f / K))} />
          <Sequence from={seamReal} layout="none" name="music loop">
            <Audio src={musicSrc} volume={(f) => musicGain3((seamReal + f) / K, endD) * fade((seamReal + f) / K)} />
          </Sequence>
        </>
      )}
      <Sfx3Track />
    </AbsoluteFill>
  );
};
