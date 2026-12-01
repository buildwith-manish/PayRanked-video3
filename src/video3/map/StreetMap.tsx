/**
 * StreetMap: a country-to-city zoom. SVG only, a pure function of the frame (useDesignFrame = useCurrentFrame / K, so it
 * is sampled at 60 fps on the 30 fps design clock). No text inside the map: the credit is the separate StreetMapCredit.
 *
 * Coordinates. Everything is drawn in frame pixels (1920 x 1080). One camera group maps the OUTLINE plane (us_outline.json,
 * viewBox 1600 x 1000) to the frame:   screen = P + s * (w - cityXY)
 * where cityXY is the city's position on the outline (city_alignment.json) and P is where that point sits on screen. P glides
 * from its dock position to the centre of HERO_ZONE3 on the same eased curve as the log-scale zoom, so the city is pinned
 * and the country slides past it. The street layer sits inside the same group as translate(x y) rotate(deg) scale(u uN),
 * i.e. street metres -> outline units, so the two layers cannot drift apart.
 *
 * `from` = { x, y, scale }: where the country map starts. x, y = frame px of the CENTRE of the outline (800, 500);
 * scale = frame px per outline unit (DOCK_FROM is the top-right dock). Omit it to start with the whole country fitted to the
 * hero zone. When `from` is given the visible area is the hero zone plus DOCK3.
 *
 * Timeline (S2c; t = (f - at) / dur, dur default 66 design frames = 2.2 s; e = EASE3.camera(t); scale = exp(lerp(ln s0, ln s1, e))):
 *   t 0.25 to 0.55   country outline + land fill fade OUT (the coarse outline is gone before it gets big)
 *   t 0.30 to 0.50   the city layer's water and coastline fade IN (the real OSM coast takes over while the box is still small)
 *   t 0.50 to 1.00   roads trace in, staggered: motorway + trunk 0.50-0.70, primary 0.60-0.80, secondary 0.70-0.90, tertiary 0.80-1.00,
 *                    inside a soft radial reveal growing from the centre
 *   t 0.25 to 0.35   (B1) metro boundary fades IN (Census CBSA outline of the city's metro area, metro_boundaries.json, same outline
 *                    coordinates, drawn in the SAME camera group as the country layer): a fine 1.5 px line, a blurred glow copy and a very
 *                    faint fill. It holds, then fades OUT over t 0.60 to 0.75 as the roads take over. Optional `metroLabel` tag while visible.
 *   whole zoom       (S2d) the city marker never hides: a small gap-coloured ring + white dot at the pinned city (screen space), growing on
 *                    the camera ease to the size the gap ring arrives at (ringR x RING.pulseFrom), then it slams down into the pulsing ring.
 *   edges (S2d)      divided highways draw as two carriageways, so near an edge fade they read as two bright lines. The glow copies use a
 *                    tighter screen mask (GLOW_INSET) and a wider box feather (GLOW_FEATHER_K), and motorway + trunk lines get a wider box
 *                    feather still (MAJOR_FEATHER_K), so the glow is gone and the pair dims early and gently before the edge.
 *   after the zoom   breathing glow, a scale drift of at most DRIFT3.maxScale, the gap ring (pulses once on arrival).
 * Edges. Nothing is hard-clipped: the whole map sits under a feathered screen mask (soft vignette on all four sides of the hero
 * zone) and the street layer has its own feathered mask on the data box, so roads dissolve instead of stopping.
 * Tiers (brightness / tint / glow): motorway and trunk brightest with a thin glow, primary 70 %, secondary 45 % in a cooler tint,
 * tertiary 20 %; minor classes get a tighter glow layer (primary) or none (secondary, tertiary).
 * `dim`: for use behind scene content: overall opacity DIM.opacity, no glow layers, motorway and trunk lowered.
 *
 * Why a radial reveal and not stroke-dashoffset: with vector-effect: non-scaling-stroke the dash lengths are measured in
 * screen px while the paths are in metres, so a per-path dash trace would depend on the zoom. The radial reveal is exact.
 */
