/**
 * Thumb3: every word, figure and colour the thumbnail draws. Pure (no Remotion), so
 * scripts/thumb3_check.ts checks exactly what is rendered. Figures come from src/data/affordability.json.
 */
import data from '../data/affordability.json';

export const UNKNOWN = 'UNKNOWN';

/** One red accent (the loss only), white text, calm navy. */
export const COLORS = {bg: '#050E1D', panel: '#24344F', text: '#FFFFFF', red: '#FF7070', wage: '#566783', rim: '#7FA8FF'} as const;

// The 30% of the rent rule comes from the data's own method note.
const pctMatch = /(\d+)%/.exec(String(data.method.rule));
export const rulePct = pctMatch ? Number(pctMatch[1]) : null;
export const cityCount = data.metros.length;
export const citiesAffordable = data.metros.filter((m) => m.gap >= 0).length;

export const COPY = {
  headline: [`THE ${rulePct ?? UNKNOWN}%`, 'LIE'],
};
