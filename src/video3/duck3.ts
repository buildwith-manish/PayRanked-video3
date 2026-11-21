/**
 * Video 3's version of src/audio/duck.ts. duck.ts itself is tied to video 2 (its own voice envelope, HERO_BEATS_V2, VIDEO2_FRAMES),
 * so the same formulas live here on video 3's data and use the same AUDIO settings (src/audio/config.ts):
 *   - voice envelope: src/video3/vo-envelope3.json (30 fps, 0..100, indexed by master design frame; voiceover.wav starts at frame 0)
 *   - SFX duck, hero cues duck less; music duck by the voice; music dips around HERO_BEATS_V3.
 * Frames below are MASTER design frames (30 fps). Nothing here moves the voiceover.
 */
import {interpolate} from 'remotion';
import {AUDIO} from '../audio/config';
import envelope from './vo-envelope3.json';
import {HERO_BEATS_V3} from './sfx3';

const frames = envelope.frames as number[];

/** 0 = silence, 1 = the voice is speaking, at master design frame f (0 after the envelope ends, e.g. in Part 9's tail). */
export const voEnv3 = (f: number) => {
  const v = frames[Math.max(0, Math.round(f))];
  return v === undefined ? 0 : v / 100;
};

export const sfxDuck3 = (f: number, hero?: boolean) => 1 - (hero ? AUDIO.heroDuck : AUDIO.sfxDuck) * voEnv3(f);

const dipAt = (f: number) => {
  let d = 0;
  for (const b of HERO_BEATS_V3) {
    if (f < b - AUDIO.dipPre || f > b + AUDIO.dipRelease * 4) continue;
    const v = f < b ? (f - (b - AUDIO.dipPre)) / AUDIO.dipPre : Math.exp(-(f - b) / AUDIO.dipRelease);
    d = Math.max(d, Math.min(1, v));
  }
  return d;
};

/** Music bed shape: in over the first 1.5 s, out over the last 5 s (`end` = master length in design frames). */
export const musicSection3 = (f: number, end: number) =>
  interpolate(f, [0, 45, end - 150, end], [0, 0.8, 0.9, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/** Music gain before the crossfade: section level x voice duck x hero dips. */
export const musicGain3 = (f: number, end: number) =>
  Math.min(1, AUDIO.musicLevel * musicSection3(f, end) * (1 - AUDIO.musicDuck * voEnv3(f)) * (1 - AUDIO.dipDepth * dipAt(f)));
