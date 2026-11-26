/**
 * Voice cut for a Video 3 Short. The Short plays pieces of the existing clips (public/voiceover/video3_lines, word times in
 * layout3 / scripts/video3-words.json) back to back. Every cut sits in a silence between words; each join gets a FADE_S fade.
 *
 * Units: `from` / `to` are seconds INSIDE the clip file, `start` / `end` are seconds on the Short's own timeline,
 * frames are design frames (30 fps; toReal() for render frames).
 */
import {clipOf, cue, cueSource} from '../video3/layout3';
import {DESIGN_FPS} from '../clock';

export const FADE_S = 0.1;

export interface CutSeg {
  clip: string;
  from: number;
  to: number;
  /** silence (s) inserted before this piece on the Short's timeline (ignored for the first piece) */
  gap: number;
  /** what is kept / where the cut sits (documentation) */
  note: string;
}
export interface PlacedSeg extends CutSeg {
  start: number;
  end: number;
}

const norm = (w: string) => w.toLowerCase().replace(/[^a-z']/g, '');

export const makeCut = (segs: readonly CutSeg[]) => {
  let t = 0;
  const placed: PlacedSeg[] = segs.map((s, i) => {
    const start = i === 0 ? 0 : t + s.gap;
    const end = start + (s.to - s.from);
    t = end;
    return {...s, start, end};
  });
  const totalS = t;
  const totalFrames = Math.round(totalS * DESIGN_FPS);

  /** clip-local seconds -> seconds on the Short's timeline (throws if that moment was cut away) */
  const toS = (clip: string, local: number): number => {
    const p = placed.find((x) => x.clip === clip && local >= x.from - 1e-6 && local <= x.to + 1e-6);
    if (!p) throw new Error(`cut: ${clip} @ ${local.toFixed(2)} s is not inside a kept piece`);
    return p.start + (local - p.from);
  };
  /** design frame on the Short at which `word` (nth time) is spoken, from layout3 cue() */
  const f = (clip: string, word: string, nth = 1): number => toS(clip, cue(clip, word, nth)) * DESIGN_FPS;
  /** same, in seconds, and the way cue() found it ('word' = exact heard word) */
  const s = (clip: string, word: string, nth = 1): number => toS(clip, cue(clip, word, nth));
  const how = (clip: string, word: string, nth = 1) => cueSource(clip, word, nth);
  /** exact heard word only (no fallback), clip-local seconds; throws if the recogniser did not hear it */
  const heardLocal = (clip: string, heard: string, nth = 1): number => {
    let k = 0;
    for (const [w, tt] of clipOf(clip).words) if (norm(w) === norm(heard) && ++k === nth) return tt;
    throw new Error(`cut: heard word "${heard}" #${nth} not in ${clip}`);
  };
  /** a moment measured on the audio (silence analysis), clip-local seconds -> design frame on the Short */
  const fLocal = (clip: string, local: number): number => toS(clip, local) * DESIGN_FPS;

  return {placed, totalS, totalFrames, toS, f, s, how, heardLocal, fLocal};
};
export type Cut = ReturnType<typeof makeCut>;
