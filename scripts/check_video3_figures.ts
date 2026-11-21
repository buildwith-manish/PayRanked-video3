/**
 * Checks every spoken figure in public/voiceover/lines.csv against src/video3/data.ts.
 * Run:  npx tsx scripts/check_video3_figures.ts
 * Exit: 0 all matched; 1 mismatch (figure matches only another city's field, or a field of this city that
 *       is the wrong unit); 2 unmatched (figure cannot be tied to any data field) - STOP and ask.
 * It never edits the script text or the data.
 */
import fs from 'node:fs';
import path from 'node:path';
import * as D from '../src/video3/data';

const { metros, byName, round0, round1 } = D;
type M = D.Metro;

// ---------- CSV ----------
function parseCsv(s: string): Record<string, string>[] {
  const rows: string[][] = []; let row: string[] = [], f = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
    else if (c !== '\r') f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [h, ...r] = rows;
  return r.filter((x) => x.length > 1).map((x) => Object.fromEntries(h.map((k, i) => [k, x[i]])));
}

// ---------- number words ----------
const ONES: Record<string, number> = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const ORD: Record<string, number> = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12, thirteenth: 13, fourteenth: 14, fifteenth: 15, sixteenth: 16, seventeenth: 17, eighteenth: 18, nineteenth: 19, twentieth: 20, thirtieth: 30 };
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const isNumWord = (w: string) => w in ONES || w in TENS || w === 'hundred' || w === 'thousand' || w in ORD || w === 'point';

type Kind = 'money' | 'percent' | 'date' | 'hours' | 'days' | 'countdown' | 'ordinal' | 'count' | 'multiple' | 'rule';
interface Fig { clip: string; raw: string; value: number; kind: Kind; ordinalWord: boolean; dateLabel?: string; context: string; approx: boolean; }

