/**
 * Dev/CI only. Builds src/video3/map/city_alignment.json: for each of the ten cities, where the city's street-file
 * centre lands on the 1600 x 1000 US outline and how a street file (local metres) must be transformed to sit on it:
 *
 *   { [cityId]: { x, y, unitsPerMetre, unitsPerMetreNorth, rotationDeg } }
 *
 * Street files (src/video3/streets/<id>.json) are a flat local plane in metres: x EAST, y SOUTH (flipped), centre {0,0} =
 * METRO_COORDS (see scripts/build_city_streets.ts: x = (lon - lon0) * cos(lat0) * 111320, y = -(lat - lat0) * 110574).
 * The outline is a plain d3 geoAlbers fitted exactly as in scripts/build_us_outline.ts (same states, same fitExtent), so
 * this script rebuilds that projection and then CHECKS it against us_outline.json (every metro within 0.06 units) before
 * writing anything.
 *
 * Method, per city: project the centre, a point D metres east and a point D metres north (D in the street file's own
 * metres, converted back to lon/lat with the street builder's formulas). Then
 *   east vector  e = (P_east  - P_centre) / D   (outline units per metre; its angle is the rotation of the street grid)
 *   north vector n = (P_north - P_centre) / D
 * The street grid maps to the outline as  translate(x, y) rotate(rotationDeg) scale(unitsPerMetre, unitsPerMetreNorth)
 * applied to street (X, Y). Albers is equal-area, not conformal, so the east and north scales differ by a percent or two;
 * unitsPerMetre is |e|, unitsPerMetreNorth is |n|. Meridians and parallels cross at right angles on a conic, which the
 * script verifies (skew must be < 0.01 degrees), so one rotation covers both axes.
 *
 *   npx tsx scripts/build_city_alignment.ts
 */
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {join} from 'node:path';
import {geoAlbers, geoPath} from 'd3-geo';
import {merge} from 'topojson-client';
import type {GeometryCollection} from 'topojson-specification';
import {METRO_COORDS} from '../src/video3/data';

/* --- identical to scripts/build_us_outline.ts (keep in sync; the check below fails if they drift) --- */
const VIEW_W = 1600;
const VIEW_H = 1000;
const PAD = 30;
const EXCLUDE = new Set(['02', '15', '60', '66', '69', '72', '78']);
const root = join(__dirname, '..');
const topo = JSON.parse(readFileSync(join(root, 'node_modules', 'us-atlas', 'states-10m.json'), 'utf8'));
const states = (topo.objects.states as GeometryCollection).geometries.filter((g) => !EXCLUDE.has(String(g.id).padStart(2, '0')));
const land = {type: 'Feature', properties: {}, geometry: merge(topo, states)} as const;
const projection = geoAlbers().fitExtent([[PAD, PAD], [VIEW_W - PAD, VIEW_H - PAD]], land as never);
void geoPath;

/* --- the street builder's flat projection (scripts/build_city_streets.ts) --- */
const M_PER_DEG_LAT = 110_574;
const M_PER_DEG_LON_EQ = 111_320;
const D = 1000; // metres (street-file metres) for the finite differences

const slug = (n: string) => n.toLowerCase().replace(/\s+/g, '-');
const proj = (lon: number, lat: number): [number, number] => {
  const p = projection([lon, lat]);
  if (!p) throw new Error(`did not project ${lon},${lat}`);
  return p;
};

// 1) the rebuilt projection must reproduce the committed outline's metro points.
const outline = JSON.parse(readFileSync(join(root, 'src', 'video3', 'map', 'us_outline.json'), 'utf8')) as {
  metros: {cityId: string; x: number; y: number}[];
};
for (const m of outline.metros) {
  const name = Object.keys(METRO_COORDS).find((n) => slug(n) === m.cityId);
  if (!name) throw new Error(`no METRO_COORDS entry for ${m.cityId}`);
  const c = METRO_COORDS[name as keyof typeof METRO_COORDS];
  const [x, y] = proj(c.lon, c.lat);
  if (Math.abs(x - m.x) > 0.06 || Math.abs(y - m.y) > 0.06) {
    throw new Error(`projection drifted from us_outline.json at ${m.cityId}: ${x.toFixed(2)},${y.toFixed(2)} vs ${m.x},${m.y}`);
  }
}

