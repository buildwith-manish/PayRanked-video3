import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {geoPath} from 'd3-geo';
import {useDesignFrame} from '../clock';
import {C, H, W} from '../theme';
import {cubicInOut, glide, slam, tween} from '../motion';
import {FEATURES, GEO, USMap, projection} from '../components/USMap';
import {FONT, ROLE, TYPE} from './system';
import {METROS, byRank} from './layout';
import {MAP_FLY, cityBeats} from './beats';
import {Sync, radialTexture} from '../three/scene';
import {CAM_D, FOV, toWorld} from '../three/camera';

/** true = real 3D map (react-three-fiber). false = the old CSS-tilt map (MetroMapCss below), kept so it can be switched back. */
const USE_3D_MAP = true;

/** [longitude, latitude] of each metro's centre. Pins use ONLY geography: no rank, no colour by value, so nothing is spoiled. */
export const LONLAT: Record<string, [number, number]> = {
  Houston: [-95.37, 29.76], Atlanta: [-84.39, 33.75], Philadelphia: [-75.17, 39.95], Dallas: [-96.8, 32.78], Phoenix: [-112.07, 33.45],
  Chicago: [-87.63, 41.88], Washington: [-77.04, 38.91], 'New York': [-74.01, 40.71], 'Los Angeles': [-118.24, 34.05], Miami: [-80.19, 25.76],
};
/** West to east, so the pins sweep across the country like a camera pan and not in countdown order. */
export const PIN_ORDER = METROS.map((m) => m.name).sort((a, b) => LONLAT[a][0] - LONLAT[b][0]);
export const PIN_STEP = 9;
const TILT = 42;
const DEPTH = 9; // stacked layers that fake the extrusion (cheap fake 3D: no WebGL, so it renders fast headless)

const SHORT: Record<string, string> = {Washington: 'Washington, DC'};

/**
 * Pseudo-3D US map: the flat states map is tilted back with CSS perspective and given thickness by stacked darker copies.
 * Ten metro pins stand upright on it and drop in, west to east, starting at `at` (design frame local to the scene).
 */
