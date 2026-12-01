/**
 * Soft-edged masks as small bitmaps instead of SVG blur filters (street-map flicker fix).
 * The map's vignette and street-box feather were a white rectangle run through feGaussianBlur inside an SVG mask, on a 4K frame,
 * several nested levels deep: that stack is what makes headless Chrome drop the map layer on random frames. A Gaussian-blurred
 * rectangle has a closed form (product of two erf ramps), so the exact same alpha can be computed once per city and drawn as a
 * tiny image (smoothly scaled up by the browser). Same look, no filter, no per-frame blur. Pure numbers; cached by key.
 */
export interface SoftRect {x: number; y: number; w: number; h: number}

const erf = (x: number): number => {
  const s = x < 0 ? -1 : 1;
  const a = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * a);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
  return s * y;
};
const cdf = (z: number): number => 0.5 * (1 + erf(z / Math.SQRT2));

/** Alpha of a rectangle blurred with Gaussian std dev `sigma`, at one point. Rectangles are disjoint, so their blurs add. */
export const blurredRectsAlpha = (x: number, y: number, rects: readonly SoftRect[], sigma: number): number => {
  let a = 0;
  for (const r of rects) a += (cdf((x - r.x) / sigma) - cdf((x - r.x - r.w) / sigma)) * (cdf((y - r.y) / sigma) - cdf((y - r.y - r.h) / sigma));
  return Math.min(1, Math.max(0, a));
};

const MAX_SIDE = 1024;
const SAMPLES_PER_SIGMA = 3;
const cache = new Map<string, string>();

/** Grayscale PNG data URL of the blurred rects over the region (x0, y0, w, h), in the same user units as the rects. */
export const softMaskUrl = (key: string, region: SoftRect, rects: readonly SoftRect[], sigma: number): string => {
  const hit = cache.get(key);
  if (hit) return hit;
  const nx = Math.min(MAX_SIDE, Math.max(32, Math.ceil((region.w / sigma) * SAMPLES_PER_SIGMA)));
  const ny = Math.min(MAX_SIDE, Math.max(32, Math.ceil((region.h / sigma) * SAMPLES_PER_SIGMA)));
  const canvas = document.createElement('canvas');
  canvas.width = nx;
  canvas.height = ny;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('softMaskUrl: no 2d canvas');
  const img = ctx.createImageData(nx, ny);
  for (let j = 0; j < ny; j++) {
    const y = region.y + ((j + 0.5) / ny) * region.h;
    for (let i = 0; i < nx; i++) {
      const x = region.x + ((i + 0.5) / nx) * region.w;
      const v = Math.round(255 * blurredRectsAlpha(x, y, rects, sigma));
      const o = (j * nx + i) * 4;
      img.data[o] = v; img.data[o + 1] = v; img.data[o + 2] = v; img.data[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const url = canvas.toDataURL('image/png');
  cache.set(key, url);
  return url;
};
