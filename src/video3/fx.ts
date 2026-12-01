/** Flicker diagnosis only: render-time input prop mapFix, e.g. {"mapFix":"nomask,nobackdrop"}. Unset = unchanged. */
import {getInputProps} from 'remotion';

const SET = new Set(String((getInputProps() as {mapFix?: string}).mapFix ?? '').split(',').map((s) => s.trim()).filter(Boolean));
export const fx = (name: 'gopacity' | 'nomask' | 'nobackdrop' | 'noblend' | 'nograin' | 'noedge' | 'noglow' | 'noreveal' | 'texmask'): boolean => SET.has(name);

/** Street-map raster wait for tests: mapFix "wait100" = 100 ms per frame, "wait0" = two paints only, "nowait" = off (-1). Unset = undefined (code default). */
export const fxWaitMs = (): number | undefined => {
  if (SET.has('nowait')) return -1;
  for (const n of SET) { const m = /^wait(\d+)$/.exec(n); if (m) return Number(m[1]); }
  return undefined;
};
