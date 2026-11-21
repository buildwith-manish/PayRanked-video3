/**
 * C2a report: for each of the ten city scenes, where the street-map zoom starts and where it goes dim, in seconds from the start of
 * the part (design frames / 30), computed from cue() exactly as the scenes do. Throws (exit 1) if a cue word is missing from its clip.
 * Run:  npx tsx scripts/c2a_map_timecodes.ts   ->   docs/progress/C2a-timecodes.txt
 */
import fs from 'node:fs';
import {byName} from '../src/video3/data';
import {clipPartOf, cueFrame, cueSource, localEnd, localStart} from '../src/video3/layout3';
import {MAP_DIM_AFTER, MAP_ZOOM_DUR, mapDimAt} from '../src/video3/map/CityMapLayer';
import {MOTION} from '../src/video3/system3';

const FPS = 30;
const tc = (frames: number) => {
  const s = frames / FPS;
  const m = Math.floor(s / 60);
  return `${m}:${(s - m * 60).toFixed(2).padStart(5, '0')}`;
};

// [city, scene clip (where the name is spoken), last clip of the scene, cue word, extra frames after the word]
const rows: Array<[string, string, string, string, number]> = [
  ['Chicago', 'v3_06', 'v3_07', 'chicago', 0],
  ['Philadelphia', 'v3_08', 'v3_08', 'philadelphia', 0],
  ['Houston', 'v3_09', 'v3_09', 'houston', 0],
  ['Washington', 'v3_10', 'v3_10', 'washington', 0],
  ['New York', 'v3_11', 'v3_11', 'york', 0],
  ['Dallas', 'v3_19', 'v3_19', 'dallas', 0],
  ['Atlanta', 'v3_20', 'v3_20', 'atlanta', 0],
  ['Phoenix', 'v3_24', 'v3_24', 'phoenix', 0],
  ['Los Angeles', 'v3_25', 'v3_25', 'two', MOTION.slamFrames], // the scene cues "Los Angeles" as the slam word + slamFrames
  ['Miami', 'v3_26', 'v3_26', 'miami', 0],
];

const lines: string[] = [];
lines.push('C2a street-map timecodes (seconds from the start of the part; design clock 30 fps)');
lines.push(`zoom length ${MAP_ZOOM_DUR} frames = ${(MAP_ZOOM_DUR / FPS).toFixed(2)} s; dim cut ${MAP_DIM_AFTER} frames = ${(MAP_DIM_AFTER / FPS).toFixed(2)} s after the zoom starts`);
lines.push('');
for (const [name, a, b, word, extra] of rows) {
  byName[name as keyof typeof byName]; // throws if the name is not in data.ts
  const zoomAt = cueFrame(a, word) + extra; // scene timeline (design frames from the scene start)
  const sceneFrames = localEnd(b) - localStart(a);
  const dimAt = mapDimAt(zoomAt);
  const base = localStart(a);
  const src = cueSource(a, word);
  lines.push(
    `${name.padEnd(12)} part ${clipPartOf(a)}  clip ${a}  word "${word}" (${src})  zoom ${tc(base + zoomAt)}  dim ${tc(base + dimAt)}  zoom ends ${tc(base + zoomAt + MAP_ZOOM_DUR)}  scene ${tc(base)} to ${tc(base + sceneFrames)}${dimAt >= sceneFrames ? '  ** DIM NEVER REACHED **' : ''}${src === 'chars' ? '  ** cue is a position estimate, check by ear **' : ''}`,
  );
}
fs.mkdirSync('docs/progress', {recursive: true});
fs.writeFileSync('docs/progress/C2a-timecodes.txt', lines.join('\n') + '\n');
console.log(lines.join('\n'));
