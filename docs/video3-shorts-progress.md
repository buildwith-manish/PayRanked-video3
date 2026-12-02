# Video 3 Shorts: progress

## S1 hook (Video3-Short1)
Files: `src/video3shorts/` (`S1Hook.tsx`, `s1Timing.ts`, `s1Tokens.ts`, `s1Check.ts`, `cut.ts`, `shortAudio.tsx`, `Captions3.tsx`, `EndCard3.tsx`, `endCardTiming.ts`), `Video3-Short1` registered in `src/Root.tsx`, `.github/workflows/render-video3-short1.yml` (not run). `npx tsc --noEmit` passes.

Length: voice 31.66 s (950 design frames) + 2.5 s end card = 34.17 s, 1025 design frames, 2050 render frames at 60 fps (workflow TOTAL = 2050).

Voice cut (clip file s -> Short s, each cut inside a silence measured on the audio, 0.1 s fade on every join):
- v3_01 0.00-6.30 -> 0.00-6.30: "In none of these ten big American cities ... on one paycheck."
- v3_01 6.75-7.28 -> 6.45-6.98: "None."
- v3_01 7.92-11.77 -> 7.18-11.03: "In Miami, they are thirty-seven thousand four hundred dollars short."
- v3_02 0.28-7.68 -> 11.33-18.73: "Picture a typical Miami worker. Every week, from Monday morning until Wednesday afternoon, they are working only for the rent."
- v3_03 0.25-12.83 -> 19.08-31.66: "I'll show you every city ... One of those views flips the result."
- Dropped: "Whatever pay is left is for food, transport and everything else."

Frame check (`s1Check.ts`, esbuild + node): all 25 cued words fall inside kept pieces and were found as exact heard words (none estimated by character position); scenes do not overlap (scene 1 leaves at 11.25 s, scene 2 runs 11.33 to 19.11 s, scene 3 from 19.08 s); red fill ends 16.32 s, "afternoon" is spoken at 16.12 s; the last word ("result", 31.23 s) ends 0.44 s before the end card. Figures come from `data.ts`: Miami needed 86,040, earned 48,640, short 37,400, 21.2 hours (shown as 21).

Judgement calls:
- Source line is 32 px (the 40 px label rule is for labels; 40 px does not fit one line in 960 px). It is on screen from 0.2 s to the end of the voice.
- The -$37,400 is on screen from the first second; the voice says the figure at 8.4 to 10.6 s, where the hero pulses on each number word.
- The existing `ShortShell` and `ShortEndCard` are tied to Video 2 (voice, cues, 4 s card), so Short 1 has its own shell (`S1Hook`) and a 2.5 s card (`EndCard3`, same Related-video look). No Video 3 thumbnail exists in `public/`, so the card opens a small poster drawn in code ("ZERO of 10 cities", -$37,400). The card says "Full video, from 0:00" (chapter "0:00 The hook" in `docs/youtube-chapters.txt`).
- Captions are the script's words timed by the recogniser's words; a few were heard differently ("None" as "non", "rent" as "ran" / "when", "Picture" as "but"), so check them by ear.
- Sound: voice at `AUDIO.voLevel`, music from the start of `music.mp3` ducked by the cut voice, SFX from `public/sfx` with the same manifest/peak rule as `Video3Audio`. Levels are not tuned by ear.

Not verified: anything visual.

## S2 Miami (Video3-Short2)
Files: `src/video3shorts/` (`S2Miami.tsx`, `s2Timing.ts`, `s2Tokens.ts`, `s2Check.ts`; the shell, captions, end card and audio helpers are the S1 ones), `Video3-Short2` registered in `src/Root.tsx`, `.github/workflows/render-video3-short2.yml` (not run). `npx tsc --noEmit` passes (run once).

Length: voice 29.73 s (892 design frames) + 4.27 s closing hold (128) + 2.5 s end card = 36.50 s, 1095 design frames, 2190 render frames at 60 fps (workflow TOTAL = 2190). Target was 40 s; it lands at 36.5 s because the hourly and "what it would take" beats are cut on purpose.

