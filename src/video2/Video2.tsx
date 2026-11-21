import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {Background} from '../components/Background';
import {C} from '../theme';
import {toReal} from '../clock';
import {MasterAudio, SfxTrack} from '../audio/Sfx';
import {VIDEO2_CUES} from './sfx2';
import {cityPrefix, cue, d, group, section} from './layout';
import {cityBeats} from './beats';
import {SceneCamera, SceneCameraProps, sceneCameraOffset} from './camera';
import {useDesignFrame} from '../clock';
import {ROLE} from './system';
import {MapCamera} from './MetroMap';
import {ColdOpen, CityScene, Method, Outro, RentBreak, Takeaway, Twist} from './scenes';
import {CHAPTER_LIST, ChapterCard} from './ChapterCard';

const Seq: React.FC<{from: number; frames: number; name: string; children: React.ReactNode}> = ({from, frames, name, children}) => (
  <Sequence from={toReal(from)} durationInFrames={toReal(frames)} name={name}>
    {children}
  </Sequence>
);

/**
 * Camera for one countdown city. No whips between two cities (the persistent map camera carries that move); whips stay where
 * the countdown meets another act: into #10, out of #5 and into #4 (the rent break sits between them), and out of #1.
 * #2 builds into #1, and #1 arrives with an impact flash.
 */
const cityCam = (rank: number): Omit<SceneCameraProps, 'frames' | 'children'> => {
  // A kick on each new hero beat (the dollar figure, then the price level) keeps something moving every 2-4 s; each is a
  // small 2.5 % punch that settles, on the same cue frames the visuals and sounds use. #1 is held steadier instead: it has
  // the flash and the build, and the reveal needs room.
  const b = cityBeats(rank);
  const beats = [10, b.tPower, b.tDial].filter((t, i, a) => t >= 10 && a.indexOf(t) === i && (i === 0 || t - a[i - 1] >= 14));
  return {
    seed: rank,
    enter: rank === 1 ? 'flash' : rank === 10 || rank === 4 ? 'whip' : 'none',
    exit: rank === 2 ? 'build' : rank === 5 || rank === 1 ? 'whip' : 'none',
    flashColor: ROLE.buying,
    punchAts: rank === 1 ? [] : beats,
    drift: rank === 1 ? 0.5 : 1,
  };
};


/**
 * Lighting per scene: `mood` (0 cool .. 0.65 warm reveal .. 1 mint), how much grid shows, and where the single key light
 * sits (behind that scene's hero element). The values ease from the previous scene's over the first LOOK_BLEND frames.
 */
type Look = {mood: number; grid: number; x: number; y: number; brand: number};
const LOOK_BLEND = 36;
const lookFor = (name: string, rank?: number): Look => {
  if (rank) return {mood: 0.12 + ((10 - rank) / 9) * 0.5, grid: 1, x: 1130, y: 340, brand: 1};
  switch (name) {
    case 'coldOpen': return {mood: 0, grid: 0.35, x: 960, y: 500, brand: 0}; // two cards fill the frame: no watermark behind them;
    case 'method': return {mood: 0.02, grid: 1, x: 800, y: 690, brand: 1};
    case 'rentBreak': return {mood: 0.65, grid: 1, x: 860, y: 560, brand: 1};
    case 'twist': return {mood: 0.72, grid: 1, x: 960, y: 520, brand: 0}; // data-dense: no watermark behind the table
    case 'takeaway': return {mood: 0.9, grid: 0.5, x: 760, y: 560, brand: 0}; // data-dense: no watermark behind the % values
    default: return {mood: 1, grid: 0.3, x: 960, y: 430, brand: 1}; // outro
  }
};
const mixLook = (a: Look, b: Look, t: number): Look => ({
  mood: a.mood + (b.mood - a.mood) * t,
  grid: a.grid + (b.grid - a.grid) * t,
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  brand: a.brand + (b.brand - a.brand) * t,
});

/**
 * Video 2. Every sequence is placed by the recorded voiceover (src/audio/vo-layout.json), so picture and voice cannot drift.
 * One persistent Background keeps the whole video in the same "place".
 */