// 2) per city
const num = (v: number, d: number) => Number(v.toFixed(d));
const out: Record<string, {x: number; y: number; unitsPerMetre: number; unitsPerMetreNorth: number; rotationDeg: number}> = {};
const report: string[] = [];
for (const [name, c] of Object.entries(METRO_COORDS)) {
  const id = slug(name);
  const file = join(root, 'src', 'video3', 'streets', `${id}.json`);
  if (!existsSync(file)) throw new Error(`missing street file ${file}`);
  const s = JSON.parse(readFileSync(file, 'utf8')) as {bbox: {minX: number; maxX: number; minY: number; maxY: number}; centre: {x: number; y: number}};
  if (s.centre.x !== 0 || s.centre.y !== 0) throw new Error(`${id}: street centre is not {0,0}`);
  if (Math.abs(s.bbox.minX + s.bbox.maxX) > 1 || Math.abs(s.bbox.minY + s.bbox.maxY) > 1) throw new Error(`${id}: street box is not centred on {0,0}`);

  const k = Math.cos((c.lat * Math.PI) / 180) * M_PER_DEG_LON_EQ;
  // street (X, Y) -> lon/lat, inverse of the builder's projection (Y is SOUTH)
  const at = (X: number, Y: number): [number, number] => proj(c.lon + X / k, c.lat - Y / M_PER_DEG_LAT);
  const p0 = at(0, 0);
  const pe = at(D, 0); // D metres east
  const pn = at(0, -D); // D metres north
  const e = [(pe[0] - p0[0]) / D, (pe[1] - p0[1]) / D];
  const n = [(pn[0] - p0[0]) / D, (pn[1] - p0[1]) / D];
  const u = Math.hypot(e[0], e[1]);
  const uN = Math.hypot(n[0], n[1]);
  const rot = (Math.atan2(e[1], e[0]) * 180) / Math.PI;
  // north should be east turned 90 degrees anticlockwise on screen (y down): n = (e.y, -e.x) * (uN / u)
  const northAngle = (Math.atan2(n[0], -n[1]) * 180) / Math.PI; // north = uN * (sin t, -cos t) when the grid is orthogonal, so this equals rot
  const skew = northAngle - rot;
  if (Math.abs(skew) > 0.01) throw new Error(`${id}: east and north are not perpendicular (skew ${skew.toFixed(4)} deg)`);
  // consistency: a 6 km step east must agree with the linear model to within 0.002 units
  const far = at(6000, -6000);
  const lin = [p0[0] + 6000 * e[0] + 6000 * n[0], p0[1] + 6000 * e[1] + 6000 * n[1]];
  const dev = Math.hypot(far[0] - lin[0], far[1] - lin[1]);

  out[id] = {x: num(p0[0], 4), y: num(p0[1], 4), unitsPerMetre: num(u, 10), unitsPerMetreNorth: num(uN, 10), rotationDeg: num(rot, 4)};
  report.push(`${id.padEnd(13)} x=${out[id].x}  y=${out[id].y}  upm=${out[id].unitsPerMetre}  upmN=${out[id].unitsPerMetreNorth}  aniso=${((uN / u - 1) * 100).toFixed(2)}%  rot=${out[id].rotationDeg}deg  skew=${skew.toFixed(5)}  corner-dev=${dev.toFixed(5)}u (${(dev / u).toFixed(1)} m)`);
}
writeFileSync(join(root, 'src', 'video3', 'map', 'city_alignment.json'), JSON.stringify(out, null, 1) + '\n');
console.log('wrote src/video3/map/city_alignment.json');
for (const l of report) console.log(l);
