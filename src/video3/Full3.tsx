/**
 * Master composition "V3-Full": the nine parts as Sequences at their offsets from layout3.ts (partStartFrame(n), design frames,
 * converted with toReal). Each Part component already carries its own Grade + Background, so nothing is added here.
 * Length: partStartFrame(9) + PART9_FRAMES, i.e. the voiceover (partFrames sum = totalSeconds x 60) PLUS Part 9's silent tail
 * (END_TAIL_FRAMES, the end-card fade). V3_AUDIO_FRAMES is the pure voiceover length for comparison.
 * Parts 1 to 8 are cut to partFrames(n) so a longer part composition can never overlap the next one.
 * Intro: the same public/intro.mp4 clip Video 2 uses plays first (INTRO_FRAMES, picture and its own audio); the whole video and its
 * audio then start INTRO_FRAMES later, all shifted by the one offset, so voice, SFX, music and parts stay in sync with each other.
 * Audio: Video3Audio (voice, ducked music, every part's SFX) is mounted here.
 */
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {toReal} from '../clock';
import {C, FPS} from '../theme';
import {partFrames, partStartFrame, totalSeconds} from './layout3';
import {Part1} from './parts/Part1';
import {Part2} from './parts/Part2';
import {Part3} from './parts/Part3';
import {Part4} from './parts/Part4';
import {Part5} from './parts/Part5';
import {Part6} from './parts/Part6';
import {Part7} from './parts/Part7';
import {Part8} from './parts/Part8';
import {Part9, PART9_FRAMES} from './parts/Part9';
import {Video3Audio} from './Video3Audio';

/** Voiceover length in render frames (594.32 s x 60). */
export const V3_AUDIO_FRAMES = Math.round(totalSeconds * FPS);
/** The branded intro clip (public/intro.mp4, 3.5 s, the same file Video 2 plays). */
export const INTRO_SECONDS = 3.5;
export const INTRO_FRAMES = Math.round(INTRO_SECONDS * FPS);
/** Content length: Part 9 starts at its audio offset and runs its own length (voiceover + the end-card tail). */
export const V3_CONTENT_FRAMES = toReal(partStartFrame(9)) + PART9_FRAMES;
/** Master length: intro + content. */
export const V3_FULL_FRAMES = INTRO_FRAMES + V3_CONTENT_FRAMES;

const PARTS: {n: number; C: React.FC}[] = [
  {n: 1, C: Part1}, {n: 2, C: Part2}, {n: 3, C: Part3}, {n: 4, C: Part4}, {n: 5, C: Part5},
  {n: 6, C: Part6}, {n: 7, C: Part7}, {n: 8, C: Part8}, {n: 9, C: Part9},
];

/** Soundtrack of V3-Full (V3-Audio renders this alone): the intro's own audio, then Video3Audio shifted by INTRO_FRAMES. */
export const V3Soundtrack: React.FC = () => (
  <>
    <Sequence from={0} durationInFrames={INTRO_FRAMES} name="intro audio">
      <Audio src={staticFile('intro.mp4')} />
    </Sequence>
    <Sequence from={INTRO_FRAMES} durationInFrames={V3_CONTENT_FRAMES} name="video 3 audio">
      <Video3Audio end={V3_CONTENT_FRAMES} />
    </Sequence>
  </>
);

export const Full3: React.FC = () => (
  <>
    <V3Soundtrack />
    <Sequence from={0} durationInFrames={INTRO_FRAMES} name="intro">
      <AbsoluteFill style={{backgroundColor: C.navy3}}>
        <OffthreadVideo src={staticFile('intro.mp4')} muted />
      </AbsoluteFill>
    </Sequence>
    <Sequence from={INTRO_FRAMES} durationInFrames={V3_CONTENT_FRAMES} name="video 3">
      {PARTS.map(({n, C: P}) => (
        <Sequence key={n} from={toReal(partStartFrame(n))} durationInFrames={n === 9 ? PART9_FRAMES : partFrames(n)}>
          <P />
        </Sequence>
      ))}
    </Sequence>
  </>
);
