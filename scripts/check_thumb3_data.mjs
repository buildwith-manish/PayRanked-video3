// Data check for the Video 3 thumbnail: needed = rent x 40, gap = wage - needed, gap < 0 for all ten.
import {readFileSync} from 'node:fs';
const d = JSON.parse(readFileSync(new URL('../src/data/affordability.json', import.meta.url), 'utf8'));
const f = (v) => (v < 0 ? '-' : '') + '$' + Math.abs(v).toLocaleString('en-US');
const need = ['name', 'medianGrossRentMonthly', 'neededSalary30pct', 'medianWageAnnual', 'gap'];
let ok = d.metros.length === 10;
if (!ok) console.log(`FAIL: ${d.metros.length} metros, expected 10`);
console.log('metro | rent | needed | wage | gap');
for (const m of d.metros) {
  const miss = need.filter((k) => !(k in m));
  if (miss.length) { console.log(`FAIL ${m.name}: missing ${miss}`); ok = false; continue; }
  const n = m.medianGrossRentMonthly * 40, g = m.medianWageAnnual - n;
  const pass = n === m.neededSalary30pct && g === m.gap && g < 0;
  if (!pass) ok = false;
  console.log(`${m.name} | ${f(m.medianGrossRentMonthly)} | ${f(m.neededSalary30pct)} | ${f(m.medianWageAnnual)} | ${f(m.gap)} | ${pass ? 'ok' : 'FAIL'}`);
}
const mi = d.metros.find((m) => m.name === 'Miami');
console.log(`Miami gap used on thumbnail: ${f(mi.gap)} (field metros[Miami].gap)`);
console.log(ok ? 'DATA CHECK PASSED: all ten gaps negative' : 'DATA CHECK FAILED');
process.exit(ok ? 0 : 1);
