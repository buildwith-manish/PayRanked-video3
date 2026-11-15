# PayRanked notes

Video 1 is tagged `video-1` (commit c2dc658). Video 2 is built on the `video-2` branch.

## Lessons from video 1 (do not repeat)
- Voiceover first. Every shot's length = its voiceover + about 0.4 s (scripts/vo_layout.py). No fixed 15/25 s city slots.
- No cards held for reading time; a card stays as long as its words take to say.
- A camera move or animated number every 2 to 3 s; a new picture at least every 20 s; no silence over 0.6 s.
- Check the pace at 2x speed before rendering.
- Headless 3D is slow (300 s frame timeout in remotion.config.ts). Use cheap fake glass, no physical transmission.

## Video 2 status
- src/video2/Video2.tsx and src/timeline2.ts are placeholders; durations come from the recorded clips later.
- src/data/metros.json is filled from the verified data file (14 Nov 2026). Derived fields (wageAfterPrices, rentShareOfWagePct) are our calculations, not official. Atlanta/Chicago and Dallas/Phoenix are near-ties in wage-after-prices (differences of $19 and $7 before rounding): do not make a claim that depends on their order.
- Tax rules re-checked 14 Nov 2026 (PA 3.07%, AZ 2.5%, NY State schedule, CA SDI $550 and NY PFL about $187 are listed separately, not in take-home). Still open: PA rate page is not year-specific; BEA 2025 release is scheduled 10 Dec 2026 and whether it has metro price levels is unconfirmed. Plan: publish video 2 in November on 2024 data; revisit after 10 Dec.
- scripts/vo_*.py, make_music.py, export-timing.mjs, dump-cues.mjs, mix_check.py still point at video 1 paths/timeline and must be adapted before use.

## Video 2: editing and pacing layer (point 4)
- src/video2/camera.tsx: SceneCamera wraps every scene. Whip-in and whip-out with directional blur between scenes, slow drift alternating per scene, punch-ins on rank slams, a slow build (push-in, darker, tighter) at the end of #2 and the rent break, and an impact flash into #1 (mint) and the twist (purple). Configured per scene in Video2.tsx.
- scripts/pace_audit.py [limit_s]: lists shots with long speech. Longest stretches with only one new element: the twist (clips of 15-17 s), takeaway and outro. Add extra beats there next.
- Fixed: the "NEXT" teaser used to overlap the Other services bar; it now sits below the bars.
- Not reviewed as motion: only still frames were rendered. Check the whip speed and blur in npm run dev.

## Video 2: consistency and polish
- src/video2/system.ts is the one place for repeated values: MOTION.countFrames (every counting number, on the `roll` curve), MOTION.recedeFrames (an earlier beat softening), SAFE (title-safe area: 96 px sides, 54 px top, nothing below y = 1032).
- Fonts: src/fontshare/load-fonts.ts now holds each frame (delayRender) until Clash Display 700 and Satoshi 400/600/700 are loaded. Before, font-display: swap could render early frames in fallback letter shapes. If a render ever hangs on "Loading Fontshare fonts", check the woff2 paths in public/fonts/fontshare.
- Digits that change on screen use tabular-nums everywhere (including the SVG dial readout), so counters never jitter.
- Render lessons (software GL, from the 3D map work): matte Lambert materials were about 3x cheaper than PBR plus an environment map; triangle count was not the cost; a WebGL canvas in the page has a baseline compositing cost; --gl=swangle is needed with the Lambda-style Chromium.
- Still to verify in a real render: the "why" line under the bars (left 1000, top 975), the lower-left pills moved up by 6-20 px for the safe area, long labels ("Washington, DC") against the coin stack, and the real fonts.

