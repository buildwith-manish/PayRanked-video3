/**
 * Frame-math check for Short 5 (no render): prints the voice cut and every beat, and fails if a beat falls in cut-away audio, a caption
 * word was only estimated, scenes overlap, the length is out of range, the figures differ from the spoken ones or the chapter stamps
 * differ from docs/youtube-chapters.txt.
 *   npx esbuild src/video3shorts/s5Check.ts --bundle --platform=node --format=cjs --loader:.json=json --outfile=/tmp/s5check.js && node /tmp/s5check.js
 */
import * as fs from 'fs';
import {S5_PLACED} from './s5Tokens';
import {A_END, B_START, E_START, EXIT, FLIP_AT, FREEDOM, MIAMI_STAMP, RULE_STAMP, S5_CUT as cut, S5_FRAMES, S5_VOICE_FRAMES, S4_START, SC1A_EXIT, SC1B_EXIT, SC1B_START, SC1C_EXIT, SC1C_START, SC2_EXIT, SC2_START, SC3_EXIT, SC3_START, T, dallas} from './s5Timing';

const fail: string[] = [];
const fmt = (n: number) => n.toFixed(2).padStart(6);

console.log('voice pieces (clip file seconds -> Short seconds)');
for (const p of cut.placed) console.log(`  ${p.clip}  ${fmt(p.from)} - ${fmt(p.to)}  ->  ${fmt(p.start)} - ${fmt(p.end)}  (${(p.to - p.from).toFixed(2)} s)  ${p.note}`);
console.log(`voice ${cut.totalS.toFixed(2)} s = ${S5_VOICE_FRAMES} design frames; end card 75; Short ${S5_FRAMES} design frames = ${S5_FRAMES * 2} render frames @60 = ${(S5_FRAMES / 30).toFixed(2)} s`);
if (S5_FRAMES / 30 > 55) fail.push('over the 55 s hard max');
if (S5_FRAMES / 30 < 42 || S5_FRAMES / 30 > 50) fail.push('outside the 42 to 50 s target of this Short');

console.log('\nbeats (design frame / s on the Short)');
for (const [k, v] of Object.entries(T)) console.log(`  ${k.padEnd(11)} ${String(Math.round(v)).padStart(5)}  ${fmt(v / 30)} s`);

console.log('\nscene windows (design frames)');
const sc: [string, number, number][] = [
  ['1A rule card', 0, SC1A_EXIT], ['1B bar + 30% line', SC1B_START, SC1B_EXIT], ['1C card back', SC1C_START, SC1C_EXIT],
  ['2 Dallas', SC2_START, SC2_EXIT], ['3 day 149 + flip', SC3_START, SC3_EXIT], ['4 comment', S4_START, S5_VOICE_FRAMES],
];
for (const [n, a, b] of sc) console.log(`  ${n.padEnd(20)} ${a.toFixed(0).padStart(5)} - ${b.toFixed(0).padStart(5)}  (${fmt(a / 30)} - ${fmt(b / 30)} s, exit done ${fmt((b + EXIT) / 30)} s)`);
for (let i = 1; i < sc.length; i++) if (sc[i][1] < sc[i - 1][2] + EXIT - 1) fail.push(`${sc[i][0]} starts before ${sc[i - 1][0]} has finished leaving`);
console.log(`  S4 voice part = ${((S5_VOICE_FRAMES - S4_START) / 30).toFixed(2)} s; flip at ${(FLIP_AT / 30).toFixed(2)} s; voice pieces start ${(A_END / 30).toFixed(2)}, ${(B_START / 30).toFixed(2)}, ${(E_START / 30).toFixed(2)} s`);
if (S5_VOICE_FRAMES - S4_START !== 180) fail.push('final comment scene is not 6 s');

console.log('\ncaption words');
const est = S5_PLACED.filter((t) => t.estimated);
console.log(`  ${S5_PLACED.length} words, ${est.length} estimated${est.length ? ': ' + est.map((t) => t.text).join(', ') : ''}`);
if (est.length) fail.push(`${est.length} caption words were not found in the heard words`);
for (let i = 1; i < S5_PLACED.length; i++) if (S5_PLACED[i].at < S5_PLACED[i - 1].at) fail.push(`caption order: ${S5_PLACED[i].text}`);

console.log('\nfigures (data.ts vs what the voice says)');
const spoken = {rentMonthly: 1744, neededPay: 69760, wageYearly: 51440, rentYearly: 20928, freedomDay: 149};
for (const [k, v] of Object.entries(spoken)) {
  const got = (dallas as unknown as Record<string, number>)[k];
  console.log(`  ${k.padEnd(12)} ${got}  (voice ${v})`);
  if (got !== v) fail.push(`${k}: data ${got} vs spoken ${v}`);
}
console.log(`  rentShareOfPay ${dallas.rentShareOfPay.toFixed(1)}% (voice 40.7), freedom ${FREEDOM.month} ${FREEDOM.day} after ${FREEDOM.month} ${FREEDOM.prevDay} (voice "twenty-ninth of May")`);
if (dallas.rentShareOfPay.toFixed(1) !== '40.7') fail.push('rent share is not 40.7');
if (FREEDOM.month !== 'May' || FREEDOM.day !== 29) fail.push('freedom day is not May 29');
if (dallas.rentMonthly * 40 !== dallas.neededPay) fail.push('x40 does not give the needed pay');

console.log('\nchapter stamps (docs/youtube-chapters.txt)');
const ch = fs.readFileSync('docs/youtube-chapters.txt', 'utf8');
for (const [stamp, title] of [[RULE_STAMP, 'The rule'], [MIAMI_STAMP, 'Number one: Miami']] as const) {
  const ok = ch.split('\n').some((l) => l.trim() === `${stamp} ${title}`);
  console.log(`  ${stamp} ${title}: ${ok ? 'found' : 'NOT FOUND'}`);
  if (!ok) fail.push(`chapter ${stamp} ${title} not in docs/youtube-chapters.txt`);
}

console.log(fail.length ? '\nFAIL\n  ' + fail.join('\n  ') : '\nOK');
process.exit(fail.length ? 1 : 0);
