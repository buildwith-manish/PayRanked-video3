/**
 * Dev/CI only. Builds src/video3/map/us_outline.json: one contiguous-US landmass (a single outer outline, no state
 * borders, no Alaska / Hawaii / territories) projected with a plain d3 Albers conic (geoAlbers, NOT geoAlbersUsa),
 * plus the ten metros of video 3 projected the same way from METRO_COORDS in src/video3/data.ts.
 *
 *   npx tsx scripts/build_us_outline.ts
 *
 * Output: { path, viewBox, projection, metros: [{ cityId, x, y }] }
 * Standalone data only: nothing here imports from video 1 / video 2 code. Run in CI (.github/workflows/build-us-outline.yml).
 */
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {geoAlbers, geoPath} from 'd3-geo';
import {merge} from 'topojson-client';
import type {GeometryCollection} from 'topojson-specification';
import {METRO_COORDS} from '../src/video3/data';

const VIEW_W = 1600;
const VIEW_H = 1000;
const PAD = 30;
const DIGITS = 1;
const EXCLUDE = new Set(['02', '15', '60', '66', '69', '72', '78']); // AK, HI, AS, GU, MP, PR, VI
const OUT = join(__dirname, '..', 'src', 'video3', 'map', 'us_outline.json');

const topo = JSON.parse(
  readFileSync(join(__dirname, '..', 'node_modules', 'us-atlas', 'states-10m.json'), 'utf8'),
);
const states = (topo.objects.states as GeometryCollection).geometries.filter(
  (g) => !EXCLUDE.has(String(g.id).padStart(2, '0')),
);
if (states.length !== 49) throw new Error(`expected 48 states + DC, got ${states.length}`);

// Dissolve shared borders: one MultiPolygon holding only the outer rings (plus real holes such as lakes).
const land = {type: 'Feature', properties: {}, geometry: merge(topo, states)} as const;

const projection = geoAlbers().fitExtent(
  [
    [PAD, PAD],
    [VIEW_W - PAD, VIEW_H - PAD],
  ],
  land as never,
);
const path = geoPath(projection).digits(DIGITS)(land as never);
if (!path) throw new Error('empty path');

const slug = (n: string) => n.toLowerCase().replace(/\s+/g, '-');
const r = (v: number) => Math.round(v * 10) / 10;
const metros = Object.entries(METRO_COORDS).map(([name, c]) => {
  const p = projection([c.lon, c.lat]);
  if (!p) throw new Error(`${name} did not project`);
  return {cityId: slug(name), x: r(p[0]), y: r(p[1])};
});

// Sanity: all inside the viewBox; west-most and south-most cities where the map says.
for (const m of metros) {
  if (m.x < 0 || m.x > VIEW_W || m.y < 0 || m.y > VIEW_H) throw new Error(`${m.cityId} outside viewBox`);
}
const by = (f: (m: (typeof metros)[number]) => number, dir: 1 | -1) =>
  [...metros].sort((a, b) => dir * (f(a) - f(b)))[0].cityId;
if (by((m) => m.x, 1) !== 'los-angeles') throw new Error('Los Angeles should be the left-most metro');
if (by((m) => m.y, -1) !== 'miami') throw new Error('Miami should be the lowest metro');
if (by((m) => m.x, -1) !== 'new-york') console.warn('note: right-most metro is not New York');

const out = {
  path,
  viewBox: `0 0 ${VIEW_W} ${VIEW_H}`,
  projection: {
    type: 'geoAlbers',
    parallels: projection.parallels(),
    rotate: projection.rotate(),
    center: projection.center(),
    scale: r(projection.scale()),
    translate: projection.translate().map(r),
    fit: {width: VIEW_W, height: VIEW_H, pad: PAD},
    source: 'us-atlas states-10m, 48 contiguous states + DC merged into one landmass',
  },
  metros,
};
mkdirSync(dirname(OUT), {recursive: true});
writeFileSync(OUT, JSON.stringify(out) + '\n');
console.log(`wrote ${OUT}: path ${path.length} chars, ${metros.length} metros`);
for (const m of metros) console.log(`${m.cityId.padEnd(14)} x=${m.x}  y=${m.y}`);
