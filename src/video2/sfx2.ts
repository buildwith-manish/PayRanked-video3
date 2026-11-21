/**
 * Video 2 sound design: one cue list on the master timeline (design frames), built from the SAME beat times the scenes use
 * (beats.ts), so every sound lands on the frame of the thing it belongs to.
 *
 * Language of the mix (so it does not turn into a sound-effects reel):
 *   hit_big (hero)   only the reveals: the gap, #1, the twist
 *   hit_med          every rank slam
 *   whoosh_m         every scene change (the whip); replaced by riser + hit at the two big reveals
 *   chip / pop       a bar or pill appearing; soft
 *   tick             a number counting; very soft
 * The voice is on almost all the time, so everything except the hero cues is quiet and is ducked under it (duck.ts).
 */
import {Cue, SfxName} from '../audio/cues';
import {breakBeats, cityBeats, coldBeats, methodBeats, outroBeats, twistBeats} from './beats';
import {END_SCREEN_SECONDS, byRank, cue, d, group, section} from './layout';
import {coinsFor} from './system';

const cues: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.5, hero = false) => cues.push({sfx, at, gain, hero});
/**
 * A counter: soft ticks that brake with the number. The counters use the `roll` curve (fast start, hard brake), but the value
 * covers most of its distance in the first few frames, so ticks placed at equal value steps would machine-gun at the start.
 * Instead the gaps grow (time ~ (k/n)^1.6): quick ticks while it races, then slower ones as the last digits click into place.
 * `step` is kept for older call sites.
 */
const ticks = (start: number, n = 5, _step = 5, gain = 0.3, dur = 36) => {
  const seen = new Set<number>();
  for (let k = 1; k <= n; k++) {
    let f = Math.round(dur * Math.pow(k / n, 1.6));
    if (seen.has(f)) f++; // never stack two ticks on one frame
    seen.add(f);
    add((`tick_${k % 3}`) as SfxName, start + f, gain);
  }
};
const whoosh = (t: number) => add('whoosh_m', t, 0.45);
/* Soft layer (felt_in / trace / settle / lose_pair / gain_pair / tap): the quiet moments that had no sound at all (a card or label arriving, a line
   being drawn, a group easing back, the gap figure landing). These files are sustained sine/glass tones, so their gains are low on purpose
   (about -25 dB under the hero hits); the SFX bus ducks them under the voice like everything else. */
const soft = (sfx: SfxName, at: number, gain: number) => add(sfx, at, gain);

/* ---- chapter cards (silent 2.5 s slots before the method, countdown, twist and takeaway): a swell into the title, a hit as it lands,
   one soft click per roadmap node. The scene that follows has its own whoosh, so the card adds none on the way out. */
['chapter1', 'chapter2', 'chapter3', 'chapter4'].forEach((id) => {
  const o = d(section(id).start);
  // Visual timeline (ChapterCard.tsx, design frames): roadmap nodes pop at 4/8/12/16, the title mask runs 9-31 and is ~90% revealed by 17,
  // the accent rule grows 20-42 and the active node lights ~39. So: the swell peaks into the hit as the title lands, the shimmer follows the rule.
  add('swish_long', o + 4, 0.4); // 0.55 s = ~16 frames: ends at the hit
  for (let k = 0; k < 4; k++) add('click', o + 6 + k * 4, 0.18);
  add('hit_med', o + 17, 0.55);
  add('shimmer', o + 24, 0.3);
});