const MetroMapCss: React.FC<{at: number; out: number}> = ({at, out}) => {
  const f = useDesignFrame();
  const inP = tween(f, at, 22, glide) * (1 - tween(f, out, 14));
  if (inP <= 0.001) return null;
  const rise = tween(f, at, 30, glide);
  const drift = (f - at) * 0.05; // slow push across the shot so it never sits still
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: inP, background: 'rgba(5,14,29,0.97)'}}>
      <div style={{position: 'absolute', left: 160, top: 70, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.stat, color: ROLE.buying}}>10 METRO AREAS</div>
      <div style={{position: 'absolute', left: 160, top: 150, fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.caption, color: C.muted}}>not just city limits</div>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, perspective: 2200, perspectiveOrigin: '50% 30%'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformStyle: 'preserve-3d', transformOrigin: '50% 55%', transform: `translateY(${60 - rise * 20}px) scale(${0.86 + drift * 0.004}) rotateX(${TILT * rise}deg)`}}>
          {Array.from({length: DEPTH}, (_, i) => (
            <div key={i} style={{position: 'absolute', inset: 0, transform: `translateY(${(DEPTH - i) * 3 * rise}px)`}}>
              <USMap fill={() => '#0e2a4a'} stroke="rgba(0,0,0,0.35)" />
            </div>
          ))}
          <USMap fill={() => '#1c3d63'} stroke="rgba(232,238,247,0.35)" />
          {PIN_ORDER.map((name, i) => {
            const pt = projection(LONLAT[name]);
            if (!pt) return null;
            const t = at + 26 + i * PIN_STEP;
            const drop = tween(f, t, 16, slam);
            const ring = tween(f, t + 4, 26, glide);
            return (
              <div key={name} style={{position: 'absolute', left: pt[0], top: pt[1], transformStyle: 'preserve-3d', opacity: tween(f, t, 6)}}>
                <div style={{position: 'absolute', left: -40, top: -40, width: 80, height: 80, borderRadius: 40, border: `3px solid ${ROLE.buying}`, opacity: (1 - ring) * 0.9, transform: `scale(${0.3 + ring * 1.2})`}} />
                <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `rotateX(${-TILT * rise}deg)`}}>
                  <div style={{position: 'absolute', left: -13, top: -(46 + (1 - drop) * 90), width: 26, height: 26, borderRadius: 13, background: ROLE.buying, boxShadow: `0 0 26px ${ROLE.buying}`, border: '3px solid #fff'}} />
                  <div style={{position: 'absolute', left: -2, top: -22, width: 4, height: 22, background: ROLE.buying, opacity: drop}} />
                  <div style={{position: 'absolute', left: 22, top: -58 - (1 - drop) * 90, whiteSpace: 'nowrap', fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.caption, color: C.text, textShadow: '0 2px 8px #000'}}>{SHORT[name] ?? name}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ 3D metro map */
/** World space is the same as the old flat map (x right, y up, z toward the viewer, origin at screen centre); the states stand on z = 0. */
const MAP_DEPTH = 12; // extrusion height of the states, world units
const SIMPLIFY = 1.2; // drop outline points closer than this (px) to the last kept one: the 10m atlas is far finer than the screen needs
const MIN_RING_AREA = 12; // px^2, smaller islands are dropped
const COL = {top: '#0c2342', edge: '#1f4a78', outline: C.emerald, glow: ROLE.buying};

type Pt = [number, number];
const ringArea = (r: Pt[]) => {
  let a = 0;
  for (let i = 0; i < r.length; i++) {
    const [x1, y1] = r[i];
    const [x2, y2] = r[(i + 1) % r.length];
    a += x1 * y2 - x2 * y1;
  }
  return a / 2;
};
const inside = (p: Pt, r: Pt[]) => {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    if (r[i][1] > p[1] !== r[j][1] > p[1] && p[0] < ((r[j][0] - r[i][0]) * (p[1] - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c;
  }
  return c;
};
const simplify = (r: Pt[]) => {
  const out: Pt[] = [r[0]];
  for (let i = 1; i < r.length; i++) if (Math.hypot(r[i][0] - out[out.length - 1][0], r[i][1] - out[out.length - 1][1]) >= SIMPLIFY) out.push(r[i]);
  return out;
};

/** Projected state outlines (same d3 projection as USMap) -> rings in world coordinates. */
const stateRings = (feat: unknown) => {
  const raw: Pt[][] = [];
  let cur: Pt[] = [];
  const ctx = {
    moveTo: (x: number, y: number) => { cur = [[x, y]]; raw.push(cur); },
    lineTo: (x: number, y: number) => { cur.push([x, y]); },
    closePath: () => {},
    arc: () => {},
    rect: () => {},
  };
  geoPath(projection, ctx as never)(feat as never);
  const rings = raw
    .map((r) => (r.length > 1 && r[0][0] === r[r.length - 1][0] && r[0][1] === r[r.length - 1][1] ? r.slice(0, -1) : r))
    .filter((r) => r.length >= 3 && Math.abs(ringArea(r)) >= MIN_RING_AREA)
    .map(simplify)
    .filter((r) => r.length >= 3);
  return rings;
};

type MapBuild = {caps: THREE.BufferGeometry; sides: THREE.BufferGeometry; outline: THREE.BufferGeometry; tris: number};
let built: MapBuild | null = null;
/** Builds every extruded state and one merged outline geometry. Runs once per page (module cache + useMemo), never per frame. */
const buildMap = (): MapBuild => {
  if (built) return built;
  const capPos: number[] = [], capNor: number[] = [], sidePos: number[] = [], sideNor: number[] = [];
  const lines: number[] = [];
  for (const feat of FEATURES) {
    const rings = stateRings(feat);
    if (!rings.length) continue;
    const sign = Math.sign(ringArea(rings.reduce((a, b) => (Math.abs(ringArea(b)) > Math.abs(ringArea(a)) ? b : a))));
    const outers = rings.filter((r) => Math.sign(ringArea(r)) === sign);
    const holes = rings.filter((r) => Math.sign(ringArea(r)) !== sign);
    for (const outer of outers) {
      const shape = new THREE.Shape(outer.map(([x, y]) => new THREE.Vector2(...toWorld(x, y))));
      for (const h of holes) if (inside(h[0], outer)) shape.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(...toWorld(x, y)))));
      // ExtrudeGeometry is non-indexed: group 0 = caps (bottom lid first, then top lid), group 1 = side walls.
      // The bottom lid is never seen, so only the top lid and the walls are kept, and everything goes into two merged buffers.
      const g = new THREE.ExtrudeGeometry(shape, {depth: MAP_DEPTH, bevelEnabled: false, curveSegments: 1});
      const pos = g.attributes.position.array as Float32Array;
      const nor = g.attributes.normal.array as Float32Array;
      const capVerts = g.groups[0].count;
      const top = capVerts / 2;
      for (let i = top * 3; i < capVerts * 3; i++) { capPos.push(pos[i]); capNor.push(nor[i]); }
      for (let i = capVerts * 3; i < pos.length; i++) { sidePos.push(pos[i]); sideNor.push(nor[i]); }
      g.dispose();
      for (const r of [outer, ...holes.filter((h) => inside(h[0], outer))]) {
        for (let i = 0; i < r.length; i++) {
          const a = toWorld(...r[i]);
          const b = toWorld(...r[(i + 1) % r.length]);
          lines.push(a[0], a[1], MAP_DEPTH + 0.3, b[0], b[1], MAP_DEPTH + 0.3);
        }
      }
    }
  }
  const outline = new THREE.BufferGeometry();
  outline.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
  const mk = (p: number[], n: number[]) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
    return geo;
  };
  built = {caps: mk(capPos, capNor), sides: mk(sidePos, sideNor), outline, tris: (capPos.length + sidePos.length) / 9};
  return built;
};

