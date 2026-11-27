# Kit progress — `src/kit/` (branch `kit-ios`, off `video-4`)

## Built

| Commit | What |
| --- | --- |
| `kit: move iOS motion…` | `src/kit/motion/`: `iosSpring`, `SPRING`, `iosEase`, `cubicBezier`, `enter`/`leave`, `enterStyle`, `idleDrift`, `heartbeat`, `microEvent`, `travelBlur`, new `gatedTravelBlur` (0 at ≤1px/frame), `staggerDelay`, time helpers. Seconds-based, `fps` param (default 60). `src/video4/motion4.ts` now re-exports frame-based adapters with the same signatures. |
| `kit: tokens…` | `src/kit/tokens/`: `Theme` type, `createTheme(overrides, base)`, `midnight` / `light` / `mono`, `themes`, `getTheme`, `ThemeProvider` + `useTheme`, `CANVAS` presets, `buildGlassTiers`, helpers (`unit`, `px`, `space`, `radius`, `safeRect`, `toFrames`, `toSeconds`, `ease`, `shadowCss`), `textStyle`, `<Text>`, `tabularNums`, `rgba`. |
| `kit: Glass primitive…` | `src/kit/glass/`: `<Glass tier>` for card / pill / chip / sheet, pure `glassStyle()` and `shimmerState()`. Not wired into video4. |
| `kit: tokens demo…` | `src/kit/demo/`: `Kit-Tokens-Demo` (16:9 @ 60), `Kit-Tokens-Demo-Vertical` (9:16 @ 60), `Kit-Tokens-Demo-30fps`; kit-only `entry.tsx`; stills in `docs/previews/kit/` (JPEG q92). |
| `kit: transitions…` | `src/kit/transitions/`: `<TransitionScene>` (outgoing/incoming, start + duration in **seconds**, `theme` for canvas/fps), six transitions (`push`, `blurDissolve`, `sheet`, `zoomThrough`, `matchedGeometry` with `<MatchedElement id rect>`, `wipeMask`) as pure `(progress, ctx) => layers` functions, `transitionProgress` (iOS spring renormalised to land on exactly 1, or `iosEase`), kit-local `<MotionBlur>` (px/frame, gated at 1 px/frame, <= 20px), `auditTransition`, optional `useTransitionProgress` hook. Demo: `Kit-Transitions-Demo` (16:9 @ 60), `-Vertical` (9:16 @ 60), `-30fps`; 42 JPEG stills (25/50/75% of every transition at 16:9 and 9:16, 50% at 30 fps) in `docs/previews/kit/transitions-*.jpg`. Scripts: `scripts/kit-audit.mjs`, `scripts/kit-stills.mjs`. |

READMEs: `motion/`, `tokens/`, `glass/`, `transitions/`, `audio/`, `demo/`. Everything is exported through `src/kit/index.ts`.

## Audio (`src/kit/audio/`) — built in this pass

| Commit | What |
| --- | --- |
| `kit: audio SFX synth…` | `scripts/kit_make_sfx.py` (numpy + scipy only, seeded): 13 families x 3 variants (`tap`, `tick`, `pop`, `whoosh-soft`, `whoosh-fast`, `swipe`, `slide`, `rise`, `fall`, `chime-success`, `soft-warn`, `number-tick`, `impact-soft`), 48 kHz / 24-bit, 6 ms fade-in / 10 ms fade-out, every file peak -3.00 dBFS. `public/kit/sfx/manifest.json` (name, duration, peak time, active RMS, LUFS estimate), copy in `src/kit/audio/sfx-manifest.json`. Pre-panned stereo `@L` / `@R` files for pan (118 files, ~9 MB). |
| `kit: cue system…` | `cues.ts`: `cue(name, atSeconds, {gain, pan, variant, anchor})`, `resolveCues` (seeded variants, limits), `<CueTrack>` (`<Sequence><Audio/></Sequence>` per cue), `formatCueTable`. Limits: max 3 simultaneous, no identical file within 120 ms. |
| `kit: motion-linked cues…` | `motionCues.ts`: `enterEvents` (start / peak velocity / 99% settle), `transitionEvents` (start / mid / settle), `numberRollEvents` (start + ticks that thin out as the roll decelerates), `cuesFromMotion(events, rules)`, `anchor: 'peak'` alignment. Reuses `iosSpring` / `iosEase` from `kit/motion`. |
| `kit: ducking…` | `scripts/kit_vo_envelope.py` (RMS per 1/30 s -> JSON; `--demo` writes a synthetic voice + envelope), `ducking.ts` (`createDuck`, `getDuck`, `duckGainPerFrame`, `voiceLevelAt`), `mix.ts` (`sfxGainAt`: SFX duck 6 dB + ceiling so SFX RMS <= voice RMS - 3 dB). |
| `kit: music bed…` | `scripts/kit_make_music.py`: 64 s seamless ambient pad (static open D chord, detuned beating voices, slowly moving harmonic brightness, faint drifting air), 48 kHz / 16-bit stereo, -28 LUFS, peak -17.9 dBFS, ~12 MB. `<MusicBed>` with fades + ducking. |
| `kit: audio demo…` | `Kit-Audio-Demo` (16:9 @ 60), `-Vertical` (9:16 @ 60), `-30fps`: 10 s timeline with every family, fake VO, duck curve, playhead; `docs/kit-audio-cues.txt`; 8 stills `docs/previews/kit/audio-*.jpg`; README. Scripts: `kit-audio-check.mjs`, `kit-audio-table.mjs`, `kit-audio-stills.mjs`. |

