/**
 * Dev/CI only. Builds src/video3/streets/<cityId>.json for the ten metros of video 3: a LIGHT street layer
 * (motorway, trunk, primary, secondary, tertiary, water/coastline only - side streets are dropped: they are
 * hair-thin at the final zoom) from OpenStreetMap, in a box about 14 km wide around each centre.
 *
 * Primary source is the Overpass API; if every mirror fails for a city, a Geofabrik .osm.pbf regional extract
 * is used instead (see `regions`, `bbox`, `from-geojson` below) and fed through the same projection / clipping /
 * simplification code, so the output JSON shape is identical either way.
 *
 *   npx tsx scripts/build_city_streets.ts [ids...] [--only=id,id]   all ten (or the listed) cities in one go,
 *                                                                    sequentially; skips cities already built
 * CI runs one job per missing city (see .github/workflows/build-streets.yml):
 *   plan [ids...] [--only=id,id]   prints the job matrix (cities missing, over budget, or listed / FORCE=1) to $GITHUB_OUTPUT
 *   city <id>                      fetches one city via Overpass (mirrors + backoff, raw response cached under
 *                                   .cache/overpass/<id>.json when CACHE_DIR is writable) and writes the city JSON;
 *                                   exits 3 (and writes nothing) if every mirror failed, so the workflow can fall back
 *   bbox <id>                      prints "west,south,east,north" for the city's box (for `osmium extract --bbox`)
 *   regions <id>                   prints the Geofabrik .osm.pbf region URL(s) that cover the city's box, one per line
 *                                   (more than one for Washington and New York, whose box crosses state lines)
 *   from-geojson <id> <file...>    builds the city JSON from one or more `osmium export -f geojson` files (the
 *                                   Geofabrik fallback path) instead of Overpass
 *   tile <id> <0..7> / merge       older tile-split path, kept for a city whose single-shot query still times out;
 *                                   not used by the current workflow
 *
 * Output per city: { bbox, classes: {motorway, trunk, primary, secondary, tertiary, water: string[]}, centre: {x, y} }.
 * Each class is a list of SVG path strings, longer lines first. Units are metres on a flat local plane around the centre
 * (x east, y SOUTH, i.e. y is flipped, so the paths draw upright in SVG). The centre is {x: 0, y: 0}.
 * Centres come from METRO_COORDS in src/video3/data.ts.
 * Prints a table (city, path count per class, file size) and writes it to streets-table.txt (not committed).
 * Data (c) OpenStreetMap contributors, ODbL: the video's source line must credit it if the streets are shown.
 */
import {appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync} from 'node:fs';
import {dirname} from 'node:path';
import {METRO_COORDS} from '../src/video3/data';

const BOX_KM = 14;
const MAX_BYTES = 120 * 1024;
const PAUSE_MS = 60_000;
const USER_AGENT = 'PayRanked-video3-street-builder/1.0 (https://github.com/buildwith-manish/PayRanked; build-time map data for a video)';
const MIRRORS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];
/** Backoff between full retry cycles (one cycle = trying every mirror once). */
const BACKOFFS_MS = [30_000, 90_000, 240_000];
const CACHE_DIR = process.env.CACHE_DIR || '.cache/overpass';

const CLASSES = ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'water'] as const;
type Cls = (typeof CLASSES)[number];
type Pt = [number, number];

/** [Douglas-Peucker tolerance m, minimum line length m] per class at the first attempt. */
const BASE: Record<Cls, [number, number]> = {
  motorway: [3, 15], trunk: [3, 15], primary: [3, 15], secondary: [4, 20], tertiary: [4, 20], water: [4, 20],
};

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Geofabrik .osm.pbf region(s) (north-america/us/<name>) that cover each city's 14 km box.
 *  Washington and New York cross a state line, so more than one region is needed; the rest fit in one. */
const GEOFABRIK_REGIONS: Record<string, string[]> = {
  'houston': ['texas'],
  'atlanta': ['georgia'],
  'philadelphia': ['pennsylvania'],
  'dallas': ['texas'],
  'phoenix': ['arizona'],
  'chicago': ['illinois'],
  'washington': ['district-of-columbia', 'maryland', 'virginia'],
  'new-york': ['new-york', 'new-jersey', 'connecticut'],
  'los-angeles': ['california'],
  'miami': ['florida'],
};
const geofabrikUrl = (region: string) => `https://download.geofabrik.de/north-america/us/${region}-latest.osm.pbf`;

