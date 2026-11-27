/**
 * Test scene for the Video 4 iOS motion kit: the hook, script-v3.md 0:00-0:40, Washington row of
 * data/video4/video4_final_table.csv (via src/video4/data/final_table.json).
 *
 * Numbers shown: $93K/YR (illustrative, rounded from the row's growth-adjusted PUMS income) rolling down through
 * rent and daycare to $316 LEFT/MONTH. $316 is the script's AFTER-TAX reality-check figure (money_left_after_tax),
 * not the $1,110 before-tax hook figure the script itself leads with — this scene follows the numbers given for
 * this motion test, not the script's own hook. No number here was invented: both $93K and $316 come from the CSV
 * row (fed_tax_annual + fica_annual back out an income of ~$93,024/yr; money_left_after_tax is $316).
 *
 * Renders at FPS4 (60fps), durationSeconds = 40 (the full 0:00-0:40 hook window).
 *
 * Motion pass: entrances/exits now run on iosSpring (enter()/leave()) instead of a fixed duration, and the scene
 * stays "alive" between narrative beats via AmbientBackground's drifting blobs, a heartbeat() pulse on whichever
 * number is currently active, a one-shot shimmer on each GlassCard just after it settles, a cadence-independent
 * microEvent() glow on the pill, and 3 SlowPush layers (background/cards/numbers) at different depths for 2.5D
 * parallax instead of one uniform push.
 *
 * Background v2 (top-class iOS/keynote pass): AmbientBackground is now a restrained navy + single mint-accent
 * palette (not three competing hues), its blobs are blurred so the parallax depth reads optically rather than
 * just positionally, a single key light tracks whichever beat is currently the hero element (glowY eases between
 * beats on the same iosSpring as everything else), and a centre vignette pulls focus back to the numbers.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, W} from '../theme';
import {enter, enterStyle, stagger, heartbeat, microEvent, iosSpring, SPRING} from './motion4';
import {sec} from './clock4';
import {GlassCard} from './components/GlassCard';
import {NumberRoll} from './components/NumberRoll';
import {MorphPill} from './components/MorphPill';
import {SlowPush} from './components/SlowPush';
import {AmbientBackground} from './components/AmbientBackground';
import {Icon} from './components/Icon';
import finalTable from './data/final_table.json';

const row = (finalTable as Array<Record<string, number | string>>).find((r) => r.city === 'Washington')!;

const RENT = Number(row.rent_monthly); // 2168
const DAYCARE = Number(row.daycare_monthly_2025); // 4474
const INCOME_YEARLY = Math.round(Number(row.fed_tax_annual) + Number(row.fica_annual) + Number(row.takehome_monthly) * 12); // ~93,024
const MONEY_LEFT_AFTER_TAX = Number(row.money_left_after_tax); // 316

export const HOOK_SCENE_DURATION_S = 40;
export const HOOK_SCENE_FRAMES = sec(HOOK_SCENE_DURATION_S);

export interface HookSceneProps {
  /**
   * Deprecated and ignored. The scene no longer uses CameraMotionBlur on the push-in (the move is too slow to show
   * blur and it costs ~8x render time). Kept only so Root.tsx's existing compositions still type-check.
   */
  motionBlur?: boolean;
}

const CARD_STAGGER_GAP = sec(0.15); // within the 0.13-0.2s stagger-gap range

/** Frames for enter() (default response SPRING.SMOOTH) to read as "settled" — iosSpring is ~98.6% there at t=response. */
const SETTLE_FRAMES = sec(SPRING.SMOOTH);

