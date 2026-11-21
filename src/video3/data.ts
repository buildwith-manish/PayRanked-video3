/**
 * Video 3 ("rent vs paycheck"): the single source of truth for every number and date.
 * Scenes must import from here and never type a figure. Nothing in this file is hand-typed:
 * every value is computed from the raw JSON in src/data.
 *
 *   rent, renter income, 1-bedroom rent, rent burden : Census ACS 2025 1-year  (src/data/acs_extras_2025.json)
 *   wage (annual, hourly)                            : BLS OEWS May 2025       (src/data/bls_oews_wages.json)
 *   Video 2 buying-power rank                        : src/data/metros.json    (field `rank`)
 *
 * Sign convention: `gap` and the other "gap" fields are negative when short (same as src/data/affordability.json).
 * `shortBy` is the same number as a positive amount, for display ("$37,400 short").
 * Values are stored unrounded; round when you display (see round0 / round1).
 */
import acs from '../data/acs_extras_2025.json';
import bls from '../data/bls_oews_wages.json';
import video2 from '../data/metros.json';

// ---------- constants of the method (spoken in the script) ----------
export const RENT_SHARE_RULE = 0.3;        // "affordable" = rent under 30% of gross pay
export const NEEDED_PAY_MULTIPLE = 40;     // monthly rent x 40 = yearly pay needed (12 / 0.30)
export const DAYS_IN_YEAR = 365;           // non-leap calendar
export const WEEK_HOURS = 40;
export const PAID_HOURS_PER_YEAR = 2080;   // 40 x 52

export const round0 = (n: number) => Math.round(n);
export const round1 = (n: number) => Math.round(n * 10) / 10;

// ---------- calendar ----------
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
/** Day of the year (1..365) to a label such as "May 10". */
export const dayOfYearLabel = (day: number): string => {
  let d = day;
  for (let i = 0; i < 12; i++) {
    if (d <= DAYS_IN_MONTH[i]) return `${MONTHS[i]} ${d}`;
    d -= DAYS_IN_MONTH[i];
  }
  throw new Error(`day of year out of range: ${day}`);
};

// ---------- types ----------
export type MetroName =
  | 'Houston' | 'Atlanta' | 'Philadelphia' | 'Dallas' | 'Phoenix'
  | 'Chicago' | 'Washington' | 'New York' | 'Los Angeles' | 'Miami';

export interface Metro {
  name: MetroName;
  lat: number;                     // city-centre latitude (degrees north), for the hex map
  lon: number;                     // city-centre longitude (degrees east, negative = west)
  // inputs
  rentMonthly: number;
  wageYearly: number;
  // derived (core)
  rentYearly: number;
  neededPay: number;               // rentMonthly x 40
  gap: number;                     // wageYearly - neededPay (negative = short)
  shortBy: number;                 // -gap
  monthlyGap: number;              // rent above what 30% of the wage pays for, per month (positive = over)
  coveragePct: number;             // wageYearly / neededPay x 100
  rentShareOfPay: number;          // rentYearly / wageYearly x 100
  freedomDay: number;              // day of the year (1..365) when pay earned so far equals yearly rent
  freedomLabel: string;            // e.g. "May 10"
  hoursOfFortyHourWeek: number;    // rentShareOfPay x 40 hours
  hourlyNeeded: number;            // neededPay / 2080
  hourlyActual: number;            // BLS median hourly wage
  rentMustFallPct: number;         // (1 - wage / needed) x 100
  payMustRisePct: number;          // (needed / wage - 1) x 100
  // fairness views
  renterHouseholdIncome: number;
  renterHouseholdGap: number;      // renterHouseholdIncome - neededPay
  rentShareOfRenterHouseholdIncome: number; // rentYearly / renterHouseholdIncome x 100
  oneBedRent: number;
  oneBedNeeded: number;            // oneBedRent x 40
  oneBedGap: number;               // wageYearly - oneBedNeeded
  splitRentSurplus: number;        // wageYearly - neededPay / 2 (positive = clears the line)
  shareRentersOver30: number;      // % of renters paying 30%+ of income on rent
  shareRentersOver50: number;      // % of renters paying 50%+ of income on rent
  // ranking
  videoTwoBuyingPowerRank: number; // 1 = best, from Video 2
  priceLevel: number;              // BEA all-items regional price level from Video 2's metros.json (US average = 100)
  newRankByGap: number;            // 1 = smallest gap (best on a paycheck), 10 = biggest
  rankChange: number;              // videoTwoBuyingPowerRank - newRankByGap (positive = climbs)
  countdownNumber: number;         // the number the video calls it: 10 (smallest gap) .. 1 (biggest gap)
}

