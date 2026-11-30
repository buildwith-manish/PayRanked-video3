/**
 * City-map frame map: for each of the ten city scenes, the street-map zoom and dim moments on every timeline that
 * matters, computed from cue() exactly as the scenes compute them (not the C2a report's mapDimAt, which predates the
 * per-scene dimAt overrides). Prints JSON: per city, the scene clip, the zoom/dim design frames (scene timeline) and
 * the absolute V3-Full render frame of each test point (intro 210 + part offset + clip offset + scene frame).
 * Run:  npx tsx scripts/citymap_frames.ts
 */
import {clipPartOf, cueFrame, localEnd, localStart, partStartFrame} from '../src/video3/layout3';
import {cityZoomAt, MAP_ZOOM_DUR, mapDimAt} from '../src/video3/map/CityMapLayer';
import {MOTION} from '../src/video3/system3';
import {INTRO_FRAMES, V3_FULL_FRAMES} from '../src/video3/Full3';
import {toReal} from '../src/clock';

interface Row {
  city: string; clip: string; part: number; slug: string;
  zoomAt: number; zoomEnd: number; dimAt: number; dimEnd: number;
  sceneFrames: number; lastClip: string;
  /** absolute V3-Full render frames of the test points */
  z0: number; z25: number; z50: number; z75: number; z100: number;
  dimM1: number; dimP1: number; dimS1: number;
}

// [city, first clip of the scene, last clip of the scene, zoom cue word, dim uses 'short' or mapDimAt]
type DimKind = 'short' | 'mapDimAt';
const ROWS: Array<[string, string, string, string, DimKind]> = [
  ['Chicago', 'v3_06', 'v3_07', 'chicago', 'mapDimAt'],
  ['Philadelphia', 'v3_08', 'v3_08', 'philadelphia', 'short'],
  ['Houston', 'v3_09', 'v3_09', 'houston', 'short'],
  ['Washington', 'v3_10', 'v3_10', 'washington', 'short'],
  ['New York', 'v3_11', 'v3_11', 'york', 'short'],
  ['Dallas', 'v3_19', 'v3_19', 'dallas', 'short'],
  ['Atlanta', 'v3_20', 'v3_20', 'atlanta', 'short'],
  ['Phoenix', 'v3_24', 'v3_24', 'phoenix', 'short'],
  ['Los Angeles', 'v3_25', 'v3_25', 'two', 'short'], // b.name = cue('two') + slamFrames(14) + 8, see LosAngeles.tsx
  ['Miami', 'v3_26', 'v3_26', 'miami', 'short'],
];

const out: Row[] = ROWS.map(([city, clip, last, word, dimKind]) => {
  const part = clipPartOf(clip).n;
  const wordAt = cueFrame(clip, word);
  // Chicago: zoomAt = the cue itself (its own long lead-in); Los Angeles: cue + slamFrames + 8; others: cityZoomAt.
  const zoomAt = city === 'Chicago' ? wordAt : city === 'Los Angeles' ? wordAt + MOTION.slamFrames + 8 : cityZoomAt(wordAt);
  const dimAt = dimKind === 'mapDimAt' ? mapDimAt(zoomAt) : cueFrame(clip, 'short') - MOTION.enterFrames;
  const base = INTRO_FRAMES + toReal(partStartFrame(part)) + toReal(localStart(clip)); // render frame of scene frame 0
  const fr = (design: number) => base + toReal(design);
  return {
    city, clip, part, slug: city.toLowerCase().replace(/\s+/g, '-'),
    zoomAt: Math.round(zoomAt * 100) / 100, zoomEnd: Math.round((zoomAt + MAP_ZOOM_DUR) * 100) / 100,
    dimAt: Math.round(dimAt * 100) / 100, dimEnd: Math.round((dimAt + 18) * 100) / 100,
    sceneFrames: localEnd(last) - localStart(clip), lastClip: last,
    z0: fr(zoomAt), z25: fr(zoomAt + MAP_ZOOM_DUR * 0.25), z50: fr(zoomAt + MAP_ZOOM_DUR * 0.5),
    z75: fr(zoomAt + MAP_ZOOM_DUR * 0.75), z100: fr(zoomAt + MAP_ZOOM_DUR),
    dimM1: fr(dimAt - 1), dimP1: fr(dimAt + 1), dimS1: fr(dimAt + 30),
  };
});

console.log(JSON.stringify({v3FullFrames: V3_FULL_FRAMES, cities: out}, null, 2));
