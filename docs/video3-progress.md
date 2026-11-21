# Video 3 progress

## Checklist (task IDs)
The full task table (1a to 11d) is not in the repo (docs/video3-prompts-split.md is absent on this branch), so only 1a to 1d are listed. Add 2a to 11d here once the table is available.

- [x] 1a src/video3/data.ts (commit 31c3d05)
- [x] 1b scripts/check_video3_figures.ts (ruling on 29 unmatched narrative counts still open, see below)
- [x] 1c scripts/build_video3_layout.py, src/video3/layout3.json, src/video3/layout3.ts
- [x] 1d scripts/vo_envelope3.py -> src/video3/vo-envelope3.json (17,840 frames at 30 fps, 594.7 s; the wav is 0.38 s longer than layout3 totalS 594.32); docs/video3-progress.md; docs/video3-context.md v1
- [x] 2a src/video3/system3.ts, components/GapBar.tsx, components/NeedLine.tsx (compiles; not rendered)
- [x] 2b components/FreedomCalendar.tsx, components/WeekStrip.tsx (compiles; not rendered; props in video3-context.md)
- [x] 2c components/DotGrid100.tsx, RankBadge.tsx, CountdownRail.tsx (compiles; not rendered; props in video3-context.md)
- [x] 2d CityFrame.tsx, Shot3 (scene3.tsx), ExampleScene3.tsx, composition V3-Components (ComponentSheet.tsx, Root.tsx), docs/video3-context.md final pack (compiles; not rendered)
- [x] 3a src/video3/parts/p2/Chicago.tsx (Chicago, chicagoCues, RememberDateFlag; tsc passes; not rendered)
- [x] 3b src/video3/parts/p2/Philadelphia.tsx (Philadelphia, philadelphiaCues; tsc passes; not rendered)
- [x] 3c Houston.tsx, parts/Part2.tsx (composition V3-P2 in Root.tsx), sfx3.ts (part2Cues; audio mix not wired); tsc passes; not rendered
- [x] 4a src/video3/parts/p3/Washington.tsx (Washington, washingtonCues, washingtonCuesInPart), components/SecondLookPin.tsx (tsc passes; not rendered; crown vertical offset and rank/rail/pin positions are estimates, see Washington.tsx)
- [x] 4b parts/p3/NewYork.tsx (NewYork, newYorkCues, held final frame via Freeze), parts/Part3.tsx (composition V3-P3 in Root.tsx), sfx3.ts part3Cues; washingtonCues refactored to Cue[] (beats in washingtonBeats). tsc passes; not rendered
- [x] 5a parts/p4/Interruption.tsx (v3_12, interruptionCues), ClearingCounter.tsx, presence.tsx (earlier commit 9e93c98), View1.tsx (v3_13, view1Cues, view1Beats; commit 2211484). tsc passes; not rendered. Not yet mounted in any Part composition.
- [x] 5b parts/p4/View2.tsx (v3_14, View2, view2Cues, view2Beats; tsc passes; not rendered; not mounted in a Part yet)
- [x] 5c parts/p4/View3.tsx (v3_15, View3, view3Cues, view3Beats; tsc passes; not rendered; not mounted in a Part yet; opening beat cued on "rent" because "third" is a chars estimate)
- [x] 5d parts/p4/View4.tsx (v3_16), Closing.tsx (v3_17), parts/Part4.tsx (composition V3-P4 in Root.tsx), sfx3.ts part4Cues + HERO_BEATS_P4; tsc passes; not rendered. Counter is mounted per scene (same spot, matching values), not as one instance at part level.
- [x] 6a parts/p5/Scoreboard.tsx (v3_18, Scoreboard, scoreboardCues, scoreboardBeats; tsc passes; not rendered; not mounted in a Part yet)
- [x] 6b parts/p5/Dallas.tsx (v3_19, Dallas, dallasCues, dallasBeats; tsc passes; not rendered; not mounted in a Part yet)
- [x] 6c parts/p5/Atlanta.tsx (v3_20, Atlanta, atlantaCues, ATLANTA_HOLD_FROM), parts/p5/OldOrderList.tsx (shared with Part 6's first frame: render it with `settled`), parts/Part5.tsx (composition V3-P5 in Root.tsx), sfx3.ts part5Cues + HERO_BEATS_P5; tsc passes; not rendered. Held frame is short (see Atlanta.tsx).
- [x] 7a components/RankFlip.tsx (RankFlip, FlipChip, CHIP, rankFlipCues), parts/p6/Order.tsx (v3_21, Order, orderCues, orderBeats; first frame = Part 5's last frame). OldOrderList now draws via FlipChip; Atlanta draws its list OUTSIDE Shot3 (no drift) so the two frames match. tsc passes; not rendered; Order not mounted in a Part yet.
- [ ] 3d, 4c-4d, 7b to 11d: not listed (table missing)

## Task 1a: src/video3/data.ts
Already on the branch (commit 31c3d05). Not changed.

## Task 1b: scripts/check_video3_figures.ts
Run: `npx tsx scripts/check_video3_figures.ts` (exit 0 = all matched, 1 = mismatch, 2 = unmatched figures).
Result on public/voiceover/lines.csv: 153 spoken figures found, 124 matched to a data.ts field,
0 mismatches (no value matches only another city's field), 29 UNMATCHED. Waiting for a ruling (below).
Neither the script text nor the data was changed to make it pass.

### Unmatched (no data.ts field; all are narrative counts or idioms, none is a dollar, percent or date)
  v3_01: 1 [count]  "a typical rent on one paycheck . none"
  v3_03: 1 [count]  "the household instead of one paycheck . one"
  v3_03: 1 [count]  "of one paycheck . one of those views"
  v3_05: 3 [count]  "three things to know"
  v3_05: 1 [count]  "know . this is one earner against the"
  v3_05: 3 [count]  ". i'll test all three ."
  v3_10: 2 [ordinal]  ". it gets a second look in a"
  v3_12: 1 [count]  "is this fair ? one wage against the"
  v3_12: 2 [count]  "overstate the problem for two earner households ."
  v3_12: 4 [count]  "let's look at it four other ways ."
  v3_13: 1 [ordinal]  "first , ask the"
  v3_13: 2 [count]  "sixty seven percent , two in three ."
  v3_13: 3 [count]  "percent , two in three . even in"
  v3_14: 2 [ordinal]  "second , use the"
  v3_14: 1 [count]  "renter households instead of one worker . in"
  v3_15: 3 [ordinal]  "third , rent a"
  v3_15: 1 [count]  "in chicago the typical one bedroom is one"
  v3_15: 1 [count]  "helps , but not one city clears the"
  v3_16: 4 [ordinal]  "fourth , split the"
  v3_16: 2 [count]  ", split the rent two ways . now"
  v3_18: 5 [count]  "halfway . five cities down ,"
  v3_18: 1 [count]  "down , and every one is short :"
  v3_18: 5 [count]  "york . the next five are worse ."
  v3_18: 1 [count]  "are worse . every one is more than"
  v3_18: 1 [count]  ". and the last one is more than"
  v3_18: 1 [ordinal]  "more than double the first five ."
  v3_18: 5 [count]  "than double the first five ."
  v3_24: 2 [days]  "that is more than two full working days"
  v3_30: 1 [count]  "? none . not one . the closest"

### Not checked at all (claims made in words, not numbers)
- v3_18 "more than double the first five" (Miami 37,400 vs largest first-five gap 15,850: true by hand, no field).
- v3_22 "Only Los Angeles and Miami stay where they were" (unchangedRankCities exists in data.ts; script does not compare it).
- v3_13 "two in three" for Miami 66.8 %; v3_27 "Los Angeles and Washington both pay more" rent.
- v3_01 "In none of these ten cities" (facts.citiesThatAffordOnOnePaycheck = 0).

### Next step
Decide how to treat the 29 unmatched counts, then add that rule to the script. Options: (a) ignore the word "one" as a pronoun and
first/second/third/fourth as enumerators; (b) add data.ts fields for the real claims (five cities per half, "two full working days"
= hoursOfFortyHourWeek / 8). Do not start Task 2 before that.

## Task 1c: layout3 (done)
scripts/build_video3_layout.py -> src/video3/layout3.json; src/video3/layout3.ts reads it (clips, sections, parts, partFrames, localStart/localEnd, cue, cueSource, cueFrame, cueFrameInPart).
Part frames sum to the full voiceover (35,660 render frames = 594.32 s x 60). Re-run the python script if timings.csv or video3-words.json change.
Next: Task 1a/1b open question (29 unmatched narrative counts in check_video3_figures.ts) still waits for a ruling.

## Task 7b: Flip, Close, Part6 (done)
Files: src/video3/parts/p6/Flip.tsx (v3_22), src/video3/parts/p6/Close.tsx (v3_23), src/video3/parts/Part6.tsx, composition "V3-P6" in Root.tsx, part6Cues + HERO_BEATS_P6 in sfx3.ts, priceLevel added to data.ts.
tsc --noEmit: first run found 2 type errors in Flip.tsx (string vs MetroName), fixed with `const o4: string[] = to`; second run printed no errors (exit code not captured, shell error in my echo).
Not verified: anything visual (chip overlaps mid-step, arrow position, 36-frame move length, card sizes in Close), audio sync, hold length at the end of Close.
Check by eye in V3-P6: v3_22 words "climbs" / "falls" / "slips" / "only" / "stay" (chips move on the word, +5 / -5 / -2 arrows, LA and Miami highlighted); v3_23 words "cheap" / "hard" / "need" / "both" (cards, "+" , final image) and the held last frame.
Next: Task 8a (not started).

## Task 8a: Phoenix (v3_24) (done)
src/video3/parts/p7/Phoenix.tsx exports Phoenix, phoenixCues (part-relative, not yet added to a part cue list: Part7.tsx / sfx3.ts come later), phoenixBeats, PHOENIX_FRAMES.
Cue notes: first "two" in the clip is inside "twenty-two thousand", so the days beat uses two nth 2. "June sixth" has no word timing (alignment ends at "day", ~10 design frames before clip end): the calendar flag lands on "day", clamped inside the clip.
Intensity: DEEP_RED on badge, week fill, calendar; Shot3 drift 1.1; punches at number, short, "two". GapBar and CityFrame gap card have no colour prop, so those reds are unchanged.
tsc --noEmit: no errors. Not verified: all visuals, punch strength, caption widths, WeekStrip size in the hero slot.

## Task 8b: LosAngeles (v3_25), Part7 (done)
Files: src/video3/parts/p7/LosAngeles.tsx (exports LosAngeles, losAngelesCues, losAngelesBeats, LA_FRAMES), src/video3/parts/Part7.tsx ("V3-P7" in Root.tsx), part7Cues + HERO_BEATS_P7 in sfx3.ts. Phoenix now exports DEEP_RED.
Alignment findings (words in layout3.json): in v3_25 the first "Los Angeles" is aligned as "loss endless", so the name beat = "two" + MOTION.slamFrames; "June sixth" (Phoenix's date) is aligned at the START of v3_25 (frames 0-20) and "June twentieth" (LA's date) is spoken after the clip's last timed word, so it falls into the start of Miami's clip. Both calendar flags therefore land at the end of their clip, not on the spoken date. Part 8 (Miami) should show/echo "June twentieth" in its first frames if it wants the flag on the voice.
Hold: LosAngeles freezes its last frame (Freeze) from FLAG_AT + enterFrames. Remotion's Freeze is relative to the nearest Sequence only, so the freeze Sequences must be siblings directly under a Sequence from 0. Close.tsx (7b) had Freeze nested under the clip Sequence (wrong frame): fixed the same way.
tsc --noEmit: no errors. Not verified: everything visual (tower geometry, dot grid size, captions, hold), audio sync.
Next: Task 9a (Miami) not started.

## Task 9a: MiamiOpen (v3_26) (done)
src/video3/parts/p8/MiamiOpen.tsx exports MiamiOpen, miamiOpenCues (part-relative, not yet in a Part 8 cue list), miamiOpenBeats, MIAMI_OPEN_FRAMES (990 design frames). Part8.tsx / "V3-P8" not created yet.
Six hero beats: number-one slam (1.4 x hero size), full GapBar + "biggest gap of the ten", coverage gauge, rent-share bar with the 30% line, shared WeekStrip (Mon-Wed lit) + monthly line, FreedomCalendar + "more than half the year is gone". Intensity above Phoenix/LA: drift 1.4, six punches, red flash on "short".
Notes: "June twentieth" (LA's date) is aligned at the start of this clip (frames 0-20); nothing here cues on it. Part 1 (cold open) is not built, so the WeekStrip look uses the props documented in the context pack (highlight Mon-Wed, hoursOfFortyHourWeek); if Part 1 ends up with other props (label, width), align them.
tsc --noEmit: no errors. Runtime check of all cue words via tsx: beats ascend 50 -> 911. Not verified: anything visual (gauge/bar sizes, captions, flash strength), audio sync.

## Task 9b: MiamiRent (v3_27) (done)
src/video3/parts/p8/MiamiRent.tsx exports MiamiRent, miamiRentCues (part-relative, not yet in a Part 8 cue list), miamiRentBeats, MIAMI_RENT_FRAMES (567 design frames). Part8.tsx / "V3-P8" not created yet.
Scatter of all ten cities (x = rentMonthly, y = wageYearly), positions from data.ts; no CityFrame (the stat cards would re-enter at the clip start), CountdownRail kept at 1 with no glide, Shot3 enter none / drift 1.2, punches at "more", "lowest", "combination". "Los Angeles and Washington" are labelled from facts.highestRentCities in that order (matches the spoken order). All cue words resolve at runtime (beats 34 -> 542).
tsc --noEmit: no errors. Not verified: anything visual. Label collisions between neighbouring dots (Miami, LA and Washington share a narrow rent range, 2151 to 2170 a month) are the main risk: check the labels "Los Angeles", "Washington" and "Miami" do not overlap.

## Task 9c: MiamiHourly (v3_28), MiamiWhatItTakes (v3_29) (done)
src/video3/parts/p8/MiamiHourly.tsx exports MiamiHourly, miamiHourlyCues, miamiHourlyBeats, MIAMI_HOURLY_FRAMES (315); src/video3/parts/p8/MiamiWhatItTakes.tsx exports MiamiWhatItTakes, whatItTakesCues, whatItTakesBeats, WHAT_IT_TAKES_FRAMES (550). Part8.tsx / "V3-P8" not created yet; cues are part-relative.
v3_28: two bars on one scale (hourlyNeeded, hourlyActual) with rolling $ counters, red gap segment (needed - actual) at "nine" (the clip ends ~27 frames later). "in hourly terms" is mis-aligned ("early turns"): kicker rides on the first word "in". v3_29: Chicago and Miami cards, rentMustFallPct / payMustRisePct on one shared scale (Miami's pay rise = full bar), closing line on "bigger" ("budget" is mis-aligned as "anybody"; "so" at the clip end belongs to the next clip). No CityFrame in either (rail at 1, no glide), Shot3 drift 1.2.
tsc --noEmit: no errors; all cue words resolve at runtime and ascend. Not verified: anything visual (bar lengths, counter widths, card fit), audio sync.

## Task 9d: Part8 (done)
src/video3/parts/Part8.tsx ("V3-P8" in Root.tsx, PART8_FRAMES = 4844 render frames = 2422 design). Mounts MiamiOpen (v3_26, 0), MiamiRent (v3_27, 990), MiamiHourly (v3_28, 1557), MiamiWhatItTakes (v3_29, 1872) in design frames from the part start; each scene places itself. part8Cues + HERO_BEATS_P8 in sfx3.ts (61 cues, hero beats at 50, 108, 1383, 1532, 1845, 2335).
Camera: scenes 2-4 have no transition and their Shot3 drift restarts at each boundary; Part8's BoundaryKick adds a 5 % push that settles over ~6 design frames at 990 / 1557 / 1872 (+ a whoosh each, boundaryCues). Hold: the last scene is frozen for its final MOTION.enterFrames design frames (Freeze with `active`, directly under the Sequence from 0 so the frame is the part frame).
tsc --noEmit: no errors. Not verified: anything visual: whether the kick masks the drift reset, whether it fights the scenes' own punches, the freeze at the end, the whoosh balance.
Next: Part 9 not started. Part 9 must open on the frozen last frame of Part 8 (v3_29 final image: Chicago and Miami cards + "A bigger change than any budget can make"), or cut.

## Task 10a: Recap (v3_30), SplitRent (v3_31) (done)
Files: src/video3/parts/p9/Recap.tsx (exports Recap, recapBeats, recapCues, RECAP_FRAMES = 523 design frames), src/video3/parts/p9/SplitRent.tsx (exports SplitRent, splitRentBeats, splitRentCues, SPLIT_RENT_FRAMES = 353). Cues are part-relative (localStart added); Part9.tsx / "V3-P9" / part9Cues not created yet. Each scene places itself with Sequence from localStartReal.
v3_30: ten rows in countdown order (earned bar, amber need tick, red gap, cross, shortBy) appear between "cities" and "own"; zero (citiesThatAffordOnOnePaycheck) slams on "none", pulses on "not" / "one"; "Closest" card on "closest", count on first "short"; "Furthest" card on "miami", count on second "short". "furthest" is a chars estimate, so it is not used.
v3_31: two panels (split rent surplus vs rent alone gap) over the same ten cities; split pills fill from "every", count on "clears"; right panel on the second "rent"; zero on "none"; "problem" / "depends" / "pay" lines. "real" is a chars estimate, so it is not used. "none" resolves as a prefix match in both clips.
tsc --noEmit: no errors (one earlier run caught an invalid SFX name, fixed). Cue words resolved at runtime via tsx. Not verified: anything visual or audible.
Open for Part 9: v3_30 starts clean (enter none); Part 9 must still open on the frozen last frame of Part 8 (or cut), which this task does not do. No end hold in SplitRent: the Part 9 composition decides it.
Next: Task 10b (not started).

## Task 10b: Rule (v3_32), Worked (v3_33) (done)
Files: src/video3/parts/p9/Rule.tsx (exports Rule, ruleBeats, ruleCues, RULE_FRAMES = 183), src/video3/parts/p9/Worked.tsx (exports Worked, workedBeats, workedCues, WORKED_FRAMES = 887), src/video3/components/FormulaCard.tsx. Cues are part-relative; Part9.tsx / "V3-P9" / part9Cues still not created. Each scene places itself with Sequence from localStartReal.
FOR 11b: no Part 1 formula component exists on this branch (no parts/p1), so FormulaCard was built here: `<FormulaCard at terms=[{text, at, kind 'term'|'op'|'result', label?, color?, slam?}] note?={{text, at, color?}} width? size? accent? exitAt? style? />`. Position: relative; the caller wraps it in a Sequence. Reuse it for any Part 1 formula, or replace it, but keep one.
v3_32: "your rent x 40 = pay needed" with the note "keeps rent at the 30% line" (NEEDED_PAY_MULTIPLE, RULE_LABEL). "multiply" is a chars estimate, so the operator rides on "multiplied".
v3_33: six-row Dallas ledger (rent, x40 -> pay needed, typical wage, yearly rent, share of pay with a bar and the 30% line, x365 -> freedom day). Figures checked against the script at runtime: $1,744, $69,760, $51,440, $20,928, 40.7%, May 29 (rent x 40, rent x 12, round1, dayOfYearLabel). Closing caption on "day", "Now do yours" on "now" (~25 frames before the clip ends). The x365 step is applied to the share as spoken; the on-screen value is the date.
tsc --noEmit: no errors. Cue words resolved and ascend at runtime. Not verified: anything visual or audible.
Next: Task 10c (not started).

## Task 10c: Advice (v3_34), EndCard (v3_35), Part9 (done)
Files: src/video3/parts/p9/Advice.tsx (Advice, adviceBeats, adviceCues, ADVICE_FRAMES = 455), src/video3/parts/p9/EndCard.tsx (EndCard, endCardBeats, endCardCues, END_TAIL_FRAMES = 36, ENDCARD_FRAMES = 342), src/video3/parts/Part9.tsx (Part9, PART9_FRAMES = 5486 render frames, PART9_BOUNDARIES, FADE_FRAMES = 18), composition "V3-P9" in Root.tsx, part9Cues + HERO_BEATS_P9 in sfx3.ts (68 cues, 8 hero beats). Recap now enters with the whip (the hand-over from Part 8's frozen frame), not "none".
IMPORTANT for assembly: V3-P9 is 72 render frames (36 design frames = 1.2 s) LONGER than partFrames(9) = 5414. The voiceover ends ~0.4 s after "video", too soon for a fade, so EndCard keeps running through a tail and Part9 fades to navy over the last 18 design frames (starts ~0.7 s after "video" ends). Whatever stitches the parts by partFrames(n) must add this tail after Part 9's audio (the wav is 0.38 s longer than layout3 anyway).
Advice: kicker + three lines (don't compare rents or prices alone, struck through on "own"; compare rent against what people there earn; ask whether you'd be paying it alone), then the closing sentence alone on "same". "rent" (2nd compare) and "alone" are mis-aligned ("rant", "a lot on"): highlights ride on "against" and "paying".
EndCard: avatar (profile.png) + CHANNEL_HANDLE (imported from video2/short/EndCard), chips "your city" + "your rent", "rent freedom day" lit on "freedom", "How far your dollar goes in each city" on "dollar", last-video card (public/thumbnail-video2.jpg, a placeholder from video 2) on "full", rim pulse on "video"; watermark (watermark/payranked-watermark.png) top right. TODO before publishing: real thumbnail + handle.
Part9: Background brand 0 (the watermark is the EndCard's own Img); BoundaryKick at the five cuts (523, 876, 1059, 1946, 2401) with whooshes in part9Cues.
tsc --noEmit: no errors. Cue words and lengths resolved at runtime. Not verified: anything visual or audible.
Next: Task 11a (not started). The audio mix is still not wired for any part.

## Task 11a: ColdOpen (v3_01 to v3_03) (done)
Prerequisite check before starting: 3c, 4b, 5d, 6c, 7b, 8b, 9d, 10c are all marked done (the old checklist line "3d, 4c-4d, 7b to 11d: not listed" is stale; the 7b, 8b, 9d, 10c sections say done).
File: src/video3/parts/p1/ColdOpen.tsx. Exports ColdOpen (three self-placing Sequences inside a BoundaryKick), coldOpenCues (25 part-relative cues, 3 hero beats at 203, 340, 1082), coldOpenBeats1/2/3, COLD_OPEN_FRAMES (1117 design frames = v3_01 to v3_03), COLD_OPEN_BOUNDARIES (362, 726). Part1.tsx / "V3-P1" not created yet (v3_04, v3_05 still to build); Part 1 starts at v3_01, so cues are already part-relative.
v3_01: ten dots (countdown order) appear on "ten"/"cities", fail one by one (grey -> red + cross) from "afford" to "paycheck"; then NOTHING is added until the second "None." (aligned as "non", prefix match; cue('none', 2)); the zero (citiesThatAffordOnOnePaycheck of cityCount) slams, the dot row glides down; on "miami" the zero leaves, Miami (facts.biggestGapCity) is lit and shortBy counts "thirty" -> "dollar", caption "short" on "short".
v3_02: shared WeekStrip (Miami hoursOfFortyHourWeek, highlight Monday-Wednesday, width 1400, fill "monday" -> "wednesday"+enter, label on "rent"), "working only for the rent", chips food / transport / everything else on their words.
v3_03: four cards on "city" / "someone" / "smaller" / "household" (every city, rent with someone, rent smaller, household), a scan highlight from "one" to "flips", the result chip ("0 of 10") flips to "?" on "flips". Which view flips the result is not shown. The audio names every city + three views; the Part 4 "renters themselves" view (v3_13) has no words in this teaser, so it is not shown.
No end hold or fade: v3_04 follows in Part 1.
tsc --noEmit: no errors. Cue words resolved and ascend at runtime. Not verified: anything visual or audible (the silence feel, dot row spacing, week strip size at width 1400, card glyphs, the flip).
Next: Task 11b (not started): Part 1's remaining clips (v3_04, v3_05), the Part 1 composition, and the formula card note (FormulaCard exists, see Task 10b).


## Task 11b: Rule (v3_04), Things (v3_05), Part1, V3-Full (done, except the intro question)
Files: src/video3/parts/p1/Rule.tsx (exports RuleFormula = the SHARED formula component, RuleFormulaBeats, Rule, ruleP1Beats, ruleP1FormulaBeats, ruleP1Cues, RULE_P1_FRAMES = 525), src/video3/parts/p1/Things.tsx (Things, thingsBeats, thingsCues, THINGS_FRAMES = 356), src/video3/parts/Part1.tsx (Part1, PART1_FRAMES = 3996 render frames, PART1_BOUNDARIES), src/video3/Full3.tsx (Full3, V3_FULL_FRAMES, V3_AUDIO_FRAMES), compositions "V3-P1" and "V3-Full" in Root.tsx.
RuleFormula: absolute inset 0, adapted from video 2's MethodFormula (pods, pulse, operator circle, chip). Two optional rows (yearly rent / 0.3, monthly rent x 40); a single row is centred, so Part 9 can mount it with only the row-2 beats. 0.3 and 40 come from RENT_SHARE_RULE / NEEDED_PAY_MULTIPLE. p9/Rule.tsx still uses FormulaCard (not edited); switching it to RuleFormula is optional.
Things: three cards on "earner" / "tax" / "guideline", all three light on "test". Cards stay to the end of the clip (no exit).
V3-Full: Sequences at toReal(partStartFrame(n)), Parts 1 to 8 cut to partFrames(n), Part 9 runs PART9_FRAMES. V3_FULL_FRAMES = 35732 = 35,660 (voiceover) + 72 (Part 9's end-card tail), NOT 594.32 s x 60 = 35,659: the tail is needed for the final fade. No intro and no audio in the master yet.
Cue words (all word matches, none chars): rule, thirty, yearly (2nd), divided, three, or, monthly, times, forty, screen; three, earner, tax, guideline, test.
Checks: cue words resolved at runtime via tsx; `npx tsc --noEmit` printed no errors after `npm ci` (the first run, before the install, only reported a missing react: not a real result). Not verified: anything visual or audible (pod text widths, row positions 430 / 700 px, chip and circle sizes, card fit in Things, the kicks at the two new cuts), audio sync.
Open: (1) existing intro: ask the user how to add it to V3-Full (offset, length). (2) part1Cues / HERO_BEATS_P1 are not in sfx3.ts (ruleP1Cues, thingsCues, coldOpenCues exist in their files); audio mix is not wired for any part.
Next: Task 11c (not started).

## Task 11c: Video3Audio, wired into V3-Full (done)
Files: src/video3/Video3Audio.tsx (Video3Audio {end}, MUSIC_SECONDS, MUSIC_XFADE_S), src/video3/duck3.ts (voEnv3, sfxDuck3, musicSection3, musicGain3), sfx3.ts (new part1Cues, HERO_BEATS_P1, VIDEO3_CUES = all nine parts at partStartFrame(n), HERO_BEATS_V3), Full3.tsx mounts <Video3Audio end={V3_FULL_FRAMES} />.
Mix: voice = public/voiceover/voiceover.wav, one track from frame 0 at AUDIO.voLevel (no trim, no shift; voiceover timing untouched). Music = public/music.mp3 ducked by src/video3/vo-envelope3.json, dipped at the 33 hero beats, in over 1.5 s, out over the last 5 s. SFX = 559 cues, each ducked by the voice (hero less), same start rule as src/audio/Sfx.tsx.
duck.ts and Sfx.tsx are tied to video 2 (own envelope, HERO_BEATS_V2, VIDEO2_FRAMES) and are not edited; duck3.ts repeats the formulas with the same AUDIO settings from src/audio/config.ts.
music.mp3 is 551.5 s but V3-Full is about 595.5 s: a second copy of the music starts 4 s before the first ends and the two crossfade (restarts from the top of the file). Replace the file with a full-length bed if the seam is audible.
Part 1 had no cue list: part1Cues = coldOpenCues + ruleP1Cues + thingsCues + a whoosh at v3_04 and v3_05.
Checks: `npx tsc --noEmit` no errors; at runtime 559 cues, all sfx names in the manifest and their wavs in public/sfx, none negative, last cue at design frame 17818. Not verified: anything audible (levels, ducking depth, music seam, SFX sync, cue balance), and whether Remotion preview plays a 594 s wav smoothly.
Not done: no separate audio-only composition for CI (Video2Audio pattern), no intro audio (intro still not in V3-Full).

## Task P3a: GapBar, NeedLine, RankBadge, CountdownRail rebuilt to docs/video3-design-rules.md
- tsc passes; not rendered. New optional props only: GapBar `fullWidth`, `pulse`; NeedLine `labelBelow`; RankBadge `shake`; CountdownRail `corner` (default on when style.position is 'absolute').
- Judgment call: rail numerals are 28 px unlit (the floor) and 36 px lit, so ten nodes fit the 560 x 64 strip.
- Next step: render the scenes listed in the P3a reply and fix any layout that moved; callers that pass `top` to CountdownRail are now overridden by the strip.

## Task P3b: CityFrame, WeekStrip, FreedomCalendar, DotGrid100 rebuilt to docs/video3-design-rules.md
- tsc passes; not rendered. New optional props only: CityFrame `chips` (`{at, text, color?}[]`, one at a time) and `chipHold`; new export CITY_HERO_SHARE.
- CITY_FRAME changed: headerTop 54, headerH 96, heroTop 156, heroH 722 (was 542; slot is 60.2 % of the frame), statsTop 886, statsH 108. Stats are one glass strip, not four cards.
- Judgment calls: header name 96 px but the header is only 96 px high and gaps are 6-8 px (that is what 60 % costs); chip slot width depends on the city name length (about 305 px for Philadelphia).
- Next step: render the scenes listed in the P3b reply; scenes that pin things at fixed y inside the hero slot (Washington, View-style layouts) may need a nudge.

## Task M1a: hex grid (src/video3/map/hexgrid.json, scripts/build_hex_us.ts)
- Run: `npx tsx scripts/build_hex_us.ts` (dev-time only; d3-geo, topojson-client and us-atlas are already in package.json as dependencies, left as they are).
- 377 pointy-top cells, size 19.45 (centre to corner) on a 1000-wide plane, geoAlbers (not geoAlbersUsa, no AK/HI inset). data.ts: Metro gains `lat`, `lon` (table METRO_COORDS). hexgrid.json: { meta, cells: [{q,r,x,y}], cities: [{cityId (= MetroName), cellIndex}] }, cells row-major top to bottom.
- tsc passes. Not rendered; the outline was only checked as an ASCII plot.
- Next step: M1b (draw the grid), if it is in the task list.

## Task M1b: src/video3/map/HexMap.tsx (+ HexMapTest.tsx, composition V3-Map-Test)
- tsc passes. NOT rendered, not even one frame: the scene (instancing, ripple, camera framing, glow plane, ribbons) has never been seen.
- Props `{focus: MetroName | 'all', at, dur, cues?: {ripple, need, earned, gap}}`. Orthographic isometric camera (yaw 45, elevation 35.264), one directional + one hemisphere light, Lambert, no shadows / env map / bloom.
- Draw calls: 6 for a city focus, 7 for 'all' (HEXMAP_DRAW_CALLS). Render with the existing config (ANGLE GL, scale 2): `npx remotion render V3-Map-Test out/map-test.mp4 --gl=angle`.
- V3-Map-Test squeezes the real cues by TEST_WARP = 0.12 (clips are 16 s long); that is a test shortcut only.
- Next step: render V3-Map-Test at scale 1 and check: tiles visible, columns visible, ripple, ring, red glow, ribbons, and that the 'all' framing fits the frame; then tune the numbers at the top of HexMap.tsx (CITY_VIEW_H, COLUMN_MAX, RIPPLE).

## Task M1c: map cutaways (Chicago, Miami) (partly done)
Files: src/video3/map/MapCutaway.tsx (hard-cut overlay: backdrop + HexMap in a Sequence, cues given in the scene timeline), wired in parts/p2/Chicago.tsx (focus Chicago) and parts/p8/MiamiOpen.tsx (focus Miami, then the 'all' view for the last 4 s of the opener). Scene content and timing untouched; the overlays sit after the scene inside its Sequence.
Windows (design frames in the scene timeline): Chicago 42.6 to 162.6 (v3_06 only the rent figure is spoken inside it: ring on "rent", green on "one", red on "thousand"; need / earns / short come at 197 / 320 / 475, outside any 4 s window). Miami 77.4 to 197.4 (ring at the default, green on "short", red on "thirty"). All view 870 to 990.
tsc --noEmit printed no errors (exit code not captured). Not verified: anything visual (framing, rise, hold, cut feel); the 'all' window has little room (columns start about 3 frames apart, ribbons may not finish).
Check by eye: V3-P2 at v3_06 +1.4 s to +5.4 s; V3-P8 at 2.6 s to 6.6 s and at the last 4 s of v3_26 (the 'all' view hides "More than half the year is gone...").
Next step: the other eight cities, one per commit: add `<MapCutaway focus=<city> start={w(<city name word>)} len={120} cues={{ripple, need, earned, gap}} />` after the Shot3 of each city scene (Philadelphia, Houston, Washington, New York, Dallas, Atlanta, Phoenix, Los Angeles), picking cue words that are spoken inside the 4 s window; check cueSource is not 'chars'.

## Task P4: Part 1 rebuilt (v3_01 to v3_05) (done)
Files: parts/p1/ColdOpen.tsx (Hook, Week, Teaser), parts/p1/Rule.tsx (RuleFormula rewritten, same props / beats), parts/p1/Things.tsx. Part1.tsx unchanged. No cue word, export or timing changed; sfx: one tick per failing dot in v3_01.
v3_01: near-black (#04060B, fades to navy over the last 12 frames), ten unlabelled dots, one small impact each (pop + ring), one huge number at a time: the zero (TYPE.hero x 2) on "None", then minus Miami's shortfall (TYPE.hero x 1.2). No captions, no city names.
v3_02: week strip across the full safe width (SAFE.right - SAFE.left), hours as one big number (TYPE.hero x 1.5) counting with the fill, only the three "what is left" chips remain.
v3_03: four cards (width from SAFE), one lit at a time (latest named, then the scan "one" -> "flips"), titles of <= 3 words; the "0 of 10 -> ?" chip is gone.
v3_04: TYPE.number (132 px) terms, one at a time, two lines (`yearly rent / monthly rent`, op, 0.3 / 40, then `= pay needed`); one equation on screen, row 1 leaves at "or". The "affordable" pill is now "rent under 30% of income".
v3_05: three cards 1400 x 520, one at a time; each leaves when the next arrives; "we test all 3" replaces the last on "test" (the all-three-lit beat is gone).
tsc --noEmit printed no errors. Not verified: anything visual (text widths at 132 px, "Rent with someone" wrapping, the black-to-navy cut, hours number vs fill timing, whether the zero at 440 px clips).

## Task P5: Part 2 scenes rebuilt (Chicago, Philadelphia, Houston) (done)
Files: parts/p2/Chicago.tsx, Philadelphia.tsx, Houston.tsx. Part2.tsx unchanged. M1c cutaway in Chicago kept as is.
Chicago: rank slam alone, then ONE full-width GapBar (fullWidth) + "smallest gap" pill; v3_07 the calendar alone, it fades as "remember" lands, then the RememberDateFlag (moved out of the top-right corner, where it sat under the rail, to a big centred card in the hero zone) is the second beat.
Philadelphia: full-variant (thicker) GapBar 1400 wide, centred, Chicago ghost label in its own row above the bar (GapBar's own layout); three delta chips (wage "lower", rent "higher", gap "adds") one at a time in the lower slot, each leaving just before the next; the days delta is now the calendar's flagSub ("+3 days vs Chicago"), calendar in the same slot after the chips. Rail: hero content sits wholly inside the hero box under the rail strip. Footer: CityFrame's source line is TYPE3.footer = 28 px already; nothing in the scene draws a smaller one.
Houston: two large cards (rent / wage, TYPE.number figures) with a thick rope; wage card now on "wage" (was "second"), knot dragged on "second" (was "still"); the buying-power chip is small (36 px) in the hero's top-right corner; the tug visual recedes when the calendar enters (sfx moved to match).
tsc --noEmit printed no errors. Not verified: anything visual. I had no screenshot, so I could not confirm what overlapped the rail in Philadelphia; I only made sure no scene element sits in or above the rail strip. Check: Philadelphia hero height (bar group ~350 px + lower slot from y 400 of 722), Houston card widths (740 each, 1480 total) and rope/knot position, Chicago flag size.

## Task P6: Part 3 scenes rebuilt (Washington, New York) (done)
Files: parts/p3/Washington.tsx, parts/p3/NewYork.tsx. Part3.tsx unchanged. SecondLookPin.tsx untouched (style overrides only).
Washington: bar now CITY_FRAME.width wide; the crown is 200 px (was 84), drops onto the bar's LEFT end on "best" with one overshoot + rotation, then one glint, and never loops; label "Best wage of 10" beside it. It is on the left, not at the bar's end, because the need label sits at the right end and would collide. SECOND_LOOK_POS now puts the pin small (28 px) in the footer strip, right-aligned (the strip is 34 px high, so the pin overhangs it by a few px). NewYork imports the same position.
New York: two compact calendars stacked, each full width (1728 px, flag date 64 px), name + rent tag above each (48 / 40 px), chips (36 px) under them; they fade out as the dot grid arrives (was: they drifted left and receded). DotGrid100 10x10 at 480 px, centred in the hero, count label under it counting from "percent", caption (40 px) under that on "half".
tsc --noEmit printed no errors. Not verified: anything visual. Check: crown size / position vs the earned figure, whether grid + label + caption (about 700 px) fit the 722 px hero, calendar stack height (about 560 px) and chip row, pin overhang in the footer, whether View1 (Part 4) looks right if it uses the same pin position.

## Task P7: Part 4 rebuilt (v3_12 to v3_17) (done)
Files: parts/p4/viewKit.tsx (new: VIEW_ACCENT, ViewStrip, HeroBox, Phase, GhostList, SourceLine, HERO_BOX), Interruption.tsx, View1-4.tsx, Closing.tsx, ClearingCounter.tsx (new `variant="center"`). Part4.tsx and presence.tsx unchanged; no cue word, export name, beat key or timing changed (sfx lists only gained a few glitch / hero entries).
Interruption: dark cut + white flash + dropout frames + coloured slice bars + RGB-split "WAIT." (amp 80), Aberration peak 30; dark cut fades out at "wage" (the calm); "four other ways" now big and centred with chips numbered in each view's accent.
Views: strip at the top (big view number tile, "View n of 4", four pips, title), accents sky / violet / pink / lime (none is a meaning colour). One hero fills HERO_BOX; the other cities are the ghost list on the right (28 px, 50 % opacity, lit row = current hero). View 3 / 4 accents changed (pink / lime).
Closing: counter slams in large and central on "depends" and counts from the one-paycheck value to the split-rent value; lines above and below in fixed-height slots.
tsc --noEmit: no errors (run once, after npm ci). Not verified: anything visual or audible.
Next step: render V3-P4 and check the items in the P7 reply; then the next task.

## Task P8: Part 5 scenes rebuilt (Scoreboard, Dallas, Atlanta) (done)
Files: parts/p5/Scoreboard.tsx, Dallas.tsx, Atlanta.tsx. Part5.tsx, OldOrderList.tsx unchanged; no export name, beat key or cue word changed (ATLANTA_HOLD_FROM / hold logic untouched).
Scoreboard: one table of FIVE rows (rank chip | city | bar on one shared scale | short per year | per month). First five slide in: Chicago ON "chicago", New York ON "york", the three between are NOT spoken and are spaced between those two words. Dark turn at "next": brightness 0.65, red radial tint, rank chips amber -> red, first five recede, "The next five are worse." Second five slide in over the first (first four spaced "every" -> "eighteen", Miami ON "last"); the 18,000 / double / first-five markers are kept.
Dallas: phase C is two big bars side by side on one scale, figure above each (TYPE.number); the Texas caption and the wage pairs are removed. One addition: a one-word label ("raise" / "bill") under each bar on its spoken word, remove if "nothing else" is meant strictly.
Atlanta: rank card is the main event: old rank (#videoTwoBuyingPowerRank, green) and new rank (#newRankByGap, red) as huge numerals side by side (size min(TYPE.hero x 1.8, 400)); the new one arrives through a 16-frame glitch (RGB split, sliced jitter) plus a full-frame burst (flash, dropouts, colour bars) and Aberration peak 30 on "paycheck"; the freedom date after it uses the FULL calendar (width CITY_FRAME.width - 160).
tsc --noEmit: no errors (second run, after fixing one missing import). Not verified: anything visual or audible.

## Task P9: Part 6 rebuilt (v3_21 to v3_23) (done)
Files: components/RankFlip.tsx, parts/p6/Flip.tsx, parts/p6/Close.tsx. Part6.tsx, Order.tsx unchanged (Order and OldOrderList pick up the new CHIP geometry by import).
- CHIP: top 140, rowH 88, width 900, height 78 (was 270 / 70 / 620 / 56): ten rows run y 140 to 1010. Rank numeral 56 px, name 48 px. OldOrderList (Part 5's last frame) uses the same CHIP, so frame 0 of Part 6 still equals Part 5's last frame in chip positions.
- RankFlip: motion trail (three fading ghost boxes, 3 / 6 / 9 frames behind, only while a chip moves); delta arrows are now big pills (`▲ +5`, `▼ −5`, `▼ −2`, `–`), pop with overshoot, 66 px high, to the right of the chip.
- Flip: every move 30 frames (FLIP_MOVE), step 4 followers 3 frames apart; the Flip scene no longer fades out. Last chip lands at design frame 389.7 of 452, so the final order is held FLIP_HOLD_FRAMES = 62.3 frames (2.08 s) with all ranks readable. LA and Miami: no lift, no pulse, slow soft white glow (peak 0.45) and a grey dash pill.
- Close: two full-height halves (price level, typical pay) wipe in over the final order in 14 frames; price level at TYPE.hero, pay at TYPE.number + 36; "+" disc on the divider; "You need both numbers." at the bottom. Holds from both + 18 (13 frames) as before. Exports and beat keys unchanged.
tsc --noEmit: no errors (run once). Not verified: anything visual or audible.
Risks: (1) Atlanta's held frame in Part 5 may overlap the bigger chip list (Atlanta content was placed for the old 620 px list); check the Part 5 to Part 6 cut. (2) OldOrderKicker sits at SAFE.top + 20 and the first chip at y 140; check they do not touch. (3) The pill at x 1444 and the last chip row bottom at 1010 vs the source footer (FOOTER.top 998) in Part 5. (4) Chips in transit overlap neighbours by design; z-order is movers on top.
Next: render V3-P6 and check by eye, then the next task.

## Task P10: Part 7 rebuilt (Phoenix v3_24, Los Angeles v3_25) (done)
Files: parts/p7/Phoenix.tsx, parts/p7/LosAngeles.tsx. Part7.tsx unchanged. No export, beat key or cue word changed; new export MAP_LA (LosAngeles).
- DEEP_RED is now #C8101F (was #E0202E); Miami's scenes import it too, so their reds deepen with it.
- Phoenix phase C is a full-frame overlay (WeekOverlay, above CityFrame, below the rail): WeekStrip 1600 px wide, Mon + Tue highlighted (the two working days; Wed shows its partial fill dimmed), red radial vignette that deepens from `seventeen` to `two`, linear push 1.0 to 1.1 from `seventeen` to `when`, "2.1 working days / of every week" at TYPE.number on "two", "before food..." on "before".
- Los Angeles: MapCutaway focus Los Angeles, start need - 10 (frame 256), 110 frames, cut back at 366 so the tower's "highest" light-up (372) is visible. Cues: ripple + earned 258, ring on "need" 266, gap on the 2nd "dollars" 323 (the first "dollars" is "short by ...", before the window). The tower grows from "need" (266) under the cutaway, so its growth is not seen, only the finished tower after the cut back: a deliberate trade.
- Dot grid is a full-frame overlay (DotOverlay): DotGrid100 720 px, centred, caption at TYPE.label.
tsc --noEmit: see the P10 reply for the final result. Not verified: anything visual or audible.
Check by eye (V3-P7): v3_24 design frames 225 to 550 (strip, push, 2.1 days, fade to calendar); v3_25 256 to 366 (map: column tall, ring amber, red on "dollars"), 366 to 380 (tower after the cut), 469 to 609 (dot grid, 720 px plus caption inside the frame).

## Task P11: Part 8 rebuilt, the finale (Miami v3_26 to v3_29) (done)
Files: parts/p8/finale.tsx (new: SlowPush, FinaleLight), MiamiOpen.tsx, MiamiRent.tsx, MiamiHourly.tsx, MiamiWhatItTakes.tsx. Part8.tsx unchanged. No export name, beat key or cue word changed.
Finale look (all four scenes): Shot3 drift 0.8 (was 1.4 / 1.2), fewer punches, a linear SlowPush 1.0 to 1.05 over each scene (Part8's BoundaryKick adds +5 % at each cut, so the push may read as continuous across the cuts; check), FinaleLight (three slow drifting screen-blended lights, amber / deep red / cool) behind the content.
- MiamiOpen: Miami map cutaway 77 to 197 (unchanged), then the ALL-TEN view straight after, 197 to 312 (ends on the frame the dial starts, "covers"). The old end-of-scene 'all' window is gone. The GapBar phase (hero beat 2) is now fully under the map, so the red flash is drawn again above the cutaways at "short", and "The biggest gap of the ten" is drawn above the map from "biggest" to "covers". Beat 3 is a 270 degree dial (720 px, numeral TYPE.hero, amber end marker, "needed: $X") as a full-frame overlay; beat 5 is the shared WeekStrip at the full safe width (1728 px) in a full-frame overlay with the monthly line at TYPE.name.
- MiamiRent: dots 26 px (Miami 26 to 42, pulses), every city labelled (TYPE.caption, right of the dot, left of it near the right edge, labels pushed apart vertically 40 px), plot box 330 to 860, a red glow in the bottom-right "worst corner: high rent, low pay" (high rent is right, low pay is bottom; Miami is the lowest pay but only third-highest rent, so it sits near, not in, the extreme corner).
- MiamiHourly: bars replaced by two panels (860 x 560) each with an odometer (TYPE.hero, four digit wheels rolling continuously: needed, then earned), the red "an hour short" line at TYPE.number below.
- MiamiWhatItTakes: two cards 830 x 620; each card has ONE hero stat (the rent cut, "-43%" / "-16%", TYPE.hero) and the pay rise as a smaller second line (TYPE.stat), because the voice says both. If "one stat each" is meant strictly, drop the `or pay +X%` line (and keep the clip's second pair of words unused).
tsc --noEmit: no errors. Not verified: anything visual or audible. Specifically unchecked: whether the all-ten hex view shows Miami's tallest red cap (HexMap not edited), the label de-collision in MiamiRent, the odometer wheel clipping and width at 220 px, the dial arc, and whether FinaleLight is too strong or costly to render.

## Task P12: Part 9 (PARTLY done, stopped at the budget line)
Done (tsc --noEmit: no errors; not rendered):
- Recap.tsx (v3_30): the ten rows are replaced by ten 112 px dots in countdown order (grey -> red + white cross, same row timing), then the zero (TYPE.hero x 1.7) on "none", which leaves just before "closest"; "Closest" (Chicago) and "Furthest" (Miami) are named at TYPE.number with the shortfall at TYPE.figure counting on each "short"; the matching dot rings. Exports and beat keys unchanged.
- Rule.tsx (v3_32): FormulaCard now width = SAFE.right - SAFE.left (1728) at size TYPE.figure (104). Unchecked: whether five terms at 104 px fit in one row of 1728 px (FormulaCard may wrap).
- Worked.tsx (v3_33): six-row ledger replaced by ONE step on screen at a time (step dots, label at TYPE.title, chip x40 / x365 at TYPE.number, number at TYPE.hero), each step exits as the next arrives; the share step keeps its bar and the 30% line (label 40 px). Closing caption and "Now do yours" kept (TYPE.name / TYPE.title). Beat keys unchanged.
NOT done: Advice.tsx (v3_34: at most three short lines, large; today a kicker + three lines + closing line, so check the count and sizes) and EndCard.tsx (v3_35: large comment prompt, previous-video card inside a safe area, nothing under 36 px; today it uses TYPE.footnote-sized text in places, chips, watermark). SplitRent.tsx (v3_31) and Part9.tsx were not touched (not in the task's bullet list; Part9 needs no change unless a scene's frame count changes, and none did).
Next step: read Advice.tsx and EndCard.tsx only, set every font to >= 36 px (TYPE.label 40 is the smallest step above footnote 26 / caption 30), keep beat keys, then one tsc and push.

## Task P13: Background3, camera, counters, light (PARTLY done)
Files: src/video3/components/Background3.tsx (new), src/video3/system3.ts (additions at the end + CARD override), Part1 to Part9.tsx (registration only: `<Background3 part={n} reveals={HERO_BEATS_Pn}>`). No timing or text changed. tsc --noEmit: no errors (run once). Not rendered.
Done:
- Background3 wraps video 2's Background (drift switched OFF: its own scale ran 1 -> 1.04 over a whole part, over the 1.5 % limit) and adds a gradient mesh in the part's accent tint (PART_TINT3, also the key light colour), a fixed soft vignette (BACKDROP3.vignette) and a moving grain (tiled SVG noise shifting every second design frame, opacity BACKDROP3.grain.opacity, overlay blend).
- Camera: slow continuous drift on the content, 0 to 1.5 % (DRIFT3, 20 s sine), plus a push per reveal (REVEAL_PUSH3: +2 %, 3 frames up, decays over 10) on the part's hero beats (HERO_BEATS_Pn, part-relative design frames). Both are on the part's content as one wrapper; Shot3's own drift and Part 8 / 9 BoundaryKick are unchanged and add on top.
- Tabular numerals: a scoped rule `.v3-nums *` (tabular-nums + tnum + lnum) on everything inside a part. Scenes that set NUM3 already did.
- Glass cards: `CARD` exported from system3 now adds a 1 px highlight ring (box-shadow) and a brighter rim; every scene that imports CARD from system3 gets it. Scenes that import CARD from video2/system are unchanged.
Not done (needs edits outside the task's files):
- Counter easing: `countEase3` (out-quart, no overshoot so a figure never passes its real value) is defined in system3 but NOT applied: the counters use local `ramp` / Easing.out(cubic) helpers in many scene files and in GapBar, DotGrid100, CityFrame. Next step: replace those in the components first (GapBar, CityFrame, DotGrid100), then the scenes.
- Glow behind the red gap in every scene: `gapGlow3` (existing) and the new `gapHaloStyle3` are not wired into GapBar / the scenes' gap segments. Next step: GapBar (one place covers most city scenes), then Scoreboard, Recap, Hourly.
Check by eye: mesh strength vs content readability, grain visibility (should be subtle), the push on hero beats (stacked with Shot3 punches it may be too much), the 1 px card edge, and that the Part 6 first frame still matches Part 5's last frame (both parts now drift on their own clocks: the content scale differs at the cut; Part 6 starts at drift 0, Part 5 ends at some drift value).

## Task M2b: SignalMap (src/video3/map/SignalMap.tsx) (done, not rendered)
Files: SignalMap.tsx (SignalMap, SignalMapSequence, DOCK_RECT3), SignalMapTest.tsx (composition "V3-SignalMap-Test" in Root.tsx, 435 design frames), src/video3/map/dots_dense.json (5,000 dots; added to scripts/build_dot_us.ts), public/env/signal-studio.hdr (procedural, scripts/build_signal_env.ts). Hex files untouched; no import from src/three or MetroMap.
Chain: MSAA half-float scene -> DOF (BokehPass, alpha patched) -> bloom (HDR threshold 1.05 = selective) -> ACES + sRGB -> final pass (CA, vignette, grain, dither, alpha rebuild). Floor reflection is BAKED (mirrored glow copies under a glossy floor + env map), not a Reflector.
Poses were tuned only by projecting the ten beams in node (no GL): hero keeps every beam top >= 165 px and base <= 885 px; finale fits beams, map corners and both rank rows inside 363-1537 x 153-967 px. Look is unchecked.
Part registration (one SignalMapSequence per Part, outside the Sequences) is NOT done: not in this task.

## Task M2e: motion blur for the map layer (SignalMapBlur) (done, not rendered)
File: src/video3/map/SignalMapBlur.tsx (exports MapMotionBlur, SignalMapBlur, SignalMapSequenceBlur, SIGNAL_SAMPLES_PREVIEW = 4, SIGNAL_SAMPLES_FINAL = 16, SIGNAL_SAMPLES_MAX = 32, SIGNAL_FINAL). SignalMap.tsx, remotion.config.ts and SignalMapTest.tsx untouched; nothing mounts SignalMapBlur yet (swap `SignalMap` -> `SignalMapBlur`, or `SignalMapSequence` -> `SignalMapSequenceBlur`, where it is mounted).
- CameraMotionBlur (true shutter, re-renders the children at sub-frame times), not Trail (lagging ghosts). 180 degree shutter = half a RENDER frame = 1/120 s = a quarter of a design frame, so the blur is subtle by design.
- Library quirk fixed: its samples sit in (f + 0.5, f + 1]; an inner Freeze (Aligned) shifts them to (f - 0.5, f], clamped at 0.
- `samples` prop: default 4 (preview), 16 when the final flag is set; 1 = no wrapper. The flag the bundle can read is REMOTION_V3_FINAL=1 (Remotion only exposes REMOTION_* env vars to the browser, config must not change). Bare V3_FINAL=1 only works under node.
- Determinism: SignalMap has no Math.random / Date.now / useFrame (grep); sample times are a pure function of the render frame (node check of a mirror of the library formula: identical on repeat, never after the displayed frame). Grain seed is floor(design frame) % 997 and is the same for all samples of one frame.
RISKS (not testable here): (1) every sample is its own ThreeCanvas = its own WebGL context, DOF + bloom chain, MSAA half-float buffer and HDR load; Chromium keeps about 16 live contexts per page, so 16 is at the edge and 32 will lose contexts. (2) Each sample is composited at opacity 1/N in 8 bits (plus-lighter): rounding error grows with N and may band the dark gradients / bloom. (3) The label card is inside SignalMap, so it is sampled N times too. Extra render time: roughly N x the map layer's cost per frame (about 16 x at final, 4 x in preview), plus N x GPU memory at scale 2; not measured.
Next step: render one 2 s clip of V3-SignalMap-Test with REMOTION_V3_FINAL=1 and samples 16, then 8; watch for lost contexts, banding, render time per frame. If it fails, accumulate sub-frame renders inside ONE canvas (inside SignalMap's composer loop) instead of N canvases.

## Task M2c: dock + hero moments (done, not rendered)
Files: src/video3/system3.ts (RAIL3 is now the DOCK zone 420 x 260 top-right, same export name; DOCK3 alias; RAIL_STRIP3 = the old 560 x 64 strip; SHOW_COUNTDOWN_RAIL3 = false; HERO_ZONE3 unchanged), components/CountdownRail.tsx (imports RAIL_STRIP3, returns null while the flag is false; file and props kept), map/MapDock.tsx (new: MapDock, dockSteps, HERO_CITIES, CITY_SCENE, cityNameAt), map/MapCutaway.tsx (MAP_CUTAWAYS_ENABLED = false: returns null; HexMap files and the scenes' MapCutaway lines untouched), Part2 to Part8 (`<MapDock part={n} />` after Background3, inside Grade; no scene file edited).
- MapDock = SignalMapSequenceBlur (samples 1 = no blur) in dock mode; litCities from countdown order; earlier Parts' cities are up at frame 0 of each Part (step at -1000), so nothing regrows at a Part start. Parts 4 and 6 have no city scene: resting dock only.
- Hero moment: step starts HERO_LEAD_FRAMES = 16 before the spoken name (cue(), first non-'chars' word), eases in over 24, holds 54, docks over 24: 78 design frames = 2.6 s from the step start. Los Angeles: its name is mis-aligned ("loss endless"), so it rides on "two" + MOTION.slamFrames.
- Commits: infra + Chicago + Miami, then one commit per city (HERO_CITIES list). tsc ran once, before the first commit: no errors.
Not verified: anything visual. Risks: (1) the dock rectangle (x 1404 to 1824, y 54 to 314) lies over the top-right of every scene's hero slot (heroes that reach there are covered; clearOfStrips3 now flags it); (2) hero mode is drawn over the scene's first 2.6 s, covering the rank slam / header; (3) with the cutaways off, MiamiOpen's extra red flash and "biggest gap" overlay (added because the map covered those beats) now draw over the bare scene; LosAngeles' tower now shows its growth; (4) the map's label card avoids RAIL3 (now the dock) but was placed for the old strip; (5) two ThreeCanvas per frame never overlap, but each Part mounts one more WebGL context than before.

## Task M2d: finale expansion (done, not rendered)
Files: src/video3/map/MapDock.tsx (FINALE_HOLD_FRAMES = 96, FINALE_TOTAL_FRAMES, finaleWindow(n); dockSteps(n) appends a 'finale' step then a 'dock' step for Parts 8 and 9), src/video3/parts/Part9.tsx (MapDock part 9 mounted in a Sequence over the Recap only, 0 to PART9_BOUNDARIES[0]). SignalMap, Part8 and every scene untouched; no timing changed.
- Part 8 (opener v3_26): finale eases out at part design frame 168 (5.60 s), fully expanded 192 to 288 (3.2 s), back in the dock by 312 (10.40 s) = the spoken "covers", where the coverage dial starts. Miami's hero moment is settled at 139.4, so the two never overlap.
- Part 9 (Recap v3_30): finale eases out on "None" (183.6 = 6.12 s), fully expanded about 0.9 s (to "closest" minus the ease), back in the dock by "closest" (258.3 = 8.61 s). The dock lives only until the cut into SplitRent (frame 523).
- litCities = all ten in finale; the ribbons (video 2 rank to new rank) are SignalMap's own.
tsc --noEmit: no errors (one run). Not verified: anything visual. Risks: (1) the finale is drawn over the scene (Part 8: the end of the gap count at "dollars" 178.8, "biggest gap of the ten" 210 to 243, "a typical Miami worker" 272 to 312; Part 9: the zero slam on "None" and its pulses on "not" / "one") unless the map's background is transparent enough to show them; (2) the finale pose was only checked by projection in M2b; (3) the dock now also appears over Recap's first 183 frames and last 265 frames (top-right, x 1404 to 1824, y 54 to 314): check it against the ten dots / Closest and Furthest cards; (4) Part 9 starts with the dock showing all ten, matching Part 8's held frame.

## Fix pass after the weak/static review (done, not rendered)
1. Gap glow: GapBar and the city scenes already used gapGlow3; the flat gap fills were Worked (share bar), MiamiOpen (rent-share bar), Scoreboard (both row bars): now gapGlow3.
2. Part 9: Advice shows three lines only (kicker removed from view; its beat key and sfx kept), one centred stack; EndCard labels 30 -> 40 px (TYPE3.label) and the last-video card moved up (top 580 -> 536) so card + caption row + the 3 % pulse stay inside SAFE.bottom. SplitRent untouched.
3. MiamiRent: greedy label placement (LABELS now exported); node check: 0 label/label or label/dot overlaps at 40 px labels. Dallas and Atlanta labels sit 96 px off their dots (no leader lines): check they still read.
4. Part 4: HeroBox breathes (scale 0 to 1.2 % over 20 s, 5 px float): all four views.
Not changed: counter easing (the 27 local Easing.out(cubic) helpers: a mass swap to countEase3 is taste, no overshoot problem); held frames measured: Atlanta frozen tail 0, Flip final order 2.08 s, Part 8 freeze 0.6 s (all fine). Longest beat-free stretches in Part 9: Advice 82 frames (from 105), Worked 103 (from 759), EndCard 77 (from 174), only Shot3 drift moves there: left as is. Hero/dock layer: unfixable without a render.
tsc --noEmit: no errors (one run). Not verified: anything visual.

## Task D1: hex and SignalMap 3D map removed (done, tsc only, not rendered)
- Deleted: src/video3/map/ (HexMap, HexMapTest, MapCutaway, MapDock, SignalMap, SignalMapBlur, SignalMapTest, dots_coarse/dots_dense/dots_fine/hexgrid json), scripts/build_hex_us.ts, build_dot_us.ts, build_signal_env.ts. Root.tsx: V3-Map-Test and V3-SignalMap-Test removed.
- Edited: Parts 2-9 (MapDock mounts), p2/Chicago, p7/LosAngeles, p8/MiamiOpen (MapCutaway + MAP_* constants), CountdownRail (visible again; SHOW_COUNTDOWN_RAIL3 flag removed), system3.ts (flag and comments only; RAIL3 / DOCK3 / RAIL_STRIP3 zones unchanged).
- Earlier sections above that describe the map are history only. Backup tag: backup-before-map-removal-v3 on f015c14.

## Task RAIL: CountdownRail rebuilt (equal gaps, connectors, ring); country-map dock moved below the rail strip
- tsc passes; nothing rendered. CountdownRail: 10 circles of 40 px (active 64 px, ringed), equal gap 14-24 px (15 px at the default 560 px strip), 3 px connectors (muted upcoming, role colour passed). When `prev` is given the connector to `current` draws over RAIL_DRAW_FRAMES = 18 on EASE3.enter while that circle scales up and the old one scales down (total length constant).
- system3.ts: DOCK3 no longer equals RAIL3; it is the same 420 x 260 box but starts at RAIL_STRIP3.bottom + 16 (y 134). RAIL3 is unchanged (CityFrame chip slot uses it). The street-map zoom in every city scene now starts from the lower dock (StreetMap's DOCK_FROM follows).
- Next step: render a still pair around Philadelphia's rail beat and check circle sizes, gaps and the lower dock.

## Task MAPBRIGHT: street-map background brighter (done)
New export STREETMAP_DIM3 in system3.ts = {opacity: 0.34, roads: 0.7} (old 0.25 / 0.55 were a local DIM const in map/StreetMap.tsx, now imported from system3). Opacity +36 %, motorway/trunk factor 0.55 -> 0.7. Every city scene gets the dim map through CityMapLayer -> StreetMap `dim`, so all ten use it (Chicago, Philadelphia, Houston, Washington, New York, Dallas, Atlanta, Phoenix, Los Angeles, Miami opener). No glow, blur or layer added or changed.
Chicago only: its MapTexture wrapper multiplied the dim map by 0.85 after the cut (effective 0.21, dimmer than the others); that factor is now 1 so Chicago matches. The 0.55 factor during the zoom (before the cut) is unchanged.
tsc --noEmit printed no errors. Not verified: anything visual.
Check by eye: Chicago (v3_06) 4.3 s on, just after the cut to the dim map (zoom at 1.4 s + 2.9 s), with the gap bar and need label on top; and the Miami opener (v3_26) from 5.5 s (zoom at 2.6 s + 2.9 s), the last city of the countdown. Look at the thin tertiary lines and the highways against the bar, figures and footer line.

## Task THINGS: Part 1 "three things" scene (v3_05) redesigned (done)
File: src/video3/parts/p1/Things.tsx only. Exports (Things, thingsBeats, THINGS_FRAMES, thingsCues) unchanged; beats still ride on cueFrame words three / earner / tax / guideline / test.
Overlap fix: each card's exit starts MOTION3.exitFrames (10) BEFORE the next card's spoken word, so it is fully gone when the next enters (before, exit and entry started on the same frame). Card 3 leaves 18 frames before "test".
Cards: cardStyle3 (CARD3), SVG icon ring (earner / tax / guideline), number badge, headline 88 px, supporting line 44 px; 30% from RENT_SHARE_RULE.
Closing beat: three icons settle into a row (from "test" - 8, stagger 4), a check draws on each (ON "test", then every 6 frames), then a text-free preview (pay bar, 30% line, glowing gap) from "test" + 14. Only ~31 frames exist after "test", so it is fast.
tsc --noEmit: no errors (one run). Not verified: anything visual.

## Task CITYINTRO (Chicago done; other cities not)
- Cause of the empty bar (screenshot, Chicago): GapBar's faint full-width rail had no fade tied to `at`, and Chicago mounts the GapBar from frame 0. Fixed in GapBar.tsx: the rail now fades in at `at` (affects every scene with a GapBar; scenes that mount it at its `at` are unchanged).
- New components/CityIntroNumber.tsx (200 px, NUM3, EASE3.count, out over MOTION3.exitFrames at `outAt`). Wired in Chicago only: rentMonthly from the rank beat; leaves at the city-name word (the map zoom start).
- Other cities (Philadelphia, Houston, NY, Dallas, Atlanta, Phoenix, LA, Miami, Washington): the voice says "Short by $X" after the city name, not the rent, and their first beat has a RankBadge. Not wired: needs a decision on the figure.
- Check: rank-beat to city-name frames of v3_06; the number counts before the voice says the rent (it is shown earlier than spoken).

## Task EARNBAR (done, not rendered)
GapBar.tsx: new opt-in `flat` prop (default false, so every other GapBar is unchanged); exports EARN_GROW_FRAMES = 33, NEED_MARKER_W = 6, SHORT_FILL_ALPHA = 0.35. In flat mode: solid green earned bar grows from $0 over 33 frames on EASE3.enter with its figure counting in step (NUM3); need marker exactly bar height, 6 px wide, no overhang, drops in at needAt (default one enter before `at`); gap = flat red 35 % between green end and marker, with the counting shortfall figure + word; no glow, no pulse, no hatch. Chicago.tsx (p2) is the only scene using it: needAt = "worker" (308.4 frames, 10.28 s), earned bar on "earns" (320.1, 10.67 s), gap on "short" (475.5, 15.85 s). docs/video3-design-rules.md section 3 and checklist: glow rule replaced (gapGlow3 kept, unused by flat). To roll out: add `flat` (and needAt before `at`) to the other city scenes' GapBar. tsc: no errors (one run). Not verified: anything visual.

## Task P3-FIX: Part 3 footer collision (Washington, New York) + New York double exposure (done, tsc only, not rendered)
- Footer: one row, three slots left to right: sources text | OSM credit | SecondLookPin. Stacking was not possible: the stats strip ends at y 986 and the footer strip is y 998 to 1032 (SAFE.bottom), so there is no free line above or below. Real widths (Satoshi, 28 px, measured from the font file): OSM credit 505 px, pin 461 px (secondLookInset estimate 527 px, kept, conservative), sources 1031 px (NY) / 818 px (Washington). They cannot share 1728 px, so the sources line was shortened.
- CityFrame: new optional `sourceMaxWidth` (default 940, so the other eight cities are unchanged). CityMapLayer: new `OSM_CREDIT_W` (506), `FOOTER_SLOT_GAP` (32), `footerSourceMaxWidth(rightInset)` = 1824 - 527 - 506 - 32 - 96 = 663 px for the pin cities (940 when rightInset is 0). Washington and NewYork pass it and use "Sources: Census ACS 2025, BLS OEWS May 2025" (640 px, ends x 736; the credit starts x 791). Dropped the "(rent) / (wages) / share of renters" parentheticals: tell me if you want them back (needs a smaller font or a second line, both below the 28 px floor / outside the strip).
- NewYork: the calendars + chips exit now starts at b.percent - enterFrames - exitFrames (was b.percent - exitFrames), so opacity reaches 0 on the frame DotGrid100 starts to enter (b.percent - 18). DotGrid100 and all cue words unchanged; the grid still settles exactly at b.percent. Last chip ("the same date", word 12.0 s) is fully in by 12.6 s and holds ~0.4 s before the exit starts (12.94 s).
- Files: components/CityFrame.tsx, map/CityMapLayer.tsx, parts/p3/Washington.tsx, parts/p3/NewYork.tsx. DotGrid100.tsx not changed.
- Not verified: anything visual.

## Task P4-FIX: Part 4 phase double exposure + ghost-row name/value gap (done, tsc only, not rendered)
- Double exposure: `Phase` (viewKit.tsx) now fades out at `outAt - MOTION.exitFrames`, so the outgoing hero is at 0 opacity on the next phase's entry frame (the spoken word; `at` of the next phase did not move). Done once in Phase, so Views 1-4 all get it; no View file changed. Guard: `Math.max(outAt - 10, at)`. First phases are unchanged; last phases pass no outAt and stay on screen. Checked on cue times: shortest phase is 110 frames (v3_16 Chicago), the fade now starts at least 18 frames after each phase's entry finished (smallest margin 90 frames).
- Ghost rows (View 3 and View 4, and Views 1-2, all via GhostList): row is flex, name `flex: 1` nowrap, value right with `marginLeft: GHOST_NAME_VALUE_GAP` (24) and tabular numerals. GHOST_W 300 -> 360 (the max). Real Satoshi widths at 28 px: the tightest pair is lit "Washington" (weight 800, 160 px) + 24 + "+$27,700" (143 px, widest digits) = 327 px = the 360 px column minus 28 px padding and 5 px rail. Longest pair asked for: "Philadelphia" (154) + 24 + "+$21,550" (139) = 317 px, 10 px spare. GHOST_FONT stays 28.
- Side effect: HERO_BOX.width shrinks by 60 px (1380 -> 1320) because it is derived from GHOST_W. All hero content (GapBars, share bars) is sized from HERO_BOX.width, so it scales; nothing else in the four views uses a fixed width.
- Files: parts/p4/viewKit.tsx only (View1-4.tsx and presence.tsx unchanged). Not verified: anything visual.

## Task P6-FIX: Flip mid-swap legibility (done, tsc only, not rendered)
- The swap logic lives in components/RankFlip.tsx (Flip.tsx unchanged; OldOrderList and Order use FlipChip at rest and are unchanged).
- Opaque card: a moving chip gets a solid base layer (navy2 + the same 6 % white, + the 5 % glow lift) under its glass fill; its opacity is `min(1, lift x 3)`, so it is solid within ~5 frames of starting to move and exactly the old translucent glass at rest (no solid layer when lift = 0). There is no solid card token in system3 (CARD fill is a gradient), so the colour is built from the C.navy2 palette token; it is a flat approximation of the backdrop, so a small tone step while moving is possible.
- Crossing: sideways drift 26 -> SWAP_DX = 70 px per chip (climbers right, fallers left, so the pair is 140 px apart at the crossing; trails use the same). Moving-up chip: z +50 (above the moving-down one), shadow `0 24px 48px rgba(2,6,14,.75)` scaled by lift, scale +4.5 %. Moving-down chip: scale 1 - 4 % x lift (0.96 at the peak), opacity 1 - 15 % x lift (0.85), light shadow. Landed arrow pills z 40 -> 95 so they stay above lifted chips (the right drift now reaches x ~1480 against the pill at x 1444).
- Rank badges: the number no longer rolls through the rows; it shows the old rank until the chip passes the midpoint of its move (settle curve >= 0.5, i.e. when the pair crosses), then the new rank. One number at a time; the final rank still shows when it lands.
- Same move length (30 frames), same curves, same end positions, same cues. Not verified: anything visual.

## Task P5-FIX: Atlanta footer cut off + Scoreboard scrim bleed-through (done, tsc only, not rendered)
- Footer (CityFrame): no ellipsis and no clipping any more (textOverflow / overflow hidden removed for every city). The footer is anchored by its BOTTOM edge at the old single-line position (strip top 998 + 32.2), so single-line cities sit exactly where they did. New optional `sourceLines` (default 1 = nowrap as before). With 2 the line wraps inside `sourceMaxWidth` (text-wrap balance) and grows UP; the stat strip / quiet scoreboard is lifted by the same growth + 8 px so the second line never sits on it (29 px for 2 lines).
- Atlanta: `sourceLines={2}`, `sourceMaxWidth` = 1728 - OSM_CREDIT_W 506 - FOOTER_SLOT_GAP 32 = 1190 px (no SecondLookPin in Atlanta). The line measures about 1207 px (Satoshi 500, 28 px, from the font file, no kerning), so one line does not fit; it wraps and the "video 2 rank: BEA price levels" part is fully readable.
- Scoreboard (v3_18): the first-half content (kicker, title, subtitle, column heads, footer, first-five rows) fades to opacity 0 over MOTION.exitFrames, ending on `the` (frame 514.8; fade 504.8 to 514.8), the frame the overlay line starts to enter. Scrim untouched (alpha 0.9 kept). Chrome (column heads, footer) returns with the second five on `every` (570.3, over enterFrames); the first-five rows do not return. Second-five rows and markers are not wrapped. No row data or cue changed.
- Files: components/CityFrame.tsx, parts/p5/Atlanta.tsx, parts/p5/Scoreboard.tsx. tsc --noEmit: no errors (one run).
- Not verified: anything visual. Risks: (1) Atlanta stat strip now sits 29 px higher, so its box overlaps the bottom 21 px of the hero slot; (2) the two footer lines' wrap point is chosen by the browser (balanced), unseen; (3) other cities lose only the ellipsis/clip, nothing else.

## Task P8A-FIX: MiamiOpen scrim bleed-through (done, tsc only, not rendered)
- Cause: the two full-frame overlays (CoverageDial from "covers", WeekStrip from "monday") sit over a scrim of alpha 0.9 to 0.96 while CityFrame (bars, name, stat strip, footer) stayed at full opacity underneath.
- Fix (MiamiOpen.tsx only): local `FadingCityFrame` wraps CityFrame via its `style` opacity. For each overlay window it goes to 0 over MOTION.exitFrames ending exactly on the overlay's `at`, stays 0 while the overlay is up, and fades back in over exitFrames from the overlay's `outAt`. Windows: covers..rent (frames 312.0 to 415.2, fade-out 302.0 to 312.0, back 415.2 to 425.2) and monday..freedom (530.7 to 826.8, fade-out 520.7 to 530.7, back 826.8 to 836.8). Scrim and overlay timing untouched; no other change. The Part 7 pattern this refers to does not exist in the repo yet and CityFrame's `exitAt` is one-way (it cannot come back), so there was no helper to reuse; if one is added later, this local component can be swapped for it.
- Side effects: the Miami GapBar and "The biggest gap of the ten" now finish fading 10 frames earlier (before frame 312.0, instead of 312.0 to 322.0); the rent-share bar (beat 4) also leaves 10 frames earlier (520.7 to 530.7). The rank rail, map credit and the map layer are not part of CityFrame and are unchanged.
- Not verified: anything visual.

## Task P7-FIX: LosAngeles dot-grid collision + Phoenix/LosAngeles scrim bleed-through (done, tsc only, not rendered)
- LosAngeles DOT_SIZE is now computed, not 720: block = grid + DotGrid100 label area (20 + TYPE.figure + 20) + 28 gap + caption (TYPE.label x 1.25). It must end DOT_CLEAR (24) above CITY_FRAME.statsTop (886 -> bottom max 862), may start at SAFE.top, and the centred grid's half-width stays 24 px clear of RAIL_STRIP3.left (1264). Result: DOT_SIZE 560, block top 67, ends 849 (37 px above the stats strip, 149 px above the footer strip at 998). Grid ends 627, figure 647 to 751, caption 799 to 849.
- DotGrid100: the 'below' label is now centred on the grid even when wider than the grid (before, text wider than `size` overflowed to the right). Same position when the text is narrower, so other scenes are unchanged.
- CityFrame: new optional `veil {outAt, backAt}`: whole frame fades to 0 over MOTION.exitFrames from outAt, back over MOTION.enterFrames from backAt. Combines with `exitAt`. Inner animations keep their own timing.
- Phoenix: veil out at `seventeen` - 10 (214.7), so the frame is gone when WeekOverlay starts to enter (224.7); back at `when` (550.2) with the calendar.
- LosAngeles: veil out at `and` - 10 (459.5), gone when DotOverlay enters (469.5); back at `rent` (609), as the overlay fades out and the calendar appears. Scrims (0.95 / 0.96), CityMapLayer, CityMapCredit, CountdownRail and the HoldFrame / Sequence structure are untouched. No cue frame changed.
- Files: components/CityFrame.tsx, components/DotGrid100.tsx, parts/p7/LosAngeles.tsx, parts/p7/Phoenix.tsx. tsc --noEmit: no errors (one run).
- Not verified: anything visual. Risks: (1) the street map (with its "metro" label) still shows under the scrim, as before; (2) the frame fades back in over 18 frames while the overlay fades out over 10, so a short crossfade; (3) the 560 px grid is smaller than 720; the "29 in 100 renters" width is estimated (about 850 px), not measured.

## Task P9A-FIX: EndCard thumbnail reference, crowded label row, double logo (done, tsc only, not rendered)
- Thumbnail: option (a). parts/p9/EndCard.tsx already loads `staticFile('thumbnail-video2.jpg')`; that reference is unchanged and public/thumbnail-video2.jpg is NOT touched (still the placeholder until the real image is dropped in under the same name). Stale TODO comment reworded.
- Crowded label row: "LAST VIDEO" pill moved onto the thumbnail's top-left corner (18 px inset, inside the rim, 28 px+ label size kept); "The full ranking" now has the full 700 px row, nowrap (one line). Thumbnail size and position, card timing and cue words unchanged.
- Double logo: the top-right corner watermark Img (watermark/payranked-watermark.png) is removed from EndCard; the profile.png avatar + handle (top-left) stays as the single logo. The watermark file itself is untouched (the asset lives in public/watermark/, not public/).
- The task text listed only fix 1; fixes 2 and 3 above are my choices (pill onto the thumbnail, drop the corner watermark): say if you want the other logo kept instead.
- File: src/video3/parts/p9/EndCard.tsx. tsc --noEmit: no errors (one run). Not verified: anything visual.

## Task P9B-FIX: SplitRent pill name/figure clearance (done, tsc only, not rendered)
- 440 px pills do not fit: the two panels are 840 px each (1728 - 48 gap = the whole safe width), so two 440 px columns + gap + padding need 940 px per panel. Instead (parts/p9/SplitRent.tsx only): panel padding 28 -> 20 (title, count and pill grid stay aligned), pill gap 16 -> 12, so pills are 394 px (was 384); pill padding 18 -> 14; name and figure 30 -> TYPE3.floor (28 px, one step); figure spreads NUM3 (tabular + lining); a hard 24 px flex gap between name (left) and figure (right).
- Measured from the font files (Satoshi 700 for names, Clash Display 800 with the widest digit for the figures): longest pair "Philadelphia" (160 px) + "+$21,550" (146 px) = 306 px in a 362 px inner width = 56 px clear; "Los Angeles" + "-$30,950" is 156 + 143 (tabular 146) = 302 to 304 px. At the old size (30 px, 384 px pill) the same metrics gave 17 px, while the earlier render showed 4 to 8 px, so the real text runs about 20 px wider than the metrics: expect about 36 px clear on screen.
- No data, colour, cue or timing change. Pill height (64) and row pitch (78) unchanged.
- Noticed, not changed: five rows end at 190 + 4 x 78 + 64 = 566 px inside a 560 px panel, so the last row's bottom edge is 6 px past the panel border: check it by eye.
- tsc --noEmit: no errors (one run). Not verified: anything visual.

## Task P9C-FIX: Advice near-empty dip (done, tsc only, not rendered)
- Cause: the three lines faded over [same - 10, same] and the closing line only started to rise on `same`, so the screen was empty at `same` and thin for the next frames.
- Fix (parts/p9/Advice.tsx only): cross-fade. The three lines now leave over OUT_FRAMES = 6 starting ON `same` (ease-in, drifting up OUT_LIFT = 60 px); the closing line still starts to enter exactly on `same` (its own ramp, unchanged) and is drawn after the lines, so it is on top. I did not hold the lines at 0.35 because the closing line is centred over the same area and the two would print on top of each other for the rest of the clip.
- Check by numbers: at every frame the larger of (lines opacity, closing opacity) is at least 0.7 (slamFrames 14, out-cubic closing ramp vs ease-in lines), so no frame has less than one readable line. The two overlap for at most 6 frames. All lines stay fully visible until `same` (they used to start dimming 10 frames earlier).
- No data, text, colour or cue change; `same` / `paycheck` timing unchanged. tsc --noEmit: no errors (one run). Not verified: anything visual.

## Task P8B-FIX: MiamiRent label collisions and right-edge clipping (done, tsc only, not rendered)
- File: src/video3/parts/p8/MiamiRent.tsx. The ad-hoc offsets are replaced by a layout table (`CAPS`: anchor x, align left/right/center, top, width, height per caption) plus a deterministic city-label placement (`LABEL_BOXES`: nearest free spot on the dot's own side of the pay line, at least 12 px from every dot, caption, line and label, inside SAFE). `miamiRentLabelOverlaps()` is the dev-only check (returns problems, logs nothing, not called by the composition); evaluated once with tsx on the real module it returned no problems. Data, dot positions, cue words, beats and colours are unchanged.
- Bug 1: "$48,640" is 64 px (TYPE3.support, was TYPE.figure 104) and moved off Houston: it now sits above the pay line, left of Miami, right-aligned at MX - 90, with "lowest pay" stacked above it (14 px gap).
- Bug 2: "highest rent" is centred on the highest-rent tick (top 246); "higher rent than Miami" is right-aligned to SAFE.right inside the band (top 440), so it can no longer clip.
- Bug 3: Miami's own label is above-right of the dot (clear of the pay line). "3rd-highest rent" / "lowest of all ten" / "worst corner" are one right-aligned column (right edge = end of the pay axis, 1764), below the x axis, 14 px apart. The x-axis title is left-aligned on the first row of that area.
- Side effects to know: the city labels moved (Houston above its dot, Dallas / Chicago / Los Angeles / Washington left, others right; every label is a fixed box, no more per-frame radius offset); Miami's rent line now starts at y 488 (just under "higher rent than Miami") instead of the plot top, so no text crosses it; the y-axis title moved to top 246 and the y axis line starts at PLOT_T - 12; the closing line got lineHeight 1; the tick above the highest-rent label moved below it. `LABELS` (export, unused elsewhere) is replaced by `LABEL_BOXES`; `CAPS` is exported.
- Not verified: anything visual. Text widths are estimates (27 px per caption character, 0.62 em per city-name character). Atlanta and Phoenix labels are stacked close (Atlanta's sits above-right of its dot, over Phoenix's column): check they read as the right city.

## Task P8C-FIX: odometer digits permanently sliced (done, tsc only, not rendered)
- Files: src/video3/parts/p8/odometer.ts (new, pure: wheelPos, odometerPositions, centsOf), MiamiHourly.tsx (Odometer takes `target`; Wheel unchanged; count duration and easing untouched).
- Rule: work in cents, rescaled so the settled value is a whole number of cents. The hundredths wheel rolls freely; each higher wheel rests exactly on its digit and moves to the next only during the last cent of the lower places (smoothstep), so the settled frame has exact integer offsets and carries still roll smoothly.
- Checked with a node (tsx) script on the real data: Miami hourlyNeeded 41.365... settles at offsets 4 1 3 7 ($41.37) and hourlyActual 23.39 settles at 2 3 3 9 ($23.39), all integers; mid-count values (p = 0.25 to 0.999) give offsets with the higher wheels on integers except during a carry. (The task text says $23.49; data.ts gives 23.39.)
- Not verified: anything visual.

## Fix: Studio "NotSupportedError: media resource ... not suitable" (tsc only, not run in Studio)
- Cause: V3-Full mounts `<Audio src=voiceover/voiceover.wav>`; when the browser cannot load that file (not in the repo, wrong name or folder, or an undecodable WAV) Remotion's muted retry of `play()` throws an unhandled NotSupportedError and Studio shows the overlay. The 17 SFX wavs, all 564 cue references and music.mp3 were checked and are fine. `public/voiceover/voiceover.wav` is not tracked on video-3.
- Change: src/video3/Video3Audio.tsx. `useTrackPlayable` probes voiceover and music with a plain audio element in Studio/Player only and skips an unplayable track with one console warning. Rendering (CLI) always includes both, so a missing voiceover still fails the render instead of giving a silent video.
- Not verified: anything visual or audible; Studio not run.

## Task P-POLISH: five visual fixes (done, tsc only, not rendered)
Scenes found: "the rule" + yearly-rent formula = clip v3_04 (src/video3/parts/p1/Rule.tsx, RuleFormula); "3 things to know" = clip v3_05 (parts/p1/Things.tsx); city formula strip = RentEquation (components/RentEquation.tsx, only mounted by parts/p2/Chicago.tsx, so fixed once there and every city that mounts it gets it); Chicago bar = clip v3_06 hero in parts/p2/Chicago.tsx. No cue word, clip id or export was changed.
1. "the rule" (v3_04): stage 1 = bigger "the rule" pill springs in on `rule` (scale 0.8 to 1, small overshoot) with one glow ring; a faint income track is visible from frame 0 (so no empty frame), brightens on `housing`, its first 30% (RENT_SHARE_RULE) fills amber on `under`, then leaves 14 frames before `yearly`. Green pill "rent under 30% of income" slides up from under a mask line on `thirty`, the 30 counts up (EASE3.count). Whole scene gets a 1.00 to 1.04 push over the clip (`pushFrames`, only p1 passes it). Beats added (same words as the clip text): `housing`, `under`; none existing moved. Row 1 now holds until 10 frames before `monthly` (it used to leave on `or`), so the gap between rows is shorter.
2. Formula: rows are boxes now. Row 1 = white "yearly rent" box, `÷` in a circle, amber "0.3" box, "=", amber "income needed" box; captions "what you pay in a year", "30% share", "pay you need" (36 px). Boxes drop with a spring (EASE3.hit) on the existing beats (`yearly`, `divided`, `three`, result on `pay`), "=" 9 frames before the result; result pulses once on landing, then the old settle glow. Row 2 (monthly x 40) uses the same build. TEXT I MADE UP for row 2 captions: "what you pay in a month", "the shortcut" ("pay you need" reused). Change them if you want other words.
3. "3 things to know" (v3_05): "3" scales up in an amber circle badge on `three`; "things", "to", "know" rise from clipped masks 6 frames apart. After the title settles (about 38 frames after `three`) three numbered slots (1, 2, 3) fade in, filled with the scene's own three points (cards: One earner / Pay is before tax / 30% is a guideline; nothing invented). They leave 10 frames before `earner` (the first card), so they are on screen about 1 s at most; the cards, closing row and preview are unchanged.
4. City formula strip (RentEquation): row of boxes `[monthly rent $1,620] x12 [yearly rent $19,440] /30% [pay needed $64,800]`, operators in badges between boxes (gap 12 px or more), number on top (64 px, last box 80 px and amber), label under (36 px). Pieces slide in from the left with a fade: monthly box on `rent`, x12 badge then yearly box on `month`, /30% badge on `need`, pay-needed box on `sixty` (props unchanged). "12" is a default prop (`months`), not from data.ts. Check: `npx tsx scripts/check_v3_rent_equation.ts` computes widths for all ten cities (1429 of 1728 px for every city, 299 spare; the digit counts are the same for all ten) and for the two rule rows (1584 and 1689 px at the end of the push, of 1728). Widths are estimates from character counts, not measured.
5. Chicago bar (v3_06): new component components/EarnGapBar.tsx replaces the GapBar call in Chicago only (GapBar is untouched). Track fades in on `worker`; green bar fills 0 to earned/scale over 40 frames on `earns` (clipped pill, no highlight line or seam at the left edge), "$54,720 earned" counts beside the bar end; amber line drops in 4 frames after the bar settles with a small pulse and the caption "needed to afford rent: $64,800"; on `short` the hatched amber-outline gap fills and the bracket label "$10,080 short" (needed minus earned) appears. Short label is on screen from `short` to the clip end (about 70 frames) and the settled bar holds about 50 frames (clamped values; no HoldFrame needed). The gap is amber-outlined as asked (before, it was red). All numbers come from the props (data.ts).
Files: src/video3/parts/p1/Rule.tsx, parts/p1/Things.tsx, parts/p2/Chicago.tsx, components/RentEquation.tsx, components/EarnGapBar.tsx (new), scripts/check_v3_rent_equation.ts (new). tsc --noEmit: no errors (one run).
Not verified: anything visual.

## Task P-STATS: four separate stat cards instead of one shared strip (done, tsc only, not rendered)
- File: src/video3/components/CityFrame.tsx (shared by every city scene). The glass strip that sat behind the four stats from the first stat's frame (empty on the left until each stat arrived) is gone. Each stat is now its own glass card (cardStyle3) in a fixed slot, 16 px apart (`CARD_GAP`, card width 420), and is not drawn at all until its `statAt` frame; it then slides up 20 px and fades in while the figure counts. The last card (gap / surplus) lands with a small overshoot (EASE3.hit) and an accent rim in its role colour.
- Slots are fixed from frame 0, so nothing shifts as cards arrive. No prop, cue word, `statAt` default or export changed. The quiet scoreboard (`scoreboardAt`) is unchanged.
- Card padding is 24 px (was 28) so the 64 px figures keep room in 420 px; text sizes unchanged (36 px captions, 64 px figures).
- tsc --noEmit: no errors (one run). Not verified: anything visual.

## Task P-OVERLAP: "Is this fair?" two-earner card overlapping the side cards (done, tsc only, not rendered)
- File: src/video3/parts/p4/Interruption.tsx (clip v3_12). Cause: the one-wage and whole-home cards and "against" started leaving ON the word "two", the same frame the two-earner card (600 px, centred, so it overlaps both 600 px side slots by about 36 px) started entering; and InfoCard passed `style={{opacity: undefined}}` into Presence, which overrode Presence's fade, so the leaving cards never faded and the entering card did not fade in.
- Fix: the three leave at `LEAVE = two - MOTION.exitFrames`, so they are fully gone on the frame "two" is spoken and the two-earner card enters on a clean frame. The opacity override is removed so Presence fades the cards in and out again (the recede dim is still on the inner card). No cue word, beat or export changed; the two-earner card still enters exactly on "two".
- tsc --noEmit: no errors (one run). Not verified: anything visual. Check clip v3_12 design frames about 180-205 (cards leaving, "two" card entering) and that "against" is gone before the two-earner icons show.

## Task P-HALFLINE: "half of renters" label on top of the big share number (done, tsc only, not rendered)
- File: src/video3/parts/p4/View1.tsx (ShareHero, clip View 1: Miami and the Washington second look). Cause: the dashed half line ran 40 px above and below the bar and its 36 px label sat above that, inside the big "67%" number; the line's lower end also cut through the "of renters pay over the line" caption.
- Fix: the line now overshoots the bar by LINE_OVER = 16 px; the bar gets a top margin LABEL_ROW = 72 px (the label has its own row, about 24 px clear of the number) and a bottom margin LINE_CLEAR = 28 px (the line ends about 34 px above the caption). No data, cue word, count or beat changed. Height budget: about 694 px of the 764 px hero box in the Miami phase (estimate).
- tsc --noEmit: no errors (one run). Not verified: anything visual. Check the Miami hero once the label has drawn in, and the Washington hero (same component).

## Task P-BIGCARD: one-bedroom figure running out of its card (done, tsc only, not rendered)
- File: src/video3/parts/p4/View3.tsx (Chicago one-bedroom cards, BigCard). Cause: the figure was a fixed 150 px; "$57,520" is about 670 px wide at that size and the card's inner width is 562 px, so it ran out of the right edge.
- Fix: the figure size is fitted to the card: `fitFigure(width, texts)` = floor((card width - 2 x 28 padding - 2 x 3 border) / (longest text length x 0.68 em)), capped at 150, and both cards use the same size (the longer figure decides; about 121 px for "$57,520"). Padding 36 to 28. The width factor 0.68 em per character is an estimate for the display font, not measured. No data, count or cue change.
- tsc --noEmit: no errors (one run). Not verified: anything visual. Check the "pay needed" card once the count has finished.

## Task SURPLUS-BAR: one surplus figure and a calm surplus band in View 4 (done, tsc only, not rendered)
- Clip: View 4 is `v3_16` in this repo (`v3_20` is Atlanta); file src/video3/parts/p4/View4.tsx. Design frames to check are relative to that clip's start.
- A (two figures): the Miami GapBar's own counter is hidden (`hideSurplusFigure`), so "only +$X" (cue `only`) is the single surplus figure. `only` and `five` cues, needAt/gapAt and the band fill timing are unchanged. Chicago has no "only" line, so its counter (from `twenty`) never overlapped anything and stays.
- B (components/GapBar.tsx): new opt-in props `surplusBand` and `hideSurplusFigure` (default false; only act when earned >= needed). Short bars and every other GapBar call are unchanged (no other caller passes them).
  - The earned bar is drawn once as a pill (overflow hidden). The surplus is a striped band inside it from the need marker to the bar end (ROLE3.clear against a lighter mix of it), clipped by the pill: no second box, no second glow, no second set of corners. The old gap-segment box and its edge highlight are not drawn in this mode.
  - Need marker: exactly the bar's height (no overhang, NEED_MARKER_W wide, no glow). That makes the bar block 12 px less tall at the top and bottom than before in this mode.
  - The white end highlight on the growing bar fades out between 85 % and 95 % of the grow and is gone before the bar stops.
  - Earned label vs surplus figure: the figure stays right-aligned to the need marker; it drops to its own line when the two would be closer than 96 px (was 32 px, using the width of "clear").
  - All numbers still from data.ts (needed = neededPay / SPLIT, surplus = earned - needed).
- Check by eye: v3_16 frames about the Chicago bar fill and the Miami bar fill (`miami` to `five`), the frames after `only` (one figure only, "only +$X" clear of the earned label), and a short bar in another scene (Houston or New York).
- Not verified: anything visual.

## Task SCOREBOARD-OVERLAP: red bars ran under long city names in "Five cities down" (done, tsc only, not rendered)
- File: src/video3/parts/p5/Scoreboard.tsx (clip v3_18, both halves: the first five and the next five share `COL`). Cause: the bar track started at a fixed 30 % of the width (about 518 px), but "Philadelphia", "Washington", "New York" and "Los Angeles" are wider than that at TYPE.title, so the bars drew across the names.
- Fix: the track now starts after the longest city name (+32 px) and ends 32 px before the widest figure, so it sits between the two. `COL.track` and `COL.trackW` are computed from the name lengths and `usd(round0(MAX))` (about 0.52 em per name character and 0.66 em per figure character, estimates from the earlier render). The bars keep one shared scale (MAX), so the second five still dwarf the first; they are shorter than before (the track is about 305 px instead of about 550 px). The dashed "more than $18,000", "double the first five" and "first five's biggest" lines use the same `COL`, so they move with the bars. No cue word, beat, figure or export changed.
- Check by eye: clip v3_18 once the first five are in (Philadelphia and Washington rows: bar clear of the name), then the second five (Los Angeles row, and the dashed line and its "MORE THAN $18,000" label against the "short per year" head). If the bars look too short, the knob is NAME_EM / FIGURE_EM in the file.
- Not verified: anything visual.

## Task DIAL-MARKER: the amber marker on the Miami coverage dial had no label next to it (done, tsc only, not rendered)
- File: src/video3/parts/p8/MiamiOpen.tsx (CoverageDial, "57% of the salary needed"). The amber ring at the 100 % end of the track floated on its own while "needed: $86,040" was centred about 100 px below the dial's opening, so the two did not read as one thing.
- Fix: the label now sits directly under the amber marker (centred on it, 14 px below its outer edge), and the ring has a faint amber fill so it reads as the target, not a hole. Dial size, arc, fill timing, cue words and figures are unchanged (figures still `coveragePct` and `neededPay` from data.ts).
- This is my reading of the screenshot (no problem was named). If the problem was something else (arc end, text touching the arc), say which.
- Check by eye: clip with `covers`/`coverPct` in MiamiOpen (Part 8), the dial once the count has finished: label under the marker, clear of the ring, "OF THE SALARY NEEDED" clear of the arc.
- Not verified: anything visual.

## Task MIAMI-RENT-REDESIGN: "3rd-highest rent, lowest pay" as two ranked ladders instead of the ten-dot scatter (done, tsc only, not rendered)
- Clip v3_27, file src/video3/parts/p8/MiamiRent.tsx (Scene replaced). Why: the scatter had ten dots, nine labels, two axis titles and up to five callouts in 19 s; Miami, Los Angeles and Washington sat in one column (so "not the highest" was hard to see) and Houston sat on Miami's pay line (so "lowest" looked like a tie).
- New picture: left ladder = the top three monthly rents (Washington, Los Angeles, Miami; rank chips from data, "+$X vs Miami" on the two above Miami); right ladder = the three lowest yearly pays (Miami last, rank 10 of 10, its figure counts up). On the combination both Miami rows pulse and glow, the other rows dim, a "+" joins the columns and the closing line comes in. Rows 128 px, names 48, figures 64, subs 36, columns 800 px wide inside SAFE.
- Cues unchanged (same words, same `miamiRentBeats`): part (kicker, heads; left head amber on `highest`), miami's (Miami rent row), los / washington (their rows), more ("+$X vs Miami", punch), paycheck (pay column, Miami row), forty (count), lowest (tag + the two rows above Miami, punch), third ("3rd-highest rent" under Miami's rent row), second lowest (tag becomes "lowest pay"), combination (join + closing line, punch). Exports, clip id and Shot3 punchAts unchanged.
- SFX: removed the ten dot ticks in `miamiRentCues` (no dots any more); the other cues are on the same beats.
- Left in place but no longer drawn: CAPS, LABEL_BOXES, DOT_R, miamiRentLabelOverlaps (kept so exports do not change; the overlap check no longer describes the scene).
- Estimates: sub-line and name widths are from character counts (name 48 px up to about 300 px, figure about 280 px, row inner width about 690 px), not measured.
- Check by eye, clip v3_27: `miami's` to `washington` (rows sliding in, Washington above Los Angeles above Miami), `more` (the two "+$X vs Miami" tags), `paycheck` to `lowest` (pay rows and the count), the last frames (dimmed rows, "+" between the columns, closing line clear of the column heads and of the CountdownRail).
- Not verified: anything visual.

## Task POLISH-AUDIT: the 7-second still stretch in the Miami opener, and the scoreboard heads (done, tsc only, not rendered)
- Miami opener (clip v3_26, parts/p8/MiamiOpen.tsx), `monthly` to `freedom` (216 design frames): the week strip and one static sentence are replaced by a `MonthlyGap` block. The week strip steps back (opacity down to 0.4 over MOTION.enterFrames). Above two bars on ONE scale (rent per month, 1300 px wide, 56 px thick): "30% of pay" (amber, from wageYearly x RENT_SHARE_RULE / 12) and "rent" (white up to the same length, then red for the rest). The bars grow over MOTION.countFrames from `monthly`; the red extension fills while "+$935" counts up (CountMoney, TYPE.figure, DEEP_RED) starting 6 frames before the bars finish; after it lands the red extension's glow breathes slowly (90-frame period) until the scene leaves. Sentence under the figure: "a month more than 30% of that wage pays for". All figures from data.ts (monthlyGap, rentMonthly, wageYearly, RENT_SHARE_RULE). The offsets are from the spoken `monthly`; no cue word, beat or export changed.
- Scoreboard (clip v3_18, parts/p5/Scoreboard.tsx): the column heads ("city", "short per year", "per month") are TYPE3.labelMin (36 px, was 28), head box 44 px high. The row positions are unchanged.
- NOT changed: SecondLookPin (components/SecondLookPin.tsx) is still 30 px. At 36 px it gets about 30 % wider and taller, and it shares the footer strip with the OSM credit and the sources line (map/CityMapLayer.ts: secondLookInset, footerSourceMaxWidth; Washington, New York, View 1), so it needs a footer re-layout checked on a render. Options: shorten its text in the Washington scene, or move the pin above the footer strip.
- Also noticed: TYPE.caption is 30 px and is used for the Scoreboard kicker and subtitle and a few other captions (same under-36 issue).
- Check by eye: v3_26 from `monthly` to the end of the overlay (week strip dimmed, bars not clipped, the figure clear of the first bar's heading, nothing touching the CountdownRail); v3_18 the column heads against the row figures and the "MORE THAN $18,000" label.
- Not verified: anything visual. The stack height of the new block (about 450 px under the dimmed week strip) is an estimate.

## Task CHAPTERS: zero-duration chapter overlay on V3-Full (done, tsc only, not rendered)
- Files: src/video3/chapters.ts (CHAPTERS, the one list; CHAPTER_TIMING, chapterStartFrame / chapterStartS, CHAPTER_STARTS), src/video3/Chapters.tsx (overlay + top progress hairline), mounted ONCE in Full3.tsx after the parts (so it paints above them; master design frame, nothing inside a part file); sfx3.ts (chapterCues, appended to VIDEO3_CUES on the master timeline); scripts/check_v3_chapters.ts; scripts/build_v3_chapters_txt.ts -> docs/youtube-chapters.txt.
- No scene, Sequence, part, clip or the total frame count changed. `npx tsx scripts/check_v3_chapters.ts` run before and after: the two outputs are identical (diff empty). Output (both runs):
  - V3-Full total render frames 35732; voiceover 35659; part 9 composition 5486
  - part 1: start 0, frames 3996 | part 2: 1998, 4436 | part 3: 4216, 2168 | part 4: 5300, 6320 | part 5: 8460, 4200 | part 6: 10560, 1798 | part 7: 11459, 2484 | part 8: 12701, 4844 | part 9: 15123, 5414 (start = partStartFrame in design frames, frames = partFrames in render frames)
- Starts (derived from layout3, none typed): 1 "The rule" = part 1 start (0:00); 2 "The first five cities" = word "number" in v3_06 (part 2 + 11.4 = 1:06); 3 "Four ways to fix it" = word "wait" in v3_12 (part 4 + 9.0 = 2:56); 4 "The next five" = word "next" in v3_18 (part 5 + 517.8 = 4:59; the first 17 s of Part 5 recap the first five, so landing on the part start would put the title on the wrong beat); 5 "Number one: Miami" = word "number" in v3_26 (part 8 + 50.1 = 7:05); 6 "What to do about it" = part 9 start (8:24). All four cue words are 'word' matches; "four" (v3_12) is a chars estimate so it is not used. chapterStartFrame throws on a 'chars' cue.
- Checks (build_v3_chapters_txt.ts): every start is inside its part and more than 90 design frames from the part end (smallest margin: chapter 4, 1582 frames); the 60-frame overlay ends inside its part; chapters are 67 / 110 / 122 / 126 / 79 / 90 s long (YouTube minimum 10 s: ok); first chapter at 0:00. `npx tsc --noEmit`: no errors.
- Look: amber line (4 px, y 136 to 974 = the hero zone's range, so it never crosses the rail, the kicker or the footer) sweeps from the left to the right margin in MOTION3.enterFrames (EASE3.enter), fades in MOTION3.exitFrames (EASE3.exit); tag "CHAPTER 02 OF 06" (36 px, uppercase, tracked, ROLE3.need) and title (TYPE.title 84 px, FONT3.num, C.text) rise through MaskLine at SAFE.left, title baseline about y 926; soft dark gradient (C.navy3, radial, no blur) behind the text only, ends 6 px above the footer strip; everything gone 60 design frames (2 s) after the start. Top hairline: y 0 to 4, opacity 0.5, ROLE3.need fill = current master design frame / total (total from useVideoConfig), 3 x 12 px notch per chapter start.
- SFX: per chapter whoosh_m 0.25 at the sweep start and chip_0 0.25 when the title lands (start + 26); not hero.
- Estimates: the title top uses a baseline of 0.84 em from the top of the line box (not measured); gradient size 1500 x about 250 px; title widths are not measured ("The first five cities" is the longest).
- Not verified: anything visual.

## Task CHAPTERS-2: chapter 1 moved to the rule (done, tsc only, not rendered)
- Chapter 1 "The rule" now lands on the word "rule" in v3_04 (part 1 + 1141.3 design frames = 0:38), not on frame 0: the cold open (v3_01 to v3_03) comes before the rule is explained. The overlay, notch and SFX for chapter 1 move with it; frame 0 has no overlay.
- YouTube needs the first chapter at 0:00, so docs/youtube-chapters.txt gets a YouTube-only first line "0:00 The hook" (YOUTUBE_INTRO in chapters.ts; 38.0 s long). It is NOT drawn in the video (no overlay, no notch, no sfx). Rename it by editing YOUTUBE_INTRO and re-running `npx tsx scripts/build_v3_chapters_txt.ts`.
- Re-checked: `npx tsx scripts/check_v3_chapters.ts` output identical to the first run (diff empty); all starts inside their part and more than 90 frames from its end (chapter 1 has 857); chapter lengths 28.9 / 110 / 122 / 126 / 79 / 90 s plus the 38 s hook; `npx tsc --noEmit` no errors.
- Check by eye: V3-Full frames 1141 design (about 2283 render) to +60 design frames, over the rule formula scene.
- Not verified: anything visual.

## Task CHAPTERS-3: polish pass, top progress line removed (done, tsc only, not rendered)
- Removed the top progress hairline and its notches (Chapters.tsx now draws only the 2 s chapter overlay; nothing is drawn outside those windows).
- Text anchored by its bottom edge (title line box ends at y 952, baseline about y 938) so a font-metric error cannot leave the lower third; tag and title got a tighter dark text-shadow.
- Gradient: denser core and a longer soft falloff (1680 px wide, ends 6 px above the footer strip), still no blur and no full-screen scrim.
- Sweep: easing unchanged (EASE3.enter / EASE3.exit); added a 140 px fading amber tail behind the line to soften the fast start. Same y range (hero zone).
- Chapter 3 now lands on the word "wage" in v3_12 (part 4 + 81.0 = 2:59) instead of "wait", where the interruption's glitch is at full strength; "wage" is where its dark cut fades out. YouTube list updated (2:59).
- SFX gain is one constant, CHAPTER_SFX_GAIN (0.25) in chapters.ts, to tune by ear; cues stay non-hero.
- Checks: frame check output identical to the first run (diff empty); all starts inside their part, more than 90 frames from its end (smallest margin 857); `npx tsc --noEmit` no errors.
- Check by eye: chapter 3 at design frame 5381 (+60), over the interruption's calm after the cut; the tail behind the line; text readability over bright scenes.
- Not verified: anything visual.

## Task RULE-BAR: empty income bar shown from the clip start in v3_04 (done, tsc only, not rendered)
- File: src/video3/parts/p1/Rule.tsx (ShareBar mount in RuleFormula). Cause: the bar track was mounted at clip frame 0 (`track={0}`) and sat empty for about 4 s until the rent share filled on "under" (frame 127.5). It now enters one MOTION.enterFrames before the fill (`under - enterFrames`, about the word "rent"), with its "income" label; the fill, its exit (`yearlyRent - 14`) and every cue word are unchanged. The `housing` beat is still in ruleP1FormulaBeats but the bar no longer uses it.
- Frame check output identical to the first run; `npx tsc --noEmit` no errors.
- Check by eye: V3-Full from design frame 1117 (clip start) to 1117 + 130: no bar before "rent"; the bar appears, then fills on "under".
- Not verified: anything visual.

## Task VO-PREVIEW: voice-over silent in the Studio preview (done; checked against the committed envelope, not by ear)
- Cause: public/voiceover/voiceover.wav was never committed (not in git history). V3-Full's Video3Audio skips a voice file the browser cannot load (console: "[V3-Full] ... voiceover.wav could not be loaded"), so a checkout without the file plays music and SFX but no voice.
- Fix: scripts/build_v3_voiceover.py rebuilds the file from public/voiceover/video3_lines (contiguous cuts, timings.csv). Each clip file is longer than its duration_s (about 0.12 s of padding before and after; the first only after), so each is trimmed to [excess/2, excess/2 + duration_s) and placed at its start_s. The rebuilt file is committed (about 57 MB, 594.39 s, mono 48 kHz 16-bit).
- Check: the voice envelope of the rebuilt file (scripts/vo_envelope3.py logic) vs the committed src/video3/vo-envelope3.json: mean absolute difference 0.23 on the 0 to 100 scale at zero shift (a plain join of the clips was 3 to 4 frames late, 0.13 s, from v3_02 on); worst single clip 0.68. vo-envelope3.json was NOT regenerated or changed. The wav is 0.07 s longer than layout3 totalS 594.32 (the last clip keeps its tail), the original was 0.38 s longer.
- If a local public/voiceover/voiceover.wav already exists (the original), git will refuse to overwrite it on pull: move it aside first, or keep yours and ignore this file.
- Not verified: anything audible (word sync by ear, level); the file is not loudness-normalised (the original was about -25.7 LUFS).

## Task 2: stat cards animate in (CityFrame.tsx; tsc only, not rendered)
- Each stat card (rent, needed, earned, short) fades in (8 frames) and slides up 24 px (was 20) on a spring (EASE3.snap, 4 % overshoot; the short card keeps EASE3.hit and its small scale-up) over MOTION.enterFrames, and its figure counts up inside it (CountMoney, unchanged). Default stagger when a scene does not cue the cards: 7 frames, in the order rent, needed, earned, short (was 12 frames apart). Scenes that pass `statAt` (every city except Chicago, which uses the quiet scoreboard) keep their word cues unchanged. SecondLookPin and the footer layout are untouched.
- Not verified: anything visual.

## Task 3: "30% LINE" label vs the big percentage, Miami beat 4 (MiamiOpen.tsx; tsc only, not rendered)
- Cause: the NeedLine label (36 px, above the dashed line: 30 + 36 + 18 = 84 px above the track) sat inside the box of the 198 px "53.1%" figure, which was only 26 px above the track.
- Fix: the figure gets extra margin-bottom so its box ends 24 px above the label box (RULE_LABEL_CLEAR = 30 + 36 + 18 + 24 - 26 = 82 px). Vertical clearance, so it holds for any width of the figure. The centred column grows by 82 px (hero slot is 722 px high), so the figure moves up about 41 px and the track down about 41 px. Colours, timing, the label position and the NeedLine geometry are unchanged.
- Not verified: anything visual.

## Task 4: MiamiHourly cards inside SAFE, figure no longer clipped (MiamiHourly.tsx; tsc only, not rendered)
- Cards: PANEL_W 860 -> 840 (SAFE width 1728 minus a 48 px gap, halved), PANEL_LEFT = SAFE.left (96), so the margins are 96 / 96 (were 76 / 76, and the right card ended at x 1844, past SAFE.right 1824). Gap stays 48 (>= 40).
- Figure: DIGIT 220 (TYPE.hero, outside the TYPE3 hero range 120 to 200) -> 191 px, computed as the largest hero-range size that leaves 40 px (>= 32) inside the card on each side: "$dd.cc" is 3.947 em wide with 0.74 em wheels, so 753 px in the 834 px inside the border. Wheel width 0.6 em -> 0.74 em: Clash Display has no tabular digits and its widest digit ("0") is 0.733 em, so the old 0.6 em wheel clipped the sides of 0, 4 and 5 (this is the clipped "$23.39").
- Odometer logic (odometer.ts, wheel offsets in digit heights x LINE) unchanged, so every wheel still rests exactly on its digit; the "$16.24 an hour short" line is unchanged and centred on the frame.
- Not verified: anything visual.

## Task 1: the map camera settles before the bar starts, cities #9 to #1 (tsc only, not rendered)
- Problem: the zoom started on the spoken city name and needs 44 frames to be 95 % settled (EASE3.camera), but "short" is only 30 to 37 frames after the name, so the bar grew while the camera was still moving. Moving the bar later would have broken the "short" sync, so the zoom moves instead.
- New in map/CityMapLayer.tsx: `MAP_SETTLE_FRAMES` (44) and `cityZoomAt(cityCue) = max(0, cityCue - 44)`. The nine city scenes (Philadelphia, Houston, Washington, New York, Dallas, Atlanta, Phoenix, Los Angeles, Miami) pass `zoomAt={cityZoomAt(<city cue>)}` to CityMapLayer; nothing else changed. Chicago (#10) is untouched (its bar waits for "earns").
- Unchanged: the bar start (`at` = the city cue, width 0 and no rail, label or tick before it), need marker (short - 18), gap reveal, stat cards, chips, calendars, SFX, map credit (still fades in on the city cue), dim frame, clip lengths. The need marker is after the bar start in all nine scenes.
- Zoom start / camera 95 % settled (design frames from clip start): Philadelphia 0 / 44 (cue 39.6), Houston 0 / 44 (41.1), Washington 0.7 / 44.7, New York 5.8 / 49.8, Dallas 4.3 / 48.3, Atlanta 0 / 44 (42.9), Phoenix 0.1 / 44.1, Miami 33.4 / 77.4 (cue 77.4). Philadelphia, Houston and Atlanta start the zoom on the clip's first frame (the cue is under 44), so the camera is about 90 % settled when their bar starts. Los Angeles follows the same rule (its cue is the slam plus 8 frames).
- Not verified: anything visual. Check the first frames of each clip, where the zoom now starts under the previous scene's transition.

## Task CHAPTERS-4: on-screen chapter overlay removed (tsc only, not rendered)
- Removed: the `<Chapters />` mount in Full3.tsx, and the chapter SFX (`chapterCues`: a whoosh_m and a chip_0 per chapter) from VIDEO3_CUES in sfx3.ts, so no chapter sound plays without its picture. V3-Full now shows nothing chapter-related; no part, Sequence, clip or total frame count changed.
- Kept: src/video3/chapters.ts (the one chapter list), docs/youtube-chapters.txt (the YouTube description timestamps; regenerated with scripts/build_v3_chapters_txt.ts, no change: 7 chapters, 0 warnings) and the unused Chapters.tsx (not mounted; delete it if you never want the overlay back).
- Not verified: anything visual or audible. Check that the music/ducking in V3-Full around the old chapter starts (0:38, 1:06, 2:59, 4:59, 7:05, 8:24) sounds as intended without the whooshes.

## Task: video 3 render workflow, work-queue chunking (written, NOT run)
- New `.github/workflows/render-video3.yml` ("Render Video 3", workflow_dispatch; inputs `quality` 4K|1080p, `chunk_frames` default 270). `render.yml` is untouched: it is still the video 2 pipeline (renders Video2 / Video2Audio).
- Plan job: total = V3_FULL_FRAMES from src/video3/Full3.tsx via tsx (35732 frames = 595.53 s, checked locally), cut into near-equal pieces (133 pieces of up to 269 frames at the default; matrix max 256). Render job: matrix over the pieces, `max-parallel: 40`, fail-fast off, so a runner that finishes a piece takes the next one and heavy stretches no longer set the total time. Each piece: V3-Full, `--muted`, h264 crf 16, x264 fast, bt709, 4K 60 fps (config scale 2), `--concurrency=$(nproc)` (4 public / 2 private repo). Each job writes its time and s/frame to the job summary.
- Audio: new composition `V3-Audio` in src/Root.tsx (320x180, `Video3Audio end={V3_FULL_FRAMES}`, the same component Full3 mounts) rendered ONCE to wav in the `audio` job (length-checked against the plan), mixed in at the end at -14 LUFS / AAC 320k (same loudnorm step as render.yml). No per-piece audio, so no joins.
- Concat job: needs plan + render + audio; checks every piece exists with the right length, joins by stream copy, checks video vs soundtrack length (< 0.25 s), uploads artifact `final-video3`. No YouTube upload step. Failed pieces: "Re-run failed jobs" renders only those.
- Checked locally: YAML parses, tsc --noEmit passes, plan logic covers all frames. Not verified: any CI run, `npx tsx` inside CI, V3-Audio rendering, join of 133 pieces. Not tuned: no heavy-first ordering (pieces are queued in time order).

## iOS migration plan (branch video-3-ios, started from origin/video-3 at ea3a394)
Goal: iOS-style premium motion and look. Only the SHAPE of each move changes, never when it starts or ends: no voiceover-synced beat, cue word, clip id, export or frame count moves. Fonts: Inter. Baseline frame check saved in docs/ios-baseline-frames.txt (V3-Full 35732 render frames); every step must keep `npx tsx scripts/check_v3_chapters.ts` identical to it.
0. Branch video-3-ios + baseline frames (done, this commit; no source file changed).
1. Easing tokens: EASE3 enter / settle / exit as iOS curves, spring3 helper, one OVERSHOOT constant (system3.ts, motion.ts only).
2. Sub-frame smoothness: check that motion is evaluated per render frame (60 fps), not snapped to the 30 fps design frame (clock.ts).
3. Inter: FONT3 tokens, tabular numbers, tracking tokens; check nothing wraps.
4. Materials tokens: squircle radii, 3 soft shadow levels, glass surface, Glass.tsx (no scene changed yet).
5. Part 1 adopts the new tokens and materials.
6. Part 5 (early, to compare side by side with video-3).
7. Part 2.
8. Part 3.
9. Part 4.
10. Part 6.
11. Part 7.
12. Part 8.
13. Part 9.
14. Camera (PUSH3 gentler, EASE3.camera) and sound (about 20 % softer whoosh and hit gains; no cue frame moves).
15. Final check: frame check identical to the baseline, tsc --noEmit once, 5 frames to compare by eye against video-3.
Note: the list was first described as steps 1 to 12; counting parts 1 to 9 separately it comes to 15, so this plan numbers all of them.
- Not verified: anything visual.

## iOS step 1: easing tokens (src/motion.ts, src/video3/system3.ts only; tsc passes, nothing rendered)
- EASE3.enter = cubic-bezier(0.32, 0.72, 0, 1) (was glide); EASE3.exit = cubic-bezier(0.6, 0.04, 0.98, 0.335), the accelerating partner (was exitIn); EASE3.settle = damped spring over the move's duration, response 0.6 of it, damping OVERSHOOT (was rise). Names and (t) => number signature unchanged, so no scene file changed. glide, rise, exitIn stay in motion.ts untouched (video 2 uses them).
- Added in motion.ts: `OVERSHOOT` (0.86, the one damping knob; about 0.5 % past target; 1 = none), `spring3(frame, from, to, {response, damping})` (SwiftUI maths, frame in design frames, response in seconds, damping above 1 is clamped to 1), `iosEnter`, `iosExit`, `iosSettle`. system3.ts re-exports OVERSHOOT and spring3.
- Every curve still ends exactly on 1 at t = 1, so no start or end frame moves. Side effect: settle now overshoots by up to 0.5 %, where rise never did; anything using EASE3.settle on opacity or a hard-clamped value gets a value up to 1.005 for a few frames.
- Frame check: `npx tsx scripts/check_v3_chapters.ts` output identical before and after (35732 frames).
- Not verified: anything visual.

## iOS step 3: Inter, tracking and weight tokens, width check (tsc passes; frame check identical; nothing rendered)
- Inter variable (latin, SIL OFL, 48 KB) is self-hosted in public/fonts/inter and loaded by the new src/video3/fonts3.ts (FontFace + delayRender, so no frame is drawn in a fallback face; no-op in Node). system3.ts now defines its own `FONT = {num, text}` (both Inter) instead of re-exporting video 2's, so all 36 scene files that import FONT from system3 get Inter with no edit; FONT3 follows it. Video 2 is untouched and keeps Clash Display / Satoshi.
- New tokens in system3.ts: `TRACK3` (hero -0.035em, support -0.025em, label -0.005em, caps +0.06em, footer 0) and `WEIGHT3` (700 / 600 / 500 / 400). NUM3 (tnum, lnum) unchanged. No scene uses TRACK3 or WEIGHT3 yet, so the scenes still set their own weights and spacing.
- New scripts/measure_v3_text.ts (devDependency fontkit added): advance widths only, same weight and size, tabular figures. Inter vs the old face, widest string of each kind: hero and support money 0.85 to 0.89, percentages 0.92 to 0.97, city names 0.94 (all narrower, so anything that fitted still fits). Wider: captions 1.05 (an hour short, 253 vs 242 px at 40 px) and caps city names 1.04 without tracking, 1.14 with TRACK3.caps (PHILADELPHIA 316 vs 277 px).
- Known gaps: (1) Inter's latin file has no triangle symbols (U+25B2, 25BC, 25B6; used 6 times in video 3), so they fall back to Satoshi or the system face. (2) Components that read video 2's fonts (RankSlam and SceneCamera from src/video2, src/components via theme F) still use Clash Display, so a few elements stay in the old face. (3) MiamiHourly's odometer wheel width (0.74 em) and font size were tuned for Clash Display; with Inter's narrower tabular digits the wheels are probably too wide (gaps between digits). Re-check. (4) Measured widths only; no actual box or wrap was checked.
- Not verified: anything visual.

## iOS step 4: material tokens and Glass.tsx (system3.ts, components/Glass.tsx; tsc passes; frame check identical; no scene changed; nothing rendered)
- system3.ts, appended only: `RADIUS3` (xs 8, sm 12, md 16, card 24 = CARD.radius, lg 32, pill 999), `squircle3(radius)` (border-radius plus CSS `corner-shape: squircle`; a browser without it draws a plain rounded corner), `SHADOW3` levels 1 / 2 / 3 (soft, layered: contact + mid + wide ambient), `GLASS3` (translucent top-lit fill, 1 px inner top highlight, blur 0 = no backdrop-filter), `glassStyle3({level, radius, accent})`. CARD3 / cardStyle3 and everything else unchanged.
- New components/Glass.tsx: static surface using only those tokens (props level, radius, accent, padding, style). No scene imports it yet.
- Known gaps: whether Remotion's bundled Chrome supports `corner-shape` (it needs Chrome 139+) is unchecked; if not, corners are plain rounded. The level 2 and 3 shadows have wide blurs (48 and 96 px) and may cost render time: use level 3 once per scene.
- Not verified: anything visual.

## iOS step 5: Part 1 adopts the iOS look (Part1.tsx, p1/ColdOpen.tsx, p1/Rule.tsx, p1/Things.tsx; tsc passes; frame check matches docs/ios-baseline-frames.txt; nothing rendered)
- Easing: every local cubic-out `ramp` is now EASE3.enter by default, with EASE3.exit for leaves, EASE3.settle for landings (zero in v3_01, boxes / pills / badge), EASE3.count for counting numbers; `glide` / `settleSoft` imports are gone from Rule.tsx. The dot impact pop (v3_01) is spring3 (damping 0.7) instead of exp decay. Every start frame, duration and cue is unchanged (only the curve inside each move).
- Materials: v3_02 chips, v3_03 teaser cards, the rule pills ("the rule", "rent under 30%"), the formula boxes and operator circle, the income-bar track, the v3_05 slots and big cards are Glass (squircle corners, SHADOW3, 1 px highlight, role colour as the inner ring). The lit teaser card gets a 3 px inner ring in amber and level 3. The closing row rings use SHADOW3[2]. The flat v3_05 preview bar follows the design rules: gap segment flat red at 35 %, no glow on the need line.
- Entrances are a small translate (16 to 24 px) plus fade; the old scale-in and the "mask line" slide of the rule pill are gone. The result box still pulses (sine bump) on landing. Fonts and weights come from FONT3, TRACK3 and WEIGHT3. The boundary kick reads PUSH3 (same 0.05 / 6).
- Income bar: still mounted only from one enter-length before "under" (the fill), never from the clip start; no empty track earlier.
- Shared files, NOT edited, need a change: (1) system3.ts `squircle3` comment says a full pill stays a plain pill, but `corner-shape: squircle` on a 999 radius draws a squarish superellipse; for 'pill' it should return only borderRadius. Part 1 works around it with `cornerShape: 'round'` on every pill and circle. (2) RuleFormula in Rule.tsx is exported and may be reused by Part 9: it now looks the same Glass way there (timings unchanged because the beats come from the caller). (3) WeekStrip (v3_02) is shared and unchanged, so it keeps its old look.
- Left as they were: the big red numeral glows (text-shadow) in v3_01 and v3_02; hero sizes TYPE.hero * 1.5 and * 2 (above the 200 px hero range, pre-existing); the lit teaser card switches on and off instantly (no easing added, so no new move); Rule row 2 is 1689 px of 1728 at the end of the push (pre-existing, tight).
- Not verified: anything visual.

## iOS step 6: Part 5 adopts the iOS look (src/video3/parts/p5/*: Scoreboard, Dallas, Atlanta, OldOrderList, new ios5.tsx; tsc passes; frame check matches docs/ios-baseline-frames.txt; nothing rendered)
- Scoreboard (v3_18): every row is Glass (glassStyle3 level 1, squircle 24, lit row = brighter fill + 1 px role-colour inner ring instead of the red left border). Rows arrive staggered (the cue-spaced `at` per row is unchanged) as a 28 px rise + 0.97 -> 1 scale on EASE3.settle (spring, OVERSHOOT) with opacity on EASE3.enter; they leave on EASE3.exit. They rise instead of sliding in from the left because the old 150 px slide crossed the left margin. Dollar figures, per-month figures and bars count on EASE3.count over MOTION.countFrames. Bars are flat (no glow, per design rules). First-five rows are now the same `Row` as the second five (only timings differ).
- Dark turn on "next" kept as is, including its cubic-out curve (the local `dark` ramp is given the old curve on purpose); the red overlay, brightness drop and chip colour switch are untouched. The first-five recap beats (Chicago ON "chicago", New York ON "york", the three between spaced between them, "monthly" column) are unchanged.
- Dallas / Atlanta: curves moved to EASE3 (enter / exit / count / settle / hit), Inter via FONT3 + WEIGHT3 + TRACK3 + NUM3, glass pills for the Atlanta chips and the "the twist" tag, flat squircle columns in Dallas (the lit glow on the bars is gone, lit is now opacity + figure scale). Glitch (RGB split, jitter, burst), cue beats, hold frame and exports are untouched.
- Local helpers: p5/ios5.tsx has `ramp` and `Presence` on EASE3 (same signatures as p4/presence, which is NOT edited). All Part 5 files import from it.
- Labels: kicker, "short of the 30% line" and the twist tag are 36 px (were 30); Scoreboard footer is 28 px (was 26).
- Held frame: OldOrderList's settled state (what Part 6 opens on) is unchanged; only its entrance curve changed.
- Shared files, NOT edited, need a change: (1) the OldOrderKicker (30 px, FONT.text, letterSpacing 3) is below the 36 px label rule but must stay identical to Part 6's Order.tsx kicker for the cut: change both together. (2) CityFrame, GapBar, RankBadge, FreedomCalendar, CountdownRail and RankFlip (FlipChip) are shared and still have their old look in Dallas and Atlanta. (3) p4/presence.tsx still uses the old cubic-out. (4) Inter has no U+25B6 / U+25BC, so the arrow and the "places" chip glyph in Atlanta fall back to another face.
- Known gaps: stat and table column widths (NAME_EM, FIGURE_EM) are still the old estimates, now wider than Inter needs, so rows may have a little more air. `corner-shape` support in Remotion's Chrome unchecked (plain rounded corners if missing). Atlanta numerals stay at NUM_SIZE (above the 200 px hero range, pre-existing).
- Not verified: anything visual.

## iOS step 7: Part 2 adopts the iOS look (src/video3/parts/p2/*: Chicago, Philadelphia, Houston, new ios2.tsx; tsc passes; frame check matches docs/ios-baseline-frames.txt; nothing rendered)
- Cards: Chicago's "Remember this date" flag, Philadelphia's three delta chips and Houston's two tug-of-war cards are Glass (glassStyle3, squircle 24, level 2, role colour as the 1 px inner ring; the old 3 px border and the coloured glow box-shadow are gone). The Chicago "smallest gap" pill and Houston's rank chip are glass pills (level 1, `cornerShape: 'round'`, 36 px label, was 30). Houston's rope knot is flat with SHADOW3[1] (glow removed), its track is a squircle.
- Entrances: opacity on EASE3.enter, translate / scale on EASE3.settle (spring, OVERSHOOT); exits on EASE3.exit; the knot drag is EASE3.settle over the same MOTION.countFrames; the action title and the recede use EASE3.enter. Every `at`, `outAt`, duration and cue is unchanged.
- Gap bars: GapBar / EarnGapBar are shared and NOT edited, so each hero bar sits on a glass plate instead (new `GlassPlate` in p2/ios2.tsx: same layout size as its children, plate drawn behind them 40-48 px outside, arrives from the bar's own start: Chicago BEAT.worker (the rail start), Philadelphia BEAT.city, Houston BEAT.city inside its existing Presence). Philadelphia's plate has 40 px vertical padding to hold the ghost label.
- Map cutaway (Chicago): zoom start, MAP_ZOOM_DUR and the dim cut are untouched (p2 passes the same `zoomAt` and MapTexture step). The zoom already runs on EASE3.camera inside map/StreetMap.tsx (shared, e = EASE3.camera(t)), so there was nothing to change in p2.
- Fonts and weights from FONT3, WEIGHT3, TRACK3, NUM3. Local `ramp` and `Presence` in ios2.tsx replace p4/presence (not edited).
- Shared files, NOT edited, need a change: (1) GapBar, EarnGapBar, RentEquation, CityIntroNumber, CityFrame stat cards, RankBadge, FreedomCalendar and CountdownRail keep their old look; a flat-bar / glass restyle belongs in those components. (2) CityFrame's header and the plate may crowd: see gaps. (3) Chicago's flag numeral is TYPE.hero (220), above the 200 px hero maximum (pre-existing).
- Known gaps: plate padding was chosen by arithmetic, not by eye. The Chicago plate (BEAT.worker) can sit close to the action title above the bar, and the Philadelphia plate may touch the chip slot below it (LOWER_TOP 400); check both. The title in Chicago is 44 px (kept). `corner-shape` support in Remotion's Chrome unchecked.
- Not verified: anything visual.

## iOS step 8: Part 3 (Washington v3_10, New York v3_11). Inventory, written BEFORE the restyle
Part3.tsx mounts two scenes in one Sequence over Background3 + Grade: Washington, then New York. Each wraps itself in its own Sequence + Shot3. Beats all come from cue() (washingtonBeats, newYorkBeats); NY ends on a HoldFrame (no exit transition, camera frozen) so the part cuts into Part 4.
- **Washington (#7, v3_10):** map layer (cityZoomAt, dims on "short") + CityFrame (header, four stat cards: rent / needed / earned / short; footer source + second-look inset) + CountdownRail + SecondLookPin (footer strip, shared). Hero: RankBadge alone until the city name, then the full-width GapBar (anchor, headroom 0.12) with the need marker and gap fill on "short", then the Crown (svg, drops on "best", one glint, label "Best wage of N").
- **New York (#6, v3_11):** same frame (map, CityFrame, rail, SecondLookPin held from frame 0). Hero: RankBadge, compact GapBar (leaves at "freedom"), then two stacked FreedomCalendars (New York, Houston) with name / rent tags and three chips ("different city", "different rent", "the same date") that leave before the dot grid, then DotGrid100 (share of renters over half) with a caption.
- **Local pieces in p3 (restyle targets):** Washington: Crown (back-ease drop + glow), crown label. New York: local Presence (cubic-out in, linear out), Tag, Chip (2 px border, dark fill), caption line, GapBar host. Everything else (CityFrame stat cards, GapBar, FreedomCalendar, DotGrid100, RankBadge, CountdownRail, SecondLookPin, map) is shared and not editable here.
Result (src/video3/parts/p3/*: Washington, NewYork, new ios3.tsx; tsc passes once; frame check matches docs/ios-baseline-frames.txt; nothing rendered):
- Every ramp is EASE3: opacity on enter, translate / scale on settle (spring, OVERSHOOT), exits on exit. The local New York Presence (cubic-out in, linear out) is replaced by ios3's. The crown drops on EASE3.settle over the same CROWN_FRAMES (was Easing.back(1.9): the overshoot is now the small spring one, about 0.5 %), the glint keeps its length, and the green glow around the crown is now a soft dark contact shadow. Every `at`, `outAt`, duration and cue is unchanged; the HoldFrame at the end of New York is untouched (lastMotion still holds: every move ends within its enter length).
- Glass: the three New York chips ("different city", "different rent", "the same date") are glass pills (level 1, role colour as the ring, `cornerShape: 'round'`, 36 px); the dot-grid caption is a glass card (level 1, radius md, gap-colour ring). Siblings are staggered by their own spoken words (the chips arrive on three cue words; tags and calendars on theirs), so no extra delay was added and no start moved.
- Gap bars: GapBar is shared, so each hero bar sits on a `GlassPlate` (same layout size, plate drawn behind it): Washington from the city name, plate padX 0 / padY 28 because the bar is already the full hero-zone width (a wider plate would cross the margins); New York from the city name, inside its existing Presence, padX 48 / padY 32.
- Fonts and weights from FONT3, WEIGHT3, TRACK3, NUM3 (tags, crown label, chips, caption).
- Shared files, NOT edited, need a change: GapBar (flat bar, glass look), FreedomCalendar (the two stacked calendars still have the old look and no plate: a card behind each would overlap its neighbour at the current 6 px gap and would cross the margins at CAL_W = 1728), DotGrid100, RankBadge, CountdownRail, SecondLookPin, CityFrame stat cards.
- Known gaps: plate padding by arithmetic, not by eye (the Washington plate may touch the crown, which sits at the bar's top-left; the New York plate may crowd the compact bar's labels). The Washington crown overshoot is softer than before by design.
- Not verified: anything visual.

## iOS step 9: Part 4 interruption (src/video3/parts/p4/Interruption.tsx, new p4/ios4.tsx; tsc passes once; frame check matches docs/ios-baseline-frames.txt; nothing rendered)
- Glitch and cut untouched: DarkCut hold, GlitchBurst, GlitchWord (RGB split, jitter, slam), Aberration, the "Is this fair?" slam (keeps its old out-cubic as `glitchRamp`), Shot3 punches, cues and SFX list. Every start, end, duration and cue is unchanged.
- Settle after the cut is spring3 with no overshoot (`calmRamp` in ios4.tsx: damping 1, response 0.6 of the duration, blended to exactly 1 at the end, never above 1): question to kicker shrink, the one-wage / whole-home / two-earner cards, "against", the stamp scale, the "four other ways" title. Opacity on EASE3.enter, leaves on EASE3.exit (kicker, stamp, cards). The dark overlay fade-out is now `1 - EASE3.enter` over the same enterFrames.
- The four lens cards ("the renters themselves", "renter households", "a one-bedroom", "split the rent") are glass (glassStyle3 level 2, squircle 24, view accent as the 1 px inner ring), entering on the small spring (EASE3.settle: rise 22 px and scale 0.96 to 1), staggered by their existing cue-spaced `chipAt(i)`; no delay added. Label 36 px (was 34), Inter via FONT3 / WEIGHT3 / TRACK3, number in NUM3. Widest row estimated at about 1660 of 1728 px (advance widths, Inter 600 at 36 px).
- The three interruption cards and the "overstates the problem" stamp are glass too (level 2 / level 1, role colour ring); card sub-labels are 36 px (were 30).
- Local helpers in p4/ios4.tsx (`calmRamp`, `ramp3`, `Presence4`); p4/presence.tsx is NOT edited because Parts 6 to 8 and the other p4 files import it.
- Not changed: View1 to View4, Closing, ClearingCounter and viewKit still have their old look (outside this part's brief).
- Shared files, NOT edited, need a change: (1) `squircle3('pill')` (see step 5); not used here. (2) p4/presence.tsx still uses out-cubic.
- Known gaps: chip row width is an estimate; the calm spring's feel (response 0.6 of duration) is by arithmetic; `corner-shape` support in Remotion's Chrome unchecked.
- Not verified: anything visual.

## iOS step 10: Part 6. Scene inventory, written BEFORE the restyle
Part6.tsx mounts three scenes in one Sequence over Background3 + Grade; no camera on any of them, Close ends on a HoldFrame (no direct Freeze) for the cut into Part 7.
- **Order (v3_21):** opens on Part 5's last frame (OldOrderKicker + ten RankFlip chips in video 2's order, at rest). Scanner wave down the chips ("rank".."buys"), then Houston lit "came first", Atlanta "came second", Chicago "only sixth", light fades after "sixth" so the last frame is the plain list. All of it is shared components (RankFlip, OldOrderKicker); there is nothing local to restyle.
- **Flip (v3_22):** the ten chips re-sort by paycheck gap in four insert-moves (climbs / falls / slips / only), arrows at the last move, dash on the stayers, Chicago pulse on "best". Local pieces: the kicker swap and the "Rent against what people earn" headline. The chips are RankFlip (shared).
- **Close (v3_23):** split screen (two halves wipe over Flip's final order): left "Cheap on paper" (price level counts up), right "Hard on a paycheck" (pay counts up, needs + shortfall chip), "+" between, "You need both numbers.", both halves lit on "both", then the hold. Everything here is local.

Result (src/video3/parts/p6/Close.tsx, Flip.tsx, new ios6.tsx; Order.tsx untouched; tsc passes once; frame check matches docs/ios-baseline-frames.txt; nothing rendered):
- Close: each half carries one glass card (glassStyle3 level 2, squircle lg, role colour ring) that enters on the spring (opacity EASE3.enter, rise 24 px + scale 0.97 to 1 on EASE3.settle) at the old head / label start. The "US average" line and the "needs / short" row are siblings that enter on their own cue words (paper, paycheck) inside the card; their slots are reserved (opacity 0) so the card never changes size. The shortfall chip and the "+" circle are glass (round corners, not squircle) and the closing line is a glass squircle pill. The count-ups run on EASE3.count over the same MOTION.countFrames; the wipe, the lit ramp and the divider are EASE3.enter. The inset glow on the lit halves is gone: the half fill brightens smoothly instead of switching (same `both` start, same enterFrames, so CLOSE_HOLD_FROM and the HoldFrame are unchanged). Inter via FONT3 / WEIGHT3 / TRACK3 / NUM3; "needs" and "short" labels are 40 px.
- Flip: the kicker swap is EASE3.enter and the headline is 36 px Inter (was 30). Order: no change.
- Staggering: siblings that share one cue (head, label and number of a card) now arrive as one card. Siblings on different cues (card, US-average line, needs row, "+", closing line) already arrive in cue order. No delay was added, because that would move a start.
- Shared files, NOT edited, need a change: (1) RankFlip, FlipChip, Emphasis and OldOrderKicker (Order and Flip chips, wave, labels, arrows) keep their old look, so Order and most of Flip are not restyled; the kicker (30 px, below the 36 px label rule) must change together with Part 5's OldOrderList. (2) p4/presence.tsx still uses out-cubic (not used by Part 6 any more).
- Known gaps: card sizes are by arithmetic (right card: 168 px pay figure plus 56 px side padding in a 956 px half; the needs row about 700 px); the Flip headline is 36 px while the kicker it replaces is 30 px (crossfade only). Layout inside each half is now fixed from the first frame (before, items were added to a centred column and it shifted). `corner-shape` support in Remotion's Chrome unchecked.
- Not verified: anything visual.

## iOS step 11: Part 7. Scene inventory, written BEFORE the restyle
Part7.tsx mounts two scenes in one Sequence over Background3 + Grade. Each is a countdown city frame (map layer, CityFrame, CountdownRail, CityMapCredit) in Shot3 with drift 1.1. Los Angeles ends on a HoldFrame (no direct Freeze) for the cut into Part 8.
- **Phoenix (#3, v3_24):** A RankBadge alone; B compact GapBar (need marker, gap fills on "short"); C full-frame WeekOverlay (WeekStrip 1600 px, Mon + Tue lit, slow push, red vignette, "N working days of every week" figure on "two", "before food, transport or anything else" line on "before"); D compact FreedomCalendar from "when", flag on "day".
- **Los Angeles (#2, v3_25):** A RankBadge; B compact GapBar; C NeededTower (ten bars of neededPay, staggered growth from "need", Los Angeles tallest, lit + caption on "highest"); D full-frame DotOverlay (DotGrid100 for shareRentersOver50 + caption); E compact FreedomCalendar from the second "rent", flag at the end, then the hold.
- Local pieces (restyle targets): WeekOverlay and its two text blocks, NeededTower and its caption, DotOverlay caption, the hero wrappers. Shared (not editable here): CityFrame, GapBar, FreedomCalendar, WeekStrip, DotGrid100, RankBadge, CountdownRail, map layer.

Result (src/video3/parts/p7/Phoenix.tsx, LosAngeles.tsx, new ios7.tsx; tsc passes once; frame check matches docs/ios-baseline-frames.txt; nothing rendered):
- Every local ramp is EASE3: opacity on enter, translate / scale on settle (spring, OVERSHOOT), exits on exit; the WeekOverlay push is EASE3.camera over the same seventeen..when span (was linear), the red deepening is EASE3.enter; the tower bars grow on EASE3.count (same per-bar stagger and countFrames). Local `ramp` / `Presence` / `GlassPlate` in ios7.tsx replace p4/presence (not edited). Every `at`, `outAt`, duration and cue is unchanged; the hold from + enter still covers every move (the calendar flag is the last).
- Glass: Phoenix "N working days" figure (level 3, squircle lg, deep red ring, the text glow is gone) and the "before food, transport or anything else" line (level 1); the Los Angeles DotOverlay caption is a glass pill of the same height as before (DOT_CAP_H), so the dot block geometry is unchanged. The compact GapBars and the FreedomCalendars (both scenes) sit on glass plates drawn behind them (same layout size, plate padding 48 / 32 and 48 / 40) because the components are shared. Tower bars: flat, squircle-ish rounded tops, no glow (the lit state is a soft white inner ring); the tower caption stays plain text, 36 px (was 32), because a padded pill would overlap the bars' bottom padding (56 px).
- Staggering: siblings already arrive on different cue words (bar, need marker, gap; days figure on "two", line on "before"; tower bars 4 frames apart). No delay was added.
- Fonts and weights from FONT3, WEIGHT3, TRACK3, NUM3.
- Shared files, NOT edited, need a change: GapBar, FreedomCalendar, WeekStrip (still has its glow and old look inside the overlay), DotGrid100, RankBadge, CountdownRail, CityFrame stat cards and the veil.
- Known gaps: plate paddings by arithmetic (a plate may crowd the map credit or the CityFrame header); the Phoenix overlay stack (strip 284 + card about 250 + line about 70 + gaps, x1.1 push) is estimated at about 730 px of the 978 px safe height; the calm of the WeekOverlay now has a glass card over a red vignette (check contrast). `corner-shape` support in Remotion's Chrome unchecked.
- Not verified: anything visual.

## iOS step 12: Part 8. Scene inventory, written BEFORE the restyle
Part8.tsx mounts four Miami scenes (number one) in one Sequence over Background3 + Grade, inside a BoundaryKick (5 % push at each of the three clip cuts); the last scene is held (HoldFrame) for its final enterFrames for the cut into Part 9.
- **MiamiOpen (v3_26):** map layer + CityFrame + CountdownRail, SlowPush, Shot3 drift 0.8. Beats: "NUMBER 1" slam (hero hit + punch on "number"), full GapBar with red gap + flash on "short", "The biggest gap of the ten", coverage dial (overlay), rent-share track with the 30% line, week strip (Mon to Wed lit) + monthly-gap block (overlay), full FreedomCalendar + "More than half the year is gone...".
- **MiamiRent (v3_27):** two ranked ladders (top three rents, Miami third; three lowest pays, Miami last), "+" joint, closing line "3rd-highest rent, lowest pay".
- **MiamiHourly (v3_28):** two odometer panels (hourly needed, hourly actual) and the red "an hour short" line.
- **MiamiWhatItTakes (v3_29):** Chicago and Miami cards (rent must fall, pay must rise) and the closing line; ends on the hold.
- Shared (not editable here): CityFrame, GapBar, FreedomCalendar, WeekStrip, NeedLine, DotGrid100, RankBadge, CountdownRail, CountMoney (video 2), the map layer.

Result (src/video3/parts/Part8.tsx, p8/*, new p8/ios8.tsx; tsc passes once; frame check matches docs/ios-baseline-frames.txt; nothing rendered):
- The "Number one. Miami." slam: RankBadge is shared, so MiamiOpen now draws the numeral with a local `MiamiSlam` (ios8.tsx): same frame (`b.number`), same size, word, shake window, ring and exit; the hero hit (sfx hit_big, Shot3 punch on b.number) is untouched. The settle is spring3 with OVERSHOOT (from 1.9 x, response 0.6 x slamFrames), blur and opacity on EASE3.enter, exit on EASE3.exit, and the text-shadow glow is gone (dark contact shadow only).
- Zoom and push on EASE3.camera: the map zoom already runs on EASE3.camera inside the shared StreetMap (unchanged); SlowPush (finale.tsx, used by all four scenes) is now EASE3.camera over the same frames (it was linear), and BoundaryKick (Part8.tsx) settles on EASE3.camera back to 1 over 18 frames (it was exp(-f / 6)), same 5 % (PUSH3.boundaryKick) at the same three boundaries.
- Glass and entrances: the full GapBar and the FreedomCalendar sit on glass plates (arrive from the bar's / calendar's own start); the coverage dial sits on a level 3 plate (dial arc flat, glow removed); "The biggest gap of the ten", "More than half the year...", the monthly-gap block, the Rent closing line, the "+" circle, the Hourly "an hour short" line and the WhatItTakes closing line are glass; the Rent ladder rows, the two Hourly panels and the two WhatItTakes cards are glass squircles with the role colour as the inner ring (no 3 px border, no glow; the Miami row / lit card gets level 3, the lit card also a 3 px inner ring). The rent-share track is a glass track with a flat red fill (gapGlow3 and the breathing box-shadow glow removed; the monthly red extension now breathes in opacity). Every ramp is EASE3 (opacity enter, translate / scale settle, exit, counts EASE3.count over the same spans, the overlay hide / show of the CityFrame on exit / enter); local `ramp` / `rampTo` / `Presence` / `GlassPlate` in ios8.tsx replace p4/presence for these files (p4/presence is not edited; MiamiRent still imports NUM_WORDS from it).
- Staggering: siblings already arrive on their own cue words (ladder rows on los / washington, panels on need / worker, cards on chicago / miami, the three tower-like rows 4 frames apart in Part 7 only). No delay was added anywhere.
- MiamiHourly odometer: wheel width 0.65 em (Inter tabular digit 0.646 em, measured) instead of 0.74 em (Clash), which closes the known gap from step 3; the digit size now computes to the 200 px hero maximum (was 191); the full $dd.cc string is about 705 px of the 760 px free in a panel.
- Labels are 36 px or more (the kicker, panel sub-line, captions were 30 to 34). The WhatItTakes closing line is 72 px (was 84) so it fits between the margins in Inter (about 1537 px of text plus 96 px padding); "More than half the year..." is about 2000 px at 76 px on one line, so it wraps to two lines inside its 1500 px pill.
- Shared files, NOT edited, need a change: RankBadge (the other countdown cities still slam on the old curve), GapBar, FreedomCalendar, WeekStrip (glow inside the overlay), NeedLine, CountMoney (video 2), CityFrame stat cards, CountdownRail; p4/presence.tsx (old curve).
- Known gaps: plate paddings by arithmetic; the plate under the GapBar plus the pill below it may crowd the hero slot; the dial plate (880 x 840) is close to the frame's top and bottom; the two-line "More than half" pill and the calendar plate together may be tall (check); the dark overlay scrims remain plain gradients. `corner-shape` support in Remotion's Chrome unchecked.
- Not verified: anything visual.

## iOS step 13: Part 9. Scene inventory, written BEFORE the restyle
Part9.tsx mounts six scenes in one Sequence over Background3 + Grade inside a BoundaryKick (5 % push at the five clip cuts), then a FinalFade; PART9_FRAMES = partFrames(9) + END_TAIL_FRAMES. No scene uses a Freeze.
- **Recap (v3_30):** ten dots fail in turn, the zero slams, then "Closest" and "Furthest" are named with a counting shortfall.
- **SplitRent (v3_31):** two panels (split rent / rent alone), ten city rows each, counts, "The problem is real" + "and it depends on whether you pay alone".
- **Rule (v3_32):** the formula card "your rent x 40 = pay needed" with a note.
- **Worked (v3_33):** the Dallas example, one step at a time, then two closing captions.
- **Advice (v3_34):** three advice lines, cross-faded into the closing line.
- **EndCard (v3_35):** channel row, comment prompt (two chips), "rent freedom day" line, "before rent" caption, last-video thumbnail; runs on through the tail.

Result (src/video3/parts/Part9.tsx, p9/*, new p9/ios9.tsx; tsc passes once; frame check matches docs/ios-baseline-frames.txt before and after; nothing rendered):
- Unchanged: PART9_FRAMES, the tail length (END_TAIL_FRAMES), FADE_FRAMES, PART9_BOUNDARIES, every cue / beat / export / clip id / sfx list, every start, end and frame count. No Freeze. src/video2 not touched.
- Action cards are glass (glassStyle3 via local `GlassCard`, role colour as the 1 px ring) and enter on the spring: opacity EASE3.enter, rise + scale on EASE3.settle (spring, OVERSHOOT), exits on EASE3.exit. Recap: the two named extremes and the ten dots (glass discs, flat red fail, flat ring, no glow). SplitRent: both panels and every city row. Rule: the formula on one glass card (level 3). Worked: one persistent glass card that enters at the first step, steps swap inside it. Advice: each of the three lines on its own glass card, the closing line on one card.
- Staggering: siblings already arrive on their own cue words (the dots and city rows are spaced by the existing ROW_STEP / PILL_STEP, the three advice lines on three cues). No delay was added, because that would move a start.
- End card settles gently: everything in EndCard.tsx enters on `calmRamp` (spring3 at damping 1, imported from p4/ios4, not edited): never above 1, no overshoot. The old pulse scale on "video" and the green breathing glow are gone; the "video" beat only brightens the thumbnail's 3 px ring. Channel row, both chips, the "before rent" caption and the thumbnail frame are glass.
- Part9.tsx: the boundary kick settles on EASE3.camera (same 5 %, same boundaries, about 18 frames; was exp(-f / 6)), the final fade is EASE3.enter over the same FADE_FRAMES.
- Type and layout: Inter via FONT3 / WEIGHT3 / TRACK3 / NUM3 everywhere, no text glow (a dark contact shadow instead). Labels are 36 px or more (were 28 to 34 in the city rows, sub-lines, chips, the "Last video" badge). Widths measured from the Inter font file (advance widths): widest Advice line 1423 of 1728 px, Rule formula 1469, Recap extreme row 1376, Worked caption pill 1282, all inside the margins.
- Layout changes forced by the 36 px rule: SplitRent rows are one column of ten per panel (was two columns; a name + figure pair at 36 px is about 436 px and no longer fits a half-width pill); the panel header is now title 48 + sub-line 36 px with the count at 64 px (was 104). The Recap zero is 200 px (hero max; was 374). The Worked number is 200 px (hero max; was 220), the chip 104 px, the step label 48 px, the share bar is a glass track with a flat red fill (gapGlow3 removed). The Advice lines are TYPE.stat 64 px at weight 600.
- Shared files, NOT edited, need a change: (1) FormulaCard still has its old look (CARD, Clash weights, 30 px label, out-cubic); Rule.tsx now draws the same formula with a local `FormulaGlass`, so Part 1 would still show the old card if it uses FormulaCard. (2) p4/presence.tsx and RankFlip family unchanged (not used here). (3) `CHANNEL_HANDLE` lives in video 2's short EndCard (imported, not edited).
- Known gaps: the panel stack (header 118 + ten 46 px rows) and the "problem is real" block below it (top 836) are by arithmetic; the Worked card (1400 x 600) and the tallest step (share bar) are by arithmetic; the Recap extremes at top 420 / 690 assume card heights of about 235 px; `corner-shape` support in Remotion's Chrome unchecked; the calm spring's feel (response 0.6 of the duration) is by arithmetic.
- Not verified: anything visual.

## iOS step 14: gentler camera and sound (no timing changes; tsc passes once; frame check matches docs/ios-baseline-frames.txt before and after; nothing rendered)
No cue frame, cue word, clip, export, frame count or hero flag changed. Values changed (old -> new):
- **src/video3/system3.ts, PUSH3:** `drift` 0.7 -> 0.56 (-20 %); `boundaryKick` 0.05 -> 0.04 (-20 %). `kickDecayFrames` stays 6 (now only sets the 18-frame settle, see below).
- **src/video3/scene3.tsx:** `SHOT3_DRIFT` 0.7 -> `PUSH3.drift` (0.56), so Shot3's default follows the token. (Shared file; one line, needed for the drift change to take effect.)
- **Camera easing (EASE3.camera):** the boundary kick in Part 1 (Part1.tsx) and the cold open (p1/ColdOpen.tsx) settled on `exp(-f / 6)`; both now use `KICK * (1 - EASE3.camera(min(1, (f - at) / 18)))`, same as Parts 8 and 9 (done in steps 12 and 13). Same boundaries, same start frames, about 18 frames to settle. SlowPush (p8/finale.tsx) and the WeekOverlay push were already on EASE3.camera.
- **src/video3/sfx3.ts:** new `GENTLE = 0.8`; every cue whose sfx starts with `whoosh` or `hit` is played at 0.8 x its written gain, applied to all nine `partNCues` lists (so the scene files' own `add(...)` gains and the whooshes written in sfx3 are both covered; 127 of 554 cues). Resulting gains (old -> new):
  - hit_big: 0.5 -> 0.4, 0.55 -> 0.44, 0.6 -> 0.48, 0.65 -> 0.52, 0.7 -> 0.56, 0.8 -> 0.64, 1 -> 0.8
  - hit_med: 0.4 -> 0.32, 0.45 -> 0.36, 0.5 -> 0.4, 0.55 -> 0.44, 0.6 -> 0.48
  - hit_small: 0.35 -> 0.28
  - whoosh_m: 0.3 -> 0.24, 0.35 -> 0.28, 0.4 -> 0.32, 0.45 -> 0.36, 0.5 -> 0.4 (the literal 0.3 / 0.45 in sfx3.ts's boundary and whip lists are unchanged in the source; the scale makes them 0.24 / 0.36)
  - whoosh_s: 0.25 -> 0.2, 0.3 -> 0.24; whoosh_xs: 0.4 -> 0.32
  - tick, chip, pop, shimmer, swish and the rest: unchanged.
- Not changed, noted: per-scene `drift` overrides still multiply Shot3's camera (Phoenix and Los Angeles 1.1, Miami scenes 0.8; they are separate values in p7 / p8 files, not PUSH3); `drift` itself is applied inside video 2's SceneCamera (not edited), so its own curve is unchanged. Say if those overrides should drop by 20 % too (0.88, 0.64).
- Not verified: anything visual or audible.

## iOS step 15: optional motion blur on fast moves only (tsc passes once; frame check matches docs/ios-baseline-frames.txt; nothing viewed by eye)
- **One switch:** `MOTION_BLUR = {enabled: true, samples: 4, shutterAngle: 240}` in src/video3/system3.ts. `enabled: false` makes every wrapper render its children untouched (the render is then identical to before). Samples is 4 (limit 4 or fewer); shutterAngle 240 = the blur spans two thirds of one render frame.
- **Component:** components/Blur3.tsx, `Blur3 {at, dur}` and `BlurWhile {active}` around `CameraMotionBlur` from @remotion/motion-blur (already a dependency). It renders the blur only inside its window; outside the window the children render once, as before. CameraMotionBlur blurs by re-rendering the subtree at earlier times, so the animated numerals compute their own motion inside the wrapped subtree (new inner components), otherwise nothing would blur.
- **Moves wrapped (window = design frames from the move's own start):**
  1. RankBadge numeral slam (components/RankBadge.tsx, new inner `Numeral`): window `at` .. `at + slamFrames` (14). Covers every countdown slam that uses RankBadge: Houston, Philadelphia (Part 2), Washington, New York (Part 3), Dallas, Atlanta (Part 5), Phoenix, Los Angeles (Part 7). Same motion values as before.
  2. MiamiSlam numeral (p8/ios8.tsx, new inner `SlamNumeral`): same window, "Number one. Miami."
  3. Part 9 zero slam in Recap (p9/Recap.tsx, new inner `ZeroNumeral`, fixed box so the layout does not change): window `b.none` .. + 14.
  4. Part 9 boundary kicks (Part9.tsx, `BoundaryKick` now `BlurWhile` + inner `KickScale`): blur only during the first 6 design frames after each of the five cuts (the fast part of the 18-frame settle); the scene on screen at that moment is rendered 4 times for those frames only.
- **Not wrapped, on purpose:** sweep-ins. The only fast sweeps are Shot3's whips, which video 2's SceneCamera (not edited) already blurs itself, and the Part 9 slide-ins are calm (about 3 px per render frame). Boundary kicks of Parts 1, cold open and 8: Part 8 renders the street map layer, which 4 samples would draw 4 times per frame, and Part 1 / the cold open were not checked for the same; both left as they were. Say if they should get the same treatment.
- **Cost, measured:** 2 s test render (120 render frames, 340 to 459 of V3-P9, containing the Recap zero slam, scale 0.5, concurrency 2, system Chrome, REMOTION_SKIP_GOOGLE_FONTS=1), two runs each: blur on 33.2 s and 34.6 s, blur off 34.4 s and 32.5 s. The difference is inside run-to-run noise (about 1 to 2 s); the window is 28 of the 120 render frames and the blurred element is a single glyph, so the cost of a numeral slam is small. The kicks are the expensive case (whole scene x 4 for 12 render frames per cut, 5 cuts, about 60 frames in total over the whole of Part 9) and were not timed separately; as an upper bound, if a 4-copy scene frame costs 4 x a normal one, that adds about 3 normal frames' worth of time per kick frame, so 60 frames x 3 = about 180 extra frame renders on top of 5,400 (about 3 %).
- **Visible effect (estimated, from one frame diff of the test render):** the blur is subtle on the zero slam (a frame 3 design frames after the hit differs from the unblurred frame by at most 13 of 255 in grey level), because the slam moves under 1 % of its size per render frame at 60 fps. Raise `shutterAngle` toward 360 for more, at no extra cost.
- Known gaps: toggling the wrapper at a window edge remounts the subtree (stateless components, so no visible change expected; the EndCard thumbnail Img reloads at the v3_35 cut when blur is on); CameraMotionBlur renders samples slightly AHEAD of the current frame (library behaviour), up to about one render frame early.
- Not verified: anything visual.

## iOS step 16: per-scene drift overrides lowered 20 % (completes step 14; tsc passes once; frame check matches docs/ios-baseline-frames.txt before and after)
Only the `drift` prop of the Shot3 in each scene changed; no cue, frame, clip or export touched. Old -> new:
- p7/Phoenix.tsx 1.1 -> 0.88; p7/LosAngeles.tsx 1.1 -> 0.88
- p8/MiamiOpen.tsx 0.8 -> 0.64; p8/MiamiRent.tsx 0.8 -> 0.64; p8/MiamiHourly.tsx 0.8 -> 0.64; p8/MiamiWhatItTakes.tsx 0.8 -> 0.64
Same ratio to the default as before (Shot3 default is now 0.56): Phoenix / Los Angeles 1.57x, Miami 1.14x. If Miami feels too calm on the "Number one. Miami." slam and zoom, raise only its four values to about 0.72 (judge by eye). Nothing else in the repo passes an explicit `drift`.
- Not verified: anything visual.

## iOS step 17: final audit (read-only; no source file changed)
- `npx tsx scripts/check_v3_chapters.ts` diffed against docs/ios-baseline-frames.txt: identical before and after. `npx tsc --noEmit` run once: passes (exit 0).
- Searched src/video3 for leftovers by grep (literal patterns only; values computed in variables are not caught). Nothing fixed: every hit is in a shared file or would touch a visual, so all are listed here.
- **Hand-written easings (not EASE3 / spring3):**
  - `Easing.out(Easing.cubic)`: components/FormulaCard.tsx, components/RankFlip.tsx (also its own `Easing.bezier` with overshoot), components/SecondLookPin.tsx (enter; its exit has no easing), parts/p4/presence.tsx, View1, View2, View3, ClearingCounter, Interruption (slam).
  - `Math.pow(1 - t, 3)` (cubic-out): parts/p5/Scoreboard.tsx (the "dark turn", kept on purpose, see step 11 note there).
  - `Math.pow(k / n, 1.6)` (tick spacing, not a visual ease): p2 Chicago, Philadelphia, Houston; p3 NewYork, Washington.
  - `Math.exp(-k / n)` decays: components/RankBadge.tsx (shake 3.5, flash 7), components/Background3.tsx (reveal push), p8/ios8.tsx (shake), p8/MiamiRent.tsx (pulse), p5/Atlanta.tsx (fade, decay), p4/Interruption.tsx (decay, amp, split). duck3.ts (audio ducking, not visual).
- **Hard-coded radii:** 37 literal `borderRadius: <n>` / `radius: <n>` lines across 21 files. Most per file: components/RankFlip.tsx 4, components/GapBar.tsx 4, p9/Worked.tsx 3, p4/View1.tsx 3, p1/Things.tsx 3, components/FreedomCalendar.tsx 3. Others have 1 or 2 (SecondLookPin, viewKit, p9 SplitRent / Recap / EndCard / Advice, p6/Close, p4/View3, p1/Rule, p1/ColdOpen, RentEquation, FormulaCard, EarnGapBar, Chapters, ComponentSheet). The small ones (2 to 6 px bar caps, markers) may be intended; not checked one by one.
- **Hard-coded shadows:** literal `boxShadow` / `textShadow` / `drop-shadow` strings in 25 files, the most in p1/ColdOpen.tsx 4, components/FreedomCalendar.tsx 4, Chapters.tsx 3. Also in GapBar, RankBadge, RentEquation, CityFrame, Scoreboard and 15 other files. Not checked which of these are the contact-shadow or ring forms the iOS steps allow.
- **Labels under 36 px:** components/SecondLookPin.tsx `fontSize: 30` (shared; the CityMapLayer width estimate assumes 28 px text, so changing it needs that estimate updated too). ComponentSheet.tsx has an 18 px bar label (review sheet only, not in V3-Full). Also still in use: `TYPE.caption`, `TYPE.footnote` and `TYPE.source` from video 2 (their pixel values are not checked here; footnote and source are 26 px per the design rules): components/FormulaCard.tsx, p5/OldOrderList.tsx, p4/ClearingCounter.tsx, p4/viewKit.tsx.
- **Outside SAFE:** no literal left / right / bottom values outside the margins were found in a full-frame position. Not checkable by grep: sizes and positions computed in variables, and the negative offsets below, which are inside other boxes and need a render. p7/LosAngeles.tsx `left: -80, right: -80` on the highest-wage numeral; p1/Things.tsx badges at `left: -14, top: -14` and `right: -10, bottom: -10`; p9/EndCard.tsx "Last video" badge at `left: 18, top: 18` (inside the thumbnail frame, so probably fine).
- Shared files that need a change (not edited here): SecondLookPin (30 px, out-cubic), FormulaCard, RankFlip, p4/presence.tsx and the p4 views, ClearingCounter.
- Not verified: anything visual.

### Frames to compare by eye against video-3 (V3-Full render frames, 60 fps)
Picked by arithmetic from the part start frames in docs/ios-baseline-frames.txt (the middle of each part), not matched to a particular scene; nudge them to the busiest moment.
1. Early: frame 600 (10 s, Part 1, cold open).
2. Part 2: frame 6196 (render start 3996 + 2200).
3. Part 5: frame 19020 (render start 16920 + 2100).
4. Part 8: frame 27802 (render start 25402 + 2400).
5. Part 9: frame 32946 (render start 30246 + 2700).
