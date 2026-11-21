/**
 * Beat times (design frames, local to each scene) for every Video 2 scene, cued to the spoken words.
 * The scenes (scenes.tsx) place their visuals on these and the sound plan (sfx2.ts) places its sounds on the SAME numbers,
 * so picture and sound cannot drift apart. Change a cue here and both follow.
 */
import {cityPrefix, cue, group} from './layout';

export const coldBeats = () => {
  const g = group('s01_');
  const rel = g.rel;
  return {
    g,
    tOther: cue(g, 'other', rel[1] + 6, {from: 1}),
    tOnly: cue(g, 'only', rel[1] + 80, {from: 1}),
    tFirst: cue(g, 'fifty', rel[1] + 20, {from: 1}),
    tGap: cue(g, ['gap', 'six'], rel[2], {from: 2}),
    tWinner: cue(g, 'winner', rel[3] + 30, {from: 3}),
    tStops: cue(g, 'stops', rel[3] + 60, {from: 3}),
    tTitle: rel[4] + 4,
  };
};

export const methodBeats = () => {
  const g = group('s02_');
  const rel = g.rel;
  const tDial = cue(g, ['hundred', 'average'], rel[0] + 60);
  const tAbove = cue(g, 'above', rel[1] + 30, {from: 1});
  // the calculation (MethodFormula.tsx), step by step on the words of shot 1: "multiply your SALARY by ONE HUNDRED, DIVIDE by that
  // NUMBER, and you GET what your pay is really WORTH at average American prices"
  const tSal = cue(g, 'salary', rel[1] + 170, {from: 1});
  const tMul = tSal + 26;                                   // "by one hundred" (~0.9 s after "salary")
  const tDiv = cue(g, 'divide', tMul + 24, {from: 1});
  const tFly = tDiv + 6, tLand = tFly + 22;                  // the 114.2 chip leaves the dial and docks as "that number" is said
  const tCount = tLand + 12, tDone = tCount + 40;            // the answer counts down while "you get what your pay is really worth"
  const tWorth = cue(g, 'worth', tDone, {from: 1});
  const tEq = tSal - 4;                                      // start of the calculation (sound plan)
  const tRent = cue(g, 'rent', rel[2] + 6, {from: 2});
  const tGoods = cue(g, 'goods', tRent + 8, {from: 2});
  const tServ = cue(g, 'services', tGoods + 8, {from: 2});
  // the map moment: ten metro pins light up west to east as the voice says "these are metro areas", before the countdown
  const tMap = cue(g, ['metro'], rel[2] + 240, {from: 2}) - 10;
  const tMapOut = rel[3] + 55;
  return {g, tDial, tAbove, tEq, tSal, tMul, tDiv, tFly, tLand, tCount, tDone, tWorth, tRent, tGoods, tServ, tSources: rel[3] + 10, tMap, tMapOut};
};

/** Frames (30 fps design clock) the map camera takes to fly from the previous city to this one, from the start of each CityScene. */
export const MAP_FLY = 30;

export const cityBeats = (rank: number) => {
  const g = group(cityPrefix(rank));
  const n = g.list.length;
  const rel = g.rel;
  const tPower = n >= 5 ? g.speech[1] : cue(g, 'buys', rel[0] + 60);
  const tDial = cue(g, ['price', 'prices'], n >= 5 ? rel[1] + 60 : rel[1], {from: 1});
  const tRentBar = cue(g, 'rent', tDial + 12, {from: 1});
  const tGoodsBar = cue(g, 'goods', tRentBar + 10, {from: 1});
  const tServBar = cue(g, ['services', 'service'], tGoodsBar + 10, {from: 1});
  const tRent = cue(g, 'median', rel[n >= 5 ? 3 : 1] + 120, {from: 1});
  const tNext = cue(g, ['next', 'half'], rel[n - 1], {from: n - 1});
  const tWin = rank === 1 ? cue(g, 'wins', rel[4], {from: 4}) : -1;
  const tRemember = rank === 7 ? cue(g, 'remember', rel[3] + 40, {from: 3}) : -1;
  // the city's pin drops on the map when the persistent map camera (MapCamera in MetroMap.tsx) arrives from the previous city;
  // the pop in sfx2.ts follows this same number
  const tPin = MAP_FLY;
  // the city's closing "so what" card (CityTail in scenes.tsx): rent share first, then the median wage after prices ~5 s later
  const tTail = tRent + 30, tTail2 = tTail + 150;
  return {g, n, tPower, tDial, tRentBar, tGoodsBar, tServBar, tRent, tNext, tWin, tRemember, tPin, tTail, tTail2};
};

export const breakBeats = () => {
  const g = group('s03_');
  const rel = g.rel;
  const tMiami = cue(g, 'miami', rel[0] + 40), tLA = cue(g, 'angeles', rel[1], {from: 1});
  // recap strip (RentBreak in scenes.tsx): the six revealed cities (#10 to #5) land one by one while the voice sets up the rent question,
  // then the four still to come are teased; the strip clears just before the chart's rows start filling in at Los Angeles
  const tRecap = 16, tRecapStep = 14;
  const tTease = cue(g, 'paycheck', tRecap + 6 * tRecapStep + 30, {from: 0});
  const tRecapOut = tLA - 12;
  return {g, tMiami, tLA, tNote: rel[1] + 40, tRecap, tRecapStep, tTease, tRecapOut};
};

export const twistBeats = () => {
  const g = group('s04_');
  const rel = g.rel;
  return {
    g,
    tBadge: rel[0] + 60,
    tHou: cue(g, 'houston', rel[1], {from: 1}),
    tDC: cue(g, 'washington', rel[2], {from: 2}),
    tNY: cue(g, ['new', 'york'], rel[3], {from: 3}),
    tMia: cue(g, 'miami', rel[4], {from: 4}),
    tPill: rel[5] + 20,
  };
};

export const outroBeats = () => {
  const g = group('s06_');
  const rel = g.rel;
  // recap: each card is spotlit on the city the voice names (Houston, Washington, Miami), then the question and the closing asks
  const tHou = cue(g, 'houston', rel[0] + 30, {from: 0});
  const tDC = cue(g, 'washington', rel[0] + 100, {from: 0});
  const tMia = cue(g, 'miami', rel[0] + 170, {from: 0});
  const tComments = cue(g, 'comments', rel[1] + 60, {from: 1});
  const tDec = cue(g, 'december', rel[1] + 300, {from: 1});
  const tSub = cue(g, 'subscribe', rel[1] + 420, {from: 1});
  return {g, tHou, tDC, tMia, tComments, tDec, tSub};
};
