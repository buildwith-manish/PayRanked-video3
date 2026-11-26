/**
 * Frame-math check for Short 3 (no render): prints the voice cut and every beat, and fails if a beat falls in cut-away audio, a
 * caption word is out of order, the length is out of range, the "?" hold is too short, or a spoken fact is not what the data says
 * (Atlanta #2 on buying power, 4th worst on a paycheck, short by $21,350, Jun 5; Houston 1st, Atlanta 2nd, Chicago 6th in Video 2).
 *   npx esbuild src/video3shorts/s3Check.ts --bundle --platform=node --format=cjs --loader:.json=json --outfile=/tmp/s3check.js && node /tmp/s3check.js
 */
import affordability from '../data/affordability.json';
import {FREEZE, S3_BODY_FRAMES, S3_CUT as cut, S3_FRAMES, S3_VOICE_FRAMES, T} from './s3Timing';
import {S3_TOKENS} from './s3Tokens';

const fail: string[] = [];
const fmt = (n: number) => n.toFixed(2).padStart(6);
console.log('voice pieces (clip file seconds -> Short seconds)');
for (const p of cut.placed) console.log(`  ${p.clip}  ${fmt(p.from)} - ${fmt(p.to)}  ->  ${fmt(p.start)} - ${fmt(p.end)}  (${(p.to - p.from).toFixed(2)} s)`);
console.log(`voice ${cut.totalS.toFixed(2)} s = ${S3_VOICE_FRAMES} design frames; body ${S3_BODY_FRAMES}; Short ${S3_FRAMES} design frames = ${(S3_FRAMES / 30).toFixed(2)} s = ${S3_FRAMES * 2} render frames`);
if (S3_FRAMES * 2 !== 1914) fail.push('render frames are not 1914: update TOTAL in render-video3-short3.yml');
if (S3_FRAMES / 30 > 55) fail.push('over the 55 s hard max');
if (S3_FRAMES / 30 < 28 || S3_FRAMES / 30 > 32) fail.push('outside the 28 to 32 s target');
if (S3_VOICE_FRAMES > S3_BODY_FRAMES) fail.push('voice runs past the body');
console.log('\nbeats (design frame / s on the Short)');
for (const [k, v] of Object.entries(T)) console.log(`  ${k.padEnd(11)} ${v.toFixed(1).padStart(7)}  ${fmt(v / 30)} s`);
console.log(`  FREEZE      ${FREEZE.toFixed(1).padStart(7)}  ${fmt(FREEZE / 30)} s  (held ${((S3_BODY_FRAMES - FREEZE) / 30).toFixed(2)} s, then the end card)`);
if (S3_BODY_FRAMES - FREEZE < 27) fail.push('the frozen "?" is on screen for under 0.9 s');
if (T.number > 15) fail.push('first voice word is late');
const order = ['number', 'short', 'dollars', 'and', 'twist', 'inWord', 'two', 'onWord', 'fourth', 'worst', 'rent', 'freedom', 'june', 'let', 'ten', 'buys', 'houston', 'atlantaCame', 'chicago', 'six'] as const;
for (let i = 1; i < order.length; i++) if (T[order[i]] <= T[order[i - 1]]) fail.push(`beat ${order[i]} is not after ${order[i - 1]}`);
console.log(`\ncaption tokens: ${S3_TOKENS.length}; first ${S3_TOKENS.slice(0, 6).map((t) => `${t.text}@${fmt(t.at / 30).trim()}`).join('  ')}; last ${S3_TOKENS.slice(-3).map((t) => `${t.text}@${fmt(t.at / 30).trim()}`).join('  ')}`);
for (let i = 1; i < S3_TOKENS.length; i++) if (S3_TOKENS[i].at < S3_TOKENS[i - 1].at) fail.push(`caption order at ${S3_TOKENS[i].text}`);
if (S3_TOKENS[S3_TOKENS.length - 1].at > S3_VOICE_FRAMES) fail.push('last caption word after the voice');

console.log('\nfigures (affordability.json) against what is shown and said');
type M = {name: string; buyingPowerRank: number; medianGrossRentMonthly: number; neededSalary30pct: number; medianWageAnnual: number; gap: number; rentFreedomDate: string; gapRankWorstFirst: number};
const ms = (affordability as unknown as {metros: M[]}).metros;
const by = (n: string) => ms.find((m) => m.name === n) as M;
const expect = (what: string, ok: boolean) => { console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) fail.push(what); };
const a = by('Atlanta');
expect('Atlanta rent $1,813, needed $72,520, wage $51,170, gap -$21,350', a.medianGrossRentMonthly === 1813 && a.neededSalary30pct === 72520 && a.medianWageAnnual === 51170 && a.gap === -21350);
expect('rent x 40 = needed', a.medianGrossRentMonthly * 40 === a.neededSalary30pct);
expect('rent freedom day Jun 5', a.rentFreedomDate === 'Jun 5');
expect('Video 2 rank #2, fourth worst on a paycheck', a.buyingPowerRank === 2 && a.gapRankWorstFirst === 4);
expect('Houston 1st and Chicago 6th in Video 2', by('Houston').buyingPowerRank === 1 && by('Chicago').buyingPowerRank === 6);
expect('ten cities', ms.length === 10);
if (fail.length) {
  console.error('\nFAILED:\n  ' + fail.join('\n  '));
  process.exit(1);
}
console.log('\nall checks passed');
