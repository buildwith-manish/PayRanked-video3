/**
 * Dev/CI only. Builds src/video3/map/metro_boundaries.json: for each of the ten video 3 cities, the outline of its
 * metropolitan statistical area from the US Census cartographic boundary file for core-based statistical areas (CBSA,
 * 1:500,000 generalised), projected with the SAME Albers setup as scripts/build_us_outline.ts, so the path sits in the
 * outline's 1600 x 1000 coordinates and drops into the same camera group as the country layer.
 *
 *   npx tsx scripts/build_metro_boundaries.ts
 *
 * Output: { [cityId]: { path, bbox: {minX, minY, maxX, maxY}, areaKm2 } }   (areaKm2 = Census ALAND, land area)
 * Selection: the metropolitan CBSA (LSAD M1) that contains the city's lat/lon (METRO_COORDS in data.ts); its name must start
 * with the expected principal-city name or the script throws. Run in CI (.github/workflows/build-metro-boundaries.yml).
 * Needs the `unzip` command (present on ubuntu-latest) and the `shapefile` package (devDependency).
 */
import {execFileSync} from 'node:child_process';
import {mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {geoAlbers} from 'd3-geo';
import {merge} from 'topojson-client';
import type {GeometryCollection} from 'topojson-specification';
// eslint-disable-next-line @typescript-eslint/no-var-requires
import * as shapefile from 'shapefile';
import {METRO_COORDS} from '../src/video3/data';

/* ---- projection: copied from build_us_outline.ts (same constants, same land, same fit) ---- */
const VIEW_W = 1600;
const VIEW_H = 1000;
const PAD = 30;
const EXCLUDE = new Set(['02', '15', '60', '66', '69', '72', '78']); // AK, HI, AS, GU, MP, PR, VI
const ROOT = join(__dirname, '..');
const OUT = join(ROOT, 'src', 'video3', 'map', 'metro_boundaries.json');
const OUTLINE = join(ROOT, 'src', 'video3', 'map', 'us_outline.json');
const REPORT = join(ROOT, 'docs', 'progress', 'B1-metro-report.txt'); // same table as the log, committed so it can be read without the Actions log

const topo = JSON.parse(readFileSync(join(ROOT, 'node_modules', 'us-atlas', 'states-10m.json'), 'utf8'));
const states = (topo.objects.states as GeometryCollection).geometries.filter((g) => !EXCLUDE.has(String(g.id).padStart(2, '0')));
if (states.length !== 49) throw new Error(`expected 48 states + DC, got ${states.length}`);
const land = {type: 'Feature', properties: {}, geometry: merge(topo, states)} as const;
const projection = geoAlbers().fitExtent(
  [
    [PAD, PAD],
    [VIEW_W - PAD, VIEW_H - PAD],
  ],
  land as never,
);

/* ---- tuning ---- */
const TOLERANCE = 0.05; // outline units (about 150 m on the ground); Douglas-Peucker, "light" simplification
const MIN_RING_AREA = 0.05; // outline units squared: drop specks smaller than this
const DIGITS = 2;
const YEARS = [2025, 2024, 2023]; // newest vintage first; the first that downloads is used

/** Expected start of the Census metro name for each city (the principal city comes first in a CBSA title). */
const EXPECT: Record<string, string> = {
  Houston: 'Houston',
  Atlanta: 'Atlanta',
  Philadelphia: 'Philadelphia',
  Dallas: 'Dallas',
  Phoenix: 'Phoenix',
  Chicago: 'Chicago',
  Washington: 'Washington',
  'New York': 'New York',
  'Los Angeles': 'Los Angeles',
  Miami: 'Miami',
};

type Pt = [number, number];
type Ring = Pt[];
type Poly = Ring[]; // first ring outer, others holes (shapefile order); we treat every ring even-odd

const slug = (n: string) => n.toLowerCase().replace(/\s+/g, '-');
const rnd = (v: number, d = DIGITS) => Math.round(v * 10 ** d) / 10 ** d;

/** Even-odd point in polygon set (lon/lat treated as planar: fine for a metro-sized shape far from the poles/antimeridian). */
const contains = (polys: Poly[], [x, y]: Pt): boolean => {
  let inside = false;
  for (const poly of polys)
    for (const ring of poly)
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i];
        const [xj, yj] = ring[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
      }
  return inside;
};