export const HookScene: React.FC<HookSceneProps> = () => {
  const frame = useCurrentFrame();

  const pillStart = sec(0.3);
  const incomeStart = sec(0.9) + stagger(0, CARD_STAGGER_GAP);
  const rentStart = sec(0.9) + stagger(1, CARD_STAGGER_GAP);
  const daycareStart = sec(0.9) + stagger(2, CARD_STAGGER_GAP);
  const leftStart = sec(4.5);

  const incomeE = enter(frame, incomeStart);
  const rentE = enter(frame, rentStart);
  const daycareE = enter(frame, daycareStart);
  const leftE = enter(frame, leftStart);

  // "Currently active" number per beat: a heartbeat scale once that beat's enter() has settled, held until the
  // next beat's numbers take over (the last beat keeps breathing for the rest of the scene).
  const incomeSettled = incomeStart + SETTLE_FRAMES;
  const cardsSettled = daycareStart + SETTLE_FRAMES; // rent + daycare settle together as one beat
  const leftSettled = leftStart + SETTLE_FRAMES;
  const incomeHeartbeat = frame >= incomeSettled && frame < rentStart ? heartbeat(frame, 2, 0.015) : 1;
  const cardsHeartbeat = frame >= cardsSettled && frame < leftStart ? heartbeat(frame, 2, 0.015) : 1;
  const leftHeartbeat = frame >= leftSettled ? heartbeat(frame, 2, 0.015) : 1;

  // Shimmer each GlassCard just after its own enter() has settled.
  const rentShimmerAt = rentStart + SETTLE_FRAMES;
  const daycareShimmerAt = daycareStart + SETTLE_FRAMES;

  // Cadence-independent "always something moving" pulse — a small border-glow on the pill.
  const pillPulse = microEvent(frame, 2.5, 0.3);

  // Key light: one soft glow that follows whichever beat is currently the hero element, instead of sitting static
  // at the centre of the frame. Eases (on the same iosSpring used everywhere else) from the previous beat's
  // position to the new one over SETTLE_FRAMES whenever the active beat changes.
  const GLOW_BEATS = [
    {frame: pillStart, y: 96 + 36},
    {frame: incomeStart, y: 260 + 44},
    {frame: rentStart, y: 460 + 100},
    {frame: leftStart, y: 760 + 56},
  ];
  let glowBeatIdx = 0;
  for (let i = 0; i < GLOW_BEATS.length; i++) {
    if (frame >= GLOW_BEATS[i].frame) glowBeatIdx = i;
  }
  const glowTarget = GLOW_BEATS[glowBeatIdx].y;
  const glowPrev = glowBeatIdx > 0 ? GLOW_BEATS[glowBeatIdx - 1].y : glowTarget;
  const glowP = iosSpring((frame - GLOW_BEATS[glowBeatIdx].frame) / sec(SPRING.SMOOTH), SPRING.SMOOTH);
  const glowY = glowPrev + (glowTarget - glowPrev) * glowP;

  return (
    <AbsoluteFill>
      {/* Each layer gets its own AbsoluteFill (absolutely positioned, out of flex flow) before the SlowPush inside
          it: AbsoluteFill itself is a flex column container, so 3 SlowPush divs (each asking for height:'100%')
          as direct siblings-in-flow would get flex-shrunk to fit side by side instead of each full-bleed-stacking
          over the others — that was the earlier bug (background clipped partway down the frame, cards/pill/numbers
          all squeezed together). Wrapping each in its own AbsoluteFill takes it out of that flex layout entirely. */}

      {/* Background layer: drifting gradient blobs + key light + vignette + grain, slowest parallax depth. */}
      <AbsoluteFill>
        <SlowPush frame={frame} durationSeconds={HOOK_SCENE_DURATION_S} toScale={1.04} depthMultiplier={1.0}>
          <AmbientBackground frame={frame} glowX={W / 2} glowY={glowY} glowColor={C.mint} />
        </SlowPush>
      </AbsoluteFill>

      {/* Cards layer: mid parallax depth. */}
      <AbsoluteFill>
        <SlowPush frame={frame} durationSeconds={HOOK_SCENE_DURATION_S} toScale={1.04} depthMultiplier={1.3}>
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
            <div style={{position: 'absolute', top: 460, display: 'flex', gap: 48}}>
              <div style={{...enterStyle(rentE), transform: `${enterStyle(rentE).transform} scale(${cardsHeartbeat})`}}>
                <GlassCard
                  width={420}
                  height={200}
                  frame={frame}
                  shimmerAtFrame={rentShimmerAt}
                  style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12}}
                >
                  <span style={{fontSize: 24, fontWeight: 600, letterSpacing: '0.08em', color: C.muted}}>RENT</span>
                  <NumberRoll frame={frame} startFrame={rentStart} from={0} to={RENT} prefix="$" suffix="/MO" fontSize={56} durationSeconds={0.8} />
                </GlassCard>
              </div>
              <div style={{...enterStyle(daycareE), transform: `${enterStyle(daycareE).transform} scale(${cardsHeartbeat})`}}>
                <GlassCard
                  width={420}
                  height={200}
                  frame={frame}
                  shimmerAtFrame={daycareShimmerAt}
                  style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12}}
                >
                  <span style={{fontSize: 24, fontWeight: 600, letterSpacing: '0.08em', color: C.muted}}>DAYCARE</span>
                  <NumberRoll frame={frame} startFrame={daycareStart} from={0} to={DAYCARE} prefix="$" suffix="/MO" fontSize={56} durationSeconds={0.8} color={C.amber} />
                </GlassCard>
              </div>
            </div>
          </AbsoluteFill>
        </SlowPush>
      </AbsoluteFill>

      {/* Numbers + pill layer: deepest parallax depth (reads as closest to camera). */}
      <AbsoluteFill>
        <SlowPush frame={frame} durationSeconds={HOOK_SCENE_DURATION_S} toScale={1.04} depthMultiplier={1.6}>
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
            {/* Pill: compact "2 KIDS" chip morphs into the full "2 KIDS IN DAYCARE" label, with a cadence-independent
                border-glow pulse so there's always something small moving even between narrative beats. */}
            <div
              style={{
                position: 'absolute',
                top: 96,
                left: '50%',
                transform: 'translateX(-50%)',
                borderRadius: 999,
                boxShadow: pillPulse > 0.001 ? `0 0 ${20 * pillPulse}px ${8 * pillPulse}px ${C.mint}66` : 'none',
              }}
            >
              <MorphPill
                frame={frame}
                expandAtFrame={pillStart}
                compact={<span style={{display: 'inline-flex', alignItems: 'center', gap: 12, fontSize: 28, fontWeight: 600, color: C.text}}><Icon name="people" size={32} />2 KIDS</span>}
                expanded={<span style={{display: 'inline-flex', alignItems: 'center', gap: 12, fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em', color: C.text}}><Icon name="baby" size={32} />2 KIDS IN DAYCARE</span>}
                response={SPRING.SNAPPY}
              />
            </div>

            {/* Income */}
            <div style={{position: 'absolute', top: 260, ...enterStyle(incomeE)}}>
              <div style={{transform: `scale(${incomeHeartbeat})`}}>
                <NumberRoll frame={frame} startFrame={incomeStart} from={0} to={Math.round(INCOME_YEARLY / 1000)} prefix="$" suffix="K/YR" fontSize={88} durationSeconds={1.1} />
              </div>
            </div>

            {/* What's left */}
            <div style={{position: 'absolute', top: 760, ...enterStyle(leftE), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
              <div style={{transform: `scale(${leftHeartbeat})`}}>
                <NumberRoll
                  frame={frame}
                  startFrame={leftStart}
                  from={INCOME_YEARLY / 12 - RENT - DAYCARE}
                  to={MONEY_LEFT_AFTER_TAX}
                  prefix="$"
                  fontSize={112}
                  durationSeconds={1.4}
                  color={C.red}
                />
              </div>
              <span style={{fontSize: 28, fontWeight: 600, letterSpacing: '0.12em', color: C.muted}}>LEFT/MONTH, AFTER TAX</span>
            </div>
          </AbsoluteFill>
        </SlowPush>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
