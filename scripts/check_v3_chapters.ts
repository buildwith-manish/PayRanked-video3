/**
 * Frame-structure check for V3-Full. Prints the total render frames of the full composition and, for every part n,
 * partStartFrame(n) (design frames) and partFrames(n) (render frames). Run it before and after a change that must not move
 * anything (the chapters overlay): the two outputs must be identical.
 *
 * Run: npx tsx scripts/check_v3_chapters.ts            (print)
 *      npx tsx scripts/check_v3_chapters.ts > out.txt  (save, then diff the two runs)
 */
import {parts, partFrames, partStartFrame} from '../src/video3/layout3';
import {toReal} from '../src/clock';
import {V3_FULL_FRAMES, V3_AUDIO_FRAMES} from '../src/video3/Full3';
import {PART9_FRAMES} from '../src/video3/parts/Part9';

console.log(`V3-Full total render frames: ${V3_FULL_FRAMES}`);
console.log(`voiceover render frames: ${V3_AUDIO_FRAMES}`);
console.log(`part 9 composition frames (voice + tail): ${PART9_FRAMES}`);
for (const p of parts) {
  console.log(
    `part ${p.n}: partStartFrame=${partStartFrame(p.n)} (render ${toReal(partStartFrame(p.n))})  partFrames=${partFrames(p.n)}`,
  );
}
