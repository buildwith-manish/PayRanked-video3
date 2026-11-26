/**
 * Frame-math check for Short 4 (no render): prints the voice cut and every beat, and fails if a beat falls in cut-away audio, a
 * scene would overlap the next, or a figure on screen differs from the figure spoken.
 *   npx esbuild src/video3shorts/s4Check.ts --bundle --platform=node --format=cjs --loader:.json=json --outfile=/tmp/s4check.js && node /tmp/s4check.js
 */
import {S4_TOKENS} from './s4Tokens';
import {A2_START, A_EXIT, B2_START, B_EXIT, B_START, C2_START, C_EXIT, C_START, D_START, EXIT, GLITCH_END, S4_CUT as cut, S4_FRAMES, S4_VOICE_FRAMES, T, chicago, miami} from './s4Timing';
import {byName, facts} from '../video3/data';

const fail: string[] = [];
const fmt = (n: number) => n.toFixed(2).padStart(6);

console.log('voice pieces (clip file seconds -> Short seconds)');
for (const p of cut.placed) console.log(`  ${p.clip}  ${fmt(p.from)} - ${fmt(p.to)}  ->  ${fmt(p.start)} - ${fmt(p.end)}  (${(p.to - p.from).toFixed(2)} s)  ${p.note}`);
console.log(`voice ${cut.totalS.toFixed(2)} s = ${S4_VOICE_FRAMES} design frames; end card 75; Short ${S4_FRAMES} design frames = ${S4_FRAMES * 2} render frames @60 = ${(S4_FRAMES / 30).toFixed(2)} s`);
if (S4_FRAMES / 30 > 55) fail.push('over the 55 s hard max');
if (S4_FRAMES / 30 < 38 || S4_FRAMES / 30 > 45) fail.push('outside the 38 to 45 s target of this Short');

console.log('\nbeats (design frame / s on the Short; every one is an exact heard word inside a kept piece, or this line would not print)');
console.log('  ' + Object.entries(T).map(([k, v]) => `${k}@${(v / 30).toFixed(2)}`).join(' '));

console.log('\nscene windows (design frames)');
const win = [
  ['glitch cut', 0, GLITCH_END],
  ['bars A', GLITCH_END, A2_START + EXIT],
  ['four ways', A2_START, A_EXIT + EXIT],
  ['B burden (B1 ten cities, B2 grid from ' + B2_START.toFixed(1) + ')', B_START, B_EXIT + EXIT],
  ['C roommate flip (C2 stacked numbers from ' + C2_START.toFixed(1) + ')', C_START, C_EXIT + EXIT],
  ['D close', D_START, S4_VOICE_FRAMES],
] as const;
for (const [n, a, b] of win) console.log(`  ${n}: ${a.toFixed(1)} - ${b.toFixed(1)}  (${(a / 30).toFixed(2)} - ${(b / 30).toFixed(2)} s)`);
if (A_EXIT + EXIT > B_START) fail.push('scene A still on screen when B enters');
if (B_EXIT + EXIT > C_START) fail.push('scene B still on screen when C enters');
if (C_EXIT + EXIT > D_START) fail.push('scene C still on screen when D enters');
if (T.ways + 4 > A_EXIT + EXIT) fail.push('"ways" is spoken after scene A has left');
if (T.three > B_EXIT) fail.push('"three" is spoken after scene B has started leaving');
if (T.dollars2 > C_EXIT) fail.push('last Miami figure spoken after scene C started leaving');
if (T.alone > S4_VOICE_FRAMES) fail.push('last word after the end of the voice');
if (GLITCH_END < 45 || GLITCH_END > 60) fail.push('glitch cut should be 1.5 to 2 s');
if (T.one < GLITCH_END) fail.push('"One wage" is spoken before the cut to the bars');
console.log(`  last word "alone" at ${fmt(T.alone / 30)} s, voice ends ${fmt(S4_VOICE_FRAMES / 30)} s (${((S4_VOICE_FRAMES - T.alone) / 30).toFixed(2)} s to the end card)`);

console.log('\nfigures on screen vs spoken');
const check = (what: string, ok: boolean, detail: string) => { console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${what}: ${detail}`); if (!ok) fail.push(what); };
check('Miami renters over 30% shown as a grid of 67', Math.round(miami.shareRentersOver30) === 67, `data ${miami.shareRentersOver30} -> ${Math.round(miami.shareRentersOver30)} (voice: sixty-seven percent)`);
check('9 of 10 cities with more than half of renters over 30%', facts.citiesWithMoreThanHalfRentersOver30 === 9, `data ${facts.citiesWithMoreThanHalfRentersOver30} (voice: nine of the ten cities)`);
check('Chicago split-rent margin', chicago.splitRentSurplus === 22320, `${chicago.splitRentSurplus} (voice: twenty-two thousand three hundred twenty)`);
check('Miami split-rent margin', miami.splitRentSurplus === 5620, `${miami.splitRentSurplus} (voice: five thousand six hundred twenty)`);
check('Miami margin is the smallest of the ten', Object.values(byName).every((m) => m.splitRentSurplus >= miami.splitRentSurplus), 'smallest splitRentSurplus');
check('split rent clears in all ten cities', facts.citiesWhereSplitRentClears === 10, `${facts.citiesWhereSplitRentClears} of 10 (voice: clears the line in every city; slide: all do)`);
check('rent alone: none clear it', facts.citiesThatAffordOnOnePaycheck === 0, `${facts.citiesThatAffordOnOnePaycheck} of 10`);
check('Miami half of needed pay + margin = wage', miami.neededPay / 2 + miami.splitRentSurplus === miami.wageYearly, `${miami.neededPay / 2} + ${miami.splitRentSurplus} = ${miami.wageYearly}`);
check('Miami gap shown as -$37,400', miami.shortBy === 37400, `${miami.shortBy}`);

console.log(`\ncaption words: ${S4_TOKENS.length}`);
let prev = -1;
for (const t of S4_TOKENS) {
  if (t.at <= prev) fail.push(`caption "${t.text}" not after the word before it`);
  if (t.at < 0 || t.at > S4_VOICE_FRAMES) fail.push(`caption "${t.text}" outside the voice`);
  prev = t.at;
}
console.log('  ' + S4_TOKENS.map((t) => `${t.text}@${(t.at / 30).toFixed(2)}`).join(' '));

console.log(fail.length ? `\nFAIL\n  ${fail.join('\n  ')}` : '\nOK: all cued words are exact heard words inside kept pieces, scenes do not overlap, figures match the voice');
process.exit(fail.length ? 1 : 0);