/** Pin marker geometry in unit scale (ball radius 1, axis = +z), shared by all ten pins. */
let pinGeo: {ball: THREE.SphereGeometry; stem: THREE.CylinderGeometry; plane: THREE.PlaneGeometry; ring: THREE.RingGeometry} | null = null;
const getPinGeo = () => {
  if (pinGeo) return pinGeo;
  const stem = new THREE.CylinderGeometry(0.16, 0.16, 2.6, 10);
  stem.rotateX(Math.PI / 2);
  pinGeo = {ball: new THREE.SphereGeometry(1, 20, 14), stem, plane: new THREE.PlaneGeometry(2, 2), ring: new THREE.RingGeometry(0.93, 1, 64)};
  return pinGeo;
};

const PIN_R = 11; // ball radius in world units at camera distance PIN_REF_D: keeps the pins ~14 px on screen at any distance
const PIN_REF_D = 1500;
const DROP_H = 320;
const STEM = 2.6;
/** The camera passes each pin this many frames after its drop starts, i.e. as it lands. */
const PASS_LAG = 8;
const FLIGHT_END = 138; // frames after `at`: the camera is at the wide shot
const WIDE = {dist: 2000, pitch: 41};

const pinWorld = (name: string): [number, number] => {
  const p = projection(LONLAT[name]) as [number, number];
  return toWorld(p[0], p[1]);
};
const PIN_XY = PIN_ORDER.map(pinWorld);
const Y_MID = PIN_XY.reduce((a, p) => a + p[1], 0) / PIN_XY.length;
const X_MID = (Math.min(...PIN_XY.map((p) => p[0])) + Math.max(...PIN_XY.map((p) => p[0]))) / 2;

type Key = {t: number; look: THREE.Vector3; pos: THREE.Vector3; dist: number};
const keyOf = (t: number, x: number, y: number, dist: number, pitch: number): Key => {
  const p = (pitch * Math.PI) / 180;
  const look = new THREE.Vector3(x, y, MAP_DEPTH);
  return {t, look, pos: new THREE.Vector3(x, y - dist * Math.sin(p), MAP_DEPTH + dist * Math.cos(p)), dist};
};

/** Label side per city, as the label's screen offset direction (+1 right / -1 left, +1 down / -1 up). Keeps the dense north-east apart. */
const LABEL_DIR: Record<string, [number, number]> = {
  'Los Angeles': [-1, 0], Phoenix: [0, 1.7], Dallas: [-1, 0], Houston: [-1, 0], Chicago: [-1, 0], Atlanta: [-1, 0],
  Miami: [1, 0], Washington: [-1, 1.3], Philadelphia: [1, 1], 'New York': [1, -1],
};