function extract(clip: string, text: string): Fig[] {
  const toks = text.toLowerCase().replace(/[’']/g, "'").replace(/-/g, ' ').match(/[a-z']+|[.,;:!?]/g) ?? [];
  const out: Fig[] = [];
  const words = toks;
  for (let i = 0; i < words.length; i++) {
    if (!isNumWord(words[i])) continue;
    // read a run of number words
    let j = i, total = 0, cur = 0, ordinal = false, decimal = '', afterPoint = false;
    const raw: string[] = [];
    while (j < words.length && isNumWord(words[j])) {
      const w = words[j];
      if (w === 'point') { afterPoint = true; }
      else if (afterPoint) { if (w in ONES && ONES[w] < 10) decimal += ONES[w]; else break; }
      else if (w in ONES) cur += ONES[w];
      else if (w in TENS) cur += TENS[w];
      else if (w === 'hundred') cur = (cur || 1) * 100;
      else if (w === 'thousand') { total += (cur || 1) * 1000; cur = 0; }
      else if (w in ORD) { cur += ORD[w]; ordinal = true; }
      raw.push(w); j++;
      if (ordinal) break;
    }
    if (raw.length === 1 && raw[0] === 'point' ) { /* ".3" with nothing after */ }
    let value = total + cur + (decimal ? Number('0.' + decimal) : 0);
    const next = words[j], next2 = words[j + 1], prev = words[i - 1], prev2 = words[i - 2];
    // "twenty three dollars and thirty nine cents"
    let kind: Kind = 'count'; let dateLabel: string | undefined;
    let end = j;
    if (next === 'dollars' || next === 'dollar') {
      kind = 'money'; end = j + 1;
      if (words[j + 1] === 'and' && isNumWord(words[j + 2])) {
        let k = j + 2, c = 0;
        while (k < words.length && isNumWord(words[k])) { c += words[k] in ONES ? ONES[words[k]] : TENS[words[k]] ?? 0; k++; }
        if (words[k] === 'cents') { value += c / 100; end = k + 1; }
      }
    } else if (next === 'percent') { kind = 'percent'; end = j + 1; }
    else if (ordinal && MONTHS.includes(prev)) { kind = 'date'; dateLabel = `${MON3[MONTHS.indexOf(prev)]} ${value}`; }
    else if (ordinal && next === 'of' && MONTHS.includes(next2)) { kind = 'date'; dateLabel = `${MON3[MONTHS.indexOf(next2)]} ${value}`; end = j + 2; }
    else if (ordinal && (next === 'worst' )) kind = 'countdown';
    else if (ordinal) kind = 'ordinal';
    else if (prev === 'number') kind = 'countdown';
    else if (next === 'hours') kind = 'hours';
    else if (next === 'days' || (next === 'full' && next2 === 'working')) kind = 'days';
    else if (prev === 'times') kind = 'multiple';
    else if (raw.length === 1 && raw[0] === 'point' ) kind = 'count';
    else if (value > 0 && value < 1) kind = 'rule';
    else if (next === 'hour' ) kind = 'hours';
    const approx = prev === 'about' || prev2 === 'about';
    out.push({ clip, raw: raw.join(' ') + (kind === 'date' ? ` (${dateLabel})` : ''), value, kind, ordinalWord: ordinal, dateLabel, context: words.slice(Math.max(0, i - 4), Math.min(words.length, end + 3)).join(' '), approx });
    i = end - 1 > i ? end - 1 : j - 1;
  }
  return out;
}

// ---------- candidate data fields per figure ----------
interface Cand { field: string; ok: (v: number, fig: Fig) => boolean; city?: string }
const eq0 = (a: number, b: number) => round0(a) === round0(b);
const eqCents = (a: number, b: number) => Math.round(a * 100) === Math.round(b * 100);
const pctOk = (spoken: number, actual: number) => spoken === round0(actual) || spoken === round1(actual);

function metroCands(m: M): { field: string; kind: Kind; test: (v: number) => boolean }[] {
  const money: [string, number][] = [['rentMonthly', m.rentMonthly], ['wageYearly', m.wageYearly], ['rentYearly', m.rentYearly], ['neededPay', m.neededPay], ['shortBy (-gap)', m.shortBy], ['monthlyGap', m.monthlyGap], ['renterHouseholdIncome', m.renterHouseholdIncome], ['-renterHouseholdGap', -m.renterHouseholdGap], ['oneBedRent', m.oneBedRent], ['oneBedNeeded', m.oneBedNeeded], ['-oneBedGap', -m.oneBedGap], ['splitRentSurplus', m.splitRentSurplus]];
  const list = money.map(([field, val]) => ({ field, kind: 'money' as Kind, test: (v: number) => eq0(v, val) }));
  list.push({ field: 'hourlyNeeded', kind: 'money', test: (v) => eq0(v, m.hourlyNeeded) });
  list.push({ field: 'hourlyActual', kind: 'money', test: (v) => eqCents(v, m.hourlyActual) });
  const pct: [string, number][] = [['coveragePct', m.coveragePct], ['rentShareOfPay', m.rentShareOfPay], ['rentMustFallPct', m.rentMustFallPct], ['payMustRisePct', m.payMustRisePct], ['shareRentersOver30', m.shareRentersOver30], ['shareRentersOver50', m.shareRentersOver50], ['rentShareOfRenterHouseholdIncome', m.rentShareOfRenterHouseholdIncome]];
  for (const [field, val] of pct) list.push({ field, kind: 'percent', test: (v) => pctOk(v, val) });
  list.push({ field: 'hoursOfFortyHourWeek', kind: 'hours', test: (v) => eq0(v, m.hoursOfFortyHourWeek) });
  list.push({ field: 'freedomLabel', kind: 'date', test: () => false });
  for (const [field, val] of [['videoTwoBuyingPowerRank', m.videoTwoBuyingPowerRank], ['newRankByGap', m.newRankByGap], ['countdownNumber', m.countdownNumber], ['|rankChange|', Math.abs(m.rankChange)]] as [string, number][]) {
    // rank fields only count when the sentence is talking about ranks (see RANK_CTX in the run loop)
    list.push({ field: 'RANK:' + field, kind: 'ordinal', test: (v) => v === val });
    list.push({ field: 'RANK:' + field, kind: 'countdown', test: (v) => v === val });
    list.push({ field: 'RANK:' + field, kind: 'count', test: (v) => v === val });
  }
  return list;
}

/** Whole-set / pair figures (computed in data.ts). */
const globalCands: { field: string; kind: Kind; test: (v: number, f: Fig) => boolean }[] = [
  { field: 'philadelphiaVsChicago.wageLower', kind: 'money', test: (v) => v === D.philadelphiaVsChicago.wageLower },
  { field: 'philadelphiaVsChicago.rentHigher', kind: 'money', test: (v) => v === D.philadelphiaVsChicago.rentHigher },
  { field: 'philadelphiaVsChicago.gapLarger', kind: 'money', test: (v) => v === D.philadelphiaVsChicago.gapLarger },
  { field: 'philadelphiaVsChicago.freedomDaysLater', kind: 'days', test: (v) => v === D.philadelphiaVsChicago.freedomDaysLater },
  { field: 'dallasVsHouston.wageHigher', kind: 'money', test: (v) => v === D.dallasVsHouston.wageHigher },
  { field: 'dallasVsHouston.neededPayHigher', kind: 'money', test: (v) => v === D.dallasVsHouston.neededPayHigher },
  { field: 'facts.halfwayFirstFiveMaxShort', kind: 'money', test: (v) => v === D.facts.halfwayFirstFiveMaxShort },
  { field: 'CITYCOUNT:facts.cityCount', kind: 'count', test: (v) => v === D.facts.cityCount },
  { field: 'CITYCOUNT:facts.citiesWithMoreThanHalfRentersOver30', kind: 'count', test: (v) => v === D.facts.citiesWithMoreThanHalfRentersOver30 },
  { field: 'DAYS_IN_YEAR', kind: 'count', test: (v) => v === D.DAYS_IN_YEAR },
  { field: 'DAYS_IN_YEAR', kind: 'multiple', test: (v) => v === D.DAYS_IN_YEAR },
  { field: 'NEEDED_PAY_MULTIPLE', kind: 'multiple', test: (v) => v === D.NEEDED_PAY_MULTIPLE },
  { field: 'NEEDED_PAY_MULTIPLE', kind: 'count', test: (v) => v === D.NEEDED_PAY_MULTIPLE },
  { field: 'WEEK_HOURS', kind: 'count', test: (v) => v === D.WEEK_HOURS },
  { field: 'WEEK_HOURS', kind: 'hours', test: (v) => v === D.WEEK_HOURS },
  { field: 'RENT_SHARE_RULE x100', kind: 'percent', test: (v) => v === D.RENT_SHARE_RULE * 100 },
  { field: 'RENT_SHARE_RULE', kind: 'rule', test: (v) => Math.abs(v - D.RENT_SHARE_RULE) < 1e-9 },
  // threshold statements ("more than eighteen thousand dollars short" for all of the last five)
  { field: 'facts.halfwayLastFiveMinShort (> spoken)', kind: 'money', test: (v) => v < D.facts.halfwayLastFiveMinShort && v >= D.facts.halfwayLastFiveMinShort - 5000 },
];

// ---------- run ----------
const csvPath = path.resolve(__dirname, '../public/voiceover/lines.csv');
const lines = parseCsv(fs.readFileSync(csvPath, 'utf8'));
const cityNames = metros.map((m) => m.name);
const RANK_CTX = /\b(number|ranked|came|climbs|falls|slips|worst|only|rank)\b/;
const CITY_CTX = /\b(cities|of the|of all|city)\b/;
const rows: { clip: string; spoken: string; kind: string; status: string; matched: string; ctx: string }[] = [];
let mismatch = 0, unmatched = 0;

for (const ln of lines) {
  const named = cityNames.filter((n) => ln.text.includes(n));
  const allowed = named.length ? named : cityNames; // clips naming no city may refer to any
  for (const fig of extract(ln.id, ln.text)) {
    const spokenStr = fig.kind === 'date' ? fig.dateLabel! : fig.kind === 'money' ? `$${fig.value}` : fig.kind === 'percent' ? `${fig.value}%` : String(fig.value);
    let matched: string[] = [], other: string[] = [];
    if (fig.kind === 'date') {
      for (const n of allowed) if (byName[n as D.MetroName].freedomLabel === fig.dateLabel) matched.push(`${n}.freedomLabel`);
      for (const m of metros) if (!allowed.includes(m.name) && m.freedomLabel === fig.dateLabel) other.push(`${m.name}.freedomLabel`);
    } else {
      for (const m of metros) {
        for (const c of metroCands(m)) {
          if (c.kind !== fig.kind || !c.test(fig.value)) continue;
          if (c.field.startsWith('RANK:') && !RANK_CTX.test(fig.context)) continue;
          (allowed.includes(m.name) ? matched : other).push(`${m.name}.${c.field}`);
        }
      }
      for (const g of globalCands) {
        if (g.kind !== fig.kind || !g.test(fig.value, fig)) continue;
        if (g.field.startsWith('CITYCOUNT:') && !CITY_CTX.test(fig.context)) continue;
        matched.push(g.field);
      }
      // explicit superlative claims
      if (fig.kind === 'ordinal' && fig.value === 2 && /lowest/.test(fig.context) && allowed.includes(D.facts.secondLowestWageCity)) matched.push('facts.secondLowestWageCity');
      if (fig.kind === 'ordinal' && fig.value === 3 && /highest rent/.test(fig.context) && allowed.includes(D.facts.highestRentCities[2])) matched.push('facts.highestRentCities[2]');
    }
    let status = 'OK';
    if (!matched.length && other.length) { status = 'MISMATCH'; mismatch++; }
    else if (!matched.length) { status = 'UNMATCHED'; unmatched++; }
    rows.push({ clip: fig.clip, spoken: spokenStr, kind: fig.kind, status, matched: (matched.length ? matched : other).map((x) => x.replace(/^(RANK|CITYCOUNT):/, '')).slice(0, 3).join(', ') + (matched.length > 3 ? ` (+${matched.length - 3})` : ''), ctx: fig.context });
  }
}

const pad = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s.padEnd(n));
console.log(pad('clip', 6), pad('spoken', 11), pad('kind', 9), pad('status', 10), pad('matched data field(s)', 52), 'context');
for (const r of rows) console.log(pad(r.clip, 6), pad(r.spoken, 11), pad(r.kind, 9), pad(r.status, 10), pad(r.matched, 52), r.ctx);
console.log(`\n${rows.length} figures | OK ${rows.length - mismatch - unmatched} | MISMATCH ${mismatch} | UNMATCHED ${unmatched}`);
if (unmatched) { console.log('\nUNMATCHED figures (no data field found, stop and ask):'); rows.filter((r) => r.status === 'UNMATCHED').forEach((r) => console.log(`  ${r.clip}: ${r.spoken} [${r.kind}]  "${r.ctx}"`)); }
if (mismatch) { console.log('\nMISMATCHES (value belongs to a different city than the clip names):'); rows.filter((r) => r.status === 'MISMATCH').forEach((r) => console.log(`  ${r.clip}: ${r.spoken} [${r.kind}] -> ${r.matched}  "${r.ctx}"`)); }
process.exit(unmatched ? 2 : mismatch ? 1 : 0);
