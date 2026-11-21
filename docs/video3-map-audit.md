# Map audit: video 1 (`main`) and video 2 (`video-2`)

Audit only; no code was changed. Read from fresh clones of `main` (HEAD 1142eeb) and `video-2` (HEAD 9e3616a). Nothing was rendered, so everything about look and speed is read from code and comments, not seen. Where a point is inferred rather than read, it says so.

Shared by both videos: `three@^0.166.1`, `@remotion/three@4.0.250`, `d3-geo`, `topojson-client`, `us-atlas` (`states-10m.json`), `@react-three/fiber` (used through `@remotion/three`). No mapbox, no globe, no tiles, no `world-atlas` in either. Both build every state from the same d3 `geoAlbersUsa` projection in `src/components/USMap.tsx` (fitted to the 1920x1080 frame with a margin), so Alaska and Hawaii are the usual inset composite, not true geography.

---

## Video 1 (`main`): 3D buying-power map of the 50 states

### Files, components, libraries
- `src/components/USMap.tsx`: projection, `GEO` (per-state SVG path `d`, centroid, bounds), `geoOf(name)`, and a flat SVG `USMap` (used by Shot 5).
- `src/three/geometry.ts`: turns each state's SVG path string into an extruded, bevelled `THREE.ExtrudeGeometry`. Parses `M/L/Z` with a regex, decimates (0.7 px), smooths coastlines (4 passes of [1 2 1], corners and long borders locked), `toCreasedNormals` at 35 degrees, then resets cap normals to flat. Also holds the height rule (`top = (100 - BEA price index) * K`, K = 6) and the emerald-to-red colour ramp.
- `src/three/State3D.tsx` (one mesh per state), `src/three/Map3D.tsx` (all 50 states, reveal logic), `src/three/scene.tsx` (`MapLights`, `Env`, `CameraRig`, `Sync`, `Pin3D`, `radialTexture`), `src/three/camera.ts` (FOV 32, `CAM_D`, `toWorld`), `src/three/Shot1Scene.tsx` (cold open: two states).
- Mounted by `src/components/RankReveal.tsx` (every countdown reveal, in `ThreeCanvas` inside `MotionBlur`) and `src/shots/Shot1.tsx`. `Shot5.tsx` uses the flat SVG map. `CoinStack.tsx` is also a `ThreeCanvas` but is not a map.

### Geometry
- Extruded states on a floor plane, viewed through a perspective camera (not a globe, not a flat tilted plane). Height is data: cheap states stand tall above the "US average" plane (z = 0), expensive ones sit below it.
- Bevel (size 2, thickness 2.6, 3 segments), rim outline as `lineSegments` with a draw range so it can "trace itself".
- Unrevealed states are flat grey slabs (`#2a3850`, 2.5 units) so the map never shows the winner early; states from earlier reveals stand at full height and colour.

### Camera
- Perspective, FOV 32. `CameraRig` places it by target + distance + pitch (0 = straight down) + yaw; with pitch 0 it reproduces the flat 2D map exactly.
- Overview pose: dist 1.3 x CAM_D, pitch 60, yaw -5. Each reveal: a whip-in fly (about 2.4 s full, faster in the short variant, eased by `camEase`) to the state at pitch about 51, yaw about -18 with a slow drift, `offsetX` (view offset) keeps the state left of the text column, then a 1.2 s pull-back to the overview pose for the next reveal. Camera pose is a pure function of the frame; motion blur is derived from the frame-to-frame pose change.
- Cold open: pitch 36 to 30, yaw sways by about 3 degrees, two states side by side on a shared scale.

### Lighting and materials
- Physical-unit lights, `TUNE` in `scene.tsx`: ambient 0.25, hemisphere (`#9ad7ff` / `#0a1d38`) 0.55, warm key (`#fff1dc`, 2.1, upper left, 2048 shadow map, shadow radius 6), cold cyan rim (`#5ad8ff`, 2.4), `RoomEnvironment` PMREM environment (0.38), fog `#07162b` 2600 to 6500, shadow-catcher floor, optional point light + additive sprite glow under the current state.
- `meshPhysicalMaterial`: roughness 0.5, metalness 0.12, clearcoat 0.22, emissive in the state's own colour for the pulse. Pin: amber `#FF9A1F` cone + sphere with a white speck, amber ripple rings over a dark under-ring.
- Colour ramp: `#19C37D` (most buying power) through teal, slate blue `#2F5E8C`, purple `#7A4A7A`, to `#FF5C5C`. Whole comp goes through `Grade` (bloom, S-curve, split tone, lens dust) and `Aberration` on slams.

### Labels and city marks
- State name, rank and numbers are HTML overlays beside the canvas, not 3D text. A scrim darkens the map behind the text column.
- Marks are states (the unit is a state, not a city); a 3D pin drops on the centroid with a ripple (`Pin3D`, size converted to screen pixels via camera distance).