/* ---- cold open */
{
  const b = coldBeats();
  const o = b.g.from;
  add('coin_0', o + 4, 0.35);
  add('coin_1', o + 10, 0.35);
  soft('felt_in', o + 0, 0.28); // person A's card lands
  soft('felt_in', o + 6, 0.28); // person B's card lands
  soft('tap_1', o + 8, 0.3); // the "vs" circle
  soft('gain_pair', o + b.tFirst + 36, 0.24); // A's figure lands (mint)
  soft('lose_pair', o + b.tOnly + 36, 0.24); // B's figure lands (red)
  soft('tap_2', o + b.g.rel[1] + 20, 0.28); // "buys this much at average U.S. prices"
  add('sink_down', o + b.tOther, 0.45);
  ticks(o + b.tFirst);
  ticks(o + b.tOnly);
  ticks(o + b.g.rel[0] + 30, 4, 5, 0.16, 26); // salary counts up on card A
  ticks(o + b.tGap + 4, 5, 5, 0.22, 26);       // THE GAP counts up under the hit
  add('hit_big', o + b.tGap + 2, 1, true);
  add('pop', o + b.tWinner, 0.4);
  add('glitch', o + b.tStops, 0.45);
  add('hit_small', o + b.tStops + 2, 0.5);
  add('swish_long', o + b.tTitle, 0.4);
}

/* ---- method */
{
  const b = methodBeats();
  const o = b.g.from;
  add('click', o + 6 + 4, 0.28); // chapter 01 tag
  whoosh(o + 6);
  soft('tap_0', o + b.g.rel[0] + 10, 0.28); // "Bureau of Economic Analysis" text
  soft('felt_in', o + b.g.rel[0] + 24, 0.22); // the dial card arrives
  add('gauge_sweep', o + b.tDial + 22, 0.5);
  add('pop', o + b.tAbove, 0.4);
  soft('felt_in', o + b.tAbove + 12, 0.22); // the "how to read it" card
  ticks(o + b.tAbove + 14, 4, 5, 0.18, 30); // the 114.2 reading counts up
  // the calculation (MethodFormula): salary card in, x pops, the number rolls up; 114.2 flies off the dial and docks; the answer counts down and lands
  add('swish', o + b.tSal - 4, 0.35);
  add('pop', o + b.tMul - 2, 0.4);
  ticks(o + b.tMul + 12, 3, 5, 0.22, 22);
  add('pop', o + b.tDiv - 2, 0.4);
  whoosh(o + b.tFly);
  add('lock', o + b.tLand, 0.4);
  ticks(o + b.tCount, 6, 5, 0.26, 40);
  add('ding_hi', o + b.tDone, 0.45);
  add('shimmer', o + b.tDone + 2, 0.3);
  add('chip_0', o + b.tRent, 0.4);
  add('chip_1', o + b.tGoods, 0.4);
  add('chip_2', o + b.tServ, 0.4);
  soft('tap_2', o + b.g.rel[2] + 60, 0.25); // "2024 data · metro areas"
  add('click', o + b.tSources, 0.4);
  add('click', o + b.tSources + 3, 0.35);
  // the map moment: a soft whoosh in, then one quiet pop per pin (10 pins, west to east)
  whoosh(o + b.tMap);
  for (let i = 0; i < 10; i++) add('pop', o + b.tMap + 26 + i * 9, 0.28);
}