Voice cut (clip file s -> Short s, each cut inside a silence measured on the audio except the end of piece 1, 0.1 s fade on every join):
- v3_26 13.80-18.99 -> 0.00-5.19: "Rent takes fifty-three point one percent of their pay. That is the Monday-to-Wednesday week." (cut after "week" sits in a low dip, not a silence; "from the start" is dropped)
- v3_26 2.66-6.55 -> 5.44-9.33: "Miami. Short by thirty-seven thousand four hundred dollars."
- v3_26 9.03-13.40 -> 9.58-13.95: "A typical Miami worker covers only fifty-seven percent of the salary needed."
- v3_26 27.31-32.95 -> 14.25-19.89: "Rent freedom day: July thirteenth. More than half the year is gone before the rent is paid."
- v3_27 0.30-7.40 -> 20.24-27.34: "And here is the part people miss. Miami's rent is not the highest. Los Angeles and Washington both pay more."
- v3_27 14.96-17.05 -> 27.64-29.73: "Third-highest rent, lowest pay."
- Dropped on purpose: "Number one", "the biggest gap of the ten", the monthly-terms sentences, the paycheck figure ($48,640), and everything from v3_28 on (hourly, "what would it take").

Picture: A (0-5.5 s) 53.1% hero 200 px with a rent bar filling upward, then five tall week blocks, Monday to Wednesday afternoon red. B (5.3-14.3 s) -$37,400 over two tall columns (needed, earned), red gap, 57% covered. C (14.2-20.3 s) calendar column from JAN down to Jul 13 (it stops there), day counter, flag lands, "More than half the year is gone." D (20.2-30.3 s) two vertical rank ladders (rent, pay; highest first), Miami lights 3rd on rent, drops to the bottom rung on pay. E (30-34 s) back on the calendar at Jul 13, "Rent isn't the highest. Pay is the lowest." End card "Full video, 7:05" (chapter "7:05 Number one: Miami").

Frame check (`s2Check.ts`, esbuild + node): every cued word is an exact heard word inside a kept piece; captions are in order and end before the voice does; scenes follow each other with only the 10-frame exit overlap. Figures from `data.ts`: Miami short 37,400, needed 86,040, earned 48,640, coverage 57%, rent share 53.1%, 21.2 hours, freedom day 194 = Jul 13; rent rank 3rd (behind Los Angeles, Washington), pay rank 10th of 10.

Judgement calls (please check):
- The pieces are not in source order: the Short opens on the voice that says 53.1% so the hero and the voice match from frame 1. In the source, "Miami. Short by..." and the 57% line come before the 53.1% line.
- "Third-highest rent, lowest pay" is v3_27's fifth sentence, not one of its first two; it is in because the brief keeps it. The third sentence ("Los Angeles and Washington both pay more") is also in, because the 7:45 end of the window includes it and the rent ladder shows those two cities above Miami.
- The closing line "Rent isn't the highest. Pay is the lowest." is on screen only (no voice); the last 4 s are music and SFX only.
- "Two-row comparison ... two vertical rank ladders" is built as two ladders side by side (rent left, pay right), because ten rungs at 40 px do not fit a row.
- Source line is 32 px (same as S1) and stays on screen until the end card. The poster that opens in the end card is drawn in code ("Number one: Miami", -$37,400); no Video 3 thumbnail exists in `public/`.
- Captions are the script's words (figures as digits) timed by the recogniser's words; "miss" was heard as "minutes", so check that caption by ear. The end of piece 1 ("week") has no silence after it: listen for a clipped "k".
- Sound: voice at `AUDIO.voLevel`, music ducked by the cut voice, SFX from `public/sfx` as in S1. Levels are not tuned by ear.