### Audio: deviations and judgment calls (please check)

1. **Branch.** Both `video-4` and `kit-ios` exist on origin; I continued on `kit-ios` (it already holds the motion/tokens/glass/transitions kit). The `video-4` branch is untouched.
2. **"No identical SFX within 120 ms" = same file (family + variant).** A different variant of the same family is allowed, so rapid taps alternate variants. If all three variants started within 120 ms the cue is dropped. Consequence: in the demo a 3-digit number roll drops 3 of its 12 ticks. If you meant "same family", `minRepeatSeconds` and the `blocked()` rule in `cues.ts` are the one place to change.
3. **Pan is 3 positions.** Remotion's `<Audio>` has no pan prop, so `pan` selects pre-rendered `@L` / `@R` / centre files (equal-power, +-0.75). Continuous pan would need a different mixing path.
4. **Ducking has a `holdSeconds` (default 0.15)** that is not in your brief, so the duck does not release and re-engage between words. Attack 80 ms / release 400 ms are defined as time to ~95% (time constant = T/3). Default depth 7.5 dB for music, 6 dB for SFX.
5. **"Never louder than the voice-over"** is implemented as SFX RMS (from the manifest, while sounding) <= voice RMS - 3 dB, evaluated per frame on the VO envelope (max over +-0.1 s), only when the voice is above -50 dBFS. It is an RMS rule, not a peak or LUFS rule.
6. **Per-family default levels** (`FAMILY_DEFAULTS`) are my estimates because all files are peak-normalised to -3 dBFS; they have not been tuned by ear.
7. **LUFS in the manifest is an estimate**: K-weighted, ungated mean square over each (<400 ms) file, so useful relatively, not a BS.1770 integrated value.
8. **Music is 16-bit** (SFX are 24-bit as specified) and ~12 MB; the SFX folder is ~9 MB. Both are committed.
9. **`src/Root.tsx`** has one more kit line (`<KitAudioCompositions />`); `kit/demo/entry.tsx` too.
10. **`tsc`** was run once, at the end of the code work (clean, strict, whole repo). Stills, README and this section were written after it; none touch types beyond the demo files already checked.

### Audio: verified

- `node scripts/kit-audio-check.mjs` passes: same seed -> identical resolve; different seed -> different variants; 200 dense random timelines (60 cues each over 8 s) never exceed 3 simultaneous sounds and never start the same file twice within 120 ms; forced duplicate is dropped; peak anchoring lands the loudest sample on the cue time; duck attack reaches ~95% of depth at +80 ms, release ~95% recovered 400 ms after the hold ends, depths 6 and 9 dB reached, and the same curve at 60 and 30 fps; SFX RMS stays >= 3 dB under the voice for all 39 sounds at voice levels -48..-14 dBFS; `enterEvents` settle is exactly 99% of the spring, peak-velocity matches the numeric maximum, `transitionProgressAt` equals the kit's `transitionProgress` (max diff 2.6e-15); number-roll ticks thin out.
- Every SFX file: 48 kHz, 24-bit, peak -3.00 dBFS (read back from the manifest); `ffprobe` confirms format on two files. Energy above 8 kHz is <= 0.65% in the files I spot-checked (no hiss band).
- Music loop: tiled twice, the step across the seam (0.00043) is smaller than the median sample step (0.00082); RMS before/after the seam 0.0316 / 0.0325.
- VO envelope: re-running the script on the written WAV reproduces the stored JSON exactly; an MP3 round-trip through ffmpeg stays within 0.7 dB in speech.
- Demo stills viewed: landscape at 2.0 s and vertical at 9.1 s (cue lanes, dropped cues, duck curve, playhead).

