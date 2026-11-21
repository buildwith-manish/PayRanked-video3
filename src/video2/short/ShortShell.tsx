/**
 * The common frame for every Short made from a Video 2 shot: the long video's voice, music and sound cues for that stretch of the
 * timeline (starting at `from`, `frames` long, design frames), a size-aware background, then the shared 4 s end card.
 * The scene itself (a native 1080x1920 layout) is passed as children and lives on the Short's own clock (frame 0 = `from`).
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {Background} from '../../components/Background';
import {Grade} from '../../components/Grade';
import {C} from '../../theme';
import {K, toReal} from '../../clock';
import {MasterAudio, SfxTrack} from '../../audio/Sfx';
import {musicGain} from '../../audio/duck';
import {VIDEO2_CUES} from '../sfx2';
import {CtaVariant, SHORT_CTA_FRAMES, ShortEndCard} from './EndCard';
import {hookCues} from './ShortHook';

export const shortTotal = (frames: number) => frames + SHORT_CTA_FRAMES;

export const ShortShell: React.FC<{
  name: string;
  from: number;
  frames: number;
  cta?: CtaVariant;
  mood?: number;
  grid?: number;
  glowY?: number;
  /** the hook (ShortHook), drawn above the scene for its first 2.5 s; its sound is added to the cue list */
  hook?: React.ReactNode;
  children: React.ReactNode;
}> = ({name, from, frames, cta = 'youtube', mood = 0.3, grid = 1, glowY = 1000, hook, children}) => {
  const cues = [...VIDEO2_CUES.filter((c) => c.at >= from && c.at < from + frames).map((c) => ({...c, at: c.at - from})), ...(hook ? hookCues() : [])];
  const endFrom = from + frames; // where the long video's music is when the end card starts
  return (
    <AbsoluteFill style={{backgroundColor: C.navy3}}>
      <Grade>
        <Sequence from={0} durationInFrames={toReal(frames)} name={name}>
          <MasterAudio offset={from} />
          <SfxTrack cues={cues} offset={from} />
          <Background mood={mood} grid={grid} glowX={540} glowY={glowY} brand={0} />
          {children}
          {hook}
        </Sequence>
        <Sequence from={toReal(frames)} durationInFrames={toReal(SHORT_CTA_FRAMES)} name={`${name} end card`}>
          {/* the music carries on under the card and fades out over its last second */}
          <Audio src={staticFile('music.mp3')} startFrom={toReal(endFrom)} volume={(f) => musicGain(endFrom + f / K) * Math.min(1, (toReal(SHORT_CTA_FRAMES) - f) / toReal(30))} />
          <Background mood={1} grid={0.3} glowX={540} glowY={760} brand={0} />
          <ShortEndCard variant={cta} />
        </Sequence>
      </Grade>
    </AbsoluteFill>
  );
};