## S5 the x40 rule (Video3-Short5)
Files: `src/video3shorts/` (`S5Rule.tsx`, `s5Timing.ts`, `s5Tokens.ts`, `s5Check.ts`), `Video3-Short5` registered in `src/Root.tsx`, `.github/workflows/render-video3-short5.yml` (not run, TOTAL = 2928). `EndCard3.tsx` got three optional props (`lines`, `pillText`, `badge`); Short 1's card is unchanged. `npx tsc --noEmit` passes.

Length: voice 46.30 s (1389 design frames) + 2.5 s end card = 48.80 s, 1464 design frames, 2928 render frames at 60 fps.

Voice cut (clip file s -> Short s, each cut inside a silence measured on the audio, 0.1 s fade on every join):
- v3_04 0.25-14.30 -> 0.00-14.05: "Here is the rule ... That means your yearly pay should be at least yearly rent divided by point three. Or, easier: monthly rent times forty."
- v3_33 1.60-29.55 -> 14.35-42.30: "Dallas. Rent is ... the twenty-ninth of May. That is the day a Dallas worker has earned a full year of rent. Now do yours."
- v3_35 0.25-3.95 -> 42.60-46.30: "Comment your city and your rent, and I'll work out your rent freedom day."
- Dropped: "I'll say it once; after that it is on screen." (v3_04), "Let me do it once." (v3_33), the pointer to the ranking in the last video (v3_35). The "Three things to know" clip (v3_05) is not used: the guideline and gross-pay notes are on screen only.

