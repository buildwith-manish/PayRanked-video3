# Video 3 context (final pack, after Task 2d)

Read this instead of data.ts, layout3.ts or the component files when writing a scene.

Rules: no typed figures (import from data.ts); no typed spoken-word times (use cue()); 60 fps render on a 30 fps design clock (src/clock.ts: useDesignFrame, toReal, sec); 1920x1080, 4K via Config.setScale(2); do not change remotion.config.ts; do not edit video 2 files (import from them).
Nothing in this pack has been rendered. Everything compiles (`npx tsc --noEmit`); how it looks is unchecked.

## 1. File layout and conventions
```
src/clock.ts                    useDesignFrame, toReal (design -> render frames), sec
src/theme.ts                    C (colours), W, H, FPS
src/video2/system.ts            TYPE, CARD, SAFE, FOOTER, FONT, MOTION, heroShadow, defocus (re-exported by system3)
src/video2/camera.tsx           SceneCamera (reused, not edited)
src/video3/data.ts              every figure (section 2)
src/video3/layout3.ts (+json)   every timing (section 3)
src/video3/system3.ts           ROLE3, usd, RULE_LABEL, xFor (section 4)
src/video3/scene3.tsx           Shot3 = SceneCamera with drift 0.7
src/video3/components/*.tsx     one component per file (section 5)
src/video3/ExampleScene3.tsx    the reference city scene (section 7), not a composition
src/video3/ComponentSheet.tsx   composition "V3-Components"
src/video3/sfx3.ts              (to be created) SFX cue list, pattern in section 8
```
Conventions:
- Every animation prop (`at`, `dur`, `needAt`, `gapAt`, `flagAt`, `endAt`, `labelAt`, `wordAt`, `exitAt`, `sourceAt`) is in DESIGN frames (30 fps) in the caller's timeline. Only Sequence / Composition durations use render frames (toReal, localStartReal, localEndReal, partFrames).
- Components use useDesignFrame only; the caller wraps them in Sequences.
- Components are position: relative with the size they compute (CityFrame is the exception: absolute, fills the frame). Place with `style`.
- Inside `<Sequence from={localStartReal(id)}>` local frame 0 is the clip start, so a cue is just `cueFrame(id, word)`. In a part-level timeline use `localStart(id) + cueFrame(id, word)` (= cueFrameInPart).
- Dollar text through usd(n) or round0; never type a figure or a date.
- Colour meaning is fixed: earn emerald, need amber, gap red, clear mint, ghost muted.

## 2. src/video3/data.ts exports
Constants: RENT_SHARE_RULE, NEEDED_PAY_MULTIPLE, DAYS_IN_YEAR, WEEK_HOURS, PAID_HOURS_PER_YEAR.
Functions: round0, round1, dayOfYearLabel(day). Types: MetroName, Metro.
Collections: metros (Metro[]), byName (Record<MetroName, Metro>), countdown (Metro[], number 10 first, number 1 last).
Metro fields: name, rentMonthly, wageYearly, rentYearly, neededPay, gap, shortBy, monthlyGap, coveragePct, rentShareOfPay, freedomDay, freedomLabel, hoursOfFortyHourWeek, hourlyNeeded, hourlyActual, rentMustFallPct, payMustRisePct, renterHouseholdIncome, renterHouseholdGap, rentShareOfRenterHouseholdIncome, oneBedRent, oneBedNeeded, oneBedGap, splitRentSurplus, shareRentersOver30, shareRentersOver50, videoTwoBuyingPowerRank, newRankByGap, rankChange, countdownNumber.
Objects: philadelphiaVsChicago { wageLower, rentHigher, gapLarger, freedomDaysLater }; dallasVsHouston { wageHigher, neededPayHigher }.
facts: cityCount, citiesThatAffordOnOnePaycheck, citiesWhereSplitRentClears, citiesWhereRenterHouseholdStillShort, citiesWhereOneBedStillShort, citiesWithMoreThanHalfRentersOver30, halfwayFirstFiveMaxShort, halfwayLastFiveMinShort, smallestGapCity, biggestGapCity, lowestRentCity, highestRentCities, highestWageCity, lowestWageCity, secondLowestWageCity, highestNeededPayCity, biggestRankClimb, biggestRankFall, unchangedRankCities.
Sign: gap is negative when short; shortBy is the positive amount. Values are unrounded, so round on display.