/* ---------------------------------- projection ---------------------------------- */
const M_PER_DEG_LAT = 110_574;
const M_PER_DEG_LON_EQ = 111_320;
const project = (lat0: number, lon0: number) => {
  const k = Math.cos((lat0 * Math.PI) / 180) * M_PER_DEG_LON_EQ;
  return (lat: number, lon: number): Pt => [(lon - lon0) * k, -(lat - lat0) * M_PER_DEG_LAT]; // y flipped
};

/* ------------------------------------ geometry ------------------------------------ */
interface Box {x0: number; y0: number; x1: number; y1: number}
/** Clip a polyline to the box (Liang-Barsky per segment); returns the pieces inside. */
const clipLine = (pts: Pt[], b: Box): Pt[][] => {
  const out: Pt[][] = [];
  let cur: Pt[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const dx = bx - ax, dy = by - ay;
    let t0 = 0, t1 = 1;
    const p = [-dx, dx, -dy, dy];
    const q = [ax - b.x0, b.x1 - ax, ay - b.y0, b.y1 - ay];
    let ok = true;
    for (let k = 0; k < 4; k++) {
      if (p[k] === 0) { if (q[k] < 0) { ok = false; break; } }
      else {
        const t = q[k] / p[k];
        if (p[k] < 0) { if (t > t1) { ok = false; break; } if (t > t0) t0 = t; }
        else { if (t < t0) { ok = false; break; } if (t < t1) t1 = t; }
      }
    }
    if (!ok) { if (cur.length > 1) out.push(cur); cur = []; continue; }
    const s: Pt = [ax + t0 * dx, ay + t0 * dy];
    const e: Pt = [ax + t1 * dx, ay + t1 * dy];
    if (cur.length === 0) cur.push(s);
    else if (t0 > 0) { if (cur.length > 1) out.push(cur); cur = [s]; }
    cur.push(e);
    if (t1 < 1) { if (cur.length > 1) out.push(cur); cur = []; }
  }
  if (cur.length > 1) out.push(cur);
  return out;
};

const length = (pts: Pt[]) => { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; };

/** Douglas-Peucker, iterative (no recursion limit on long lines). */
const simplify = (pts: Pt[], tol: number): Pt[] => {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = 1; keep[pts.length - 1] = 1;
  const stack: [number, number][] = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, z] = stack.pop()!;
    const [ax, ay] = pts[a], [zx, zy] = pts[z];
    const dx = zx - ax, dy = zy - ay, den = Math.hypot(dx, dy);
    let best = -1, bi = -1;
    for (let i = a + 1; i < z; i++) {
      const d = den === 0 ? Math.hypot(pts[i][0] - ax, pts[i][1] - ay) : Math.abs(dy * pts[i][0] - dx * pts[i][1] + zx * ay - zy * ax) / den;
      if (d > best) { best = d; bi = i; }
    }
    if (best > tol && bi > 0) { keep[bi] = 1; stack.push([a, bi], [bi, z]); }
  }
  return pts.filter((_, i) => keep[i]);
};

const toPath = (pts: Pt[]) => {
  let s = '';
  let px = NaN, py = NaN;
  for (const [x, y] of pts) {
    const rx = Math.round(x), ry = Math.round(y);
    if (rx === px && ry === py) continue;
    s += (s ? 'L' : 'M') + rx + ' ' + ry;
    px = rx; py = ry;
  }
  return s;
};

/* -------------------------------------- Overpass -------------------------------------- */
interface Geo {lat: number; lon: number}
interface OsmEl {type: string; id?: number; tags?: Record<string, string>; geometry?: Geo[]; members?: {type: string; role: string; geometry?: Geo[]}[]}

