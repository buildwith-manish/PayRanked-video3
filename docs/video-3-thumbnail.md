# Video 3 thumbnail (final)

**Files:** `public/thumbnail-video3.jpg` (1280x720, CI render), composition `Thumb3` (`src/thumb3`), workflow `thumb3.yml`, review images in `docs/thumb3-review/`.

## Concept
- Curiosity gap: "0/10 CITIES AFFORDABLE" makes the viewer ask which test, and why none pass.
- Loss framing: one red number (the Miami gap) shows what a typical paycheck misses by.
- Single focal point: a worried face on the left, one headline and one bar pair on the right.

## Data check (scripts/check_thumb3_data.mjs, run in CI)
Needed = monthly rent x 40; gap = median wage - needed. All ten gaps are negative: yes.

| Metro | Rent/mo | Needed | Median wage | Gap |
|---|---|---|---|---|
| Houston | $1,550 | $62,000 | $49,410 | -$12,590 |
| Atlanta | $1,813 | $72,520 | $51,170 | -$21,350 |
| Philadelphia | $1,638 | $65,520 | $54,310 | -$11,210 |
| Dallas | $1,744 | $69,760 | $51,440 | -$18,320 |
| Phoenix | $1,836 | $73,440 | $51,380 | -$22,060 |
| Chicago | $1,620 | $64,800 | $54,720 | -$10,080 |
| Washington | $2,168 | $86,720 | $71,060 | -$15,660 |
| New York | $1,932 | $77,280 | $61,430 | -$15,850 |
| Los Angeles | $2,170 | $86,800 | $55,850 | -$30,950 |
| Miami | $2,151 | $86,040 | $48,640 | -$37,400 |

Fields the thumbnail uses (file `src/data/affordability.json`, `metros[]`):
- Count "0/10": `metros.length` = 10 and the number of metros with `gap >= 0` = 0.
- Miami `gap` = -$37,400 (red figure).
- Miami `medianWageAnnual` = $48,640 and `neededSalary30pct` = $86,040 (bar lengths: wage / needed).

## The claim
"Affordable" means the typical wage misses the 30% rent rule: one earner, before tax, as the video defines it (median gross rent vs median wage; Census ACS 2025 and BLS OEWS May 2025). The title must carry this qualifier, because a two-earner household or a roommate split changes the result (the data's roommate columns show it).

## Specs
- Layout: 1280x720, one layout. Left panel (480 px) with the face cut-out and a 3 px light outline. Right column starting at x=520: two-line headline "0/10 CITIES" / "AFFORDABLE" (Clash Display 700, 98 px), white needed-salary bar, a second bar with the short wage part and the red remainder, then red "-$37,400" (120 px).
- Text: 2 words plus 2 figures (limit 4 words); every figure comes from the JSON (checked by `scripts/thumb3_check.ts`).
- Safe zones: bottom-right 170x60 empty; top-left 220x70 has no eyes or key text (eyes sit about 270 px from the top). The overlay preview shows both.
- Colours: navy #050E1D, white text (19.3:1), red #FF7070 (7.18:1, the only accent), panel #24344F. No gold, coins or glow.
- Face file: `public/thumbnail-assets/face/face_blazerWhite_concern_right.png` (1783x1300 RGBA, about 1.9 MB). Cut out by `scripts/make_face_cutout.py`: crop x 350-2500 of the 2744x1568 original (sparkle watermark removed, subject fully inside), no mirror or retouch, model isnet-general-use with alpha matting (birefnet-portrait downloaded but ran out of memory in the 4 GB sandbox), then 1 px alpha erode, foreground colour decontamination, about 1 px feather.
- Cut-out checks: mode RGBA; four corners alpha 0; subject 38.9% of the frame; 1 connected region (100%); edge pixels average RGB (54, 43, 40) vs old background (136, 132, 132), distance 152; opaque pixels in the bottom-right 15% square (195 px): 0.

## Titles
1. Why One Paycheck Can't Pay Rent in 10 Big US Cities
2. I Checked Rent vs Wages in 10 Cities. None Pass the 30% Rule

First description line: "In all 10 big US metros the typical wage misses the 30% rent rule (one earner, before tax, Census ACS 2025 and BLS May 2025)."

## Checklist for you
- [ ] View docs/thumb3-review/thumb3-168.png (colour) and thumb3-168-gray.png (grayscale): is the headline readable?
- [ ] Check the hair edge on docs/thumb3-review/face-cutout-review.png (navy, full size and 168 px).
- [ ] Check docs/thumb3-review/thumb3-overlay.png: duration badge and "LAST VIDEO" pill clear of key content.
- [ ] One-second test with 3 to 5 people: "what is it about?"
- [ ] Compare next to the two earlier thumbnails.
- [ ] Do not change the thumbnail after the Short is published.

## Not verified
I do not have impressions or click-through data. I did not view any image; the cut-out is verified by the numbers above only.
