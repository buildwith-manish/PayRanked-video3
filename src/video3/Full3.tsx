/**
 * Master composition "V3-Full": the nine parts as Sequences at their offsets from layout3.ts (partStartFrame(n), design frames,
 * converted with toReal). Each Part component already carries its own Grade + Background, so nothing is added here.
 * Length: partStartFrame(9) + PART9_FRAMES, i.e. the voiceover (partFrames sum = totalSeconds x 60) PLUS Part 9's silent tail
 * (END_TAIL_FRAMES, the end-card fade). V3_AUDIO_FRAMES is the pure voiceover length for comparison.
 * Parts 1 to 8 are cut to partFrames(n) so a longer part composition can never overlap the next one.
 * Audio: Video3Audio (voice, ducked music, every part's SFX) is mounted here. NOT included: the existing intro (waiting on a decision).
 */
import React from 'react';
import {Sequence} from 'remotion';
import {toReal} from '../clock';
import {FPS} from '../theme';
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
import {Chapters} from './Chapters';

/** Voiceover length in render frames (594.32 s x 60). */
export const V3_AUDIO_FRAMES = Math.round(totalSeconds * FPS);
/** Master length: Part 9 starts at its audio offset and runs its own length (voiceover + the end-card tail). */
export const V3_FULL_FRAMES = toReal(partStartFrame(9)) + PART9_FRAMES;

const PARTS: {n: number; C: React.FC}[] = [
  {n: 1, C: Part1}, {n: 2, C: Part2}, {n: 3, C: Part3}, {n: 4, C: Part4}, {n: 5, C: Part5},
  {n: 6, C: Part6}, {n: 7, C: Part7}, {n: 8, C: Part8}, {n: 9, C: Part9},
];

export const Full3: React.FC = () => (
  <>
    <Video3Audio end={V3_FULL_FRAMES} />
    {PARTS.map(({n, C: P}) => (
      <Sequence key={n} from={toReal(partStartFrame(n))} durationInFrames={n === 9 ? PART9_FRAMES : partFrames(n)}>
        <P />
      </Sequence>
    ))}
    {/* Chapters: zero-duration overlay on the MASTER timeline, drawn above every part (adds no frame, moves nothing) */}
    <Chapters />
  </>
);