### Audio: NOT verified

- **Nothing has been listened to.** I cannot hear audio here. Timbre, taste, balance between families, whether `chime-success` / `soft-warn` read as gentle, whether `impact-soft` is audible on laptop speakers (centroid ~44 Hz), and whether the three variants of a family differ enough are all unjudged. The numbers above only say the files are clean, correctly levelled and not hissy.
- **No video / audio render and no Studio session.** `<Audio volume={fn}>`, `<Sequence layout="none">`, `<MusicBed loop loopVolumeCurveBehavior="extend">` and the per-frame volume callbacks are type-checked and unit-tested as pure functions, but never played through Remotion's mixer. Parallel rendering (`--concurrency > 1`) is untested; the code is pure, with module-level memoisation only.
- Whether the looped bed keeps its volume curve across the loop boundary under `loopVolumeCurveBehavior="extend"` in a real render.
- The `ducking` envelope on a real voice-over (only a synthetic one and its MP3 version were tried).
- Stills were rendered with `@sparticuz/chromium` (`--gl=swangle`) again, not Remotion's own browser.
- 30 fps was checked with one still and the node checks; no frame-accurate listening test of sub-frame cue offsets (up to half a frame).

## Deviations from the brief (please check)

1. **Shimmer API.** The brief says `(frame, shimmerAtFrame)`; the global rule says seconds only. `<Glass>` takes `frame` (a frame number) and `shimmerAt` / `shimmerDuration` in **seconds**, using `theme.canvas.fps`.
2. **Backdrop blur > 20px.** The "no blur > 20px" rule is about full-layer `filter: blur()`; the glass tiers use `backdrop-filter` at 24px (card, pill), 28px (sheet), 16px (chip), matching video 4. No layer `filter: blur()` exists in the kit apart from `enterStyle`'s per-element ≤8px blur. If you meant the rule to cover backdrop-filter too, lower `blurPx` in `glassTiers.ts` (one place).
3. **Motion move was included** although it is not in this task's numbered list; it was needed so the tokens reuse the iOS springs and so the rest of the kit does not depend on video4. `microEvent` in the video4 adapter keeps whole-frame quantisation of cadence/pulse; the kit version is pure seconds.
4. **`src/Root.tsx` was edited** (one import + `<KitDemoCompositions />`) to register the demos. Revert it if you want the kit fully out of Root; `src/kit/demo/entry.tsx` works on its own.
5. **Fonts.** Themes ship generic iOS-style stacks (`-apple-system, "SF Pro…", Inter, system-ui`). A video that loads Clash Display / Satoshi passes `createTheme({fonts: {...}})`; midnight does not hard-code them to stay video-agnostic. Weights are 600 / 700 in all themes.
6. **Process:** `tsc` was run more than once during the work (not only at the end); the last run is after the final commit.

## Transitions: deviations and caveats (please check)

1. **Branch history.** I started on a fresh local `kit-ios` and my push was rejected because `origin/kit-ios` already had the motion/tokens/Glass work. I did not force-push: the transitions were rebuilt on top of `origin/kit-ios` (my own motion move and `tokens.ts` were dropped in favour of the existing ones) and pushed as a fast-forward.
2. **API shape.** `<TransitionScene>` takes `theme` (not separate fps/width/height props); `motionBlur` defaults to off. Direction means the way the content (or wipe edge) travels. `response` defaults to 0.95 x duration; with the spring that means at 25/50/75% of the *time* the progress is about 0.49 / 0.84 / 0.96, so zoomThrough's outgoing is already invisible at the 50% still.
3. **Incoming-over-outgoing layering.** To avoid a both-half-opaque frame, blurDissolve/matchedGeometry ramp the incoming over a still-opaque outgoing. This assumes scenes paint their own background; with transparent scenes you would see the outgoing under the incoming.
4. **Directional blur is wrapped per layer, not per element inside a scene**, and only on translating layers (push, sheet, matched morph box). zoomThrough/blurDissolve use a Gaussian blur (<= 16px). No `CameraMotionBlur` is used anywhere.
5. **`src/Root.tsx`** has one more line (`<KitTransitionsCompositions />`) next to the existing kit demo.
6. **`tsc`** was run four times in total over the two attempts (an early run, a run that caught a demo prop-type error, a confirmation, and a final run on the rebuilt branch), not once at the end.

