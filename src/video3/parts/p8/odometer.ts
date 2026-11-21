/**
 * Odometer wheel offsets for MiamiHourly ($dd.cc). Pure functions, no React.
 * Work in cents: c = shown * 100, rescaled so the settled value is a whole number of cents (see centsOf).
 * Wheel j (0 = hundredths, 1 = tenths, 2 = ones, 3 = tens) shows digit floor(c / 10^j) % 10. Only the hundredths wheel rolls
 * freely (c mod 10). Every higher wheel sits exactly on its digit and moves to the next one only during the LAST cent of the
 * lower places (all lower wheels on 9, the cent about to carry), as a smoothstep. At a whole number of cents the carry term is 0,
 * so every offset is an integer.
 */
const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** Cents shown while counting: (shown / target) * round(target * 100); exactly round(target * 100) when shown === target. */
export const centsOf = (shown: number, target: number): number => (target === 0 ? 0 : (shown / target) * Math.round(target * 100));

/** Scroll offset (in digit heights, 0 to 10) of the wheel with place value 10^j cents. */
export const wheelPos = (c: number, j: number): number => {
  const cc = Math.max(0, c);
  if (j === 0) return cc % 10;
  const unit = Math.pow(10, j);
  const digit = Math.floor(cc / unit) % 10;
  const lower = cc % unit; // cents held by the lower wheels, 0 .. unit
  return digit + smooth(lower - (unit - 1));
};

/** [tens, ones, tenths, hundredths] offsets. */
export const odometerPositions = (shown: number, target: number): [number, number, number, number] => {
  const c = centsOf(shown, target);
  return [wheelPos(c, 3), wheelPos(c, 2), wheelPos(c, 1), wheelPos(c, 0)];
};