/** Light query: only the highway classes we keep, plus water. No residential. */
const queryFor = (south: number, west: number, north: number, east: number) => {
  const bb = `${south.toFixed(5)},${west.toFixed(5)},${north.toFixed(5)},${east.toFixed(5)}`;
  return `[out:json][timeout:90];
(
  way["highway"~"^(motorway|trunk|primary|secondary|tertiary)(_link)?$"](${bb});
  way["natural"~"^(coastline|water)$"](${bb});
  way["waterway"~"^(river|canal|riverbank)$"](${bb});
  relation["natural"="water"](${bb});
);
out geom;`;
};

const cacheFile = (label: string) => `${CACHE_DIR}/${label}.json`;
const readCache = (label: string): OsmEl[] | null => {
  const f = cacheFile(label);
  if (!existsSync(f)) return null;
  try {
    const els = JSON.parse(readFileSync(f, 'utf8')) as OsmEl[];
    console.log(`  [${label}] using cached raw response (${f})`);
    return els;
  } catch { return null; }
};
const writeCache = (label: string, els: OsmEl[]) => {
  try {
    mkdirSync(dirname(cacheFile(label)), {recursive: true});
    writeFileSync(cacheFile(label), JSON.stringify(els));
  } catch (e) { console.warn(`  [${label}] could not write cache: ${(e as Error).message}`); }
};

/** One cycle = try every mirror once. Between cycles, back off 30s / 90s / 240s. Cache a good raw response by label
 *  (city id) so a retried job, or a later step in the same job, does not have to hit Overpass again. */