/** City-centre coordinates (principal city hall / downtown), used only to place each metro on the hex map. */
export const METRO_COORDS: Record<MetroName, {lat: number; lon: number}> = {
  'Houston': {lat: 29.7604, lon: -95.3698},
  'Atlanta': {lat: 33.749, lon: -84.388},
  'Philadelphia': {lat: 39.9526, lon: -75.1652},
  'Dallas': {lat: 32.7767, lon: -96.797},
  'Phoenix': {lat: 33.4484, lon: -112.074},
  'Chicago': {lat: 41.8781, lon: -87.6298},
  'Washington': {lat: 38.9072, lon: -77.0369},
  'New York': {lat: 40.7128, lon: -74.006},
  'Los Angeles': {lat: 34.0522, lon: -118.2437},
  'Miami': {lat: 25.7617, lon: -80.1918},
};

type AcsRow = (typeof acs.metros)[number];
const wageOf = (name: string) => (bls.metros as Record<string, { median_annual_2025: number | null; median_hourly_2025_x100: number | null }>)[name];

const base = acs.metros.map((a: AcsRow) => {
  const w = wageOf(a.name);
  if (w?.median_annual_2025 == null || w?.median_hourly_2025_x100 == null) throw new Error(`missing 2025 wage for ${a.name}`);
  const v2 = video2.metros.find((m) => m.name === a.name);
  if (!v2) throw new Error(`missing Video 2 row for ${a.name}`);
  const rentMonthly = a.medianGrossRent;
  const wageYearly = w.median_annual_2025;
  const rentYearly = rentMonthly * 12;
  const neededPay = rentMonthly * NEEDED_PAY_MULTIPLE;
  const gap = wageYearly - neededPay;
  const freedomDay = Math.ceil((rentYearly / wageYearly) * DAYS_IN_YEAR);
  return {
    name: a.name as MetroName,
    lat: METRO_COORDS[a.name as MetroName].lat,
    lon: METRO_COORDS[a.name as MetroName].lon,
    rentMonthly,
    wageYearly,
    rentYearly,
    neededPay,
    gap,
    shortBy: -gap,
    monthlyGap: rentMonthly - (wageYearly * RENT_SHARE_RULE) / 12,
    coveragePct: (wageYearly / neededPay) * 100,
    rentShareOfPay: (rentYearly / wageYearly) * 100,
    freedomDay,
    freedomLabel: dayOfYearLabel(freedomDay),
    hoursOfFortyHourWeek: (rentYearly / wageYearly) * WEEK_HOURS,
    hourlyNeeded: neededPay / PAID_HOURS_PER_YEAR,
    hourlyActual: w.median_hourly_2025_x100 / 100,
    rentMustFallPct: (1 - wageYearly / neededPay) * 100,
    payMustRisePct: (neededPay / wageYearly - 1) * 100,
    renterHouseholdIncome: a.renterMedianHouseholdIncome,
    renterHouseholdGap: a.renterMedianHouseholdIncome - neededPay,
    rentShareOfRenterHouseholdIncome: (rentYearly / a.renterMedianHouseholdIncome) * 100,
    oneBedRent: a.medianRent1Bedroom,
    oneBedNeeded: a.medianRent1Bedroom * NEEDED_PAY_MULTIPLE,
    oneBedGap: wageYearly - a.medianRent1Bedroom * NEEDED_PAY_MULTIPLE,
    splitRentSurplus: wageYearly - neededPay / 2,
    shareRentersOver30: a.pctRentersPaying30PlusPct,
    shareRentersOver50: a.pctRentersPaying50PlusPct,
    videoTwoBuyingPowerRank: v2.rank,
    priceLevel: v2.bea.allItems,
  };
});

