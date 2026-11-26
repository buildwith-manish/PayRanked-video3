/**
 * Sound for a Video 3 Short, the same approach as src/video3/Video3Audio.tsx (voice at AUDIO.voLevel, music ducked under the
 * voice and dipped at hero hits, SFX from public/sfx started early by their manifest `peak`, ducked by the voice, hero cues less),
 * but on the Short's own timeline: the voice is the cut pieces of cut.ts, so the duck follows those pieces.
 */
import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {AUDIO} from '../audio/config';
import manifest from '../audio/manifest.json';
import type {Cue} from '../audio/cues';
import {clipOf} from '../video3/layout3';
import {DESIGN_FPS, FPS, K} from '../clock';
import {FADE_S, PlacedSeg} from './cut';

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 0..1, 1 while the voice is on: pieces, a 0.1 s attack before and a 0.35 s release after each (design frames in, design frames out) */
export const voiceEnv = (placed: readonly PlacedSeg[]) => (f: number): number => {
  const t = f / DESIGN_FPS;
  let v = 0;
  for (const p of placed) {
    const a = clamp01((t - (p.start - 0.1)) / 0.1);
    const r = 1 - clamp01((t - p.end) / 0.35);
    v = Math.max(v, Math.min(a, r));
  }
  return v;
};

/** The cut voice: one <Audio> per piece, 0.1 s fade on each join (the very first piece starts hard: the Short opens on the voice). */
export const ShortVoice: React.FC<{placed: readonly PlacedSeg[]}> = ({placed}) => {
  const fade = Math.round(FADE_S * FPS);
  return (
    <>
      {placed.map((p, i) => {
        const from = Math.round(p.start * FPS);
        const dur = Math.round((p.to - p.from) * FPS);
        return (
          <Sequence key={`${p.clip}-${i}`} from={from} durationInFrames={dur} layout="none" name={`voice ${p.clip} ${p.from.toFixed(2)}-${p.to.toFixed(2)}`}>
            <Audio
              src={staticFile(`voiceover/video3_lines/${clipOf(p.clip).file}`)}
              startFrom={Math.round(p.from * FPS)}
              volume={(fr) => AUDIO.voLevel * clamp01(Math.min(i === 0 ? 1 : fr / fade, (dur - fr) / fade))}
            />
          </Sequence>
        );
      })}
    </>
  );
};

/** Music bed: in over 0.5 s, ducked by the voice, dipped around hero cues (same constants as duck3.ts), out over the last 1 s. */
export const ShortMusic: React.FC<{env: (f: number) => number; heroBeats: readonly number[]; totalFrames: number}> = ({env, heroBeats, totalFrames}) => {
  const dip = (f: number) => {
    let d = 0;
    for (const b of heroBeats) {
      if (f < b - AUDIO.dipPre || f > b + AUDIO.dipRelease * 4) continue;
      const v = f < b ? (f - (b - AUDIO.dipPre)) / AUDIO.dipPre : Math.exp(-(f - b) / AUDIO.dipRelease);
      d = Math.max(d, Math.min(1, v));
    }
    return d;
  };
  return (
    <Audio
      src={staticFile('music.mp3')}
      volume={(fr) => {
        const f = fr / K;
        const inn = clamp01(f / 15);
        const out = clamp01((totalFrames - f) / DESIGN_FPS);
        return Math.min(1, AUDIO.musicLevel * inn * out * (1 - AUDIO.musicDuck * env(f)) * (1 - AUDIO.dipDepth * dip(f)));
      }}
    />
  );
};

/** SFX cue list (design frames on the Short's timeline). */
export const ShortSfx: React.FC<{cues: readonly Cue[]; env: (f: number) => number}> = ({cues, env}) => {
  if (!AUDIO.sfx) return null;
  return (
    <>
      {cues.map((c, i) => {
        const m = manifest[c.sfx];
        const start = Math.round((c.at / DESIGN_FPS - m.peak) * FPS);
        const trim = Math.max(0, -start);
        const from = Math.max(0, start);
        const dur = Math.ceil(m.dur * FPS) - trim + 1;
        const gain = Math.min(1, c.gain * AUDIO.sfxLevel);
        return (
          <Sequence key={`${i}-${c.sfx}-${c.at}`} from={from} durationInFrames={dur} layout="none" name={`sfx ${c.sfx}`}>
            <Audio src={staticFile(`sfx/${c.sfx}.wav`)} startFrom={trim} volume={(fr) => gain * (1 - (c.hero ? AUDIO.heroDuck : AUDIO.sfxDuck) * env((from + fr) / K))} />
          </Sequence>
        );
      })}
    </>
  );
};
