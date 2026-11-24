/**
 * The common frame for every Short made from a stretch of Video 2. Short clock (design frames):
 *
 *   [0, HOOK_DESIGN)                 the silent hook: the background, the ShortHook text, the hook sound (hookCues) and the music bed. No voice.
 *   [HOOK, HOOK + frames)            the scene (a native 1080x1920 layout, passed as children, on its own clock: its frame 0 = `from` on the
 *                                    long video's timeline) with the long video's voice-over and sound cues for that stretch
 *   [.., + loop.frames)              optional open-loop text (no voice), if `loop` is set
 *   last SHORT_CTA_FRAMES            the shared 4 s end card
 *
 * `frames` is the scene length AFTER any cut: the voice, the cues and the scene all stop there (a clip cut by it fades out, see ShortAudio).
 */
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {Background} from '../../components/Background';
import {Grade} from '../../components/Grade';
import {C} from '../../theme';
import {toReal} from '../../clock';
import {SfxTrack} from '../../audio/Sfx';
import {VIDEO2_CUES} from '../sfx2';
import {CtaVariant, SHORT_CTA_FRAMES, ShortEndCard, ShortEndCardAudio} from './EndCard';
import {HOOK_DESIGN, hookCues} from './ShortHook';
import {ShortMusic, ShortVoice} from './ShortAudio';
import {OpenLoop} from './OpenLoop';

/** A frame number on the long video's timeline that has no voice, so the hook's sound is never ducked by words that are not there. */
const NO_VOICE = 10_000_000;

/**
 * When true (set by the "Short*-Audio*" compositions in Root.tsx) a Short draws nothing and plays only its sound sources: the music bed, the hook
 * cues, the voice-over and scene cues, and the end card cues. Same sources on the same timeline, so the audio is identical, but Remotion has no
 * heavy frames to step through (rendering the audio of the real Short is as slow as rendering its video). Used by the CI split render.
 * If a sound source is ever added to a Short, add it to the audio branch below too.
 */
export const AudioOnlyContext = React.createContext(false);

export type ShortLoop = {lines: string[]; frames: number};

export const shortTotal = (frames: number, loopFrames = 0) => HOOK_DESIGN + frames + loopFrames + SHORT_CTA_FRAMES;

export const ShortShell: React.FC<{
  name: string;
  from: number;
  frames: number;
  cta?: CtaVariant;
  mood?: number;
  grid?: number;
  glowY?: number;
  /** the hook (a ShortHook element); drawn alone over the background for the first HOOK_DESIGN frames */
  hook: React.ReactNode;
  loop?: ShortLoop;
  children: React.ReactNode;
}> = ({name, from, frames, cta = 'youtube', mood = 0.3, grid = 1, glowY = 1000, hook, loop, children}) => {
  const audioOnly = React.useContext(AudioOnlyContext);
  const cues = VIDEO2_CUES.filter((c) => c.at >= from && c.at < from + frames).map((c) => ({...c, at: c.at - from}));
  const loopFrames = loop?.frames ?? 0;
  const bgFrames = HOOK_DESIGN + frames + loopFrames;
  if (audioOnly) {
    return (
      <AbsoluteFill>
        <ShortMusic offset={from} hook={HOOK_DESIGN} frames={frames} total={shortTotal(frames, loopFrames)} />
        <Sequence from={0} durationInFrames={toReal(HOOK_DESIGN)} name={`${name} hook sound`}>
          <SfxTrack cues={hookCues()} offset={NO_VOICE} />
        </Sequence>
        <Sequence from={toReal(HOOK_DESIGN)} durationInFrames={toReal(frames)} name={`${name} voice`}>
          <ShortVoice offset={from} frames={frames} />
          <SfxTrack cues={cues} offset={from} />
        </Sequence>
        <Sequence from={toReal(HOOK_DESIGN + frames + loopFrames)} durationInFrames={toReal(SHORT_CTA_FRAMES)} name={`${name} end card sound`}>
          <ShortEndCardAudio variant={cta} />
        </Sequence>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{backgroundColor: C.navy3}}>
      <Grade>
        <ShortMusic offset={from} hook={HOOK_DESIGN} frames={frames} total={shortTotal(frames, loopFrames)} />
        {/* one background under the hook, the scene and the open loop, so it never restarts between them */}
        <Sequence from={0} durationInFrames={toReal(bgFrames)} name={`${name} background`}>
          <Background mood={mood} grid={grid} glowX={540} glowY={glowY} brand={0} />
        </Sequence>
        <Sequence from={0} durationInFrames={toReal(HOOK_DESIGN)} name={`${name} hook`}>
          <SfxTrack cues={hookCues()} offset={NO_VOICE} />
          {hook}
        </Sequence>
        <Sequence from={toReal(HOOK_DESIGN)} durationInFrames={toReal(frames)} name={name}>
          <ShortVoice offset={from} frames={frames} />
          <SfxTrack cues={cues} offset={from} />
          {children}
        </Sequence>
        {loop && (
          <Sequence from={toReal(HOOK_DESIGN + frames)} durationInFrames={toReal(loop.frames)} name={`${name} open loop`}>
            <OpenLoop lines={loop.lines} frames={loop.frames} />
          </Sequence>
        )}
        <Sequence from={toReal(HOOK_DESIGN + frames + loopFrames)} durationInFrames={toReal(SHORT_CTA_FRAMES)} name={`${name} end card`}>
          <Background mood={1} grid={0.3} glowX={540} glowY={760} brand={0} />
          <ShortEndCard variant={cta} />
        </Sequence>
      </Grade>
    </AbsoluteFill>
  );
};