import React, {useId, useMemo} from 'react';
import {fx} from '../fx';
import {useRasterWait} from './rasterWait';
import {softMaskUrl, type SoftRect} from './softMask';
import {DESIGN_FPS, useDesignFrame} from '../../clock';
import {C} from '../../theme';
import {DOCK3, DRIFT3, EASE3, FONT3, FOOTER_STRIP3, HERO_ZONE3, MOTION3, ROLE3, STREETMAP_DIM3, TYPE3, cardStyle3} from '../system3';
import outline from './us_outline.json';
import metroBoundaries from './metro_boundaries.json';
import alignment from './city_alignment.json';
import atlanta from '../streets/atlanta.json';
import chicago from '../streets/chicago.json';
import dallas from '../streets/dallas.json';
import houston from '../streets/houston.json';
import losAngeles from '../streets/los-angeles.json';
import miami from '../streets/miami.json';
import newYork from '../streets/new-york.json';
import philadelphia from '../streets/philadelphia.json';
import phoenix from '../streets/phoenix.json';
import washington from '../streets/washington.json';

export type StreetCityId =
  | 'houston' | 'atlanta' | 'philadelphia' | 'dallas' | 'phoenix'
  | 'chicago' | 'washington' | 'new-york' | 'los-angeles' | 'miami';

type LineClass = 'water' | 'tertiary' | 'secondary' | 'primary' | 'trunk' | 'motorway';
interface StreetFile {bbox: {width: number; height: number}; classes: Record<LineClass, string[]>; centre: {x: number; y: number}}
interface Align {x: number; y: number; unitsPerMetre: number; unitsPerMetreNorth: number; rotationDeg: number}

const STREETS = {
  atlanta, chicago, dallas, houston, 'los-angeles': losAngeles, miami, 'new-york': newYork, philadelphia, phoenix, washington,
} as unknown as Record<StreetCityId, StreetFile>;
const ALIGN = alignment as unknown as Record<StreetCityId, Align>;
interface MetroShape {path: string; bbox: {minX: number; minY: number; maxX: number; maxY: number}; areaKm2: number}
const METROS = metroBoundaries as unknown as Record<StreetCityId, MetroShape>;
const OUTLINE_METROS = outline.metros as {cityId: string; x: number; y: number}[];

const [, , VB_W, VB_H] = outline.viewBox.split(' ').map(Number);
const FRAME_W = 1920;
const FRAME_H = 1080;

