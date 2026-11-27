# Kit progress — `src/kit/` (branch `kit-ios`, off `video-4`)

## Built

| Commit | What |
| --- | --- |
| `kit: move iOS motion…` | `src/kit/motion/`: `iosSpring`, `SPRING`, `iosEase`, `cubicBezier`, `enter`/`leave`, `enterStyle`, `idleDrift`, `heartbeat`, `microEvent`, `travelBlur`, new `gatedTravelBlur` (0 at ≤1px/frame), `staggerDelay`, time helpers. Seconds-based, `fps` param (default 60). `src/video4/motion4.ts` now re-exports frame-based adapters with the same signatures. |
| `kit: tokens…` | `src/kit/tokens/`: `Theme` type, `createTheme(overrides, base)`, `midnight` / `light` / `mono`, `themes`, `getTheme`, `ThemeProvider` + `useTheme`, `CANVAS` presets, `buildGlassTiers`, helpers (`unit`, `px`, `space`, `radius`, `safeRect`, `toFrames`, `toSeconds`, `ease`, `shadowCss`), `textStyle`, `<Text>`, `tabularNums`, `rgba`. |
| `kit: Glass primitive…` | `src/kit/glass/`: `<Glass tier>` for card / pill / chip / sheet, pure `glassStyle()` and `shimmerState()`. Not wired into video4. |
| `kit: tokens demo…` | `src/kit/demo/`: `Kit-Tokens-Demo` (16:9 @ 60), `Kit-Tokens-Demo-Vertical` (9:16 @ 60), `Kit-Tokens-Demo-30fps`; kit-only `entry.tsx`; stills in `docs/previews/kit/` (JPEG q92). |

READMEs: `motion/`, `tokens/`, `glass/`, `demo/`. Everything is exported through `src/kit/index.ts`.

## Deviations from the brief (please check)

1. **Shimmer API.** The brief says `(frame, shimmerAtFrame)`; the global rule says seconds only. `<Glass>` takes `frame` (a frame number) and `shimmerAt` / `shimmerDuration` in **seconds**, using `theme.canvas.fps`.
2. **Backdrop blur > 20px.** The "no blur > 20px" rule is about full-layer `filter: blur()`; the glass tiers use `backdrop-filter` at 24px (card, pill), 28px (sheet), 16px (chip), matching video 4. No layer `filter: blur()` exists in the kit apart from `enterStyle`'s per-element ≤8px blur. If you meant the rule to cover backdrop-filter too, lower `blurPx` in `glassTiers.ts` (one place).
3. **Motion move was included** although it is not in this task's numbered list; it was needed so the tokens reuse the iOS springs and so the rest of the kit does not depend on video4. `microEvent` in the video4 adapter keeps whole-frame quantisation of cadence/pulse; the kit version is pure seconds.
4. **`src/Root.tsx` was edited** (one import + `<KitDemoCompositions />`) to register the demos. Revert it if you want the kit fully out of Root; `src/kit/demo/entry.tsx` works on its own.
5. **Fonts.** Themes ship generic iOS-style stacks (`-apple-system, "SF Pro…", Inter, system-ui`). A video that loads Clash Display / Satoshi passes `createTheme({fonts: {...}})`; midnight does not hard-code them to stay video-agnostic. Weights are 600 / 700 in all themes.
6. **Process:** `tsc` was run more than once during the work (not only at the end); the last run is after the final commit.

## Verified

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

The GitHub token was used once, as a one-off auth header for clone and push. It is not stored in the repo, remote URL or git config. Please revoke it now.