const MetroMap3D: React.FC<{at: number; out: number}> = ({at, out}) => {
  const f = useDesignFrame();
  const inP = tween(f, at, 22, glide) * (1 - tween(f, out, 14));
  const mounted = f > at - 4 && f < out + 15; // mounts a few frames early (invisible) so GL setup is not paid on the first visible frame
  // geometry, materials, curves and the projection camera are all built once
  const map = useMemo(() => buildMap(), []);
  const pg = useMemo(() => getPinGeo(), []);
  const mats = useMemo(
    () => ({
      cap: new THREE.MeshLambertMaterial({color: COL.top}),
      side: new THREE.MeshLambertMaterial({color: COL.edge}),
      outline: new THREE.LineBasicMaterial({color: COL.outline, transparent: true, opacity: 0.9, toneMapped: false}),
      pin: new THREE.MeshStandardMaterial({color: ROLE.buying, emissive: ROLE.buying, emissiveIntensity: 0.55, roughness: 0.4, metalness: 0.2}),
    }),
    [],
  );
  const flight = useMemo(() => {
    const keys: Key[] = [];
    keys.push(keyOf(at, X_MID - 620, Y_MID - 120, 1500, 47));
    PIN_XY.forEach(([x, y], i) => {
      const k = i / (PIN_XY.length - 1); // 0..1 along the flight: the slow push-in and the gentle tilt both ride on this
      keys.push(keyOf(at + 26 + i * PIN_STEP + PASS_LAG, x, y + (Y_MID - y) * 0.3, 1080 - 280 * k, 45 - 6 * k));
    });
    keys.push(keyOf(at + FLIGHT_END, X_MID, Y_MID + 10, WIDE.dist, WIDE.pitch));
    const mk = (get: (k: Key) => THREE.Vector3) => new THREE.CatmullRomCurve3(keys.map((k) => get(k).clone()), false, 'centripetal');
    return {keys, pos: mk((k) => k.pos), look: mk((k) => k.look)};
  }, [at]);
  const projCam = useMemo(() => new THREE.PerspectiveCamera(FOV, W / H, 10, 9000), []);

  if (!mounted) return null;

  // ---- camera: one spline, passing each pin as it lands, easing only at the very start and into the wide shot
  const {keys} = flight;
  let seg = 0;
  while (seg < keys.length - 2 && f >= keys[seg + 1].t) seg++;
  let frac = Math.min(1, Math.max(0, (f - keys[seg].t) / (keys[seg + 1].t - keys[seg].t)));
  if (seg === keys.length - 2) frac = 1 - Math.pow(1 - frac, 2); // settle into the wide shot
  const u = (seg + frac) / (keys.length - 1);
  const camPos = flight.pos.getPoint(u);
  const camLook = flight.look.getPoint(u);
  // slow push-in that carries on through the hold on the wide shot
  const hold = tween(f, at + FLIGHT_END, out + 14 - (at + FLIGHT_END), (t) => t);
  camPos.sub(camLook).multiplyScalar(1 - 0.05 * hold).add(camLook);
  const camDist = camPos.distanceTo(camLook);
  const S = (PIN_R * Math.min(1.7, Math.max(0.55, camDist / PIN_REF_D)));

  projCam.position.copy(camPos);
  projCam.up.set(0, 1, 0);
  projCam.lookAt(camLook);
  projCam.updateProjectionMatrix();
  projCam.updateMatrixWorld();

  const pins = PIN_ORDER.map((name, i) => {
    const [x, y] = PIN_XY[i];
    const t = at + 26 + i * PIN_STEP;
    const drop = tween(f, t, 16, slam);
    return {name, x, y, drop, show: tween(f, t, 6), ring: tween(f, t + 4, 26, glide)};
  });
  const labels = pins.map((p) => {
    const lift = (1 - Math.min(1, p.drop)) * DROP_H;
    const v = new THREE.Vector3(p.x, p.y, MAP_DEPTH + lift + (STEM + 1) * S).project(projCam);
    return {...p, sx: ((v.x + 1) / 2) * W, sy: ((1 - v.y) / 2) * H};
  });

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: Math.max(0, inP), background: 'rgba(5,14,29,0.97)'}}>
      <ThreeCanvas width={W} height={H} camera={{fov: FOV, near: 10, far: 9000, position: [camPos.x, camPos.y, camPos.z]}} gl={{antialias: true, alpha: true, preserveDrawingBuffer: true}} style={{position: 'absolute', left: 0, top: 0}}>
        <ambientLight intensity={0.55} />
        <directionalLight position={[-700, -600, 1300]} intensity={2.2} color="#fff1dc" />
        <CameraSet pos={camPos} look={camLook} />

        <mesh geometry={map.caps} material={mats.cap} />
        <mesh geometry={map.sides} material={mats.side} />
        <lineSegments geometry={map.outline} material={mats.outline} />

        {pins.map((p) => {
          const lift = (1 - Math.min(1, p.drop)) * DROP_H;
          const grow = Math.max(0, Math.min(1.15, 0.45 + 0.55 * p.drop)) * (p.show > 0 ? 1 : 0);
          const rs = S * (3 + p.ring * 8);
          return (
            <React.Fragment key={p.name}>
              {/* soft glow on the ground under the pin */}
              <mesh geometry={pg.plane} position={[p.x, p.y, MAP_DEPTH + 0.5]} scale={[S * 6.5, S * 6.5, 1]} renderOrder={2}>
                <meshBasicMaterial map={radialTexture()} color={COL.glow} transparent opacity={0.6 * p.show * (0.8 + 0.2 * Math.min(1, p.drop))} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
              </mesh>
              {/* ring pulse on the surface */}
              <mesh geometry={pg.ring} position={[p.x, p.y, MAP_DEPTH + 0.8]} scale={[rs, rs, 1]} renderOrder={3}>
                <meshBasicMaterial color={ROLE.buying} transparent opacity={(1 - p.ring) * 0.9 * (p.drop > 0.5 ? 1 : 0)} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
              </mesh>
              <group position={[p.x, p.y, MAP_DEPTH + lift]} scale={[S * grow, S * grow, S * grow]}>
                <mesh geometry={pg.stem} material={mats.pin} position={[0, 0, STEM / 2]} />
                <mesh geometry={pg.ball} material={mats.pin} position={[0, 0, STEM + 1]} />
              </group>
            </React.Fragment>
          );
        })}
        <Sync />
      </ThreeCanvas>
      {/* billboarded labels: projected through the exact same camera, so they always face it and stay one readable size */}
      {labels.map((p) => {
        const [dx, dy] = LABEL_DIR[p.name] ?? [1, 0];
        return (
          <div
            key={p.name}
            style={{
              position: 'absolute', left: p.sx + dx * 26, top: p.sy + dy * 22, opacity: p.show, whiteSpace: 'nowrap',
              transform: `translate(${dx < 0 ? '-100%' : dx === 0 ? '-50%' : '0'}, -50%)`,
              fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.label * 0.8, color: C.text, textShadow: '0 2px 8px #000',
            }}
          >
            {SHORT[p.name] ?? p.name}
          </div>
        );
      })}
      <MapHeader />
    </div>
  );
};

