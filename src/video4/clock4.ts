import {useCurrentFrame} from 'remotion';

/**
 * Video 4's own clock.
 *
 * video2 and video3 share `src/clock.ts`, which times everything in 30 fps "design frames" and renders at 60 fps
 * through `K`/`toReal()`. Video 4 does not use that abstraction: it renders at 60 fps and every timing in its script,
 * components and scenes is written directly in seconds. `src/clock.ts` is untouched; this file is additive only.
 *
 * - `FPS4` is Video 4's render frame rate (and Composition `fps` prop).
 * - `useSeconds()` is the current render frame converted to seconds, for use inside a component.
 * - `sec(s)` converts a duration in seconds to render frames (for Sequence `durationInFrames`, `from`, delays, etc).
 *
 * To change Video 4's render rate, change FPS4 here and nothing else.
 */
export const FPS4 = 60;

/** Current frame, in seconds, on Video 4's own clock (60 fps). Fractional between frames. */
export const useSeconds = (): number => useCurrentFrame() / FPS4;

/** Seconds -> render frames (rounded to the nearest frame at FPS4). */
export const sec = (s: number): number => Math.round(s * FPS4);
