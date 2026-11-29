/** Pure check of the Thumb3 copy: word count, figures against the data, text contrast. Run: npx tsx scripts/thumb3_check.ts */
import data from '../src/data/affordability.json';
import {citiesAffordable, COLORS, COPY, gap, rentDays, rentHours, UNKNOWN, VARIANTS} from '../src/thumb3/content';

const MAX_WORDS = 3;
const miami = data.metros.find((m) => m.name === 'Miami')!;
// Figures a thumbnail may show, each taken straight from the data.
const allowed = new Set([Math.abs(miami.gap), data.metros.filter((m) => m.gap >= 0).length, data.metros.length]);

const channel = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const errors: string[] = [];
for (const v of VARIANTS) {
  const {headline, figure} = COPY[v];
  const text = [...headline, figure ?? ''].join(' ').trim();
  // A word is a token containing a letter; figures and "=" are not words.
  const words = text.split(/\s+/).filter((t) => /[A-Za-z]/.test(t));
  const figures = (text.match(/\d[\d,]*(\.\d+)?/g) ?? []).map((f) => Number(f.replace(/,/g, '')));
  if (words.length > MAX_WORDS) errors.push(`${v}: ${words.length} words (${words.join(' ')}), max ${MAX_WORDS}`);
  if (text.includes(UNKNOWN)) errors.push(`${v}: text contains UNKNOWN`);
  for (const f of figures) if (!allowed.has(f)) errors.push(`${v}: figure ${f} is not in the data`);
  console.log(`${v}: "${text}" | words ${words.length}/${MAX_WORDS} | figures ${figures.join(', ') || 'none'}`);
}
if (rentHours === null || rentDays === null) errors.push('strip: rent hours or working week UNKNOWN');
if (gap !== miami.gap || citiesAffordable !== data.metros.filter((m) => m.gap >= 0).length) errors.push('gap: copy values differ from the data');
console.log(`strip red length: ${rentHours} h (data ${miami.hoursPerWeekForRent}) = ${rentDays} working days`);
// White text needs 7:1; the red loss figure is large bold text and needs 4.5:1.
for (const [name, fg, min] of [['white text', COLORS.text, 7], ['red figure', COLORS.red, 4.5]] as const) {
  const ratio = contrast(fg, COLORS.bg);
  console.log(`contrast ${name} on background: ${ratio.toFixed(2)}:1 (min ${min}:1)`);
  if (ratio < min) errors.push(`${name} contrast ${ratio.toFixed(2)} < ${min}`);
}
if (errors.length) {
  console.error(`thumb3 check FAILED\n${errors.join('\n')}`);
  process.exit(1);
}
console.log('thumb3 check passed');
