# Video 3 design rules

Tokens live in `src/video3/system3.ts` (section "DESIGN RULES"; old exports are unchanged). Units are px in the 1920 x 1080 design space and design frames (30 fps). The tokens only describe limits; they draw nothing. Nothing here has been checked on a render.

## 1. Type
| Token | Value | Rule |
|---|---|---|
| `TYPE3.labelMin` / `label` | 36 / 40 | A label is never under 36 px (use 40). |
| `TYPE3.support` | 64 | Supporting numbers are 64 px or bigger. |
| `TYPE3.heroMin` / `hero` / `heroMax` | 120 / 160 / 200 | The hero number is 120 to 200 px. `heroSize3(px)` clamps. |
| `TYPE3.footer` | 28 | Source / footer line is 28 px or bigger. |
| `TYPE3.floor` | 28 | Nothing on screen is smaller. |
| `FONT3.num` / `FONT3.label` | display font / body font | One display font for numbers, one for labels. No third font. |
| `NUM3` | `tabular-nums`, `tnum`, `lnum` | Spread into every number's style so counting digits do not jitter. |

## 2. Layout
- **Hero zone** `HERO_ZONE3`: x 96 to 1824, y 136 to 974 (1728 x 838). `HERO_ZONE_SHARE3` is its share of the frame (about 70 %, must stay at or above `HERO_MIN_SHARE3` = 0.6). One hero fills it; the hero is the biggest thing in the scene.
- **Rail strip** `RAIL3`: top-right, x 1264 to 1824, y 54 to 118 (64 px high). Only the countdown rail may use it.
- **Footer strip** `FOOTER_STRIP3`: x 96 to 1824, y 998 to 1032. Only the source line may use it.
- **Margins** `MARGIN3` = `SAFE` (96 / 1824 / 54 / 1032). Nothing crosses them.
- **Secondary elements**: at most `MAX_SECONDARY3` = 3 per scene (cards, chips, captions, marks next to the hero). The rail, footer and the hero itself do not count.
- Helpers: `overlaps3(a, b)`, `clearOfStrips3(rect)` (outside rail and footer, inside margins).

## 3. Bars
- Hero bars are at least `BAR3.minThickness` = 56 px thick (`barThickness3(px)`) and run `BAR3.fullWidth` = 1728 px between the margins.
- No glow on bars: flat fills (or a very light gradient) only. The gap segment is a flat red at about 35 % opacity (`SHORT_FILL_ALPHA`) between the end of the earned bar and the need marker, with the shortfall figure and word as its label. The need marker is exactly the bar's height (`NEED_MARKER_W` = 6 px wide, at most 8, no overhang). `gapGlow3` stays exported but unused.
- A ghost label sits outside the bar, `BAR3.ghostLabelGap` = 16 px above or below its edge, never on top of it.

## 4. Overlaps and chips
- No element overlaps another, and none overlaps the rail or footer strip, at any frame (also while moving or counting).
- Delta chips appear one at a time. Each fades out (`CHIP3.exitFrames` = 10) before the next enters. `chipSlots3(count, at, hold)` returns the back-to-back `{at, exitAt, doneAt}` slots; chip i+1 starts at chip i's `doneAt`.

## 5. Motion
- Curves by job, `EASE3`: `enter` (glide), `settle` (rise), `exit` (exitIn), `count` (roll), `hit` (slam), `snap`, `camera` (camEase). No other easing.
- `MOTION3`: enter 18, exit 10 (leaving is faster than arriving), stagger 4 between siblings, number count 36 frames on `EASE3.count`, something moves at least every 75 frames.
- Camera push, `PUSH3`: drift 0.7 (Shot3 default), boundary kick 0.05 settling over 6 frames, hold push 0.05. Do not add bigger pushes without a reason noted in the scene file.

## 6. Depth
- `BACKDROP3`: gradient, then soft vignette, then grain with parallax (`parallax.grain` 0.12 against the camera; the back gradient moves 0.05; the vignette is fixed).
- Cards use `CARD3` / `cardStyle3(accent?)`: glass fill, 1 px highlight edge (`1px solid rgba(255,255,255,0.22)`, or the role colour at 60 % when `accent` is given), soft shadow. No backdrop blur.

## 7. Per-scene checklist (run on a render of the scene; tick every line)
**Type**
- [ ] Smallest text on screen is 28 px or more; every label 36 px or more.
- [ ] Hero number is 120 to 200 px; supporting numbers 64 px or more.
- [ ] Every number is tabular (digits do not move while counting) and uses the display font; every label uses the label font; no third font.
- [ ] Footer / source line 28 px or more, inside the footer strip.

**Layout**
- [ ] One hero, in `HERO_ZONE3`, and it is clearly the biggest thing (zone is at least 60 % of the frame).
- [ ] Nothing but the rail inside `RAIL3`; nothing but the source line inside `FOOTER_STRIP3`.
- [ ] Everything inside the margins (96 / 1824 / 54 / 1032) at every frame, including mid-move and mid-count.
- [ ] Count the secondary elements on the busiest frame: 3 or fewer.
- [ ] No two elements overlap on any frame (step through the entry and exit of each element).

**Bars and chips**
- [ ] Hero bars are 56 px thick or more and run the full width between the margins.
- [ ] The gap segment is a flat red at about 35 % with a shortfall label; no glow anywhere on a bar; the need marker is exactly the bar's height.
- [ ] Ghost labels sit outside the bar by about 16 px, not on it.
- [ ] Delta chips come one at a time; each has fully faded out before the next starts.

**Colour and data**
- [ ] Colour roles are only the `ROLE3` ones (earn / need / gap / clear / ghost), each with one meaning.
- [ ] Every figure comes from `data.ts` (no typed number or date); every spoken-word beat comes from `cue()`.

**Motion**
- [ ] Every ease is one of `EASE3`; enter 18 / exit 10 / stagger 4 / count 36 unless the scene file says why not.
- [ ] Something moves at least every 75 frames (2.5 s); the camera push is within `PUSH3`.

**Depth**
- [ ] Background shows gradient, vignette and grain; cards use `CARD3` (1 px highlight edge, soft shadow).

**Sign-off**: scene id ____ reviewer ____ pass / fail ____ fixes: ____

## 8. Known gaps (read from the code, not from a render)
- `TYPE.footnote` and `TYPE.source` in `src/video2/system.ts` are 26 px, below the 28 px floor. That file is video 2's and is not edited; video 3 code should use `TYPE3.footer` / `TYPE3.floor` instead.
- `CARD` (video 2) has no 1 px highlight edge; use `CARD3` / `cardStyle3` in new work.
- The existing video 3 scenes and components were written before these rules and have not been audited against them.
