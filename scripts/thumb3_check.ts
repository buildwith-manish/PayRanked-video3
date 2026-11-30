/** Pure check of the Thumb3 copy: word count, figures against the data, text contrast. Run: npx tsx scripts/thumb3_check.ts */
import data from '../src/data/affordability.json';
import {citiesAffordable, COLORS, COPY, gap, UNKNOWN} from '../src/thumb3/content';

const MAX_WORDS = 4;
const miami = data.metros.find((m) => m.name === 'Miami')!;
const allowed = new Set([Math.abs(miami.gap), citiesAffordable, data.metros.length]);
const channel = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const errors: string[] = [];
const text = [...COPY.headline, COPY.figure].join(' ');
const words = text.split(/\s+/).filter((t) => /[A-Za-z]/.test(t));
const figures = (text.match(/\d[\d,]*(\.\d+)?/g) ?? []).map((f) => Number(f.replace(/,/g, '')));
if (words.length > MAX_WORDS) errors.push(`${words.length} words, max ${MAX_WORDS}`);
if (text.includes(UNKNOWN)) errors.push('text contains UNKNOWN');
for (const f of figures) if (!allowed.has(f)) errors.push(`figure ${f} is not in the data`);
if (gap !== miami.gap) errors.push('gap differs from the data');
console.log(`"${text}" | words ${words.length}/${MAX_WORDS} | figures ${figures.join(', ')}`);
for (const [name, fg, min] of [['white text', COLORS.text, 7], ['red figure', COLORS.red, 7]] as const) {
  const ratio = contrast(fg, COLORS.bg);
  console.log(`contrast ${name} on ${COLORS.bg}: ${ratio.toFixed(2)}:1 (min ${min}:1)`);
  if (ratio < min) errors.push(`${name} contrast ${ratio.toFixed(2)} < ${min}`);
}
if (errors.length) { console.error(`thumb3 check FAILED\n${errors.join('\n')}`); process.exit(1); }
console.log('thumb3 check passed');