## Video 2: background and lighting
- src/components/Background.tsx: warm bokeh removed. One soft key light (position set per scene in Video2.tsx `lookFor`), grid drawn through a radial mask (full in data scenes, faint in cold open / takeaway / outro), a low-contrast depth layer of 6 large blue-teal shapes that move less than the foreground, a faint coin ring with a "P" (about 4 % opacity, bottom right), softer vignette (0.42) and grain (0.025).
- Mood runs 0 cool (method) -> 0.65 warm (rent break, twist) -> 1 mint (takeaway, outro); countdown warms from 0.12 (#10) to 0.62 (#1). Eases over 36 frames at each scene change.
- Not rendered yet (no Chrome in the sandbox): check opacities of the depth shapes, ring and warm key light in npm run dev.

## SFX: start-of-file fade
- 18 SFX files (coins, hits, stamp, lock, pin_land, pop, taps, chips, glitch, bell_ring) used to start at 0.02 to 0.17 of full scale, a faint click under the transient. They now have a 1 ms fade-in applied directly to the committed WAVs (first 48 samples only; nothing after 1 ms changed, level shift under 0.15 dB, peak positions unchanged). click.wav is left alone on purpose.
- scripts/make_sfx.py has the same fade in finish(), but regenerating does NOT reproduce the committed files exactly (18 files already differed by up to 1.1 dB before this change). Do not regenerate the whole library without re-running the mix check; patch WAVs directly instead.

## Video 2: premium pass (one commit per item)
1. Source footer: every "Source: ..." line now comes from `SourceFooter` (parts.tsx) at one fixed spot (`FOOTER` in system.ts: left 160, top 998), one size (TYPE.source = 26 px). Each scene passes {at, text} items and the latest one cross-fades in. Inline source lines inside the cold-open gap block and the twist cards are gone; the twist footer also carries "bars start at $0 · wages are before taxes". The rent break has no footer (its calculation tag already names the sources, and its white-tick note sits at y 990). Not rendered: check the footer against the bottom-row pills in the city scenes.
2. Fewer things at once: earlier beats in the city scenes now settle at 42 % opacity (`MOTION.recedeTo`, was 84 % and 88 %) once the next hero arrives, on top of the existing shrink and defocus. Only the city scenes were changed; check in npm run dev that the dollar figure is still readable when it recedes, and raise recedeTo toward 0.5 if not.
3. One card style: `Card` (parts.tsx) + `CARD` tokens (system.ts: radius 24, soft white gradient fill, thin rim tinted by an optional accent colour, one soft shadow). The twist's featured-city cards and the outro's three summary cards use it; the twist's list rows share its fill and rim (their lit state keeps its own glow). Cheap CSS on purpose, not the full Glass component (backdrop blur is the costliest thing in software GL). Pills and the bar tracks are unchanged: they are labels and bars, not containers. Not rendered yet.
4. Colour roles cut to four hues in `ROLE` (system.ts): mint = good, red = bad, amber (C.amber) = rent, soft blue family = wage (#9CC3F0) and goods/services (#7F95B2, same colour; labels tell them apart). Orange, purple and the teal tint are gone, including the twist's purple flash and dashed end-screen circle, which now follow ROLE.wage. Check that goods vs services bars are still readable as two rows, and that the twist's blue wage reads clearly against the mint "after prices" numbers.
5. Type scale: every font size in scenes.tsx and parts.tsx is now a `TYPE` step (system.ts): hero 220, number 132, figure 104, title 84, stat 64, name 48, label 40, caption 30, footnote 26. About 30 one-off sizes (22 to 150, plus factors like TYPE.title * 0.6) were snapped to the nearest step; nothing is below 26 px. It is nine steps rather than four on purpose: collapsing further would shrink or overflow numbers I could not see. Uppercase Meta labels now track at 0.12em (was 3 px), Label at 0.03em. Not rendered: look for overflow in the twist cards (two-card variant), the cold-open dollar figures (now 104) and the outro card city names (48); MetroMap and StyleFrame sizes were not touched.
6. Number landings: `CountMoney` now pulses a glow on its final digit for about 16 design frames after the count lands (at + dur). New `DeltaChip` (parts.tsx) slides in beside a figure once it has landed. The city scenes use it for "+$2,100" / "−$4,300" next to the dollar figure, replacing the old "… vs $50,000" label (the Meta line above already says "Buying power of $50,000"); "RIGHT AT THE AVERAGE" stays as a label. The chip's x position is estimated from the figure's width (7 or 8 tabular digits at TYPE.figure), so check it does not touch the figure for 8-character values, and that no sound cue was timed to the old label (cues are separate and unchanged).
7. Motion rhythm: `Enter` now uses `glide` for both weights (the light weight used `snap`, a 4 % overshoot), so overshoot is left to rank slams, the gap number, the #1 crack, rank-change chips, map pins and coin drops (physical). The scene camera's slow drift now decelerates to a stop 8 frames (HOLD, about 0.27 s) before a whip-out, so the last picture holds still for a beat; the persistent Background's parallax uses the same function, so it holds too. Not changed: scene lengths (set by the voice-over), and the whip itself. Check in npm run dev that the hold reads as calm and not as a freeze.