## 3. src/video3/layout3.ts exports
Types: Word = [string, number]; Clip { id, file, section, text, startS, endS, durationS, startFrame, endFrame, words }; Section; Part { n, firstClip, lastClip, clipCount, startS, endS, startFrame, endFrame }; CueSource = 'word' | 'prefix' | 'chars'.
Data: clips, sections, parts, totalSeconds, clipById.
Lookups: clipOf(id), part(n), clipsOfPart(n), clipPartOf(id).
Frames: partDesignFrames(n); partFrames(n) (render); partStartFrame(n) (design, on the full voiceover); partStartS(n) (seconds, audio offset); localStart(id) / localEnd(id) (design frames from the part start); localStartReal(id) / localEndReal(id) (render frames).
Cues: cue(clipId, word, nth = 1) seconds from clip start; cueSource(...) 'word' | 'prefix' | 'chars' ('chars' = position estimate, check by ear); cueFrame(...) design frames from clip start; cueFrameInPart(...) design frames from part start. cue() throws if the word is not in the clip text.
Audio envelope: src/video3/vo-envelope3.json { fps: 30, source, gate_db, frames: number[] } 0..100 per design frame on the full voiceover; index with partStartFrame(n) + designFrame. Rebuild: `python3 scripts/vo_envelope3.py`.

## 4. src/video3/system3.ts
Re-exports TYPE, CARD, SAFE, FOOTER, FONT, MOTION, heroShadow, defocus. Adds ROLE3 { earn, need, gap, clear, ghost }, usd(n) "$64,800", RULE_LABEL "30% line" (derived from RENT_SHARE_RULE), xFor(value, max, width).

## 5. Components (src/video3/components)

### CityFrame `<CityFrame .../>` (Task 2d)
The frame of every countdown city scene: header (number badge + city name), hero slot, row of four stat cards (rent / yr, needed, earned, short or surplus), source footer. Absolute, fills the 1920x1080 frame; render it inside Shot3.
Props:
- metro: Metro (name, badge number, all four figures come from it)
- at: number (header enters)
- statAt?: Partial<{rent, needed, actual, gap}> (design frames each stat card drops in and counts; default staggered after the header: at + enterFrames, then +3, +6, +9 x MOTION.stagger)
- dur?: number (count time, default MOTION.countFrames)
- words?: Partial<Record<'rent'|'needed'|'actual'|'gap', string>> (captions; defaults "rent / yr", "needed", "earned", "short", or "surplus" when wage >= needed)
- hero?: ReactNode (placed in a box at SAFE.left, CITY_FRAME.heroTop, CITY_FRAME.width x CITY_FRAME.heroH; the box has no layout of its own, so center the child yourself)
- source?: string (full footer line; none by default); sourceAt? (default at + enterFrames)
- exitAt?: number (fades the whole frame over MOTION.exitFrames); style?
Also exports CITY_FRAME { headerTop, headerH, heroTop, statsH, statsGap, width, statsTop, heroH } (px) so a hero can be sized to its slot. If wage >= needed the gap card turns mint and shows "+$" with the surplus.

### Shot3 `<Shot3 .../>` (src/video3/scene3.tsx) = the transition
No new transition. Shot3 is video 2's SceneCamera with drift defaulting to 0.7 (SHOT3_DRIFT). Props are SceneCameraProps: frames (scene length, design frames), seed?, enter? 'whip' | 'flash' | 'none', exit? 'whip' | 'build' | 'none', flashColor?, punchAts? (design frames in the scene; use cueFrame(id, 'short') for the gap landing), drift?. Put it inside a Sequence so its frame 0 is the scene start. Use enter="flash" and exit="build" only where video 2 did (reveals).