/** Places the camera on every commit (Remotion changes the props frame by frame). */
const CameraSet: React.FC<{pos: THREE.Vector3; look: THREE.Vector3}> = ({pos, look}) => {
  const {camera} = useThree() as {camera: THREE.PerspectiveCamera};
  useLayoutEffect(() => {
    camera.position.copy(pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(look);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  });
  return null;
};

/** The title and caption: plain 2D, above the canvas. */
const MapHeader: React.FC = () => (
  <>
    <div style={{position: 'absolute', left: 160, top: 70, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.stat, color: ROLE.buying}}>10 METRO AREAS</div>
    <div style={{position: 'absolute', left: 160, top: 150, fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.caption, color: C.muted}}>not just city limits</div>
  </>
);

/** Metro map moment. Switch USE_3D_MAP to go back to the CSS-tilt version. Timing (`at`, `out`) comes from methodBeats(). */
export const MetroMap: React.FC<{at: number; out: number}> = ({at, out}) => (USE_3D_MAP ? <MetroMap3D at={at} out={out} /> : <MetroMapCss at={at} out={out} />);

/* ------------------------------------------------------------------ persistent map camera for the countdown */
/** true = real 3D camera over the extruded map (MapCamera3D). false = the CSS scale-and-translate camera on the flat map (MapCameraCss). Both follow cameraAt(). */
const USE_3D_CAMERA = true;

const BB = GEO.reduce(
  (b, g) => [Math.min(b[0], g.bounds[0][0]), Math.min(b[1], g.bounds[0][1]), Math.max(b[2], g.bounds[1][0]), Math.max(b[3], g.bounds[1][1])],
  [Infinity, Infinity, -Infinity, -Infinity] as number[],
);

/** Camera state: map point (cx, cy) sits at screen point (tx, ty), at zoom z (1 = the whole country fills the frame). */
type Cam = {cx: number; cy: number; z: number; tx: number; ty: number; tilt?: number};
/** Where the current city sits on screen: the middle of the frame, so the map reads as centred on the city (the map is dimmed behind the content). */
const PIN_SCREEN: [number, number] = [960, 640];

/**
 * How the camera is framed. The landscape video uses the default (1920x1080, the pin fixed at PIN_SCREEN). A portrait Short passes its own:
 * the frame size, where the pin stands on screen (`pin.from` until frame `pin.at`, gliding to `pin.to` over `pin.dur`, because the coin
 * stack the pin sits under settles upward), a wide-shot zoom that fits the country in the narrow frame, and a zoom multiplier.
 * `solo` makes the map fade in at the start and out at the end of the scene (a Short is one city on its own, not part of a run).
 */
export type MapFrame = {
  w: number; h: number;
  pin: {from: [number, number]; to: [number, number]; at: number; dur: number};
  wideZ?: number; zoomMul?: number; opacity?: number; labelPx?: number; solo?: boolean;
};
const LANDSCAPE: MapFrame = {w: W, h: H, pin: {from: PIN_SCREEN, to: PIN_SCREEN, at: 0, dur: 1}};
/**
 * Frame for a portrait Short: the wide shot fits the whole country inside the narrow frame (a landscape wide shot would be cut off at the
 * sides), the city zoom is a little wider so state shapes still read, and the map is a touch dimmer because text runs over most of the frame.
 */
export const portraitMapFrame = (w: number, h: number, pin: MapFrame['pin']): MapFrame => ({
  w, h, pin, solo: true, zoomMul: 0.85, opacity: 0.6, labelPx: 34,
  wideZ: 0.92 * Math.min(w / (BB[2] - BB[0]), h / (BB[3] - BB[1])),
});
const pinAt = (fr: MapFrame, f: number): [number, number] => {
  const t = tween(f, fr.pin.at, fr.pin.dur, glide);
  return [lerp(fr.pin.from[0], fr.pin.to[0], t), lerp(fr.pin.from[1], fr.pin.to[1], t)];
};
const wideCam = (fr: MapFrame): Cam => ({cx: (BB[0] + BB[2]) / 2, cy: (BB[1] + BB[3]) / 2, z: fr.wideZ ?? 1, tx: fr.w / 2, ty: fr.h / 2});
const CAM_TILT = 38; // degrees from straight down: the same gentle tilt as the method-moment map
const ZOOM = 4.2;
const ZOOM_CLOSE = 6.4; // the crowded Northeast: close enough that the pins and labels separate
const CLOSE = new Set(['New York', 'Philadelphia', 'Washington']);
const FLY_DIP = 0.3; // the camera pulls back by up to 30 % mid-flight so the move reads as travel
const ZOOM_IN = 36; // frames of the gentle zoom-in after arrival
const MAP_OPACITY = 0.68;
const MAP_BLUR = 0; // sharp at rest: the map only softens while the camera is flying
const LABEL_PX = 30; // current city's label, never under 28 px

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const cityPx = (name: string) => projection(LONLAT[name]) as [number, number];
const zoomOf = (rank: number) => (CLOSE.has(byRank(rank).name) ? ZOOM_CLOSE : ZOOM);

/** Where the camera rests on a city: s = 0..1 is how far through its slow drift the scene is. */
const restCam = (rank: number, s: number, fr: MapFrame, f = Infinity): Cam => {
  const [px, py] = cityPx(byRank(rank).name);
  const zb = zoomOf(rank) * (fr.zoomMul ?? 1);
  const [tx, ty] = f === Infinity ? fr.pin.to : pinAt(fr, f);
  // The pin must stay on PIN_SCREEN for the whole scene, because the coin stack stands on it: the slow drift is a zoom about the pin only
  // (no sideways or vertical pan), so the stack never slides off the pin and the map no longer shifts between the pin drop and the reveal.
  return {cx: px, cy: py, z: zb * (1 + 0.04 * s), tx, ty};
};

/**
 * The camera at scene-local frame f of city `rank`: one smooth fly of MAP_FLY frames from the previous city's resting position
 * (the wide shot for #10), a gentle zoom-in on arrival, then a very slow drift until the scene ends. Pure function of the frame.
 */
export const cameraAt = (rank: number, f: number, frames: number, fr: MapFrame = LANDSCAPE): Cam => {
  const prev = rank === 10 ? wideCam(fr) : restCam(rank + 1, 1, fr);
  const cur = restCam(rank, clamp01((f - MAP_FLY) / (frames - MAP_FLY)), fr, f);
  const e = tween(f, 0, MAP_FLY, cubicInOut);
  const flying = lerp(prev.z, cur.z * 0.9, e) * (1 - FLY_DIP * Math.sin(Math.PI * e));
  const arrived = cur.z * (0.9 + 0.1 * tween(f, MAP_FLY, ZOOM_IN, glide));
  // long flights (LA to New York and the like) bow sideways and swell the tilt a little mid-flight, so the move reads as an arc
  // rather than a straight slide; short hops stay straight. Both are zero at the ends, so arrival and departure are unchanged.
  const dx = cur.cx - prev.cx, dy = cur.cy - prev.cy;
  const dist = Math.hypot(dx, dy);
  const long = Math.min(1, Math.max(0, (dist - 150) / 350));
  const bow = Math.sin(Math.PI * e) * 0.14 * dist * long;
  const nx = dist > 0 ? -dy / dist : 0, ny = dist > 0 ? dx / dist : 0;
  return {
    cx: lerp(prev.cx, cur.cx, e) + nx * bow, cy: lerp(prev.cy, cur.cy, e) + ny * bow, z: f < MAP_FLY ? flying : arrived,
    tx: lerp(prev.tx, cur.tx, e), ty: lerp(prev.ty, cur.ty, e), tilt: CAM_TILT + 9 * Math.sin(Math.PI * e) * long,
  };
};

const toScreen = (p: [number, number], c: Cam): [number, number] => [c.tx + (p[0] - c.cx) * c.z, c.ty + (p[1] - c.cy) * c.z];

/** The states, drawn once; hairline strokes keep their width at any zoom. */
const STATE_PATHS = (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    {GEO.map((g) => (
      <path key={g.name} d={g.d} fill="#12335a" stroke="rgba(232,238,247,0.5)" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
    ))}
  </svg>
);

/** One city on the map. k = 1: the full pin (ball on a stem); k = 0: a small mint tick. `lift` raises it for the drop. */
const Mark: React.FC<{x: number; y: number; k: number; lift?: number; opacity?: number}> = ({x, y, k, lift = 0, opacity = 1}) => {
  const ball = 10 + 16 * k;
  const stem = 22 * k;
  const cy = y - stem - ball / 2 - lift;
  return (
    <>
      {stem > 1 && <div style={{position: 'absolute', left: x - 2, top: y - stem - lift, width: 4, height: stem, background: ROLE.buying, opacity}} />}
      <div
        style={{
          position: 'absolute', left: x - ball / 2, top: cy - ball / 2, width: ball, height: ball, boxSizing: 'border-box', borderRadius: ball / 2, background: ROLE.buying,
          border: `${1.5 + 1.5 * k}px solid ${k > 0.5 ? '#ffffff' : 'rgba(5,14,29,0.9)'}`, boxShadow: k > 0.05 ? `0 0 ${26 * k}px ${ROLE.buying}` : 'none', opacity: opacity * (0.8 + 0.2 * k),
        }}
      />
    </>
  );
};

/** `skipRanks`: revealed cities that get no tick (a Short that must not show some cities at all). Default: none, so the long video is unchanged. */
type MapCameraProps = {rank: number; local: number; frames: number; frame?: MapFrame; skipRanks?: number[]};

/** Everything both cameras share: where the camera is, how fast it moves (for blur), and whether the map is visible at all. */
const useMapState = (rank: number, f: number, frames: number, fr: MapFrame = LANDSCAPE) => {
  const beats = useMemo(() => cityBeats(rank), [rank]);
  const cam = cameraAt(rank, f, frames, fr);
  const here = cityPx(byRank(rank).name);
  // screen speed of the camera (px per design frame): the faster the fly, the softer the map
  const a = toScreen(here, cam), b = toScreen(here, cameraAt(rank, f - 0.5, frames, fr));
  const speed = Math.hypot(a[0] - b[0], a[1] - b[1]) * 2;
  const blur = MAP_BLUR + Math.min(3.5, Math.max(0, speed - 2) * 0.03);
  // the map appears at the first city of each run (#10, and #4 after the rent break) and leaves with the last (#5, #1)
  const fade = fr.solo
    ? tween(f, 0, 14, glide) * (1 - tween(f, frames - 10, 10, (t) => t))
    : (rank === 10 || rank === 4 ? tween(f, 0, 14, glide) : 1) * (rank === 5 || rank === 1 ? 1 - tween(f, frames - 10, 10, (t) => t) : 1);
  return {beats, cam, blur, fade};
};

/**
 * The crisp layer on top of the map: ticks for revealed cities, and the current city's pin (slam drop), ring pulse and label.
 * `project` turns a map point into a screen point through whichever camera is in use, so this is identical for CSS and 3D.
 */
const MapMarks: React.FC<{rank: number; f: number; tPin: number; project: (p: [number, number]) => [number, number]; w?: number; h?: number; labelPx?: number; skipRanks?: number[]}> = ({rank, f, tPin, project, w = W, h = H, labelPx = LABEL_PX, skipRanks = []}) => {
  const drop = tween(f, tPin, 16, slam);
  const ring = tween(f, tPin + 4, 26, glide);
  const [hx, hy] = project(cityPx(byRank(rank).name));
  const lift = (1 - drop) * 90;
  const shown = tween(f, tPin, 6);
  return (
    <>
      {/* cities already revealed: a small mint tick each. Cities not yet revealed are not drawn at all, so nothing is spoiled. */}
      {METROS.filter((m) => m.rank > rank && !skipRanks.includes(m.rank)).map((m) => {
        const [x, y] = project(cityPx(m.name));
        if (x < -60 || x > w + 60 || y < -60 || y > h + 60) return null;
        const k = m.rank === rank + 1 ? 1 - tween(f, 0, 12, glide) : 0; // last scene's pin shrinks into its tick
        return <Mark key={m.name} x={x} y={y} k={k} opacity={0.85} />;
      })}
      {shown > 0 && (
        <>
          {/* faint mint glow around the current city, so the eye finds it on the dim map */}
          <div style={{position: 'absolute', left: hx - 340, top: hy - 340, width: 680, height: 680, borderRadius: 340, background: `radial-gradient(circle, ${ROLE.buying}2e 0%, ${ROLE.buying}12 40%, transparent 70%)`, opacity: shown}} />
          <div style={{position: 'absolute', left: hx - 40, top: hy - 40, width: 80, height: 80, boxSizing: 'border-box', borderRadius: 40, border: `3px solid ${ROLE.buying}`, opacity: (1 - ring) * 0.9, transform: `scale(${0.3 + ring * 1.2})`}} />
          <Mark x={hx} y={hy} k={1} lift={lift} opacity={shown} />
          <div style={{position: 'absolute', left: hx, top: hy + 14 - lift, transform: 'translateX(-50%)', opacity: shown, whiteSpace: 'nowrap', fontFamily: FONT.text, fontWeight: 700, fontSize: labelPx, color: C.text, textShadow: '0 2px 8px #000'}}>
            {SHORT[byRank(rank).name] ?? byRank(rank).name}
          </div>
        </>
      )}
    </>
  );
};

/** Feathers the map layer's four edges by the same amount, so the extruded map's cut-off edges and the dark side strips fade out evenly instead of ending in hard lines. */
const EDGE = 140;
const feather = (W: number, H: number): React.CSSProperties => ({
  WebkitMaskImage: `linear-gradient(90deg, transparent 0, #000 ${EDGE}px, #000 ${W - EDGE}px, transparent ${W}px), linear-gradient(180deg, transparent 0, #000 ${EDGE}px, #000 ${H - EDGE}px, transparent ${H}px)`,
  maskImage: `linear-gradient(90deg, transparent 0, #000 ${EDGE}px, #000 ${W - EDGE}px, transparent ${W}px), linear-gradient(180deg, transparent 0, #000 ${EDGE}px, #000 ${H - EDGE}px, transparent ${H}px)`,
  WebkitMaskComposite: 'source-in',
  maskComposite: 'intersect',
});
const FEATHER = feather(W, H);

const Layer: React.FC<{fade: number; w?: number; h?: number; children: React.ReactNode}> = ({fade, w = W, h = H, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, pointerEvents: 'none', opacity: fade}}>{children}</div>
);