/* ---- the countdown */
for (let rank = 10; rank >= 1; rank--) {
  const b = cityBeats(rank);
  const o = b.g.from;
  if (rank === 1) {
    // arrives with the flash: the riser that started under #2 lands here
    add('hit_big', o + 2, 1, true);
    add('shimmer', o + 4, 0.5);
  } else {
    // #4 arrives right after the rent break's riser, so its hit and whoosh are thinned (the mix check found all three within 0.2 s)
    add('whoosh_m', o + 6, rank === 4 ? 0.3 : 0.45);
    add('hit_med', o + 3, rank === 4 ? 0.5 : 0.8); // RankSlam strikes at about 2.3 frames and peaks its overshoot at 4.7
  }
  if (rank === 10) add('click', o + 10 + 4, 0.28); // chapter 02 tag
  add('coin_' + ((rank % 4) as 0 | 1 | 2 | 3) as SfxName, o + b.tPower, 0.45);
  ticks(o + b.tPower);
  add('gauge_sweep', o + b.tDial + 22, 0.45);
  add('chip_0', o + b.tRentBar, 0.45);
  add('chip_1', o + b.tGoodsBar, 0.45);
  add('chip_2', o + b.tServBar, 0.45);
  add('pop', o + b.tRent, 0.4);
  if (rank !== 7 && rank !== 1) add('chip_1', o + b.tServBar + 24, 0.3); // the "why" line under the bars
  add('pop', o + b.tPin + 2, 0.28); // the locator pin drops
  {
    // the dotted leader from the pin to the coin stack, then the "lost to prices" / "extra buying power" band and its figure (GhostStack.tBand)
    const m = byRank(rank);
    soft('trace', o + b.tPower + 8, 0.14);
    const tBand = b.tPower + Math.ceil(Math.min(Math.min(12, coinsFor(m.buyingPower50k)), coinsFor(50000))) * 3 + 14;
    if (m.buyingPower50k !== 50000) soft(m.buyingPower50k > 50000 ? 'gain_pair' : 'lose_pair', o + tBand + 8, 0.26);
    soft('settle', o + b.tDial + 2, 0.19); // the buying-power group eases back as the price-level dial arrives
    soft('tap_0', o + b.tDial + 10, 0.28); // the "Price level 114.2" figure
    if (rank < 10) soft('felt_in', o + b.tServBar + 36, 0.28); // the "+$ more than #N" note
    if (rank === 7 && b.tRemember >= 0) soft('felt_in', o + b.tRemember - 4, 0.28);
    if (rank === 1 && b.tWin >= 0) soft('felt_in', o + b.tWin - 4, 0.28);
  }
  if (b.tTail <= b.g.frames - 30) { // closing so-what card: ring fills, then wage vs after-prices bars
    add('pop', o + b.tTail, 0.35);
    ticks(o + b.tTail + 8, 5, 6, 0.2, 44);
    add('chip_1', o + b.tTail2, 0.3);
  }
  if (b.tRemember >= 0) add('ding_hi', o + b.tRemember, 0.5);
  if (b.tWin >= 0) add('ding', o + b.tWin, 0.6);
  if (rank === 1) {
    // the bridge into the twist (WageMorph): ten equal bars arrive, slide to each city's real wage, then fade out. Same cue words as the scene.
    const tEq = cue(b.g, 'fifty', b.g.rel[5] + 150, {from: 5});
    const tSlide = cue(b.g, 'happens', tEq + 140, {from: 5});
    soft('felt_in', o + tEq, 0.28);
    add('whoosh_s', o + tSlide - 4, 0.3);
    soft('settle', o + b.g.frames - 14, 0.19);
  }
  // the build under the last 1 s of #2 climaxes on the reveal
  if (rank === 2) add('riser_short', o + b.g.frames, 0.4);
}

/* ---- rent vs paycheck */
{
  const b = breakBeats();
  const o = b.g.from;
  whoosh(o + 6);
  for (let i = 0; i < 6; i++) add((`chip_${i % 3}`) as SfxName, o + b.tRecap + i * b.tRecapStep, 0.3); // revealed cities land
  add('shimmer', o + b.tTease, 0.3); // top-4 teaser
  for (let i = 0; i < 4; i++) add('click', o + b.tTease + i * 8, 0.2);
  add('chip_0', o + b.tMiami, 0.5);
  for (let i = 1; i < 10; i++) add((`tick_${i % 3}`) as SfxName, o + b.tLA + (i - 1) * 8 + 4, 0.35);
  add('pop', o + b.tNote, 0.35);
  soft('tap_1', o + b.tMiami - 4, 0.28); // the 40% axis and its zone appear
  add('riser_short', o + b.g.frames, 0.4); // into the twist
}

