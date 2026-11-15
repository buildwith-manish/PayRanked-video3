/**
 * On-screen source wording, one place. Every number the video shows gets a "Source: ..." line built from these.
 * They mirror `sources` and `creditLine` in src/data/metros.json (the full credits also go in the video description),
 * so if a dataset or year changes there, change it here too.
 *
 * Numbers we derive ourselves say so, and name their inputs: nothing is credited to a source that did not publish it.
 */
export const SRC = {
  /** BEA Regional Price Parities: price level (100 = U.S. average) and its rent, goods and other-services parts. */
  bea: 'BEA Regional Price Parities, 2024',
  /** Buying power of $50,000 = $50,000 x 100 / price level. BEA publishes the price level, not the buying power. */
  beaCalc: 'BEA price levels, 2024 · our calculation',
  /** Median gross rent per metro. */
  rent: 'Census ACS 2024 1-year · median gross rent',
  /** Median annual wage, all occupations. */
  wage: 'BLS OEWS May 2024 · median wage',
  /** Rent as a share of the typical wage: 12 x monthly rent / median wage, before taxes. */
  rentShare: 'Census ACS 2024 rent · BLS OEWS May 2024 median wage · our calculation',
  /** Median wage divided by the price level. */
  afterPrices: 'BLS OEWS May 2024 wages ÷ BEA price levels, 2024 · our calculation',
  /** Short chips used in the method and takeaway scenes. */
  chips: {bea: 'BEA prices 2024', rent: 'Census rent 2024', wage: 'BLS wages May 2024'},
} as const;
