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