/* ---- tuning (px are frame px; nothing here is a data figure) ---- */
const COUNTRY_OUT = {from: 0.25, to: 0.55} as const; // share of the zoom: outline + land fill fade out
const CITY_IN = {from: 0.3, to: 0.5} as const;       // share of the zoom: water + coast fade in
const TRACE = {from: 0.5, to: 1, core: 0.15, feather: 0.25} as const; // radial reveal of the roads
const COVER_MARGIN = 0.1;                            // extra cover on top of the drift, so the feathered box edge stays off screen
const BOX_FEATHER = 0.05;                            // street-box edge feather, share of the box width
const SCREEN_FEATHER = 96;                           // px, soft vignette band around the hero zone (and the dock)
const BLUR_MAJOR = 9;                                // px, glow of motorway + trunk
const BLUR_MINOR = 4;                                // px, tighter glow of primary
const METRO_IN = {from: 0.25, to: 0.35} as const;    // share of the zoom: metro boundary fades in
const METRO_OUT = {from: 0.6, to: 0.75} as const;    // share of the zoom: it fades out as the street layer takes over
const METRO = {lineW: 1.5, lineOp: 0.9, glowW: 6, glowOp: 0.55, fillOp: 0.05} as const; // px (non-scaling) / opacity; line is C.text like the roads
const METRO_LABEL = {inset: 48, padX: 28, padY: 14} as const; // px: tag sits this far inside the hero zone's bottom-left corner
const GLOW_INSET = 80;                               // px, extra inset of the hero-zone mask for the glow copies (glow ends before the lines do)
const GLOW_FEATHER_K = 2.5;                          // glow copies: street-box feather x this
const MAJOR_FEATHER_K = 2.5;                         // motorway + trunk crisp lines: street-box feather x this
const MARKER = {r0: 11, dot0: 5} as const;           // px: the city marker at the start of the zoom (ring radius, dot radius)
const BREATH_FRAMES = 90;                            // one breath, design frames (3 s)
const RING = {minR: 56, maxR: 190, stroke: 7, pulseFrames: 20, pulseFrom: 1.45, ripFrames: 60, ripTo: 1.4, core: 9} as const; // radius grows with gapPct (0 to 100)
const DIM = STREETMAP_DIM3;   // `dim`: overall opacity; factor on motorway + trunk (values live in system3.ts)

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Mix two #rrggbb colours. */
const mix = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(lerp(v, pb[i], t)).toString(16).padStart(2, '0')).join('');
};
/** Brightness / colour tiers. `win` = share of the zoom in which the class fades in (null: follows the city layer fade). */
const COOL = mix(ROLE3.ghost, C.navy1, 0.25);
const LINES: {k: LineClass; w: number; op: number; color: string; win: readonly [number, number] | null; glow: {w: number; op: number; kind: 'major' | 'minor'} | null; major?: boolean}[] = [
  {k: 'water',     w: 1.8, op: 0.8,  color: ROLE3.ghost, win: null,          glow: null},
  {k: 'tertiary',  w: 1.1, op: 0.2,  color: ROLE3.ghost, win: [0.8, 1.0],    glow: null},
  {k: 'secondary', w: 1.6, op: 0.45, color: COOL,        win: [0.7, 0.9],    glow: null},
  {k: 'primary',   w: 2.4, op: 0.7,  color: C.text,      win: [0.6, 0.8],    glow: {w: 4, op: 0.2, kind: 'minor'}},
  {k: 'trunk',     w: 3.0, op: 0.92, color: C.text,      win: [0.5, 0.7],    glow: {w: 8, op: 0.3, kind: 'major'}, major: true},
  {k: 'motorway',  w: 3.4, op: 1,    color: C.text,      win: [0.5, 0.7],    glow: {w: 9, op: 0.38, kind: 'major'}, major: true},
];

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
/** Metro boundary (and label) opacity at share t of the zoom: in over 0.25 to 0.35, out over 0.60 to 0.75. */
const metroOpacity = (t: number) =>
  smooth((t - METRO_IN.from) / (METRO_IN.to - METRO_IN.from)) * (1 - smooth((t - METRO_OUT.from) / (METRO_OUT.to - METRO_OUT.from)));
/** One `d` string per class (thousands of tiny <path> elements would be slow); built once per city. */
const joinedCache = new Map<StreetCityId, Record<LineClass, string>>();
const joined = (id: StreetCityId): Record<LineClass, string> => {
  let r = joinedCache.get(id);
  if (!r) {
    const cls = STREETS[id].classes;
    r = {} as Record<LineClass, string>;
    for (const l of LINES) r[l.k] = (cls[l.k] ?? []).join(' ');
    joinedCache.set(id, r);
  }
  return r;
};

/** Everything the two layers share for one frame. */
const useCamera = (cityId: StreetCityId, at: number, dur: number, from?: {x: number; y: number; scale: number}) => {
  const f = useDesignFrame();
  const a = ALIGN[cityId];
  const file = STREETS[cityId];
  const heroCx = HERO_ZONE3.left + HERO_ZONE3.width / 2;
  const heroCy = HERO_ZONE3.top + HERO_ZONE3.height / 2;

  // start: outline centre at O0 with scale s0 (default: whole country fitted inside the hero zone)
  const s0 = from?.scale ?? Math.min(HERO_ZONE3.width / VB_W, HERO_ZONE3.height / VB_H);
  const o0 = from ? {x: from.x, y: from.y} : {x: heroCx, y: heroCy};
  const start = {x: o0.x + s0 * (a.x - VB_W / 2), y: o0.y + s0 * (a.y - VB_H / 2)};

  // end: the street box (rotated by the Albers grid) covers the hero zone, with room for the drift
  const th = (a.rotationDeg * Math.PI) / 180;
  const c = Math.abs(Math.cos(th));
  const sn = Math.abs(Math.sin(th));
  const need = Math.max(HERO_ZONE3.width * c + HERO_ZONE3.height * sn, HERO_ZONE3.width * sn + HERO_ZONE3.height * c) * (1 + DRIFT3.maxScale + COVER_MARGIN);
  const s1 = need / (file.bbox.width * ((a.unitsPerMetre + a.unitsPerMetreNorth) / 2));

  const t = clamp01((f - at) / dur);
  const e = EASE3.camera(t);
  const zoomScale = Math.exp(lerp(Math.log(s0), Math.log(s1), e));
  const P = {x: lerp(start.x, heroCx, e), y: lerp(start.y, heroCy, e)};
  const since = Math.max(0, f - (at + dur));
  const drift = DRIFT3.maxScale * 0.5 * (1 - Math.cos((2 * Math.PI * since) / (DRIFT3.periodS * DESIGN_FPS)));
  const s = zoomScale * (1 + drift);
  return {f, a, file, t, e, s, P, since, heroCx, heroCy};
};

