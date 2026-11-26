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

Not verified: anything visual.