### GapBar `<GapBar .../>`
Order of motion: earned bar grows (at, dur) -> need marker + "$X needed" label drops in (needAt) -> red gap segment fills while the value counts (gapAt, gapDur).
Props: earned (wageYearly), needed (neededPay); at; dur? (MOTION.countFrames); needAt? (at + dur); gapAt? (needAt + MOTION.enterFrames); gapDur? (MOTION.countFrames); variant? 'full' | 'compact' (full); width? (1200 full, 800 compact); scaleMax? (shared scale across bars); ghost? { earned, needed, label? } (second city, faint, same scale); needWord? ('needed'), gapWord? ('short'), earnWord? ('earned'); style?.
If earned >= needed the bar turns mint and the segment becomes "+$ surplus".

### NeedLine `<NeedLine .../>`
Dashed vertical "30% line" for sorted horizontal bar charts, absolute inside its parent.
Props: x (px, use xFor), top, height, at, dur? (MOTION.enterFrames), label? (RULE_LABEL; '' for none), color? (ROLE3.need), labelAlign? 'center' | 'left' | 'right', style?.

### FreedomCalendar `<FreedomCalendar .../>`
One year as a strip: month ticks, scrubber filling to freedomDay, flag with the date, year-end marker. Order: strip + end marker (endAt) -> scrubber (at, dur) -> flag (flagAt).
Props: freedomDay; at; dur?; flagAt? (at + dur); endAt? (at); variant? 'full' | 'compact'; width? (1500 / 900); flagLabel? (dayOfYearLabel(freedomDay)); flagSub? (`day N`, full only, '' for none); endLabel? (dayOfYearLabel(DAYS_IN_YEAR), '' for none); color? (ROLE3.gap); style?.

### WeekStrip `<WeekStrip .../>` (Part 1 cold open and Part 8)
Mon to Fri as five blocks; red fills left to right in proportion to hours / weekHours.
Props: hours (hoursOfFortyHourWeek); at; dur?; weekHours? (WEEK_HOURS); highlight? (0 = Monday ... 4 = Friday, others dimmed; default all; the red fill is not clipped to them); label? (`${round1(hours)} of ${weekHours} hours`, '' for none); labelAt? (at + dur); color?; variant? 'full' | 'compact'; width? (1200 / 700); style?.

### DotGrid100 `<DotGrid100 .../>`
cols x cols dots (10 x 10) with the first n lit row by row; label counts up with them.
Props: n (percent from data.ts, rounded with round0, clamped); at; dur?; cols? (10); color? (ROLE3.gap); label? (`${shown} in ${total}`, '' for none); suffix?; size? (520 px); labelPlacement? 'below' | 'right'; style?.

### RankBadge `<RankBadge .../>` ("NUMBER 10")
Small word over a numeral that slams in (RankSlam from src/video2/parts.tsx).
Props: number (countdownNumber); at (slam frame); dur? (stays, then exits over MOTION.exitFrames; omit to stay); word? ('NUMBER', '' for none); wordAt? (at - MOTION.stagger); size? (TYPE.hero); color? (ROLE3.gap); style?. Width is estimated at size * 0.62 per character; check two digits do not clip.

### CountdownRail `<CountdownRail .../>`
Persistent 10 to 1 progress rail; current lit and larger, shown numbers filled, rest ghosts.
Props: current; at; dur? (MOTION.enterFrames glide); prev? (omit on first appearance); numbers? (countdown.map(m => m.countdownNumber)); orientation? 'horizontal' | 'vertical'; length? (900 / 640); color? (ROLE3.need); exitAt?; style?. Keep it mounted across the countdown and pass current/prev/at per city (the component has no memory).