const polysOf = (g: {type: string; coordinates: unknown}): Poly[] =>
  g.type === 'Polygon' ? [g.coordinates as Poly] : g.type === 'MultiPolygon' ? (g.coordinates as Poly[]) : [];

/** Douglas-Peucker on an open polyline (iterative). */
const dp = (pts: Pt[], tol: number): Pt[] => {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack: [number, number][] = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop() as [number, number];
    let max = 0;
    let idx = -1;
    const [ax, ay] = pts[a];
    const [bx, by] = pts[b];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1e-12;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / len;
      if (d > max) {
        max = d;
        idx = i;
      }
    }
    if (idx >= 0 && max > tol) {
      keep[idx] = 1;
      stack.push([a, idx], [idx, b]);
    }
  }
  return pts.filter((_, i) => keep[i]);
};

const ringArea = (r: Ring) => {
  let s = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]);
  return Math.abs(s / 2);
};

/** Download the newest available CBSA 500k shapefile zip; returns the folder it was extracted to and the year. */
const fetchCbsa = async (): Promise<{dir: string; year: number}> => {
  for (const y of YEARS) {
    const url = `https://www2.census.gov/geo/tiger/GENZ${y}/shp/cb_${y}_us_cbsa_500k.zip`;
    const res = await fetch(url);
    console.log(`GET ${url} -> ${res.status}`);
    if (!res.ok) continue;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 100000 || buf.readUInt32LE(0) !== 0x04034b50) {
      console.log(`  not a zip (${buf.length} bytes), skipping`);
      continue;
    }
    const dir = mkdtempSync(join(tmpdir(), 'cbsa-'));
    writeFileSync(join(dir, 'cbsa.zip'), buf);
    execFileSync('unzip', ['-o', '-q', join(dir, 'cbsa.zip'), '-d', dir]);
    console.log(`  ${buf.length} bytes, extracted: ${readdirSync(dir).join(', ')}`);
    return {dir, year: y};
  }
  throw new Error(`no CBSA 500k file found for ${YEARS.join(', ')}`);
};