const fetchOverpass = async (query: string, label: string): Promise<OsmEl[]> => {
  const cached = readCache(label);
  if (cached) return cached;
  let lastErr = '';
  for (let cycle = 0; cycle <= BACKOFFS_MS.length; cycle++) {
    for (const mirror of MIRRORS) {
      try {
        const res = await fetch(mirror, {
          method: 'POST',
          headers: {'User-Agent': USER_AGENT, 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json'},
          body: 'data=' + encodeURIComponent(query),
          signal: AbortSignal.timeout(100_000),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        if (text.trimStart().startsWith('<')) throw new Error('XML/HTML error body: ' + text.slice(0, 160).replace(/\s+/g, ' '));
        const json = JSON.parse(text) as {elements?: OsmEl[]; remark?: string};
        if (json.remark && /error|timed out|out of memory/i.test(json.remark)) throw new Error('remark: ' + json.remark);
        if (!json.elements) throw new Error('no elements');
        writeCache(label, json.elements);
        return json.elements;
      } catch (e) {
        lastErr = `${new URL(mirror).host}: ${(e as Error).message}`;
        console.warn(`  [${label}] ${lastErr}`);
      }
    }
    if (cycle < BACKOFFS_MS.length) {
      console.warn(`  [${label}] all mirrors failed this cycle, backing off ${BACKOFFS_MS[cycle] / 1000}s`);
      await sleep(BACKOFFS_MS[cycle]);
    }
  }
  throw new Error(`all mirrors failed after ${BACKOFFS_MS.length + 1} cycles (${lastErr})`);
};

/* -------------------------------------- build -------------------------------------- */
const classOf = (el: OsmEl): Cls | null => {
  const t = el.tags ?? {};
  if (el.type === 'relation') return t.natural === 'water' ? 'water' : null;
  if (t.highway) {
    const h = t.highway.replace(/_link$/, '');
    return (['motorway', 'trunk', 'primary', 'secondary', 'tertiary'] as string[]).includes(h) ? (h as Cls) : null;
  }
  if (t.natural === 'coastline' || t.natural === 'water' || t.waterway) return 'water';
  return null;
};

type Raw = Record<Cls, Pt[][]>;
/** One clipped line with a stable key (source + OSM element id + piece index), so tiles / regional extracts can be
 *  merged without duplicating a way that is wholly inside more than one source. */
interface Entry {k: string; c: Cls; p: Pt[]}

const entriesOf = (els: OsmEl[], pr: (lat: number, lon: number) => Pt, box: Box, keyPrefix = ''): Entry[] => {
  const out: Entry[] = [];
  const add = (key: string, cls: Cls, g: Geo[]) => {
    if (g.length < 2) return;
    clipLine(g.map((p) => pr(p.lat, p.lon)), box).forEach((piece, i) => out.push({k: `${keyPrefix}${key}#${i}`, c: cls, p: piece}));
  };
  for (const el of els) {
    const cls = classOf(el);
    if (!cls) continue;
    const base = `${el.type[0]}${el.id ?? ''}`;
    if (el.type === 'way' && el.geometry) add(base, cls, el.geometry);
    else if (el.type === 'relation' && el.members) el.members.forEach((m, mi) => { if (m.type === 'way' && m.role === 'outer' && m.geometry) add(`${base}m${mi}`, 'water', m.geometry); });
  }
  return out;
};

const toRaw = (entries: Iterable<Entry>): Raw => {
  const raw = Object.fromEntries(CLASSES.map((c) => [c, [] as Pt[][]])) as Raw;
  for (const e of entries) raw[e.c].push(e.p);
  return raw;
};

/** scale: tolerance / min-length multiplier for secondary + tertiary (the bulk of the data); mainScale: the same
 *  for motorway / trunk / primary / water, used only as a last resort. dropTer / dropSec drop that fraction of the
 *  shortest tertiary / secondary lines (tried before coarsening the main roads). Tertiary is always its own class. */
const render = (raw: Raw, scale: number, mainScale: number, dropSec: number, dropTer: number) => {
  const classes = {} as Record<Cls, string[]>;
  for (const c of CLASSES) {
    const [tol, minLen] = BASE[c];
    const minor = c === 'secondary' || c === 'tertiary';
    const t = minor ? tol * scale : tol * mainScale;
    const m = minor ? minLen * scale : minLen * mainScale;
    let lines = raw[c]
      .map((p) => simplify(p, t))
      .map((p) => ({p, len: length(p)}))
      .filter((x) => x.len >= m && x.p.length >= 2)
      .sort((a, b) => b.len - a.len);
    if (c === 'tertiary' && dropTer > 0) lines = lines.slice(0, Math.floor(lines.length * (1 - dropTer)));
    if (c === 'secondary' && dropSec > 0) lines = lines.slice(0, Math.floor(lines.length * (1 - dropSec)));
    classes[c] = lines.map((x) => toPath(x.p)).filter((s) => s.includes('L'));
  }
  return classes;
};

const half = (BOX_KM * 1000) / 2;
const boxOf = (): Box => ({x0: -half, y0: -half, x1: half, y1: half});
const coordsOf = (name: string) => METRO_COORDS[name as keyof typeof METRO_COORDS];
type Row = {id: string; counts: Record<Cls, number>; bytes: number; source: string; note: string};

/** Simplify to the size budget and write src/video3/streets/<id>.json. */
const finishCity = (name: string, raw: Raw, source = 'overpass'): Row => {
  const id = slug(name);
  const box = boxOf();
  let scale = 1, mainScale = 1, dropSec = 0, dropTer = 0, note = '';
  let out = {bbox: {minX: box.x0, minY: box.y0, maxX: box.x1, maxY: box.y1, width: 2 * half, height: 2 * half}, classes: render(raw, scale, mainScale, dropSec, dropTer), centre: {x: 0, y: 0}};
  let json = JSON.stringify(out);
  for (let i = 0; i < 30 && json.length > MAX_BYTES; i++) {
    if (i < 8) scale *= 1.35; // 1. coarsen secondary / tertiary
    else if (i < 16) dropTer = Math.min(0.7, dropTer + 0.09); // 2. drop its shortest lines
    else if (i < 22) dropSec = Math.min(0.55, dropSec + 0.09); // 3. drop secondary's shortest lines
    else mainScale *= 1.3; // 4. last resort: coarsen motorway / trunk / primary / water too
    out = {...out, classes: render(raw, scale, mainScale, dropSec, dropTer)};
    json = JSON.stringify(out);
    note = `minor tol x${scale.toFixed(1)}${dropTer ? `, tertiary -${Math.round(dropTer * 100)}%` : ''}${dropSec ? `, secondary -${Math.round(dropSec * 100)}%` : ''}${mainScale > 1 ? `, main x${mainScale.toFixed(1)}` : ''}`;
  }
  if (json.length > MAX_BYTES) note += ' OVER BUDGET';
  mkdirSync('src/video3/streets', {recursive: true});
  const file = `src/video3/streets/${id}.json`;
  writeFileSync(file, json + '\n');
  const counts = Object.fromEntries(CLASSES.map((c) => [c, out.classes[c].length])) as Record<Cls, number>;
  return {id, counts, bytes: statSync(file).size, source, note};
};

const buildCity = async (name: string): Promise<Row> => {
  const {lat, lon} = coordsOf(name);
  const dLat = half / M_PER_DEG_LAT;
  const dLon = half / (Math.cos((lat * Math.PI) / 180) * M_PER_DEG_LON_EQ);
  const els = await fetchOverpass(queryFor(lat - dLat, lon - dLon, lat + dLat, lon + dLon), slug(name));
  const raw = toRaw(entriesOf(els, project(lat, lon), boxOf()));
  els.length = 0;
  return finishCity(name, raw);
};

/** "west,south,east,north" for `osmium extract --bbox`. */
const bboxString = (name: string) => {
  const {lat, lon} = coordsOf(name);
  const dLat = half / M_PER_DEG_LAT;
  const dLon = half / (Math.cos((lat * Math.PI) / 180) * M_PER_DEG_LON_EQ);
  return `${(lon - dLon).toFixed(5)},${(lat - dLat).toFixed(5)},${(lon + dLon).toFixed(5)},${(lat + dLat).toFixed(5)}`;
};

/* --------------------------- Geofabrik fallback (geojson from osmium) --------------------------- */
interface GeoJsonFeature {type: 'Feature'; properties?: Record<string, unknown>; geometry?: {type: string; coordinates: unknown};}
interface GeoJsonFC {type: 'FeatureCollection'; features: GeoJsonFeature[]}

const classOfTags = (tags: Record<string, unknown>): Cls | null => {
  const highway = typeof tags.highway === 'string' ? tags.highway.replace(/_link$/, '') : '';
  if ((['motorway', 'trunk', 'primary', 'secondary', 'tertiary'] as string[]).includes(highway)) return highway as Cls;
  if (tags.natural === 'coastline' || tags.natural === 'water' || tags.waterway) return 'water';
  return null;
};

/** LineString / MultiLineString -> lines; Polygon / MultiPolygon (closed water areas) -> their outer ring as a line. */
const linesOfGeometry = (geom: {type: string; coordinates: unknown}): Geo[][] => {
  const ring = (coords: unknown): Geo[] => (coords as [number, number][]).map(([lon, lat]) => ({lat, lon}));
  if (geom.type === 'LineString') return [ring(geom.coordinates)];
  if (geom.type === 'MultiLineString') return (geom.coordinates as unknown[]).map((l) => ring(l));
  if (geom.type === 'Polygon') return [ring((geom.coordinates as unknown[])[0])];
  if (geom.type === 'MultiPolygon') return (geom.coordinates as unknown[]).map((poly) => ring((poly as unknown[])[0]));
  return [];
};

/** Reads one or more `osmium export -f geojson` files (already filtered to our highway classes + water by
 *  `osmium tags-filter`) and turns them into Entry[] through the same clip as the Overpass path. Keyed by
 *  file index + feature index (not OSM id alone): a way that straddles a Geofabrik region boundary can appear,
 *  clipped differently, in more than one region file, and an id-only key would silently drop one of the pieces. */
const entriesFromGeojsonFiles = (files: string[], pr: (lat: number, lon: number) => Pt, box: Box): Entry[] => {
  const out: Entry[] = [];
  files.forEach((file, fi) => {
    const fc = JSON.parse(readFileSync(file, 'utf8')) as GeoJsonFC;
    fc.features.forEach((f, idx) => {
      if (!f.geometry) return;
      const tags = (f.properties ?? {}) as Record<string, unknown>;
      const cls = classOfTags(tags);
      if (!cls) return;
      const id = (tags['@id'] as string | number | undefined) ?? idx;
      for (const line of linesOfGeometry(f.geometry)) {
        if (line.length < 2) continue;
        clipLine(line.map((p) => pr(p.lat, p.lon)), box).forEach((piece, pi) => out.push({k: `f${fi}-${id}#${pi}`, c: cls, p: piece}));
      }
    });
  });
  return out;
};

const buildFromGeojson = (name: string, files: string[]): Row => {
  const {lat, lon} = coordsOf(name);
  const raw = toRaw(entriesFromGeojsonFiles(files, project(lat, lon), boxOf()));
  return finishCity(name, raw, 'geofabrik');
};

/** Tile k of the city's box: 4 columns x 2 rows, k = row * 4 + col (row 0 = south). Whole ways are kept (clipped to
 *  the full box), so ways crossing tiles repeat and are de-duplicated on merge. Kept for a city whose single-shot
 *  `city` query still times out even with the light classes; the current workflow does not use this path. */
const TILE_DIR = process.env.TILE_DIR || 'tiles';
const TILE_COLS = 4, TILE_ROWS = 2, TILES = TILE_COLS * TILE_ROWS;
const buildTile = async (name: string, k: number) => {
  const {lat, lon} = coordsOf(name);
  const dLat = half / M_PER_DEG_LAT;
  const dLon = half / (Math.cos((lat * Math.PI) / 180) * M_PER_DEG_LON_EQ);
  const col = k % TILE_COLS, row = Math.floor(k / TILE_COLS);
  const s = lat - dLat + (row * 2 * dLat) / TILE_ROWS, n = lat - dLat + ((row + 1) * 2 * dLat) / TILE_ROWS;
  const w = lon - dLon + (col * 2 * dLon) / TILE_COLS, e = lon - dLon + ((col + 1) * 2 * dLon) / TILE_COLS;
  const els = await fetchOverpass(queryFor(s, w, n, e), `${slug(name)}-${k}`);
  const entries = entriesOf(els, project(lat, lon), boxOf()).map((x) => ({k: x.k, c: x.c, p: simplify(x.p, 1).map(([a, b]) => [Math.round(a * 10) / 10, Math.round(b * 10) / 10] as Pt)}));
  mkdirSync(TILE_DIR, {recursive: true});
  const file = `${TILE_DIR}/${slug(name)}-${k}.json`;
  writeFileSync(file, JSON.stringify(entries));
  console.log(`${file}: ${entries.length} lines, ${(statSync(file).size / 1024).toFixed(0)} KB`);
};

const isGood = (name: string) => {
  const file = `src/video3/streets/${slug(name)}.json`;
  return existsSync(file) && statSync(file).size <= MAX_BYTES;
};

const printTable = (rows: string[]) => {
  const header = ['city'.padEnd(14), ...CLASSES.map((c) => c.slice(0, 11).padStart(11)), 'size KB'.padStart(8), ' source  ', ' note'].join(' ');
  const table = [header, '-'.repeat(header.length), ...rows].join('\n');
  console.log('\n' + table);
  writeFileSync('streets-table.txt', table + '\n');
};
const rowText = (r: Row) => [r.id.padEnd(14), ...CLASSES.map((c) => String(r.counts[c]).padStart(11)), (r.bytes / 1024).toFixed(1).padStart(8), r.source.padEnd(9), '  ' + r.note].join(' ');
const allNames = () => Object.keys(METRO_COORDS) as string[];

/** Pulls `--only=a,b,c` out of argv; the rest are positional args as before. */
const parseOnly = (argv: string[]) => {
  const only: string[] = [];
  const rest: string[] = [];
  for (const a of argv) {
    const m = /^--only=(.+)$/.exec(a);
    if (m) only.push(...m[1].split(',').map((s) => s.trim()).filter(Boolean));
    else rest.push(a);
  }
  return {only, rest};
};

const main = async () => {
  const mode = ['plan', 'tile', 'merge', 'city', 'bbox', 'regions', 'from-geojson'].includes(process.argv[2]) ? process.argv[2] : 'full';
  const rawArgs = process.argv.slice(mode === 'full' ? 2 : 3);
  const {only, rest} = parseOnly(rawArgs);
  const args = [...rest, ...only];

  if (mode === 'plan') {
    const force = process.env.FORCE === '1';
    const include: string[] = [];
    for (const n of allNames()) {
      const id = slug(n);
      const listed = args.includes(id);
      if (args.length && !listed) continue;
      if (force || listed || !isGood(n)) include.push(id);
    }
    const matrix = JSON.stringify({include: include.map((city) => ({city}))});
    console.log(`plan: ${include.length} city jobs: ${include.join(', ')}`);
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `matrix=${matrix}\nany=${include.length > 0}\n`);
    return;
  }

  if (mode === 'bbox') {
    const name = allNames().find((n) => slug(n) === process.argv[3]);
    if (!name) throw new Error('usage: bbox <cityId>');
    console.log(bboxString(name));
    return;
  }

  if (mode === 'regions') {
    const id = process.argv[3];
    const regions = GEOFABRIK_REGIONS[id];
    if (!regions) throw new Error('usage: regions <cityId>');
    for (const r of regions) console.log(geofabrikUrl(r));
    return;
  }

  if (mode === 'city') {
    const name = allNames().find((n) => slug(n) === process.argv[3]);
    if (!name) throw new Error('usage: city <cityId>');
    try {
      const row = await buildCity(name);
      console.log(rowText(row));
    } catch (e) {
      console.error(`[${slug(name)}] Overpass exhausted: ${(e as Error).message}`);
      process.exit(3); // signal the workflow to try the Geofabrik fallback
    }
    return;
  }

  if (mode === 'from-geojson') {
    const name = allNames().find((n) => slug(n) === process.argv[3]);
    const files = process.argv.slice(4);
    if (!name || !files.length) throw new Error('usage: from-geojson <cityId> <file...>');
    const row = buildFromGeojson(name, files);
    console.log(rowText(row));
    return;
  }

  if (mode === 'tile') {
    const name = allNames().find((n) => slug(n) === args[0]);
    if (!name || !Number.isInteger(Number(args[1])) && Number(args[1]) >= 0 && Number(args[1]) < TILES) throw new Error('usage: tile <cityId> <0..7>');
    await buildTile(name, Number(args[1]));
    return;
  }

  if (mode === 'merge') {
    const files = existsSync(TILE_DIR) ? readdirSync(TILE_DIR) : [];
    const rows: string[] = [];
    const failed: string[] = [];
    for (const n of allNames()) {
      const id = slug(n);
      const all = Array.from({length: TILES}, (_, k) => k);
      const have = all.filter((k) => files.includes(`${id}-${k}.json`));
      if (!have.length) continue; // not part of this run
      if (have.length < TILES) { failed.push(n); rows.push(`${id.padEnd(14)} FAILED: tiles missing ${all.filter((k) => !have.includes(k)).join(',')} (the tile job failed)`); continue; }
      const merged = new Map<string, Entry>();
      for (const k of have) for (const e of JSON.parse(readFileSync(`${TILE_DIR}/${id}-${k}.json`, 'utf8')) as Entry[]) merged.set(e.k, e);
      const r = finishCity(n, toRaw(merged.values()));
      r.note = `${merged.size} lines from ${TILES} tiles; ${r.note}`.trim();
      rows.push(rowText(r));
    }
    printTable(rows);
    if (failed.length) { console.error(`\nFailed: ${failed.join(', ')}`); process.exit(1); }
    return;
  }

  // full: everything in one process (local use)
  const wanted = args;
  const names = allNames().filter((n) => !wanted.length || wanted.includes(slug(n)));
  const rows: string[] = [];
  const failed: string[] = [];
  for (let i = 0; i < names.length; i++) {
    const name = names[i];
    console.log(`\n== ${name} (${i + 1}/${names.length})`);
    try {
      if (process.env.FORCE !== '1' && isGood(name)) { console.log('kept (already built)'); continue; }
      rows.push(rowText(await buildCity(name)));
      console.log(rows[rows.length - 1]);
    } catch (e) {
      failed.push(name);
      rows.push(`${slug(name).padEnd(14)} FAILED: ${(e as Error).message}`);
      console.error(rows[rows.length - 1]);
    }
    if (i < names.length - 1) await sleep(PAUSE_MS);
  }
  printTable(rows);
  if (failed.length) { console.error(`\nFailed: ${failed.join(', ')}`); process.exit(1); }
};

main().catch((e) => { console.error(e); process.exit(1); });