### Timing to the voiceover
- Each reveal is a fixed beat grid (`T` full: fly 1 s, name 3 s, BEA 6 s, dollars 8 s, fact 15 s, rail 20.4 s, lock 21 s, end 25 s; `T_FAST`: end 15 s) in design seconds; the state rises when the camera is `RISE_FLY_P` of the way through its fly. A module-load check throws if the beats no longer fit. Voice clips are placed on these beats (inferred from `timeline.ts` and `voiceover-manifest.json`; only Shot 3's length is stretched to its narration, per the comment in `timeline.ts`). Not word-cued per word like video 2/3.

### Render cost and flags
- `remotion.config.ts`: PNG frames, `setScale(2)` (4K by default), ANGLE GL backend, `delayRender` timeout 300 s ("the countdown's 3D map reveals compile 50-state WebGL geometry + shadows on the first frame").
- CI: `--concurrency=4` (public repo gives 4 vCPUs; was 2), `--crf=14 --x264-preset=fast` in resume, `--timeout=1200000` and up to 3 attempts per piece because a piece that starts mid-scene compiles the geometry cold. `render.yml` splits the video into 40 groups. Bloom in `Grade` is flagged as the slowest part (`BLOOM` switch).
- Heaviest items: 50 `meshPhysicalMaterial` meshes with bevels, shadow pass at 2048, PMREM generation per `Env` mount, `MotionBlur` re-rendering the canvas, `Sync` rendering again after every commit.

### Fragile
- Geometry is built by regex-parsing SVG path strings: it only understands `M/L/Z` (breaks if d3 ever emits arcs or curves).
- Hand-tuned smoothing thresholds (65 degrees, 4 px) and area cut-off (6 px^2) so shared state borders match; changing the projection changes them.
- Cold-frame cost: any render that starts mid-reveal pays the whole geometry build; needs the long timeout.
- Pin size, ring size and text scrim are tuned by eye for the reveal framing; `Sync` must stay the last child in the canvas.
- DC and Puerto Rico are not in the data, so they default to price index 100.
- Shots 3 and 55 matched the search but I did not inspect them (the 3D change note says shots 3, 5, 6 stay 2D).

---

## Video 2 (`video-2`): 10-metro pin map

### Files, components, libraries
- `src/video2/MetroMap.tsx` (601 lines) holds everything: `MetroMap3D` (the intro "10 METRO AREAS" flight), `MetroMapCss` (old CSS-tilt fallback), `MapCamera` / `MapCamera3D` / `MapCameraCss` (the persistent map behind each countdown city), `MapMarks`, `cameraAt`, `buildMap`.
- Uses `src/three/scene.tsx` (`Sync`, `radialTexture`) and `src/three/camera.ts`. There is no `Map3D`/`geometry.ts` here. Beats come from `src/video2/beats.ts` (`methodBeats().tMap`, `cityBeats(rank).tPin`, `MAP_FLY = 30`); mounted from `scenes.tsx` (intro map) and `Video2.tsx` (`MapCamera`).
- Switches: `USE_3D_MAP` and `USE_3D_CAMERA` (both true); `false` falls back to the CSS versions.

### Geometry
- All 50 states as one flat slab: `ExtrudeGeometry` depth 12, no bevel, `curveSegments` 1, merged into three buffers (top caps, side walls, one outline). Outline simplified at 1.2 px, islands under 12 px^2 dropped. Bottom lid is thrown away. Uniform for every state: the map carries no data.
- The CSS fallback is "2D with perspective": `perspective: 2200`, `rotateX(42deg)`, nine stacked darker copies for thickness.
- Pins are geography only (ten metros by lon/lat through the same projection). West-to-east sweep so it reads as a pan, not countdown order.

### Camera
- Intro (`MetroMap3D`): one `CatmullRomCurve3` spline (position and look-at) through ten keys, one per pin, starting at dist 1500 / pitch 47 left of centre, pushing in (1080 down to 800) and tilting 45 to 39 degrees as it passes each pin, then settling to a wide shot (dist 2000, pitch 41) over `FLIGHT_END` = 138 frames; a further 5 % push-in during the hold.
- Countdown (`MapCamera3D`): a flat "Cam" (map point, zoom, screen anchor, tilt) is turned into a perspective camera with `setViewOffset` so the city's pin sits at screen (960, 640). Each scene: a 30-frame cubic fly from the previous city (wide shot for #10) with a 30 % mid-flight zoom-out dip, sideways bow on long hops, tilt 38 degrees (swells by 9 on long hops), 36-frame zoom-in, then a 4 % drift about the pin only. Zoom 4.2, or 6.4 for New York, Philadelphia and Washington.
- Same FOV 32 as video 1.

### Lighting and materials
- Deliberately light: `ambientLight` 0.55 + one `directionalLight` 2.2 (`#fff1dc`), no shadows, no environment map, no fog. `MeshLambertMaterial` caps `#0c2342` and sides `#1f4a78`; outline emerald (intro) or `#e8eef7` at 0.7 (countdown); pins `MeshStandardMaterial` in `ROLE.buying` (mint) with emissive 0.55.
- Countdown map is dimmed (`MAP_OPACITY` 0.68), feathered at the edges, and blurred only while flying.

### Labels and city marks
- Intro: labels are HTML, positioned by projecting each pin through the same camera, one readable size at any distance, side chosen per city (`LABEL_DIR`) to keep the north-east apart. Countdown: HTML `MapMarks` over the canvas: small mint ticks for cities already revealed (unrevealed cities are not drawn, to avoid spoilers), the current city's pin with slam drop, ring pulse, 680 px radial glow and label.
- Pin geometry: stem + ball, ring and ground glow planes (additive, `radialTexture`).

### Timing to the voiceover
- Beats are cued to words through `cue()` in `beats.ts`: `tMap` rides the word "metro" in the method clip; each city's `tPin` comes from `cityBeats`; pins land every `PIN_STEP` = 9 frames from `at + 26`; the camera is a pure function of the scene-local frame, so picture and sound share the same cues.

### Render cost and flags
- Same `remotion.config.ts` as video 1 (ANGLE, scale 2, 300 s timeout). `render.yml`: 40 groups, `--concurrency=4 --crf=18 --x264-preset=veryfast`, 4K unless `--scale=1`.
- Much cheaper than video 1: three draw calls for the whole map, Lambert, no shadow pass, no PMREM. The intro mounts 4 frames early (invisible) so GL setup is not paid on the first visible frame.
- `Video2Audio` exists because rendering the audio of the real comp steps through all 32,908 frames of the heavy visuals ("map, 3D coins, blur").

### Fragile
- The camera and the marks must agree: `placeCamera` drives both the canvas and the projection camera for labels and ticks; any change to one without the other puts labels off the map.
- `PIN_SCREEN` (960, 640) is coupled to the coin stack's `PIN_X/PIN_Y/STACK_TOP` in `scenes.tsx`; moving one breaks the other.
- `cameraAt` is coupled to `MAP_FLY` and the scene length; the pin drop is coupled to `tPin`.
- Hand-placed label offsets per city (`LABEL_DIR`) and zoom exceptions for three Northeast cities.
- `USE_3D_*` flags keep dead CSS fallbacks alive; the CSS map and the 3D map can drift apart.
- Module-level `built` cache (map geometry) and `radialTexture` singleton are shared across compositions in one page.

---

## What video 3 must NOT reuse
- The extruded 50-state map as a hero in any form (flat slab or buying-power towers): it is the identity of both earlier videos.
- Height-by-price-index states and the emerald-to-red state ramp (video 1's signature).
- Amber pin with ripple (video 1) and mint ball-on-stem pin with ring and glow (video 2); the west-to-east pin sweep; mint ticks for revealed cities; the "10 METRO AREAS" header and caption.
- The persistent map behind the countdown scenes with the pin fixed at screen (960, 640), the fly-between-cities camera (30-frame cubic, dip, bow) and the 38-degree tilt.
- The overview-to-state whip-in with pull-back (video 1's reveal camera) and its offset-left framing.
- The CSS-tilt stacked-layer map (`MetroMapCss`).
- The 50-state geometry build (regex-parsed SVG path, bevels, 2048 shadow map, PMREM): too slow cold, needs the 300 s to 1200 s timeouts.
- The same projection and the same palette on the same dark navy: `geoAlbersUsa` composite with the AK/HI inset, mint/amber/red roles on a navy floor, FOV 32 at a 30 to 60 degree pitch.
- Imports from `src/three/` (`MapLights`, `Env`, `Pin3D`, `CameraRig`) and `src/video2/MetroMap.tsx`.

## Free visual territory (styles neither video uses)
- No geography at all: ten city "skylines" or building silhouettes scaled by rent, or ten towers in a row on one baseline (a skyline chart).
- Tile-grid or hex cartogram: one equal tile per metro in rough position, so Houston and Miami are not tiny dots next to New York.
- Dot-matrix or LED-board map: dots on a lattice, lit and coloured, no outlines.
- Isometric or paper-cut layered model: stacked flat sheets with hard offset shadows, no perspective camera, no bevels.
- Topographic contour lines (rent or gap as terrain), drawn as lines only.
- Transit-map or schematic network: ten stations on a line or ring, distance in time rather than miles.
- Arcs and flows: great-circle style arcs between cities, or a "paycheck to rent" flow ribbon from each metro.
- Globe or orbit view (neither uses a globe): ten points on a sphere, or a flat world strip with US metros marked.
- Street-grid detail of a single metro (one block pattern per city) rather than the country.
- Print and light looks: a newspaper or blueprint plate on a light background, instead of the navy floor.
- Small multiples of ten identical mini-panels (each a bar or a block) with no map.
- Camera: a locked orthographic or straight-down view (no pitch), or a lateral track along a row of objects, instead of a perspective fly over a plane.
