/**
 * Thumb3: every word, figure and colour the thumbnail draws. Pure (no Remotion), so
 * scripts/thumb3_check.ts checks exactly what is rendered. Figures come from src/data/affordability.json.
 */
import data from '../data/affordability.json';

export const UNKNOWN = 'UNKNOWN';

/** One red accent (the loss only), white text, calm navy. */
export const COLORS = {bg: '#050E1D', panel: '#24344F', text: '#FFFFFF', red: '#FF7070', wage: '#566783', outline: '#DCE6F5'} as const;

const miami = data.metros.find((m) => m.name === 'Miami');
if (!miami) throw new Error('Thumb3: Miami is not in affordability.json');
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

export const gap = num(miami.gap);
export const wage = num(miami.medianWageAnnual);
export const needed = num(miami.neededSalary30pct);
export const cityCount = data.metros.length;
export const citiesAffordable = data.metros.filter((m) => m.gap >= 0).length;

const money = (v: number) => `${v < 0 ? '-' : ''}$${Math.abs(v).toLocaleString('en-US')}`;

export const COPY = {
  headline: [`${citiesAffordable}/${cityCount} CITIES`, 'AFFORDABLE'],
  figure: gap === null ? UNKNOWN : money(gap),
};