## Transitions: verified

- `node scripts/kit-audit.mjs` passes on the final code: 6 kinds x (1920x1080@60, 1080x1920@60, 1920x1080@30) x durations 0.4/0.8/1.5 s x spring/ease/short-response: progress monotonic, exactly 0 then exactly 1; outgoing opacity exactly 0 and incoming fully shown/unmasked at the end; layer blur <= 20px; no frame with both layers at ~half opacity and static. Server-render checks: only outgoing before start, both mounted mid-window, outgoing unmounted at and after the end, one morph copy per side for matchedGeometry and a single copy after it.
- Stills viewed on a contact sheet (16:9), plus the vertical sheet and matched stills earlier.

## Transitions: not verified

- No video render, no Studio session, no `--concurrency > 1` run; parallel-safety is by construction (primitives take `frame`, no clock reads, no `Math.random`).
- Real-time feel of the springs and motion blur at speed is unchecked beyond single frames. 30 fps and vertical were checked by audit and stills only.
- `matchedGeometry` registers rects during render; a memoized scene that skips re-rendering would not register. Different aspect ratios are uniformly fitted, not stretched.
- Stills again use the `@sparticuz/chromium` build (`--gl=swangle`), not Remotion's own browser.
- video4 is not switched onto the kit's `<MotionBlur>` or transitions.

## Verified (motion/tokens/glass work, from the earlier session)

- `tsc --noEmit` passes (strict) across the repo.
- Old vs new `motion4.ts`: `enter`, `leave`, `idleDrift`, `heartbeat`, `microEvent`, `travelBlur` compared over frames -5…399, four responses, three start frames: max abs diff 2.8e-14.
- No imports from `src/video2|3|4` in `src/kit`; no `useCurrentFrame` outside `kit/demo`; `src/motion.ts` and `src/clock.ts` unchanged vs `origin/video-4`.
- `createTheme` does not mutate built-ins; invalid canvas throws; `unit()` is 1 at 1920x1080 and 1080x1920; `toFrames` gives 90 @ 60 fps and 45 @ 30 fps for 1.5 s; the same on-screen speed gives fps-scaled blur length.
- Stills rendered and visually inspected: landscape (mid-shimmer + settled), vertical, 30 fps. All four tiers read correctly in all three themes.

## Not verified

- **No video render, no Studio session, no parallel render.** Only single stills. "Safe in the parallel renderer" holds by construction (pure functions of props), not by test.
- **Stills were rendered with a third-party Chromium** (`@sparticuz/chromium` 123, `--gl=swangle`) because Remotion's own Chrome download is blocked in this sandbox. Backdrop-filter and mask-composite output may differ slightly from your normal Chrome.
- **video4 itself was not rendered** (e.g. `V4-Hook-Test`); only type-checked and numerically compared at the motion layer.
- **Fonts:** the stills use the system fallback, not the project's fonts.
- **30 fps** was checked with one still (frame 75); shimmer timing at 30 fps is by calculation.
- **Light theme legibility:** semantic colours were darkened for contrast on bright glass by eye only, no contrast-ratio check. The 9:16 safe-area insets (title 10% top / 22% bottom) are my estimate of Shorts/Reels UI, not measured.
- Theme `blurPx` / shadow values scale with `unit()` (4K gives 2x); not tried.

## Left to do

- Kits not started: ambient background, number roll, morph pill, icon set, slow push / camera, directional `MotionBlur`; these still live in `src/video4/components` and `src/components`.
- Migrate video4 (`GlassCard`, `MorphPill`, `tokens4`) onto `<Glass>` + a `video4` theme, and confirm pixel parity.
- Unit tests for the pure functions (`createTheme`, `safeRect`, `shimmerState`, motion).
- A top-level `src/kit/README.md` index.
- Optional: a contrast checker for themes; a `compose` helper to chain `enter` with `<Glass>` without making a backdrop root.

## Security note

The GitHub token was used as a one-off auth header for clone, fetch and push only. It is not stored in the repo, remote URL or git config. Please revoke it now.