const main = async () => {
  const {dir, year} = await fetchCbsa();
  const shp = readdirSync(dir).find((f) => f.endsWith('.shp'));
  if (!shp) throw new Error('no .shp in the zip');
  const fc = await shapefile.read(join(dir, shp), join(dir, shp.replace(/\.shp$/, '.dbf')), {encoding: 'utf-8'});
  type Feat = {properties: Record<string, string | number>; geometry: {type: string; coordinates: unknown}};
  const feats = fc.features as Feat[];
  console.log(`CBSA ${year}: ${feats.length} areas; property keys: ${Object.keys(feats[0].properties).join(', ')}`);
  const lsadOf = (f: Feat) => String(f.properties.LSAD ?? '');
  const nameOf = (f: Feat) => String(f.properties.NAME ?? f.properties.NAMELSAD ?? '');
  const metros = feats.filter((f) => lsadOf(f) === 'M1');
  console.log(`metropolitan (LSAD M1): ${metros.length}`);
  if (metros.length < 300 || metros.length > 450) throw new Error('unexpected metropolitan count: LSAD field changed?');

  // the outline script's own city points, to prove the projection is the same one
  const outline = JSON.parse(readFileSync(OUTLINE, 'utf8')) as {metros: {cityId: string; x: number; y: number}[]};

  const out: Record<string, {path: string; bbox: {minX: number; minY: number; maxX: number; maxY: number}; areaKm2: number}> = {};
  const rows: string[] = [];
  for (const [city, c] of Object.entries(METRO_COORDS)) {
    const id = slug(city);
    const p = projection([c.lon, c.lat]);
    const ref = outline.metros.find((m) => m.cityId === id);
    if (!p || !ref) throw new Error(`${city}: missing projection or outline point`);
    if (Math.abs(p[0] - ref.x) > 0.15 || Math.abs(p[1] - ref.y) > 0.15) {
      throw new Error(`${city}: projection differs from us_outline.json (${p} vs ${ref.x},${ref.y})`);
    }

    const hits = metros.filter((f) => contains(polysOf(f.geometry), [c.lon, c.lat]));
    const expect = EXPECT[city];
    const byName = metros.filter((f) => nameOf(f).startsWith(expect));
    const f = hits.find((h) => nameOf(h).startsWith(expect)) ?? (hits.length === 0 ? byName[0] : undefined);
    if (!f) throw new Error(`${city}: containing metro(s) [${hits.map(nameOf).join(' | ')}] do not start with "${expect}"; by name: [${byName.map(nameOf).join(' | ')}]`);
    const via = hits.includes(f) ? 'contains lat/lon' : 'by name';

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    let rings = 0;
    const parts: string[] = [];
    for (const poly of polysOf(f.geometry)) {
      for (const ring of poly) {
        const proj: Ring = [];
        for (const [lon, lat] of ring) {
          const q = projection([lon, lat]);
          if (q) proj.push([q[0], q[1]]);
        }
        if (proj.length < 4 || ringArea(proj) < MIN_RING_AREA) continue;
        const open = proj.slice(0, -1); // the ring repeats its first point
        // split the loop at its farthest point so Douglas-Peucker has two real branches
        let far = 0, best = -1;
        for (let i = 1; i < open.length; i++) {
          const d = Math.hypot(open[i][0] - open[0][0], open[i][1] - open[0][1]);
          if (d > best) { best = d; far = i; }
        }
        const a = dp(open.slice(0, far + 1), TOLERANCE);
        const b = dp([...open.slice(far), open[0]], TOLERANCE);
        const simp = [...a, ...b.slice(1, -1)];
        if (simp.length < 3) continue;
        rings++;
        for (const [x, y] of simp) {
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
        parts.push('M' + simp.map(([x, y]) => `${rnd(x)},${rnd(y)}`).join('L') + 'Z');
      }
    }
    if (!parts.length) throw new Error(`${city}: empty path`);
    const path = parts.join('');
    const areaKm2 = Math.round(Number(f.properties.ALAND) / 1e6);
    if (!(areaKm2 > 500)) throw new Error(`${city}: odd area ${areaKm2} km2`);
    // the city point must sit inside the drawn bbox
    if (p[0] < minX || p[0] > maxX || p[1] < minY || p[1] > maxY) throw new Error(`${city}: city point outside its metro bbox`);
    out[id] = {path, bbox: {minX: rnd(minX, 1), minY: rnd(minY, 1), maxX: rnd(maxX, 1), maxY: rnd(maxY, 1)}, areaKm2};
    rows.push(
      `${city.padEnd(13)} | ${nameOf(f).padEnd(48)} | ${String(areaKm2).padStart(6)} km2 | ${String(rings).padStart(3)} rings | ${String(path.length).padStart(6)} chars | ${(maxX - minX).toFixed(0)} x ${(maxY - minY).toFixed(0)} units | ${via}${hits.length > 1 ? ` (${hits.length} hits)` : ''}`,
    );
  }

  mkdirSync(dirname(OUT), {recursive: true});
  writeFileSync(OUT, JSON.stringify(out) + '\n');
  console.log(`\nCBSA vintage ${year}, tolerance ${TOLERANCE}, wrote ${OUT}\n`);
  console.log('city          | metro name found                                 | land area   | rings | path size    | bbox size | selection');
  console.log(rows.join('\n'));
  console.log(`total path chars: ${Object.values(out).reduce((s, v) => s + v.path.length, 0)}`);
  const report = [
    `CBSA vintage ${year}, tolerance ${TOLERANCE}`,
    'city          | metro name found                                 | land area   | rings | path size    | bbox size | selection',
    ...rows,
    `total path chars: ${Object.values(out).reduce((s, v) => s + v.path.length, 0)}`,
  ].join('\n');
  mkdirSync(dirname(REPORT), {recursive: true});
  writeFileSync(REPORT, report + '\n');
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
