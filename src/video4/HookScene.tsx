/**
 * Video 4 hook scene (script-v3.md 0:00-0:40, Washington row of data/video4/video4_final_table.csv via
 * src/video4/data/final_table.json) — the "premium iOS ad" pass.
 *
 * Numbers shown: $93K/YR (illustrative, rounded from the row's growth-adjusted PUMS income) rolling down through
 * rent and daycare to $316 LEFT/MONTH. $316 is the script's AFTER-TAX reality-check figure (money_left_after_tax),
 * not the $1,110 before-tax hook figure the script itself leads with. No number here was invented: both $93K and $316
 * come from the CSV row (fed_tax_annual + fica_annual back out an income of ~$93,024/yr; money_left_after_tax is $316).
 *
 * Renders at FPS4 (60fps), durationSeconds = 40 (the full 0:00-0:40 hook window). Layout and timings are unchanged
 * from the previous pass.
 *
 * What this pass does:
 *  - every colour/radius/blur/shadow comes from tokens4.ts (glass tiers, colour roles, type scale)
 *  - glass cards and a glass pill (line icons, no emoji) over AmbientBackground v3 (4 colour orbs, bigger drift)
 *  - the key light now moves on both axes, following the current hero element
 *  - motion blur only where something moves fast: NumberRoll digits, the pill content cross-fade, and a small
 *    directional blur on the number entrances. The camera push no longer uses CameraMotionBlur.
 *  - gimmicks removed: no pill glow pulse, heartbeat only on the final red number; the pill collapses and exits via
 *    leave() at the end of the hook.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {W} from '../theme';
import {MotionBlur} from '../components/MotionBlur';
import {enter, leave, enterStyle, stagger, heartbeat, iosSpring, travelBlur, SPRING} from './motion4';
import {sec} from './clock4';
import {GlassCard} from './components/GlassCard';
import {NumberRoll} from './components/NumberRoll';
import {MorphPill} from './components/MorphPill';
import {SlowPush} from './components/SlowPush';
import {AmbientBackground} from './components/AmbientBackground';
import {Icon} from './components/Icon';
import {COLOR, FONT, TYPE, WEIGHT} from './tokens4';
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

/** Directional blur along an entrance's y-travel. The 18px rise is slow, so use a full (360 degree) shutter. */
const ENTER_SHUTTER = 1;
const ENTER_BLUR_CAP = 6;

const labelStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 10,
  fontFamily: FONT.body,
  fontSize: TYPE.label.size,
  fontWeight: WEIGHT.label,
  letterSpacing: TYPE.label.tracking,
  color: COLOR.textMuted,
};

const pillTextStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 12,
  fontFamily: FONT.body,
  fontSize: TYPE.pill.size,
  fontWeight: WEIGHT.label,
  letterSpacing: TYPE.pill.tracking,
  color: COLOR.text,
};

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

  // Heartbeat is kept ONLY on the final red number, once its enter() has settled.
  const leftSettled = leftStart + SETTLE_FRAMES;
  const leftHeartbeat = frame >= leftSettled ? heartbeat(frame, 2, 0.015) : 1;

  // Shimmer each GlassCard just after its own enter() has settled.
  const rentShimmerAt = rentStart + SETTLE_FRAMES;
  const daycareShimmerAt = daycareStart + SETTLE_FRAMES;

  // The pill collapses back to its compact form, then exits with leave() (continues up, fades, blurs) at the end of
  // the hook. This is the scene's real use of leave().
  const pillCollapse = sec(36.5);
  const pillExit = sec(37.2);
  const pillLeave = leave(frame, pillExit);
  const pillLeaveStyle = enterStyle(pillLeave);

  // Key light: one soft glow that follows whichever beat is currently the hero element, on BOTH axes. Eases (on the
  // same iosSpring used everywhere else) from the previous beat's position to the new one whenever the beat changes.
  const GLOW_BEATS = [
    {frame: pillStart, x: W / 2, y: 96 + 36},
    {frame: incomeStart, x: W / 2, y: 260 + 44},
    {frame: rentStart, x: 726, y: 460 + 100}, // rent card centre
    {frame: daycareStart + sec(0.7), x: 1194, y: 460 + 100}, // daycare card centre
    {frame: leftStart, x: W / 2, y: 760 + 56},
  ];
  let glowBeatIdx = 0;
  for (let i = 0; i < GLOW_BEATS.length; i++) {
    if (frame >= GLOW_BEATS[i].frame) glowBeatIdx = i;
  }
  const beat = GLOW_BEATS[glowBeatIdx];
  const prev = glowBeatIdx > 0 ? GLOW_BEATS[glowBeatIdx - 1] : beat;
  const glowP = iosSpring((frame - beat.frame) / sec(SPRING.SMOOTH), SPRING.SMOOTH);
  const glowX = prev.x + (beat.x - prev.x) * glowP;
  const glowY = prev.y + (beat.y - prev.y) * glowP;

  return (
    <AbsoluteFill style={{fontFamily: FONT.body}}>
      {/* Each layer gets its own AbsoluteFill (absolutely positioned, out of flex flow) before the SlowPush inside
          it: AbsoluteFill itself is a flex column container, so 3 SlowPush divs (each asking for height:'100%')
          as direct siblings-in-flow would get flex-shrunk to fit side by side instead of each full-bleed-stacking
          over the others. Wrapping each in its own AbsoluteFill takes it out of that flex layout entirely. */}

      {/* Background layer: colour orbs + key light + vignette + grain, slowest parallax depth. */}
      <AbsoluteFill>
        <SlowPush frame={frame} durationSeconds={HOOK_SCENE_DURATION_S} toScale={1.04} depthMultiplier={1.0}>
          <AmbientBackground frame={frame} glowX={glowX} glowY={glowY} glowColor={COLOR.mint} />
        </SlowPush>
      </AbsoluteFill>

      {/* Cards layer: mid parallax depth. */}
      <AbsoluteFill>
        <SlowPush frame={frame} durationSeconds={HOOK_SCENE_DURATION_S} toScale={1.04} depthMultiplier={1.3}>
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
            <div style={{position: 'absolute', top: 460, display: 'flex', gap: 48}}>
              <div style={enterStyle(rentE)}>
                <GlassCard
                  width={420}
                  height={200}
                  frame={frame}
                  shimmerAtFrame={rentShimmerAt}
                  style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12}}
                >
                  <span style={labelStyle}>
                    <Icon name="home" size={26} color={COLOR.textMuted} />
                    RENT
                  </span>
                  <NumberRoll frame={frame} startFrame={rentStart} from={0} to={RENT} prefix="$" suffix="/MO" fontSize={TYPE.numberM.size} durationSeconds={0.8} />
                </GlassCard>
              </div>
              <div style={enterStyle(daycareE)}>
                <GlassCard
                  width={420}
                  height={200}
                  frame={frame}
                  shimmerAtFrame={daycareShimmerAt}
                  style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12}}
                >
                  <span style={labelStyle}>
                    <Icon name="baby" size={26} color={COLOR.textMuted} />
                    DAYCARE
                  </span>
                  <NumberRoll frame={frame} startFrame={daycareStart} from={0} to={DAYCARE} prefix="$" suffix="/MO" fontSize={TYPE.numberM.size} durationSeconds={0.8} color={COLOR.amber} />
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
            {/* Pill: compact "2 KIDS" chip morphs into the full "2 KIDS IN DAYCARE" label, then collapses and exits. */}
            <div
              style={{
                position: 'absolute',
                top: 96,
                left: '50%',
                transform: `translateX(-50%) ${pillLeaveStyle.transform}`,
                opacity: pillLeave.opacity,
                filter: pillLeaveStyle.filter,
              }}
            >
              <MorphPill
                frame={frame}
                expandAtFrame={pillStart}
                collapseAtFrame={pillCollapse}
                compact={
                  <span style={pillTextStyle}>
                    <Icon name="people" size={32} />
                    2 KIDS
                  </span>
                }
                expanded={
                  <span style={pillTextStyle}>
                    <Icon name="baby" size={32} />
                    2 KIDS IN DAYCARE
                  </span>
                }
                response={SPRING.SNAPPY}
              />
            </div>

            {/* Income */}
            <div style={{position: 'absolute', top: 260, ...enterStyle(incomeE)}}>
              <MotionBlur dy={travelBlur(incomeE.vy)} shutter={ENTER_SHUTTER} cap={ENTER_BLUR_CAP}>
                <NumberRoll frame={frame} startFrame={incomeStart} from={0} to={Math.round(INCOME_YEARLY / 1000)} prefix="$" suffix="K/YR" fontSize={TYPE.numberL.size} durationSeconds={1.1} />
              </MotionBlur>
            </div>

            {/* What's left (shortfall = the only red on screen) */}
            <div style={{position: 'absolute', top: 760, ...enterStyle(leftE), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
              <MotionBlur dy={travelBlur(leftE.vy)} shutter={ENTER_SHUTTER} cap={ENTER_BLUR_CAP}>
                <div style={{transform: `scale(${leftHeartbeat})`}}>
                  <NumberRoll
                    frame={frame}
                    startFrame={leftStart}
                    from={INCOME_YEARLY / 12 - RENT - DAYCARE}
                    to={MONEY_LEFT_AFTER_TAX}
                    prefix="$"
                    fontSize={TYPE.numberXL.size}
                    durationSeconds={1.4}
                    color={COLOR.red}
                  />
                </div>
              </MotionBlur>
              <span style={{fontFamily: FONT.body, fontSize: TYPE.labelWide.size, fontWeight: WEIGHT.label, letterSpacing: TYPE.labelWide.tracking, color: COLOR.textMuted}}>
                LEFT/MONTH, AFTER TAX
              </span>
            </div>
          </AbsoluteFill>
        </SlowPush>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
