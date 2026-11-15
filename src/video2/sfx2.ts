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
import {breakBeats, cityBeats, coldBeats, methodBeats, twistBeats} from './beats';
import {END_SCREEN_SECONDS, d, group, section} from './layout';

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
  add('sink_down', o + b.tOther, 0.45);
  ticks(o + b.tFirst);
  ticks(o + b.tOnly);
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
  add('gauge_sweep', o + b.tDial + 22, 0.5);
  add('pop', o + b.tAbove, 0.4);
  add('swish', o + b.tEq, 0.4);
  add('chip_0', o + b.tRent, 0.4);
  add('chip_1', o + b.tGoods, 0.4);
  add('chip_2', o + b.tServ, 0.4);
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
  if (b.tRemember >= 0) add('ding_hi', o + b.tRemember, 0.5);
  if (b.tWin >= 0) add('ding', o + b.tWin, 0.6);
  // the build under the last 1 s of #2 climaxes on the reveal
  if (rank === 2) add('riser_short', o + b.g.frames, 0.4);
}

/* ---- rent vs paycheck */
{
  const b = breakBeats();
  const o = b.g.from;
  whoosh(o + 6);
  add('chip_0', o + b.tMiami, 0.5);
  for (let i = 1; i < 10; i++) add((`tick_${i % 3}`) as SfxName, o + b.tLA + (i - 1) * 8 + 4, 0.35);
  add('pop', o + b.tNote, 0.35);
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
  add('whoosh_l', o + b.tHou, 0.5);
  for (let i = 0; i < 10; i++) add((`tick_${i % 3}`) as SfxName, o + b.tHou + i * 6 + 14, 0.3);
  add('sink_down', o + b.tHou + 20, 0.5); // Houston drops
  add('pop', o + b.tHou + 10, 0.4);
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
  const endAt = g.frames - d(END_SCREEN_SECONDS);
  add('ding', o + endAt, 0.5);
}

export const VIDEO2_CUES: Cue[] = cues.sort((a, b) => a.at - b.at);
/** Master-timeline frames of the hero hits: the music dips around these (duck.ts). */
export const HERO_BEATS_V2: number[] = VIDEO2_CUES.filter((c) => c.hero).map((c) => c.at);
