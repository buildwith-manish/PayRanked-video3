/**
 * Thumb3: every word, figure and colour the two thumbnail variants draw. Pure (no Remotion), so
 * scripts/thumb3_check.ts checks exactly what is rendered. Figures come from src/data/affordability.json.
 */
import data from '../data/affordability.json';

export type Thumb3Variant = 'strip' | 'gap';
export const VARIANTS: readonly Thumb3Variant[] = ['strip', 'gap'];
export const UNKNOWN = 'UNKNOWN';

/** Red is the only accent and marks the loss only. */
export const COLORS = {bg: '#050E1D', panel: '#24344F', text: '#FFFFFF', red: '#FF5C5C', base: '#33445F', wage: '#566783'} as const;

export const WORK_DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI'] as const;

const miami = data.metros.find((m) => m.name === 'Miami');
if (!miami) throw new Error('Thumb3: Miami is not in affordability.json');

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

// "rent share x a 40-hour week." : the length of the working week is stated in the data's method notes.
const weekMatch = /(\d+)-hour week/.exec(JSON.stringify(data.method));
const hoursPerWeek = weekMatch ? Number(weekMatch[1]) : null;
const rentHoursExact = num(miami.hoursPerWeekForRent);
/** The script's "21 hours": the data's figure rounded to whole hours. */
export const rentHours = rentHoursExact === null ? null : Math.round(rentHoursExact);
/** Red part of the Mon-Fri strip, in working days (hours / hours per day). */
export const rentDays = rentHours === null || hoursPerWeek === null ? null : rentHours / (hoursPerWeek / WORK_DAYS.length);

export const gap = num(miami.gap);
export const wage = num(miami.medianWageAnnual);
export const needed = num(miami.neededSalary30pct);
export const cityCount = data.metros.length;
export const citiesAffordable = data.metros.filter((m) => m.gap >= 0).length;

const money = (v: number) => `${v < 0 ? '-' : ''}$${Math.abs(v).toLocaleString('en-US')}`;
const lastDay = rentDays === null ? UNKNOWN : WORK_DAYS[Math.ceil(rentDays) - 1];

export const COPY = {
  strip: {headline: [`${WORK_DAYS[0]}-${lastDay}`, '= RENT'], figure: null as string | null},
  gap: {headline: [`${citiesAffordable} OF ${cityCount}`, 'CITIES'], figure: gap === null ? UNKNOWN : money(gap)},
};
