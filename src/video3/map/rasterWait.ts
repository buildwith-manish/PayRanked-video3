/**
 * Street-map flicker fix. The map is a huge 4K SVG with masks and blurred glow copies. Headless Chrome rasterizes those in
 * tiles in the background; when the frame screenshot is taken a moment too early, one frame comes out without the map layer
 * (tests: only the map, random single frames, depends on concurrency). Holding the render of each map frame for two paints
 * (plus an optional pause) lets the tiles finish BEFORE the screenshot. The picture is unchanged: same pixels, same quality,
 * only the render waits a little. No effect in the Studio preview; deterministic output.
 */
import {useLayoutEffect} from 'react';
import {continueRender, delayRender, getRemotionEnvironment, useCurrentFrame} from 'remotion';
import {fxWaitMs} from '../fx';

/** Extra pause per map frame after the two paints, ms. Default 0 = two paints only; the flicker-map workflow tests larger values. */
export const RASTER_WAIT_MS = 0;

/** Call once in the StreetMap component. `fxWaitMs()` (render input prop mapFix "wait100") overrides for testing; "nowait" disables. */
export const useRasterWait = (): void => {
  const frame = useCurrentFrame();
  const test = fxWaitMs();
  const ms = test === undefined ? RASTER_WAIT_MS : test;
  useLayoutEffect(() => {
    if (test === -1 || !getRemotionEnvironment().isRendering) return undefined;
    const handle = delayRender(`street map raster, frame ${frame}`);
    let t: ReturnType<typeof setTimeout> | undefined;
    const r1 = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        t = setTimeout(() => continueRender(handle), ms);
      });
    });
    return () => {
      cancelAnimationFrame(r1);
      if (t !== undefined) clearTimeout(t);
      continueRender(handle);
    };
  }, [frame, ms, test]);
};