Picture (design frames on the Short's timeline, from `s5Timing.ts`):
- 0 to 3.3 s: card "MONTHLY / RENT x 40 / = THE SALARY / YOU NEED" (120 to 140 px) with a "SAVE THIS" chip. 3.7 to 10.7 s: vertical income bar, the 30% line draws across it on "thirty", "YEARLY PAY >= YEARLY RENT / 0.3" builds under the line. 11 to 14 s: "OR, EASIER:" and the card returns on "monthly rent times forty".
- 14.5 to 33 s: Dallas top to bottom (rent $1,744 x 40, = $69,760 at 150 px, wage $51,440, yearly rent $20,928, = 40.7% at 150 px), each row rolls on its spoken number. 33.5 to 40 s: 40.7% x 365 = DAY 149 rolling, a calendar page flips from MAY 28 to MAY 29 as "May" is spoken (36.4 s), "RENT FREEDOM DAY" on "day".
- Final 6 s (40.3 to 46.3 s): hero "COMMENT / YOUR CITY / + YOUR RENT" (124 px) over a mock comment box that types "Dallas, $1,744", posts on "rent", then a @PayRanked reply types "I'll work out your rent freedom day." End card: "Full video, 0:38 for the rule, 7:05 for Miami".
- On screen from "income" to the calendar: "30% is a common guideline, not a law." / "Gross pay, before tax." (40 px, y 1196-1288). Source line (Census ACS 2025, BLS OEWS May 2025, our calculation) from 0.2 s to the end of the voice.

Frame check (`s5Check.ts`, esbuild + node, no render): all 126 caption words found as exact heard words (none estimated); scenes do not overlap (each starts after the previous one has finished leaving); the final scene is exactly 6.00 s; Dallas figures from `data.ts` equal the spoken ones (1,744 / 69,760 / 51,440 / 20,928 / 40.7% / day 149 = May 29); chapter stamps found in `docs/youtube-chapters.txt`.

Judgement calls:
- The end card says "0:38 for the rule", not "1:06": `docs/youtube-chapters.txt` has "0:38 The rule" and "1:06 The first five cities" (the rule section runs 0:37 to 1:06). Change `RULE_STAMP` in `s5Timing.ts` if 1:06 was meant. "7:05 for Miami" matches the chapter list.
- Hero sizes: $69,760, 40.7%, DAY 149 and the 30% are 150 to 210 px; supporting Dallas numbers ($1,744, $51,440, $20,928) are 108 px so five rows fit above the disclaimer. Source line is 32 px, as in Short 1.
- "Comment your city + your rent" starts 0.3 s before "of rent" ends (the final 6 s are exact). No Video 3 thumbnail exists, so the end card opens a small poster drawn in code ("THE RENT RULE x 40").
- Digit widths of the odometer rows and the "= $69,760" row at 150 px are estimates; the long lines "= THE SALARY" (120 px) and "+ YOUR RENT" (124 px) were sized by hand to fit 960 px.
- Sound: same approach as Short 1 (voice, music ducked by the cut voice, SFX from `public/sfx`); levels are not tuned by ear.

Not verified: anything visual.

## S4 fairness and roommate flip (Video3-Short4)
Files: `src/video3shorts/` (`S4Fair.tsx`, `s4Timing.ts`, `s4Tokens.ts`, `s4Check.ts`; reuses `cut.ts`, `shortAudio.tsx`, `Captions3.tsx`, `EndCard3.tsx`), `Video3-Short4` registered in `src/Root.tsx`, `.github/workflows/render-video3-short4.yml` (copied from short 1, TOTAL = 2404, not run). `npx tsc --noEmit` passes, `s4Check.ts` prints OK.

Length: voice 37.57 s (1127 design frames) + 2.5 s end card = 40.07 s, 1202 design frames, 2404 render frames at 60 fps.

Voice cut (clip file s -> Short s, each cut inside a silence measured on the audio, 0.1 s fade on every join):
- v3_12 0.25-10.02 -> 0.00-9.77: "Wait. Is this fair? One wage against the rent of a whole home ... So let's look at it four other ways." (one piece, the 0.5 s pause after "fair" is kept)
- v3_13 2.90-12.62 -> 10.07-19.79: "In nine of the ten cities, more than half of all renters pay over thirty percent of their income on rent. In Miami it is sixty-seven percent, two in three."
- v3_16 0.24-13.12 -> 20.09-32.97: "Split the rent two ways ... In Chicago by twenty-two thousand three hundred twenty dollars. In Miami by only five thousand six hundred twenty dollars."
- v3_17 0.30-4.55 -> 33.32-37.57: "So the problem is real. It just depends on whether you pay rent alone."
- Dropped: "First, ask the renters themselves." (v3_13 start), the Washington sentence (v3_13 end), all of v3_14 and v3_15.

Picture: 0-1.93 s glitch cut "WAIT. IS THIS FAIR?" (8 sideways-shifted bands, red/mint split, flashes before the hard cut); Miami bars (one wage, whole-home rent, -$37,400, 1 earner / 2 earners?); four ways (1 and 4 highlighted, "NEXT"); 9 of 10 cities then the 10 x 10 grid with 67 red; the tall bar splits, its top half lifts away, the dashed needed line drops, the wage bar overtakes it, -$37,400 flips to "CLEARS THE LINE", ten dots flip to green; Chicago +$22,320 and Miami +$5,620 stacked with a mini bar each (Miami's margin is the short one, "ONLY" pill); "Rent alone: none clear it. Split it: all do." with ten hollow red then ten green dots; open loop "Ways 2 and 3? only in the full video"; end card.

Judgement calls:
- Length: the three sources you named give about 30 s. To reach 38 to 45 s I kept the v3_13 sentence before the Miami one ("In nine of the ten cities, more than half of all renters pay over thirty percent ..."). It also says what the 67% measures. Drop that piece and the Short is about 34 s.
- Timestamp: the end card says "Full video, 2:59". That is chapter 3 "Four ways to fix it" in `src/video3/chapters.ts` and `docs/youtube-chapters.txt` (the word "wage" in v3_12). The brief said 3:00; the rules say the exact chapter timestamp. One constant to change: `LONG_STAMP` in `s4Timing.ts`.
- The flip is drawn with Miami's bars, but no digits of the new margin show during it: the +$5,620 number appears only when the voice says it (Miami's small margin stays the punchline). Chicago leads the stacked numbers because the voice says it first.
- The caption strip starts at "One wage": the glitch text is the caption for "Wait. Is this fair?". The source line starts when the glitch ends.
- Source line is 32 px, as in S1 (40 px does not fit in one line in 960 px). On screen from the cut to the end of the voice.
- Captions use the script's words timed by the recogniser's words; "rent" was heard as "run", "four" as "for", "whether" as "what", and "of a" as one word (the "a" is placed 3 frames after "of").
- The first frame is navy (text arrives by frame 2) so the last frame of the end card, which fades to that navy, loops into it.
- Sound: same approach as S1 (voice at `AUDIO.voLevel`, music ducked, SFX from `public/sfx` incl. `glitch`, `stamp`, `gain_pair`). Levels are not tuned by ear.
- Glyph widths in the 260 px glitch text were estimated (no font in the sandbox): the shifted bands could touch x 60 or 1020.

Check by eye (design frames at 30 fps, render frame = 2x): 0, 20, 50-58 (glitch and the cut, text inside x 60..1020), 64 (bars), 150 (-$37,400 and the earner icons), 255 (four ways), 345 and 380 (ten dots, "30%+" and the income bar), 560 (the 100 grid, 67 red, "2 in 3 renters"), 640 and 700 (tall bar splitting, line dropping), 715 (flip), 800 (Chicago), 940 (Miami with "ONLY"), 1050 and 1110 (close and open loop), 1130 and 1180 (end card, "2:59").
## S3 Atlanta, the twist (Video3-Short3)
Files: `src/video3shorts/` (`S3Atlanta.tsx`, `s3Timing.ts`, `s3Tokens.ts`, `s3Check.ts`; cut, captions, end card and audio helpers are the S1/S2 ones), `Video3-Short3` registered in `src/Root.tsx`, `.github/workflows/render-video3-short3.yml` (not run). `npx tsc --noEmit` passes (run once, at the end).

Length: voice 28.85 s (866 design frames) + 0.55 s on the frozen "?" + 2.5 s end card = 31.90 s, 957 design frames, 1914 render frames at 60 fps (workflow TOTAL = 1914; `s3Check.ts` fails if they drift).

Voice cut (clip file s -> Short s, each cut inside a silence measured on the audio, 0.1 s fade on every join):
- v3_20 0.20-19.70 -> 0.00-19.50: "Number four. Atlanta. Short by twenty-one thousand three hundred fifty dollars. And here is the twist. ... Let me show you what happened to the whole list." (audible 0.36 to 19.59)
- v3_21 0.20-9.30 -> 19.75-28.85: "In the last video we ranked these ten cities by what a dollar buys. Houston came first. Atlanta came second. Chicago was only sixth." (audible 0.34 to 9.18). Nothing after "sixth".

Picture: hook (0 to 1.9 s): "#2" badge, crash arrow, "4th WORST" badge, line "ATLANTA WAS #2. THEN THIS HAPPENED." Stack (1.9 to 5.8 s): rent $1,813, pay needed $72,520, wage $51,170, gap -$21,350 counting up on the spoken number. Twist (5.9 to 15 s): "AND HERE'S THE TWIST", #2 slams on "two", arrow, "4th WORST" slams on "fourth", "▼ 5 places" on "worst". Freedom day (15.2 to 17.3 s): Jun 5, year bar filling to day 156. List (17.4 s on): ten cities in Video 2 order, Atlanta lit; a sweep on "ten cities ... buys"; Houston, Atlanta, Chicago pulse when named; from "Chicago" they lift and slide sideways; `HoldFrame` on the column at 28.37 s, a "?" over it and the line "Let me show you what happened to the whole list." End card "Full video, 5:32" (clip v3_20 starts at 332.29 s).

Frame check (`s3Check.ts`, esbuild + node): every cued word is an exact heard word inside a kept piece; captions are in order and end with the voice; the "?" holds 1.03 s; length 31.9 s. Figures from `src/data/affordability.json`: rent 1,813, needed 72,520 (= rent x 40), wage 51,170, gap -21,350, Jun 5, Video 2 rank #2, 4th worst, Houston 1st, Chicago 6th.

Judgement calls (please check):
- The flip result is not shown. The three rows lift and slide sideways with a small wobble, not toward their real new places, and the "?" covers the middle of the column.
- "Let me show you what happened to the whole list" is spoken at 17.4 s (end of v3_20), before the recap, as in the source. The on-screen line repeats it at the freeze. If you want it spoken at the freeze, the cut list needs that phrase moved after "sixth" (a word-boundary splice, still no new recording).
- The Short is 31.9 s because the cut stops at "sixth" (target was 28 to 32 s).
- The "#2" is the Video 2 buying-power rank (BEA price levels, not Census or BLS); the source line stays the three sources in the rules.
- Hook visual (0 to 1.9 s) shows the twist before the voice says it (the voice starts on "Number four. Atlanta. Short by ..."); the twist then plays again, in the vertical layout, when the voice says it.
- Source line is 32 px (as S1 and S2) on screen for the whole body. The poster that opens in the end card is drawn in code ("Number four: Atlanta", -$21,350).
- Captions are the script's words timed by the recogniser's words; several were heard differently ("Rent" as "read", "Let me" as "when we", "what a" as "water", "Atlanta came" as "atlantic in"), so check the captions by ear. Two words the recogniser dropped ("it", "a") have times set between their neighbours.
- Sound: voice at `AUDIO.voLevel`, music ducked by the cut voice, SFX from `public/sfx` as in S1 and S2. Levels are not tuned by ear.

Not verified: anything visual.

## End card and render: the video 2 Shorts end card and the fast split render (all five Shorts)
Decision: no new end card. All five Shorts end with the shared 4 s end card of branch video-2-shorts (`src/video2/short/EndCard.tsx`: YouTube Related-video demo, Facebook pinned-comment demo, Instagram bio-link demo), now pointing to Video 3: title "Can One Paycheck Afford Rent in 10 Big U.S. Cities? (Ranked)", link youtu.be/T49MJF818xQ (Facebook pinned comment), thumbnail `public/thumbnail-video3.jpg`, length from V3_FULL_FRAMES. `public/linkpage-poster.jpg` comes from video-2-shorts (Instagram card). Removed: my own EndCard3 / EndCardFb3 / EndCardFor. The chapter-timestamp line of the old 2.5 s card is gone (the shared card has none), and every Short is 1.5 s longer (end card 4 s).
- Compositions per Short: `Video3-ShortN` (YouTube), `-Social` (Facebook), `-Instagram`, plus sound-only twins `Video3-ShortN-Audio`, `-Audio-Social`, `-Audio-Instagram` (`SNAudio`, same voice, music, SFX and end-card sound, no visuals).
- Render: `.github/workflows/render-video3-shorts-fast.yml` (copied from video-2-shorts `render-shorts-v2-fast.yml`, run 45374478707 there), scripts `video3-shorts-plan.mjs` and `video3-shorts-assemble.sh`. A push that changes the workflow file starts it: 40 body-video chunks shared by length, 5 sound jobs, 3 end-card pictures rendered once, 5 assemble jobs -> `v3-short-N-{youtube,facebook,instagram}.mp4` and the bundle `v3-shorts-all`.
- `npx tsc --noEmit` passes.

Not verified: anything visual.

## Covers (all five Shorts)
`thumbnails/video3-shorts/short1-cover.jpg` to `short5-cover.jpg` (1080x1920), made by `scripts/make-video3-covers.py` (Pillow, same template as the video 2 covers; photos and backgrounds in `public/thumbnails`, copied from feat/short-1-vertical). Texts: 1 "0 OF 10" (shocked), 2 "53.1%" Miami (warning finger), 3 "4TH WORST" Atlanta, was #2 (thinking), 4 "SPLIT IT" (inviting, question mark), 5 "RENT x 40" (pointing, money tower). Numbers are the ones the Shorts show; I did not re-check them against `data.ts` here. Edit `SPECS` in the script and run `python3 scripts/make-video3-covers.py [N]` to change one.