## 6. Review in Studio: composition "V3-Components"
1920x1080, 60 fps, 600 render frames (two pages of 150 design frames), over Background + Grade.
- Page 1, 0 s to 5 s: CityFrame (Houston) with GapBar hero, in Shot3 (exit none). Animations finish by about 3 s; check the last second.
- Page 2, 5 s to 10 s: 3 x 3 grid: GapBar compact, GapBar with ghost (Dallas), NeedLine on mock bars, FreedomCalendar compact, WeekStrip compact, DotGrid100 (shareRentersOver30), RankBadge, CountdownRail, plus a note cell. Check the last second (9 s to 10 s).
Sizes inside the cells (480 px bars, 170 px dot grid, 110 px badge) were chosen by arithmetic, not by eye.

## 7. Complete example scene (src/video3/ExampleScene3.tsx)
A CityFrame with a GapBar cued by cue(), for Houston, clip v3_09 ("Number eight. Houston. Short by ... dollars. ..."):
```tsx
const ID = 'v3_09';
const city = byName['Houston'];

export const HoustonGapScene: React.FC = () => {
  const frames = localEnd(ID) - localStart(ID);                      // clip length, design frames
  const w = (word: string, nth = 1) => cueFrame(ID, word, nth);      // design frames from clip start
  const short = w('short');
  return (
    <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
      <Shot3 frames={frames} punchAts={[short]}>
        <CityFrame
          metro={city}
          at={w('number')}
          statAt={{rent: w('lowest'), needed: w('still'), actual: w('wage'), gap: short}}
          source="Sources: Census ACS (rent), BLS OEWS (wages)"
          hero={
            <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <GapBar earned={city.wageYearly} needed={city.neededPay}
                      at={w('houston')} needAt={short - MOTION.enterFrames} gapAt={short} />
            </div>
          }
        />
      </Shot3>
    </Sequence>
  );
};
```
Steps to copy for another city: change ID and the city name, pick one spoken word per stat from that clip's text (cue() throws on a missing word), mount inside the composition of the part that contains the clip. Which word cues which stat is an editorial choice; the ones above are not checked by ear (check cueSource(ID, word) is not 'chars').

## 8. SFX cue-list pattern (from src/video2/sfx2.ts)
No sfx3.ts exists yet. Video 2 builds one cue list on the MASTER timeline (design frames) from the same beat times the scenes use, so each sound lands on its visual:
```ts
import {Cue, SfxName} from '../audio/cues';
const cues: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.5, hero = false) => cues.push({sfx, at, gain, hero});
// ... one block per scene: const o = <scene start on master timeline>; add('pop', o + <beat>, 0.4); ...
export const VIDEO3_CUES: Cue[] = cues.sort((a, b) => a.at - b.at);
export const HERO_BEATS_V3: number[] = VIDEO3_CUES.filter((c) => c.hero).map((c) => c.at);  // music dips here (duck.ts)
```
For video 3 the beat times are cue() results, never typed: master frame = partStartFrame(n) + localStart(id) + cueFrame(id, word) (or part-relative if the audio component is mounted per part). Per city, matching the on-screen order: slam sound on the badge `at`, `tick` (soft ticks that brake, helper `ticks(start, n, _step, gain, dur)` in sfx2) under each stat count, `chip` on the need marker, and the one `hit_big` hero on the gap word (`short`), same frame as `punchAts`. Mix language from sfx2: hero hits only for the reveals; hit_med every rank slam; whoosh_m every scene change (the Shot3 whip); chip / pop for a bar or pill appearing; tick for counting; everything but hero is quiet and ducked under the voice. Reuse `ticks`, `whoosh`, `soft` by copying them into sfx3.ts (sfx2 does not export them).

## 9. Known gaps
- Nothing rendered; stat caption widths, two-digit RankBadge width and the V3-Components cell sizes are unchecked by eye.
- ExampleScene3 cue words are guesses at what to cue, not confirmed against the audio.
- sfx3.ts does not exist yet.
- The 29 unmatched narrative counts in scripts/check_video3_figures.ts still wait for a ruling (docs/video3-progress.md).
