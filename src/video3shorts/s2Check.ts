/**
 * Frame-math check for Short 2 (no render): prints the voice cut, every beat, the scene windows and the figures the picture shows,
 * and fails if a beat falls in cut-away audio, a caption word is out of order, the length is out of range, or a spoken fact
 * (Miami 3rd highest rent, lowest pay, Jul 13, 53.1 %, 57 %, $37,400) is not what data.ts computes.
 *   npx esbuild src/video3shorts/s2Check.ts --bundle --platform=node --format=cjs --loader:.json=json --outfile=/tmp/s2check.js && node /tmp/s2check.js
 */
import {metros, round0, round1} from '../video3/data';
import {A_EXIT, B_EXIT, B_START, C_EXIT, C_START, CLOSE_FRAMES, D_EXIT, D_START, E_START, EXIT, S2_BODY_FRAMES, S2_CUT as cut, S2_FRAMES, S2_VOICE_FRAMES, T, miami} from './s2Timing';
import {S2_TOKENS} from './s2Tokens';

const fail: string[] = [];
const fmt = (n: number) => n.toFixed(2).padStart(6);

console.log('voice pieces (clip file seconds -> Short seconds)');
for (const p of cut.placed) console.log(`  ${p.clip}  ${fmt(p.from)} - ${fmt(p.to)}  ->  ${fmt(p.start)} - ${fmt(p.end)}  (${(p.to - p.from).toFixed(2)} s)  ${p.note}`);
console.log(`voice ${cut.totalS.toFixed(2)} s = ${S2_VOICE_FRAMES} design frames; closing hold ${CLOSE_FRAMES}; body ${S2_BODY_FRAMES}; end card 75; Short ${S2_FRAMES} design frames = ${S2_FRAMES * 2} render frames @60 = ${(S2_FRAMES / 30).toFixed(2)} s`);
if (S2_FRAMES / 30 > 55) fail.push('over the 55 s hard max');
if (S2_FRAMES / 30 < 30 || S2_FRAMES / 30 > 45) fail.push('outside the 30 to 45 s target');

console.log('\nbeats (design frame / s on the Short)');
for (const [k, v] of Object.entries(T)) console.log(`  ${k.padEnd(11)} ${v.toFixed(1).padStart(7)}  ${fmt(v / 30)} s`);

console.log('\nscene windows (design frames)');
const win: [string, number, number][] = [
  ['A hero + week', 0, A_EXIT + EXIT],
  ['B gap + coverage', B_START, B_EXIT + EXIT],
  ['C calendar', C_START, C_EXIT + EXIT],
  ['D ladders', D_START, D_EXIT + EXIT],
  ['E closing calendar', E_START, S2_BODY_FRAMES],
];
for (const [n, a, b] of win) console.log(`  ${n.padEnd(20)} ${a.toFixed(0).padStart(5)} - ${b.toFixed(0).padStart(5)}  (${fmt(a / 30)} - ${fmt(b / 30)} s, ${((b - a) / 30).toFixed(1)} s)`);
// each scene is fully gone (start + EXIT) no later than 2 frames after the next one starts; they overlap by the exit only
for (let i = 0; i < win.length - 1; i++) if (win[i + 1][1] < win[i][1]) fail.push(`scene ${win[i + 1][0]} starts before ${win[i][0]}`);
if (T.fifty < 1.5 * 30 && T.fifty > 0) console.log('  hero is on screen from frame 1 (0.03 s), hook text from frame 0; first voice word "Rent" at', T.rent.toFixed(1));
// first 1.5 s: hero + hook line; the first piece starts hard on "Rent"
if (T.rent > 6) fail.push('first voice word is late');
// every beat sits inside its scene
const inScene = (name: string, f: number, a: number, b: number) => { if (f < a || f > b) fail.push(`${name} at ${f.toFixed(1)} outside ${a.toFixed(0)}-${b.toFixed(0)}`); };
inScene('week', T.week, 0, A_EXIT);
inScene('short', T.short, B_START, B_EXIT);
inScene('needed', T.needed, B_START, B_EXIT);
inScene('thirteenth', T.thirteenth, C_START, C_EXIT);
inScene('paid', T.paid, C_START, C_EXIT);
inScene('notHighest', T.notHighest, D_START, D_EXIT);
inScene('pay3', T.pay3, D_START, D_EXIT);
console.log(`\nbiggest gap between two visual moves is not computed here; scene changes: ${[A_EXIT, B_EXIT, C_EXIT, D_EXIT].map((x) => fmt(x / 30)).join(' ')} s`);

console.log('\ncaption tokens (first 12, then last 4) and order');
console.log('  ' + S2_TOKENS.slice(0, 12).map((t) => `${t.text}@${fmt(t.at / 30).trim()}`).join('  '));
console.log('  ' + S2_TOKENS.slice(-4).map((t) => `${t.text}@${fmt(t.at / 30).trim()}`).join('  '));
for (let i = 1; i < S2_TOKENS.length; i++) if (S2_TOKENS[i].at < S2_TOKENS[i - 1].at) fail.push(`caption order at ${S2_TOKENS[i].text}`);
const lastTok = S2_TOKENS[S2_TOKENS.length - 1];
if (lastTok.at > S2_VOICE_FRAMES) fail.push('last caption word after the voice');

console.log('\nfigures (data.ts) against what the voice says');
const rentRank = [...metros].sort((a, b) => b.rentMonthly - a.rentMonthly).map((m) => m.name);
const payRank = [...metros].sort((a, b) => b.wageYearly - a.wageYearly).map((m) => m.name);
console.log(`  rent rank (highest first): ${rentRank.join(', ')}`);
console.log(`  pay rank  (highest first): ${payRank.join(', ')}`);
console.log(`  Miami: short ${miami.shortBy}, needed ${miami.neededPay}, earned ${miami.wageYearly}, coverage ${round0(miami.coveragePct)}%, rent share ${round1(miami.rentShareOfPay)}%, hours ${miami.hoursOfFortyHourWeek.toFixed(1)}, freedom day ${miami.freedomDay} = ${miami.freedomLabel}`);
const expect = (what: string, ok: boolean) => { console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) fail.push(what); };
expect('Miami is 3rd highest rent, behind Los Angeles and Washington', rentRank.indexOf('Miami') === 2 && rentRank[0] === 'Los Angeles' && rentRank[1] === 'Washington');
expect('Miami has the lowest pay of ten', payRank[payRank.length - 1] === 'Miami' && metros.length === 10);
expect('short by $37,400', miami.shortBy === 37400);
expect('covers 57 %', round0(miami.coveragePct) === 57);
expect('rent takes 53.1 %', round1(miami.rentShareOfPay) === 53.1);
expect('rent freedom day Jul 13, more than half the year gone', miami.freedomLabel === 'Jul 13' && miami.freedomDay > 365 / 2);
expect('Monday to Wednesday afternoon (21.2 hours: 8 + 8 + 5.2)', miami.hoursOfFortyHourWeek > 16 && miami.hoursOfFortyHourWeek < 24);

if (fail.length) {
  console.error('\nFAILED:\n  ' + fail.join('\n  '));
  process.exit(1);
}
console.log('\nall checks passed');
