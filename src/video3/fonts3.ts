/**
 * Inter for video 3 (iOS migration, step 3). Self-hosted variable woff2 (SIL OFL 1.1, public/fonts/inter), loaded at runtime with the
 * FontFace API the same way src/fontshare/load-fonts.ts loads the other fonts. Weight axis 100 to 900; tabular figures come from the
 * "tnum" feature (NUM3 in system3.ts). Video 2 keeps Clash Display / Satoshi: nothing outside video 3 imports this file.
 * Rendering waits for the font (delayRender), so a frame is never drawn in the fallback face. In Node (scripts) this does nothing.
 */
import {continueRender, delayRender, staticFile} from 'remotion';

export const INTER_FAMILY = 'Inter';
/** Inter first; Satoshi and the system face only cover glyphs Inter's latin file lacks (the arrow / triangle symbols). */
export const INTER_STACK = `'${INTER_FAMILY}', Satoshi, system-ui, -apple-system, 'Segoe UI', sans-serif`;

if (typeof window !== 'undefined' && typeof FontFace !== 'undefined') {
  const handle = delayRender('Loading Inter');
  const face = new FontFace(INTER_FAMILY, `url(${staticFile('fonts/inter/Inter-latin-variable.woff2')}) format('woff2')`, {
    weight: '100 900',
    style: 'normal',
    display: 'block',
  });
  face
    .load()
    .then((f) => {
      document.fonts.add(f);
      continueRender(handle);
    })
    .catch((e) => {
      // Never hang a render on the font: fall back to the stack (Satoshi) and say so.
      console.error('[video3] Inter could not be loaded, falling back to Satoshi', e);
      continueRender(handle);
    });
}
