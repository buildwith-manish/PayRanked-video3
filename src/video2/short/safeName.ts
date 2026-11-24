/**
 * The one way a Short may print a city name. The countdown has three cities that every Short must keep secret (they are the payoff of
 * the long video): ranks 1, 7 and 10. safeName() is shownName() that THROWS for those ranks, so a render stops instead of showing one.
 * Never call shownName() or read `.name` directly inside src/video2/short (scripts/shorts-secret-check.mjs also scans for the words).
 */
import {Metro, shownName} from '../layout';

export const SECRET_RANKS: readonly number[] = [1, 7, 10];

export const safeName = (m: Metro): string => {
  if (SECRET_RANKS.includes(m.rank)) throw new Error(`safeName: the metro at rank ${m.rank} is secret in the Shorts and must not be shown`);
  return shownName(m);
};