type Cam = ReturnType<typeof useCamera>;

type Kind = 'crisp' | 'glowMajor' | 'glowMinor';

const Scene: React.FC<{kind: Kind; cityId: StreetCityId; cam: Cam; hasFrom: boolean; gapPct?: number; dim: boolean; dimP: number; layerOp?: number}> = ({kind, cityId, cam, hasFrom, gapPct, dim, dimP, layerOp = 1}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const id = (n: string) => `sm${n}${kind}${uid}`;
  const {a, file, t, s, P} = cam;
  const paths = useMemo(() => joined(cityId), [cityId]);
  const glow = kind !== 'crisp';

  // layer fades (shares of the zoom)
  const countryOp = 1 - smooth((t - COUNTRY_OUT.from) / (COUNTRY_OUT.to - COUNTRY_OUT.from));
  const cityOp = smooth((t - CITY_IN.from) / (CITY_IN.to - CITY_IN.from));
  const widthK = 0.55 + 0.45 * smooth((t - CITY_IN.from) / 0.5); // lines are thinner while the box is tiny
  const traceP = clamp01((t - TRACE.from) / (TRACE.to - TRACE.from));
  const half = {w: file.bbox.width / 2, h: file.bbox.height / 2};
  const rFull = Math.hypot(half.w, half.h) / (1 - TRACE.feather);
  const rNow = rFull * (TRACE.core + (1 - TRACE.core) * EASE3.enter(traceP));
  const revealing = traceP < 1;
  const F = BOX_FEATHER * file.bbox.width * (glow ? GLOW_FEATHER_K : 1);
  const F2 = BOX_FEATHER * file.bbox.width * MAJOR_FEATHER_K; // wider feather for motorway + trunk lines

  const breath = 0.55 + 0.2 * Math.sin((2 * Math.PI * cam.since) / BREATH_FRAMES);
  const glowOp = (cam.since > 0 ? breath : 0.55 * smooth((t - 0.6) / 0.4)) * (1 - dimP);
  const metro = METROS[cityId];
  const metroOp = dim || !metro ? 0 : metroOpacity(t) * (1 - dimP);
  const metroGlow = kind === 'glowMajor' && metroOp > 0.001; // the metro glow rides on the major glow layer (blurred copy)
  if (glow && (dim || dimP >= 0.999 || (glowOp < 0.01 && !metroGlow))) return null;
  if (glow && fx('noglow')) return null; // flicker diagnosis only

  // city marker + gap ring (screen space, pinned at P; P is the hero centre once the zoom ends)
  const g = clamp01((gapPct ?? 25) / 100);
  const ringR = lerp(RING.minR, RING.maxR, g);
  const pp = clamp01(cam.since / RING.pulseFrames);
  const ringScale = lerp(RING.pulseFrom, 1, EASE3.hit(pp)); // arrives large and slams down onto its radius once
  const flash = 1 - pp;
  // during the zoom the marker grows on the camera ease to the radius the ring arrives with (ringR x pulseFrom), so it hands over without a jump
  const markerR = cam.since > 0 ? ringR * ringScale : lerp(MARKER.r0, ringR * RING.pulseFrom, cam.e);
  const markerStroke = lerp(2, RING.stroke, cam.e);
  const coreR = lerp(MARKER.dot0, RING.core, cam.e);
  const coreStroke = lerp(0, 3, cam.e);

  const camTransform = `translate(${P.x} ${P.y}) scale(${s}) translate(${-a.x} ${-a.y})`;
  const cityTransform = `translate(${a.x} ${a.y}) rotate(${a.rotationDeg}) scale(${a.unitsPerMetre} ${a.unitsPerMetreNorth})`;
  const hero = HERO_ZONE3;
  const dotR = (px: number) => px / s;
  const heroInset = SCREEN_FEATHER / 2 + (glow ? GLOW_INSET : 0);
  const lines = LINES.filter((l) => (kind === 'crisp' ? true : l.glow?.kind === (kind === 'glowMajor' ? 'major' : 'minor')));

  const lineOp = (l: (typeof LINES)[number]) => {
    const base = glow ? l.glow!.op : l.op;
    const win = l.win ? smooth((t - l.win[0]) / (l.win[1] - l.win[0])) : cityOp;
    const roadDim = l.major ? lerp(1, DIM.roads, dimP) : 1;
    return base * win * roadDim;
  };
  const roadLines = lines.filter((l) => l.k !== 'water');
  const waterLines = lines.filter((l) => l.k === 'water');
  const drawPath = (l: (typeof LINES)[number]) => (
    <path
      key={l.k}
      d={paths[l.k]}
      stroke={glow ? l.color : l.color}
      strokeWidth={(glow ? l.glow!.w : l.w) * widthK}
      opacity={lineOp(l)}
      vectorEffect="non-scaling-stroke"
    />
  );

  return (
    <svg
      width={FRAME_W}
      height={FRAME_H}
      viewBox={`0 0 ${FRAME_W} ${FRAME_H}`}
      style={{position: 'absolute', left: 0, top: 0, overflow: 'hidden', filter: glow ? `blur(${kind === 'glowMajor' ? BLUR_MAJOR : BLUR_MINOR}px)` : undefined}}
    >
      <defs>
        {fx('texmask') ? (
          <>
            {/* same masks as bitmaps: closed-form blurred rectangles (softMask.ts), no feGaussianBlur */}
            <mask id={id('hero')} maskUnits="userSpaceOnUse" x={0} y={0} width={FRAME_W} height={FRAME_H}>
              <image href={softMaskUrl(`hero-${hasFrom}-${heroInset}`, {x: 0, y: 0, w: FRAME_W, h: FRAME_H}, [{x: hero.left + heroInset, y: hero.top + heroInset, w: hero.width - 2 * heroInset, h: hero.height - 2 * heroInset}, ...(hasFrom ? [{x: DOCK3.left, y: DOCK3.top, w: DOCK3.width, h: DOCK3.height}] : [])] as SoftRect[], SCREEN_FEATHER / 3)} x={0} y={0} width={FRAME_W} height={FRAME_H} preserveAspectRatio="none" />
            </mask>
            <mask id={id('edge2')} maskUnits="userSpaceOnUse" x={-half.w * 1.3} y={-half.h * 1.3} width={half.w * 2.6} height={half.h * 2.6}>
              <image href={softMaskUrl(`edge2-${cityId}-${F2}`, {x: -half.w * 1.3, y: -half.h * 1.3, w: half.w * 2.6, h: half.h * 2.6}, [{x: -half.w + F2 / 2, y: -half.h + F2 / 2, w: half.w * 2 - F2, h: half.h * 2 - F2}], F2 / 3)} x={-half.w * 1.3} y={-half.h * 1.3} width={half.w * 2.6} height={half.h * 2.6} preserveAspectRatio="none" />
            </mask>
            <mask id={id('edge')} maskUnits="userSpaceOnUse" x={-half.w * 1.3} y={-half.h * 1.3} width={half.w * 2.6} height={half.h * 2.6}>
              <image href={softMaskUrl(`edge-${cityId}-${F}`, {x: -half.w * 1.3, y: -half.h * 1.3, w: half.w * 2.6, h: half.h * 2.6}, [{x: -half.w + F / 2, y: -half.h + F / 2, w: half.w * 2 - F, h: half.h * 2 - F}], F / 3)} x={-half.w * 1.3} y={-half.h * 1.3} width={half.w * 2.6} height={half.h * 2.6} preserveAspectRatio="none" />
            </mask>
          </>
        ) : (
          <>
        {/* soft vignette on all four sides of the hero zone (and the dock): a blurred white rectangle used as a mask */}
        <filter id={id('blur')} filterUnits="userSpaceOnUse" x={0} y={0} width={FRAME_W} height={FRAME_H}>
          <feGaussianBlur stdDeviation={SCREEN_FEATHER / 3} />
        </filter>
        <mask id={id('hero')} maskUnits="userSpaceOnUse" x={0} y={0} width={FRAME_W} height={FRAME_H}>
          <g filter={`url(#${id('blur')})`}>
            <rect x={hero.left + heroInset} y={hero.top + heroInset} width={hero.width - 2 * heroInset} height={hero.height - 2 * heroInset} fill="#fff" />
            {hasFrom && <rect x={DOCK3.left} y={DOCK3.top} width={DOCK3.width} height={DOCK3.height} fill="#fff" />}
          </g>
        </mask>
        {/* street box edge feather, in street metres */}
        <filter id={id('edgeblur')} filterUnits="userSpaceOnUse" x={-half.w * 1.3} y={-half.h * 1.3} width={half.w * 2.6} height={half.h * 2.6}>
          <feGaussianBlur stdDeviation={F / 3} />
        </filter>
        <filter id={id('edgeblur2')} filterUnits="userSpaceOnUse" x={-half.w * 1.3} y={-half.h * 1.3} width={half.w * 2.6} height={half.h * 2.6}>
          <feGaussianBlur stdDeviation={F2 / 3} />
        </filter>
        <mask id={id('edge2')} maskUnits="userSpaceOnUse" x={-half.w * 1.3} y={-half.h * 1.3} width={half.w * 2.6} height={half.h * 2.6}>
          <rect x={-half.w + F2 / 2} y={-half.h + F2 / 2} width={half.w * 2 - F2} height={half.h * 2 - F2} fill="#fff" filter={`url(#${id('edgeblur2')})`} />
        </mask>
        <mask id={id('edge')} maskUnits="userSpaceOnUse" x={-half.w * 1.3} y={-half.h * 1.3} width={half.w * 2.6} height={half.h * 2.6}>
          <rect x={-half.w + F / 2} y={-half.h + F / 2} width={half.w * 2 - F} height={half.h * 2 - F} fill="#fff" filter={`url(#${id('edgeblur')})`} />
        </mask>
          </>
        )}
        <radialGradient id={id('grad')} gradientUnits="userSpaceOnUse" cx={0} cy={0} r={rNow}>
          <stop offset={1 - TRACE.feather} stopColor="#fff" />
          <stop offset={1} stopColor="#000" />
        </radialGradient>
        <mask id={id('reveal')} maskUnits="userSpaceOnUse" x={-rFull * 1.2} y={-rFull * 1.2} width={rFull * 2.4} height={rFull * 2.4}>
          <circle cx={0} cy={0} r={rNow} fill={`url(#${id('grad')})`} />
        </mask>
        {/* country: land fill gradient + a soft lift around the target city, so the early zoom has texture */}
        <linearGradient id={id('land')} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={VB_W} y2={VB_H}>
          <stop offset={0} stopColor={C.navy1} stopOpacity={0.7} />
          <stop offset={1} stopColor={C.navy2} stopOpacity={0.5} />
        </linearGradient>
        <radialGradient id={id('landglow')} gradientUnits="userSpaceOnUse" cx={a.x} cy={a.y} r={340}>
          <stop offset={0} stopColor={ROLE3.ghost} stopOpacity={0.2} />
          <stop offset={1} stopColor={ROLE3.ghost} stopOpacity={0} />
        </radialGradient>
        {/* gap ring: soft inner fill, brighter toward the rim */}
        <radialGradient id={id('ringfill')} gradientUnits="objectBoundingBox">
          <stop offset={0} stopColor={ROLE3.gap} stopOpacity={0.05} />
          <stop offset={0.7} stopColor={ROLE3.gap} stopOpacity={0.16} />
          <stop offset={1} stopColor={ROLE3.gap} stopOpacity={0.34} />
        </radialGradient>
      </defs>
      <g mask={fx('nomask') ? undefined : `url(#${id('hero')})`} opacity={fx('gopacity') ? layerOp : 1}>
        <g transform={camTransform}>
          {kind === 'crisp' && countryOp > 0.001 && (
            <g opacity={countryOp}>
              <path d={outline.path} fill={`url(#${id('land')})`} />
              <path d={outline.path} fill={`url(#${id('landglow')})`} />
              <path d={outline.path} fill="none" stroke={ROLE3.ghost} strokeWidth={1.6} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              {OUTLINE_METROS.filter((m) => m.cityId !== cityId).map((m) => (
                <circle key={m.cityId} cx={m.x} cy={m.y} r={dotR(4)} fill={ROLE3.ghost} opacity={0.8} />
              ))}
            </g>
          )}
          {metro && metroOp > 0.001 && (
            <g opacity={metroOp} fill="none" strokeLinejoin="round">
              {glow ? (
                <path d={metro.path} stroke={C.text} strokeWidth={METRO.glowW} opacity={METRO.glowOp} vectorEffect="non-scaling-stroke" />
              ) : (
                <>
                  <path d={metro.path} fill={C.text} fillOpacity={METRO.fillOp} fillRule="evenodd" stroke="none" />
                  <path d={metro.path} stroke={C.text} strokeWidth={METRO.lineW} opacity={METRO.lineOp} vectorEffect="non-scaling-stroke" />
                </>
              )}
            </g>
          )}
          {cityOp > 0.001 && (!glow || glowOp > 0.001) && (
            <g transform={cityTransform} opacity={glow ? glowOp : 1}>
              <g mask={fx('noedge') ? undefined : `url(#${id('edge')})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
                {waterLines.length > 0 && <g>{waterLines.map(drawPath)}</g>}
                <g mask={revealing && !fx('noreveal') ? `url(#${id('reveal')})` : undefined}>
                  <g>{roadLines.filter((l) => !l.major).map(drawPath)}</g>
                  <g mask={fx('noedge') ? undefined : `url(#${id('edge2')})`}>{roadLines.filter((l) => l.major).map(drawPath)}</g>
                </g>
              </g>
            </g>
          )}
        </g>
        {kind === 'crisp' && (1 - dimP * 0.88) > 0.02 && (
          <g transform={`translate(${P.x} ${P.y})`} opacity={1 - dimP * 0.88}>
            {(() => {
              const rp = (((cam.since - RING.pulseFrames) / RING.ripFrames) % 1 + 1) % 1;
              return cam.since > RING.pulseFrames ? <circle r={lerp(ringR, ringR * RING.ripTo, EASE3.enter(rp))} fill="none" stroke={ROLE3.gap} strokeWidth={3} opacity={(1 - rp) * 0.7} /> : null;
            })()}
            <circle r={markerR} fill={`url(#${id('ringfill')})`} opacity={cam.e} />
            <circle r={markerR} fill="none" stroke={ROLE3.gap} strokeWidth={markerStroke} strokeOpacity={cam.since > 0 ? 0.8 + 0.2 * flash : 1} />
            <circle r={coreR} fill={C.text} stroke={ROLE3.gap} strokeWidth={coreStroke} />
          </g>
        )}
      </g>
    </svg>
  );
};

/** The metro tag: a glass chip, TYPE3.label text, inset from the hero zone's bottom-left corner (clear of the dock, rail and footer strips). */
const MetroTag: React.FC<{text: string; o: number; style?: React.CSSProperties}> = ({text, o, style}) =>
  o > 0.001 ? (
    <div
      style={{
        position: 'absolute',
        left: HERO_ZONE3.left + METRO_LABEL.inset,
        bottom: FRAME_H - (HERO_ZONE3.bottom - METRO_LABEL.inset),
        padding: `${METRO_LABEL.padY}px ${METRO_LABEL.padX}px`,
        ...cardStyle3(),
        fontFamily: FONT3.label,
        fontSize: TYPE3.label,
        lineHeight: 1.1,
        whiteSpace: 'nowrap',
        color: C.text,
        opacity: o,
        transform: `translateY(${(1 - o) * 12}px)`,
        ...style,
      }}
    >
      {text}
    </div>
  ) : null;

export interface StreetMapProps {
  cityId: StreetCityId;
  /** Design frame (caller's timeline) where the zoom starts. */
  at: number;
  /** Zoom length in design frames (default 66 = 2.2 s). */
  dur?: number;
  /** Gap as a percent (0 to 100, e.g. payMustRisePct); sizes the ripple ring. Omit for a small neutral ring. */
  gapPct?: number;
  /** Dock position: frame px of the outline's centre, and frame px per outline unit. Omit to start fitted to the hero zone. */
  from?: {x: number; y: number; scale: number};
  /** Small tag shown while the metro boundary is visible (e.g. "Chicago metro"); build the text from data.ts. Text is TYPE3.label (40 px), bottom-left of the hero zone. */
  metroLabel?: string;
  /** Behind scene content: overall opacity 0.25, no glow layers, motorway and trunk lowered, so numbers on top stay readable. */
  dim?: boolean;
  /** Design frame at which the map smoothly eases into its dimmed backdrop state (instead of cutting hard). */
  dimAt?: number;
  /** Length in design frames of the smooth dim transition. Default 18. */
  dimFrames?: number;
  /** Extra style for the metro tag (e.g. a marginBottom to lift it clear of scene content). */
  labelStyle?: React.CSSProperties;
  style?: React.CSSProperties;
}

/** The dock the country map starts from (DOCK3, top right): use as `from`. */
export const DOCK_FROM = {x: DOCK3.left + DOCK3.width / 2, y: DOCK3.top + DOCK3.height / 2, scale: Math.min(DOCK3.width / VB_W, DOCK3.height / VB_H)} as const;

export const StreetMap: React.FC<StreetMapProps> = ({cityId, at, dur = 66, gapPct, from, metroLabel, dim = false, dimAt, dimFrames = 18, labelStyle, style}) => {
  useRasterWait();
  const cam = useCamera(cityId, at, dur, from);
  const dimP = dim ? 1 : dimAt !== undefined ? smooth((cam.f - dimAt) / dimFrames) : 0;
  const layerOp = lerp(1, DIM.opacity, dimP);
  const common = {cityId, cam, hasFrom: !!from, gapPct, dim, dimP, layerOp};
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: FRAME_W, height: FRAME_H, pointerEvents: 'none', opacity: fx('gopacity') ? 1 : layerOp, ...style}}>
      {!dim && dimP < 0.999 && <Scene kind="glowMajor" {...common} />}
      {!dim && dimP < 0.999 && <Scene kind="glowMinor" {...common} />}
      <Scene kind="crisp" {...common} />
      {metroLabel && !dim && METROS[cityId] && <MetroTag text={metroLabel} o={metroOpacity(cam.t) * (1 - dimP)} style={labelStyle} />}
    </div>
  );
};

/** The OpenStreetMap credit: in the footer strip, 28 px (TYPE3.footer). Fades in at `at` (design frames). */
export const StreetMapCredit: React.FC<{at?: number; style?: React.CSSProperties}> = ({at = 0, style}) => {
  const f = useDesignFrame();
  const o = EASE3.enter(clamp01((f - at) / MOTION3.enterFrames));
  return (
    <div
      style={{
        position: 'absolute',
        left: FOOTER_STRIP3.left,
        top: FOOTER_STRIP3.top,
        width: FOOTER_STRIP3.width,
        height: FOOTER_STRIP3.height,
        display: 'flex',
        alignItems: 'center',
        fontFamily: FONT3.label,
        fontSize: TYPE3.footer,
        lineHeight: 1,
        whiteSpace: 'nowrap',
        color: ROLE3.ghost,
        opacity: o,
        ...style,
      }}
    >
      Map data © OpenStreetMap contributors
    </div>
  );
};
