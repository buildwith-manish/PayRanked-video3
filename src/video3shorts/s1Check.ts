/**
 * Frame-math check for Short 1 (no render): prints the voice cut and every beat, and fails if a beat falls in cut-away audio,
 * a cue was only estimated by character position, or two scenes would overlap.
 *   npx esbuild src/video3shorts/s1Check.ts --bundle --platform=node --format=cjs --loader:.json=json --outfile=/tmp/s1check.js && node /tmp/s1check.js
 */
import {cue, cueSource} from '../video3/layout3';
import {S1_TOKENS} from './s1Tokens';
import {EXIT, FILL_END, S1_CUT as cut, S1_EXIT, S1_FRAMES, S1_VOICE_FRAMES, S2_EXIT, S2_START, S3_START, T} from './s1Timing';

const fail: string[] = [];
const fmt = (n: number) => n.toFixed(2).padStart(6);

console.log('voice pieces (clip file seconds -> Short seconds)');
for (const p of cut.placed) console.log(`  ${p.clip}  ${fmt(p.from)} - ${fmt(p.to)}  ->  ${fmt(p.start)} - ${fmt(p.end)}  (${(p.to - p.from).toFixed(2)} s)  ${p.note}`);
console.log(`voice ${cut.totalS.toFixed(2)} s = ${S1_VOICE_FRAMES} design frames; end card 75; Short ${S1_FRAMES} design frames = ${S1_FRAMES * 2} render frames @60 = ${(S1_FRAMES / 30).toFixed(2)} s`);
if (S1_FRAMES / 30 > 55) fail.push('over the 55 s hard max');
if (S1_FRAMES / 30 < 30 || S1_FRAMES / 30 > 45) fail.push('outside the 30 to 45 s target');

console.log('\nwords the picture is cued on (clip, word, spoken at clip s -> Short frame / s, how found)');
const words: [string, string, number][] = [
  ['v3_01', 'ten', 1], ['v3_01', 'cities', 1], ['v3_01', 'afford', 1], ['v3_01', 'typical', 2], ['v3_01', 'paycheck', 1], ['v3_01', 'miami', 1], ['v3_01', 'thirty', 1], ['v3_01', 'thousand', 1], ['v3_01', 'four', 1], ['v3_01', 'hundred', 1], ['v3_01', 'short', 1],
  ['v3_02', 'every', 1], ['v3_02', 'monday', 1], ['v3_02', 'wednesday', 1], ['v3_02', 'afternoon', 1], ['v3_02', 'working', 1], ['v3_02', 'rent', 1],
  ['v3_03', 'every', 1], ['v3_03', 'smallest', 1], ['v3_03', 'biggest', 1], ['v3_03', 'someone', 1], ['v3_03', 'smaller', 1], ['v3_03', 'household', 1], ['v3_03', 'one', 2], ['v3_03', 'result', 1],
];
for (const [clip, word, nth] of words) {
  const how = cueSource(clip, word, nth);
  let line = `  ${clip} ${word.padEnd(10)}#${nth} ${fmt(cue(clip, word, nth))} s`;
  try {
    const f = cut.f(clip, word, nth);
    line += ` -> frame ${f.toFixed(1).padStart(6)} (${fmt(f / 30)} s)  ${how}`;
    if (how === 'chars') fail.push(`${clip} ${word}: position estimate only`);
  } catch (e) {
    line += `  CUT AWAY: ${(e as Error).message}`;
    fail.push(`${clip} ${word} is not in a kept piece`);
  }
  console.log(line);
}

console.log('\nscene windows (design frames)');
const win = [
  ['scene 1 in/out', 0, S1_EXIT + EXIT],
  ['scene 2 in/out', S2_START, S2_EXIT + EXIT],
  ['scene 3 in/end', S3_START, S1_VOICE_FRAMES],
] as const;
for (const [n, a, b] of win) console.log(`  ${n}: ${a.toFixed(1)} - ${b.toFixed(1)}  (${(a / 30).toFixed(2)} - ${(b / 30).toFixed(2)} s)`);
if (S1_EXIT + EXIT > S2_START + 0.5) fail.push('scene 1 still on screen when scene 2 enters');
if (S2_EXIT + EXIT > S3_START + 1) fail.push('scene 2 still on screen when scene 3 enters');
console.log(`  red fill ends ${FILL_END.toFixed(1)} (${(FILL_END / 30).toFixed(2)} s), "afternoon" spoken ${T.afternoon.toFixed(1)}; final line "one" ${T.one.toFixed(1)}, "result" ${T.result.toFixed(1)}, voice ends ${S1_VOICE_FRAMES}; last word to end card: ${((S1_VOICE_FRAMES - T.result) / 30).toFixed(2)} s`);
if (T.result > S1_VOICE_FRAMES) fail.push('last word after the end of the voice');

console.log(`\ncaption words: ${S1_TOKENS.length}`);
let prev = -1;
for (const t of S1_TOKENS) {
  if (t.at <= prev) fail.push(`caption "${t.text}" not after the word before it`);
  if (t.at < 0 || t.at > S1_VOICE_FRAMES) fail.push(`caption "${t.text}" outside the voice`);
  prev = t.at;
}
console.log('  ' + S1_TOKENS.map((t) => `${t.text}@${(t.at / 30).toFixed(2)}`).join(' '));

console.log(fail.length ? `\nFAIL\n  ${fail.join('\n  ')}` : '\nOK: all cued words are inside kept pieces, none estimated, scenes do not overlap');
process.exit(fail.length ? 1 : 0);