/** CSS camera: the flat map under one scale-and-translate. Kept as the fallback for USE_3D_CAMERA = false. */
const MapCameraCss: React.FC<MapCameraProps> = ({rank, local: f, frames, skipRanks}) => {
  const {beats, cam, blur, fade} = useMapState(rank, f, frames);
  if (fade <= 0.001) return null;
  return (
    <Layer fade={fade}>
      <div
        style={{
          position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', opacity: MAP_OPACITY, filter: blur > 0.15 ? `blur(${blur}px)` : undefined,
          transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.z}) translate(${-cam.cx}px, ${-cam.cy}px)`,
        }}
      >
        {STATE_PATHS}
      </div>
      <MapMarks rank={rank} f={f} tPin={beats.tPin} project={(p) => toScreen(p, cam)} skipRanks={skipRanks} />
    </Layer>
  );
};

/* ---- 3D camera: the same flight, driven through a real perspective camera over the extruded map */
const SCRATCH = new THREE.Vector3();

/**
 * Puts a perspective camera where the flat camera `c` would be: it looks at the city's point on the map top, at the distance that
 * reproduces the flat camera's zoom (CAM_D / z), tilted CAM_TILT degrees, and the view is shifted so that point lands on screen
 * at (tx, ty) rather than at the centre. Pure function of `c`, so the canvas camera and the label projection always agree.
 */
const placeCamera = (cam3: THREE.PerspectiveCamera, c: Cam, fr: MapFrame = LANDSCAPE) => {
  const [lx, ly] = toWorld(c.cx, c.cy);
  const d = (CAM_D / c.z) * (fr.h / H); // keeps one map pixel = one screen pixel at z = 1 in a taller or shorter frame
  const t = ((c.tilt ?? CAM_TILT) * Math.PI) / 180;
  cam3.position.set(lx, ly - d * Math.sin(t), MAP_DEPTH + d * Math.cos(t));
  cam3.up.set(0, 1, 0);
  cam3.lookAt(lx, ly, MAP_DEPTH);
  cam3.setViewOffset(fr.w, fr.h, fr.w / 2 - c.tx, fr.h / 2 - c.ty, fr.w, fr.h);
  cam3.updateProjectionMatrix();
  cam3.updateMatrixWorld();
};

/** Places the canvas camera on every commit (Remotion changes the props frame by frame). */
const CameraRig3D: React.FC<{cam: Cam; fr: MapFrame}> = ({cam, fr}) => {
  const {camera} = useThree() as {camera: THREE.PerspectiveCamera};
  useLayoutEffect(() => {
    placeCamera(camera, cam, fr);
  });
  return null;
};

const MapCamera3D: React.FC<MapCameraProps> = ({rank, local: f, frames, frame: fr = LANDSCAPE, skipRanks}) => {
  const {beats, cam, blur, fade} = useMapState(rank, f, frames, fr);
  // built once and shared: geometry, materials and the camera used to project the labels
  const map = useMemo(() => buildMap(), []);
  const mats = useMemo(
    () => ({
      cap: new THREE.MeshLambertMaterial({color: COL.top}),
      side: new THREE.MeshLambertMaterial({color: COL.edge}),
      outline: new THREE.LineBasicMaterial({color: '#e8eef7', transparent: true, opacity: 0.7, toneMapped: false}),
    }),
    [],
  );
  const projCam = useMemo(() => new THREE.PerspectiveCamera(FOV, fr.w / fr.h, 10, 9000), [fr.w, fr.h]);
  if (fade <= 0.001) return null;
  placeCamera(projCam, cam, fr);
  const project = (p: [number, number]): [number, number] => {
    const [x, y] = toWorld(p[0], p[1]);
    SCRATCH.set(x, y, MAP_DEPTH).project(projCam);
    return [((SCRATCH.x + 1) / 2) * fr.w, ((1 - SCRATCH.y) / 2) * fr.h];
  };
  return (
    <Layer fade={fade} w={fr.w} h={fr.h}>
      {/* only the states live in the canvas, dimmed and softened like the CSS map; pins, ticks and the label stay crisp on top */}
      <div style={{position: 'absolute', left: 0, top: 0, width: fr.w, height: fr.h, opacity: fr.opacity ?? MAP_OPACITY, filter: blur > 0.15 ? `blur(${blur}px)` : undefined, ...(fr === LANDSCAPE ? FEATHER : feather(fr.w, fr.h))}}>
        <ThreeCanvas width={fr.w} height={fr.h} camera={{fov: FOV, near: 10, far: 9000, position: [0, 0, CAM_D]}} gl={{antialias: true, alpha: true, preserveDrawingBuffer: true}} style={{position: 'absolute', left: 0, top: 0}}>
          <ambientLight intensity={0.55} />
          <directionalLight position={[-700, -600, 1300]} intensity={2.2} color="#fff1dc" />
          <CameraRig3D cam={cam} fr={fr} />
          <mesh geometry={map.caps} material={mats.cap} />
          <mesh geometry={map.sides} material={mats.side} />
          <lineSegments geometry={map.outline} material={mats.outline} />
          <Sync />
        </ThreeCanvas>
      </div>
      <MapMarks rank={rank} f={f} tPin={beats.tPin} project={project} w={fr.w} h={fr.h} labelPx={fr.labelPx} skipRanks={skipRanks} />
    </Layer>
  );
};

/**
 * The persistent countdown map. Video2 mounts it behind the scene content for the active city (`local` = scene-local design frame).
 * Timing comes from cityBeats (tPin) and MAP_FLY, so picture and sound stay on the voiceover cues.
 */
export const MapCamera: React.FC<MapCameraProps> = (p) => (USE_3D_CAMERA || p.frame ? <MapCamera3D {...p} /> : <MapCameraCss {...p} />); // a portrait frame always uses the 3D camera