export const Video2: React.FC = () => {
  const intro = section('intro');
  type Cam = Omit<SceneCameraProps, 'frames' | 'children'>;
  const coldG = group('s01_');
  const twistG = group('s04_');
  const parts: {name: string; g: ReturnType<typeof group>; node: React.ReactNode; cam: Cam; rank?: number}[] = [
    {name: 'coldOpen', g: coldG, node: <ColdOpen />, cam: {seed: 0, enter: 'none', exit: 'whip', punchAts: [cue(coldG, ['gap', 'six'], coldG.rel[2], {from: 2})]}},
    {name: 'method', g: group('s02_'), node: <Method />, cam: {seed: 1}},
    ...Array.from({length: 10}, (_, i) => 10 - i).map((rank) => ({name: `city ${rank}`, g: group(cityPrefix(rank)), node: <CityScene rank={rank} />, cam: cityCam(rank), rank})),
    {name: 'rentBreak', g: group('s03_'), node: <RentBreak />, cam: {seed: 2, exit: 'build'}},
    {name: 'twist', g: twistG, node: <Twist />, cam: {seed: 3, enter: 'flash', flashColor: ROLE.wage, drift: 0.5, punchAts: [cue(twistG, 'houston', twistG.rel[1], {from: 1})]}},
    {name: 'takeaway', g: group('s05_'), node: <Takeaway />, cam: {seed: 4}},
    {name: 'outro', g: group('s06_'), node: <Outro />, cam: {seed: 5, exit: 'none'}},
  ];
  // Background and the countdown map sit outside every scene's own <Sequence>, so they can't read SceneCamera's offset
  // directly. Find whichever part is on screen at the current (global) design frame and replay the same pure camera math
  // for it, so the background drifts/whips with the foreground instead of staying static, and the map camera knows which
  // city it is on and how far into that scene it is.
  const globalFrame = useDesignFrame();
  let parallax: [number, number] = [0, 0];
  let mapXf = 'none'; // the scene camera's own drift/punch/whip, replayed on the map so the pin and the coin stack on it move together
  let look: Look = lookFor('coldOpen');
  let map: {rank: number; local: number; frames: number} | null = null;
  // During a chapter card no scene is on screen: hold the look of the scene that is coming (so the light does not jump back to the cold open).
  const chapterNext = ['method', 'city 10', 'twist', 'takeaway'];
  CHAPTER_LIST.forEach((c, i) => {
    const s = section(c.id);
    if (globalFrame >= d(s.start) && globalFrame < d(s.start + s.seconds)) {
      const nxt = parts.find((p) => p.name === chapterNext[i])!;
      look = lookFor(nxt.name.startsWith('city') ? 'city' : nxt.name, nxt.rank);
    }
  });
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    const local = globalFrame - p.g.from;
    if (local >= 0 && local < p.g.frames) {
      const here = lookFor(p.name.startsWith('city') ? 'city' : p.name, p.rank);
      const prev = i > 0 ? lookFor(parts[i - 1].name.startsWith('city') ? 'city' : parts[i - 1].name, parts[i - 1].rank) : here;
      const t = Math.min(1, local / LOOK_BLEND);
      look = mixLook(prev, here, t * t * (3 - 2 * t));
      const off = sceneCameraOffset(local, p.g.frames, p.cam.seed, p.cam.enter, p.cam.exit, p.cam.punchAts, p.cam.drift);
      parallax = [off.x, off.y];
      mapXf = `translate(${off.x}px, ${off.y}px) scale(${off.scale})`;
      if (p.rank) map = {rank: p.rank, local, frames: p.g.frames};
      break;
    }
  }

  return (
    <AbsoluteFill style={{backgroundColor: C.navy3}}>
      <MasterAudio />
      <SfxTrack cues={VIDEO2_CUES} offset={0} />
      <Background parallax={parallax} mood={look.mood} grid={look.grid} glowX={look.x} glowY={look.y} brand={look.brand} />
      {map && (
        <AbsoluteFill style={{transform: mapXf, transformOrigin: '50% 50%'}}>
          <MapCamera rank={map.rank} local={map.local} frames={map.frames} />
        </AbsoluteFill>
      )}
      {parts.map((p) => (
        <Seq key={p.name} from={p.g.from} frames={p.g.frames} name={p.name}>
          <SceneCamera frames={p.g.frames} {...p.cam}>{p.node}</SceneCamera>
        </Seq>
      ))}
      {CHAPTER_LIST.map((c) => {
        const s = section(c.id);
        return (
          <Seq key={c.id} from={d(s.start)} frames={d(s.seconds)} name={c.id}>
            <ChapterCard n={c.n} frames={d(s.seconds)} />
          </Seq>
        );
      })}
      <Seq from={d(intro.start)} frames={d(intro.seconds)} name="intro">
        <AbsoluteFill style={{backgroundColor: C.navy3}}>
          <OffthreadVideo src={staticFile('intro.mp4')} />
        </AbsoluteFill>
      </Seq>
    </AbsoluteFill>
  );
};
