# Video 3 thumbnail (final)

**Files:** `public/thumbnail-video3.jpg` (1280x720, CI render), composition `Thumb3` (`src/thumb3`), workflow `thumb3.yml`, review images in `docs/thumb3-review/`.

## Concept
- Curiosity gap: "THE 30% LIE" does not give the answer away; the viewer wants to know which rule and why it is a lie.
- Loss framing: a house with a red arrow pointing down (rent out of reach). The -$37,400 Miami gap is kept for the first 15 seconds of the video, not the thumbnail.
- Single focal point: a worried face on the left, one headline and one icon on the right.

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

Field the thumbnail uses: the "30" in "THE 30% LIE" is read from \`src/data/affordability.json\` \`method.rule\` (the 30% guideline). No other figure is on the thumbnail.

## The claim
"Affordable" means the typical wage misses the 30% rent rule: one earner, before tax, as the video defines it (median gross rent vs median wage; Census ACS 2025 and BLS OEWS May 2025). The title must carry this qualifier, because a two-earner household or a roommate split changes the result (the data's roommate columns show it).

## Specs
- Layout: 1280x720, one layout. Face on the left with a soft blue rim light (no white outline); headline "THE 30%" (white) / "LIE" (red), Clash Display 700, 128 px, from x=650; white house icon with a red down arrow below; faint skyline (17% opacity) behind the right side; navy gradient background.
- Text: 2 words plus the number 30 (limit 4 words), checked by \`scripts/thumb3_check.ts\`.
- Safe zones: bottom-right 170x60 holds no key content (only faint skyline); top-left 220x70 has no eyes or key text.
- Colours: white text (19.3:1 on #050E1D), red #FF7070 (7.18:1, the only accent). No gold or coins.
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
