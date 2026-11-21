/**
 * Node check for the RentEquation row: widths of every box and badge for all ten cities against the safe width.
 * Run: npx tsx scripts/check_v3_rent_equation.ts   (exit code 1 if any city overflows). Widths are estimates (see EQ.numEm / EQ.labelEm).
 */
import {metros} from '../src/video3/data';
import {EQ, rentEquationLayout} from '../src/video3/components/RentEquation';

let bad = 0;
for (const m of metros) {
  const L = rentEquationLayout({rentMonthly: m.rentMonthly, rentYearly: m.rentYearly, needed: m.neededPay});
  const widths = L.items.map((i) => i.width).join(' + ');
  const spare = L.available - L.total;
  const ok = L.fits && spare >= 0 && EQ.gap >= 12;
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${m.name.padEnd(16)} $${m.rentMonthly} -> ${L.items.map((i) => i.text).join(' ')}  | ${widths} + ${(L.items.length - 1) * EQ.gap} gaps = ${L.total} of ${L.available} (spare ${spare})`);
}
console.log(bad === 0 ? `all ${metros.length} cities fit; min gap ${EQ.gap}px` : `${bad} city(ies) overflow`);

// "the rule" formula rows (parts/p1/Rule.tsx): estimated width, also at the end of the 1.04 background push, against SAFE.
import {RULE_EQ, RULE_ROW1, RULE_ROW2, ruleRowWidth} from '../src/video3/parts/p1/Rule';
import {SAFE} from '../src/video3/system3';
let badRule = 0;
for (const [name, parts] of [['row 1', RULE_ROW1()], ['row 2', RULE_ROW2()]] as const) {
  const wd = ruleRowWidth(parts);
  const pushed = wd * (1 + RULE_EQ.push);
  const ok = pushed <= SAFE.right - SAFE.left;
  if (!ok) badRule++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} rule ${name}: ${wd}px, ${Math.round(pushed)}px at the end of the push, of ${SAFE.right - SAFE.left}`);
}
if (badRule || bad) process.exit(1);
