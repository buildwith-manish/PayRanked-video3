/**
 * Video 3 timeline. Generated numbers live in layout3.json (scripts/build_video3_layout.py); this file only reads them.
 *
 * Units: `*S` = seconds on the full voiceover; `*Frame` = design frames (30 fps clock, see src/clock.ts);
 * render frames (60 fps) are produced only by partFrames() / toReal().
 * Every spoken-word cue in a scene must come from cue() / cueFrame() below, never a typed number.
 */
import layout from './layout3.json';
import { DESIGN_FPS, toReal } from '../clock';

export type Word = readonly [string, number]; // [word as heard, seconds from clip start]
export interface Clip {
  id: string; file: string; section: string; text: string;
  startS: number; endS: number; durationS: number;
  startFrame: number; endFrame: number; // design frames on the full voiceover
  words: readonly Word[];
}
export interface Section { key: string; firstClip: string; lastClip: string; startS: number; endS: number; startFrame: number; endFrame: number; }
export interface Part { n: number; firstClip: string; lastClip: string; clipCount: number; startS: number; endS: number; startFrame: number; endFrame: number; }

export const clips = layout.clips as unknown as readonly Clip[];
export const sections = layout.sections as readonly Section[];
export const parts = layout.parts as readonly Part[];
export const totalSeconds: number = layout.totalS;
export const clipById = Object.fromEntries(clips.map((c) => [c.id, c])) as Record<string, Clip>;

export const clipOf = (id: string): Clip => {
  const c = clipById[id];
  if (!c) throw new Error(`layout3: unknown clip ${id}`);
  return c;
};
export const part = (n: number): Part => {
  const p = parts.find((x) => x.n === n);
  if (!p) throw new Error(`layout3: unknown part ${n}`);
  return p;
};
export const clipsOfPart = (n: number): readonly Clip[] => {
  const p = part(n);
  const a = clips.findIndex((c) => c.id === p.firstClip), b = clips.findIndex((c) => c.id === p.lastClip);
  return clips.slice(a, b + 1);
};

// ---------- frames ----------
/** Length of part n in design frames. */
export const partDesignFrames = (n: number): number => part(n).endFrame - part(n).startFrame;
/** Length of part n in RENDER frames (60 fps) for Composition / Sequence durations. */
export const partFrames = (n: number): number => toReal(partDesignFrames(n));
/** Where part n starts on the full voiceover, in design frames and in seconds (for audio offsets). */
export const partStartFrame = (n: number): number => part(n).startFrame;
export const partStartS = (n: number): number => part(n).startS;
/** Clip start/end in design frames counted from the start of its part (the part starts at 0). */
export const clipPartOf = (id: string): Part => {
  const i = clips.findIndex((c) => c.id === id);
  if (i < 0) throw new Error(`layout3: unknown clip ${id}`);
  const p = parts.find((x) => i >= clips.findIndex((c) => c.id === x.firstClip) && i <= clips.findIndex((c) => c.id === x.lastClip));
  if (!p) throw new Error(`layout3: clip ${id} is in no part`);
  return p;
};
export const localStart = (id: string): number => clipOf(id).startFrame - clipPartOf(id).startFrame;
export const localEnd = (id: string): number => clipOf(id).endFrame - clipPartOf(id).startFrame;
/** Same, as render frames. */
export const localStartReal = (id: string): number => toReal(localStart(id));
export const localEndReal = (id: string): number => toReal(localEnd(id));

// ---------- cues ----------
const norm = (w: string) => w.toLowerCase().replace(/[^a-z']/g, '');
export type CueSource = 'word' | 'prefix' | 'chars';
const textTokens = (text: string) => text.toLowerCase().replace(/\[[^\]]*\]/g, '').replace(/-/g, ' ').match(/[a-z']+/g) ?? [];

function resolve(clipId: string, word: string, nth: number): { t: number; source: CueSource } {
  const c = clipOf(clipId), target = norm(word);
  if (!target) throw new Error('cue: empty word');
  const heard = c.words.map(([w]) => norm(w));
  const nthWhere = (test: (h: string) => boolean) => {
    let k = 0;
    for (let i = 0; i < heard.length; i++) if (test(heard[i]) && ++k === nth) return i;
    return -1;
  };
  let i = nthWhere((h) => h === target);
  if (i >= 0) return { t: c.words[i][1], source: 'word' };
  // recognizer dropped or added a suffix ("dollar" for "dollars", "non" for "none")
  i = nthWhere((h) => Math.min(h.length, target.length) >= 3 && (h.startsWith(target) || target.startsWith(h)));
  if (i >= 0) return { t: c.words[i][1], source: 'prefix' };
  // character-position fallback: spread the clip text across the spoken span (first to last recognized word)
  const toks = textTokens(c.text);
  let k = 0, ti = -1;
  for (let x = 0; x < toks.length; x++) if (toks[x] === target && ++k === nth) { ti = x; break; }
  if (ti < 0) throw new Error(`cue: "${word}" (#${nth}) not in clip ${clipId}`);
  const chars = toks.map((t) => t.length + 1);
  const total = chars.reduce((a, b) => a + b, 0);
  const before = chars.slice(0, ti).reduce((a, b) => a + b, 0);
  const t0 = c.words[0][1], t1 = c.words[c.words.length - 1][1];
  return { t: t0 + (before / total) * (t1 - t0), source: 'chars' };
}

/** Seconds from the START OF THE CLIP at which the nth occurrence of `word` begins. Falls back to character position. */
export const cue = (clipId: string, word: string, nth = 1): number => resolve(clipId, word, nth).t;
/** How the cue was found: 'word' exact, 'prefix' (misheard suffix), or 'chars' (position estimate, check by ear). */
export const cueSource = (clipId: string, word: string, nth = 1): CueSource => resolve(clipId, word, nth).source;
/** Design frames (30 fps, fractional) from the start of the clip. */
export const cueFrame = (clipId: string, word: string, nth = 1): number => cue(clipId, word, nth) * DESIGN_FPS;
/** Design frames from the start of the clip's part (what a scene inside that part's composition uses). */
export const cueFrameInPart = (clipId: string, word: string, nth = 1): number => localStart(clipId) + cueFrame(clipId, word, nth);
