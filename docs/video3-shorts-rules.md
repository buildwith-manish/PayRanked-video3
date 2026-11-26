# Video 3 Shorts: rules

Branch: `video-3-shorts` (from the tip of `video-3`). Commit ONLY to `video-3-shorts`. Never commit to `video-3` or `video-3-ios`.

## Planned Shorts
S1 hook, S2 Miami, S3 Atlanta twist, S4 fairness and roommate flip, S5 the x40 rule.

## Rules

### Design
- Each Short is a NATIVE 1080x1920 redesign. Never scale, crop or zoom the 1920x1080 scenes, and never import a horizontal scene component. Reuse only data, tokens and small primitives (`src/video3/system3.ts` tokens, `src/data/affordability.json`, odometer/count components) and rebuild the layout for vertical.
- New code goes in `src/video3shorts/` only. Allowed edits to existing files: additive Composition registrations in `src/Root.tsx` and a new `.github/workflows/render-video3-short<N>.yml` copied from `render-short*.yml`. Never edit `src/video2` or `src/video3`.

### Voice and sound
- No new recording. Cut the existing clips (`public/voiceover/video3_lines`, `timings.csv`, `scripts/video3-words.json`) at word boundaries, with a 0.1 s fade on each join.
- Captions are word-synced, large, bottom third above the UI zone.
- Reuse the existing music and SFX approach, ducked under the voice.

### Length and opening
- Target 30 to 45 s, hard max 55 s.
- The first 1.5 s must show the strongest visual plus a hook line. No intro logo, no slow fade-in.

### Vertical safe zone
- Keep all text and key graphics inside x 60 to 1020 and y 220 to 1500 (YouTube UI covers the top 220 and bottom 420 px).
- Labels at least 40 px, hero numbers 140 px or more.

### Retention
- A new visual or move every 2 to 3 s, one idea per Short, end on an open loop that only the long video closes.

### End card
- Last 2.5 s: "Full video" with the Related-video CTA variant ('youtube') from the existing EndCard, plus the exact long-video chapter timestamp for that Short.
- The last frame should loop cleanly into the first frame.

### Sources
- The source line (Census ACS 2025, BLS OEWS May 2025, "our calculation") stays on screen for every derived number.

### Code
- No direct `<Freeze>` (use HoldFrame). Everything inside the safe zone.
- Run `npx tsc --noEmit` once at the end.

### Workflow after each Short
- Commit, push to `video-3-shorts`, append a short section to `docs/video3-shorts-progress.md` ending with "Not verified: anything visual".
- Final reply short: what changed, which frames to check by eye.
- Do not render anything unless asked.

## Fit notes (read from existing code, so the rules can be applied)
These are facts about what exists, not extra rules.
- `ShortShell` is wired to Video 2: it takes its voice, music and cues from `VIDEO2_CUES`, `MasterAudio` and `musicGain`, and ends with a 4 s card. Video 3 Shorts need their own shell in `src/video3shorts/` (word-boundary voice cuts, Video 3 timings); it cannot be reused as is, and `src/video2` stays untouched.
- `ShortEndCard` (youtube variant) is 4 s (`SHORT_CTA_SECONDS`); its tap lands at design frame 68 (2.3 s) and the thumbnail opens 71 to 94. A 2.5 s card (75 design frames) would cut before the open, so the 2.5 s card must be a new component in `src/video3shorts/` that follows the same look (channel row, "Related video" pill, tap), shortened. It also has no timestamp prop, and uses the Video 2 placeholders `LONG_VIDEO_TITLE` and `thumbnail-video2.jpg`; Video 3 needs its own title and thumbnail.
- The existing end card fades to navy over its last frames (`LoopFade`) so it cuts back to the first frame; the same idea applies to the loop rule, with the first frame of each Short starting on that navy.
- Video 2 Shorts used a smaller safe area (y 150 to 1540, last 120 px on the right clear). These rules are stricter (y 220 to 1500, x 60 to 1020) and win. `ColdOpenVertical` is a good native-vertical reference: stacked cards, 960 px wide, big figures.
- Video 3 tokens: `TYPE3` floors (label 40, support 64, hero 120 to 200, footer 28) are for 1920x1080; for Shorts the vertical rules above (labels 40+, hero 140+) apply. `ROLE3` colour roles stay fixed (earn emerald, need amber, gap red, clear mint, ghost muted).
- Clock: 60 fps render on a 30 fps design clock (`src/clock.ts`); Composition durations use render frames (`toReal`).
- Voice timing: clip boundaries are in `docs/video3-timing-map.md` and `layout3.ts` (`cue()`, `clipById`); word times in `scripts/video3-words.json`. `sfx3.ts` was not yet created when `video3-context.md` was written, so check before relying on it.
- Existing Short compositions in `src/Root.tsx` are all Video 2 (`Short1-Vertical`, `Short2-Vertical`, `Short-City<rank>`, `Short<N>-Vertical`, each with `-Social` and `-Instagram` variants). Video 3 Short ids must not collide with them.
- Render workflows (`render-short*.yml`): matrix of 4 chunks, a hard-coded `TOTAL` frame count, h264 crf 16, `--scale=1`, then ffmpeg concat. The new workflow needs its own `TOTAL`, composition id and artifact names.