// rank by gap: 1 = smallest shortfall
const byShortfall = [...base].sort((p, q) => p.shortBy - q.shortBy);
export const metros: readonly Metro[] = base.map((m) => {
  const newRankByGap = byShortfall.findIndex((x) => x.name === m.name) + 1;
  return {
    ...m,
    newRankByGap,
    rankChange: m.videoTwoBuyingPowerRank - newRankByGap,
    countdownNumber: base.length + 1 - newRankByGap,
  };
});

export const byName = Object.fromEntries(metros.map((m) => [m.name, m])) as Record<MetroName, Metro>;

/** The ten metros in the order the video presents them: number 10 (smallest gap) first, number 1 (biggest gap) last. */
export const countdown: readonly Metro[] = [...metros].sort((p, q) => q.countdownNumber - p.countdownNumber);

// ---------- pair comparisons the script talks about ----------
const C = byName['Chicago'], P = byName['Philadelphia'], H = byName['Houston'], D = byName['Dallas'];
/** "Philadelphia is almost a twin of Chicago" (clip v3_08). Positive numbers, as spoken. */
export const philadelphiaVsChicago = {
  wageLower: C.wageYearly - P.wageYearly,
  rentHigher: P.rentMonthly - C.rentMonthly,
  gapLarger: P.shortBy - C.shortBy,
  freedomDaysLater: P.freedomDay - C.freedomDay,
};
/** "Look at its Texas neighbour" (clip v3_19). */
export const dallasVsHouston = {
  wageHigher: D.wageYearly - H.wageYearly,
  neededPayHigher: D.neededPay - H.neededPay,
};

// ---------- facts about the whole set (every statement is computed, none typed) ----------
const five = (a: readonly Metro[]) => a;
const firstFive = five(countdown.slice(0, 5)); // numbers 10..6
const lastFive = five(countdown.slice(5));     // numbers 5..1
export const facts = {
  cityCount: metros.length,
  citiesThatAffordOnOnePaycheck: metros.filter((m) => m.gap >= 0).length,
  citiesWhereSplitRentClears: metros.filter((m) => m.splitRentSurplus > 0).length,
  citiesWhereRenterHouseholdStillShort: metros.filter((m) => m.renterHouseholdGap < 0).length,
  citiesWhereOneBedStillShort: metros.filter((m) => m.oneBedGap < 0).length,
  citiesWithMoreThanHalfRentersOver30: metros.filter((m) => m.shareRentersOver30 > 50).length,
  halfwayFirstFiveMaxShort: Math.max(...firstFive.map((m) => m.shortBy)),
  halfwayLastFiveMinShort: Math.min(...lastFive.map((m) => m.shortBy)),
  smallestGapCity: countdown[0].name,
  biggestGapCity: countdown[countdown.length - 1].name,
  lowestRentCity: [...metros].sort((a, b) => a.rentMonthly - b.rentMonthly)[0].name,
  highestRentCities: [...metros].sort((a, b) => b.rentMonthly - a.rentMonthly).slice(0, 3).map((m) => m.name),
  highestWageCity: [...metros].sort((a, b) => b.wageYearly - a.wageYearly)[0].name,
  lowestWageCity: [...metros].sort((a, b) => a.wageYearly - b.wageYearly)[0].name,
  secondLowestWageCity: [...metros].sort((a, b) => a.wageYearly - b.wageYearly)[1].name,
  highestNeededPayCity: [...metros].sort((a, b) => b.neededPay - a.neededPay)[0].name,
  biggestRankClimb: [...metros].sort((a, b) => b.rankChange - a.rankChange)[0].name,
  biggestRankFall: [...metros].sort((a, b) => a.rankChange - b.rankChange)[0].name,
  unchangedRankCities: metros.filter((m) => m.rankChange === 0).map((m) => m.name),
};