/* ---- the twist */
{
  const b = twistBeats();
  const o = b.g.from;
  add('hit_big', o + 2, 1, true);
  add('shimmer', o + 4, 0.4);
  add('click', o + 4 + 4, 0.25); // chapter 03 tag
  add('stamp', o + b.tBadge, 0.4);
  soft('felt_in', o + b.tBadge - 2, 0.24); // the "our own calculation" badge
  soft('trace', o + b.tHou + 36, 0.12); // the was/now connector lines and the average line draw
  add('whoosh_l', o + b.tHou, 0.5);
  for (let i = 0; i < 10; i++) add((`tick_${i % 3}`) as SfxName, o + b.tHou + i * 6 + 14, 0.3);
  add('sink_down', o + b.tHou + 20, 0.5); // Houston drops
  add('pop', o + b.tHou + 10, 0.4);
  for (let i = 0; i < 10; i++) add(('tick_' + (i % 3)) as SfxName, o + 6 + i * 6 + 8, 0.2); // rows fly in
  add('shimmer', o + 60, 0.3); // scanner line
  [b.tDC, b.tNY, b.tMia].forEach((at) => add('pop', o + at + 4, 0.35)); // spotlight on each named city
  add('rise_up', o + b.tDC, 0.55); // Washington rises
  add('rise_up', o + b.tNY, 0.45);
  add('lock', o + b.tMia, 0.5); // Miami: last again
  add('ding', o + b.tPill, 0.5);
  // card beats: the after-prices number counts (soft ticks), then the rank chip lands (quiet chip)
  [b.tHou + 10, b.tDC, b.tNY, b.tNY + 40, b.tMia].forEach((at) => {
    ticks(o + at + 20, 5, 6, 0.22);
    add('chip_1', o + at + 60, 0.32);
  });
}

/* ---- takeaway + outro */
{
  const g = group('s05_');
  const o = g.from;
  const rel = g.rel;
  whoosh(o + 6);
  add('click', o + 4 + 4, 0.28); // chapter 04 tag
  for (let i = 0; i < 4; i++) add('swish', o + rel[i], 0.4);
  ticks(o + rel[0] + 140);
  for (let i = 0; i < 10; i++) add((`tick_${i % 3}`) as SfxName, o + rel[1] + 30 + i * 4 + 4, 0.3);
  add('ding', o + rel[1] + 90, 0.45);
  add('hit_med', o + rel[2] + 20, 0.4);
  add('click', o + rel[3] + 40, 0.4);
  // each rule's icon draws in and its line runs out; the closing connectors draw between the three rules
  for (let i = 0; i < 3; i++) add('chip_' + (i % 3) as SfxName, o + rel[i] + 14, 0.3);
  for (let i = 0; i < 2; i++) add('tick_' + (i % 3) as SfxName, o + rel[3] + 54 + i * 24, 0.2);
  // rule 3: the wage % counts, then the price % counts, bars grow under them, then the net-gap pill
  ticks(o + rel[2] + 40, 5, 6, 0.22);
  ticks(o + rel[2] + 90, 5, 6, 0.22);
  add('ding', o + rel[2] + 150, 0.4);
}
{
  const g = group('s06_');
  const o = g.from;
  const rel = g.rel;
  whoosh(o + 6);
  for (let i = 0; i < 3; i++) add((`chip_${i}`) as SfxName, o + rel[0] + 30 + i * 70, 0.5);
  add('pop', o + rel[1], 0.4);
  for (let i = 0; i < 2; i++) ticks(o + rel[0] + 50 + i * 70, 4, 6, 0.2); // the two card values count up
  const ob = outroBeats();
  for (const t of [ob.tHou, ob.tDC, ob.tMia]) add('pop', o + t, 0.3); // spotlight on each named city
  add('chip_0', o + ob.tComments, 0.4);
  add('chip_1', o + ob.tDec, 0.4);
  add('chip_2', o + ob.tSub, 0.4);
  add('shimmer', o + ob.tSub + 14, 0.25);
  const endAt = g.frames - d(END_SCREEN_SECONDS);
  add('ding', o + endAt, 0.5);
}

export const VIDEO2_CUES: Cue[] = cues.sort((a, b) => a.at - b.at);
/** Master-timeline frames of the hero hits: the music dips around these (duck.ts). */
export const HERO_BEATS_V2: number[] = VIDEO2_CUES.filter((c) => c.hero).map((c) => c.at);
