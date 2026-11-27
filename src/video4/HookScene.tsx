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
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {enter, enterStyle, stagger, SPRING} from './motion4';
import {sec} from './clock4';
import {GlassCard} from './components/GlassCard';
import {NumberRoll} from './components/NumberRoll';
import {MorphPill} from './components/MorphPill';
import {SlowPush} from './components/SlowPush';
import finalTable from './data/final_table.json';

const row = (finalTable as Array<Record<string, number | string>>).find((r) => r.city === 'Washington')!;

const RENT = Number(row.rent_monthly); // 2168
const DAYCARE = Number(row.daycare_monthly_2025); // 4474
const INCOME_YEARLY = Math.round(Number(row.fed_tax_annual) + Number(row.fica_annual) + Number(row.takehome_monthly) * 12); // ~93,024
const MONEY_LEFT_AFTER_TAX = Number(row.money_left_after_tax); // 316

export const HOOK_SCENE_DURATION_S = 40;
export const HOOK_SCENE_FRAMES = sec(HOOK_SCENE_DURATION_S);

export interface HookSceneProps {
  /** Toggle @remotion/motion-blur's CameraMotionBlur on the push-in, to compare render time with/without it. */
  motionBlur?: boolean;
}

const CARD_STAGGER_GAP = sec(0.15); // within the 0.13-0.2s stagger-gap range

export const HookScene: React.FC<HookSceneProps> = ({motionBlur = false}) => {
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

  return (
    <AbsoluteFill style={{background: `linear-gradient(160deg, ${C.navy3} 0%, ${C.navy2} 55%, ${C.navy1} 100%)`}}>
      <SlowPush frame={frame} durationSeconds={HOOK_SCENE_DURATION_S} toScale={1.04} motionBlur={motionBlur}>
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          {/* Pill: compact "2 KIDS" chip morphs into the full "2 KIDS IN DAYCARE" label. */}
          <div style={{position: 'absolute', top: 96, left: '50%', transform: 'translateX(-50%)'}}>
            <MorphPill
              frame={frame}
              expandAtFrame={pillStart}
              compact={<span style={{fontSize: 28, fontWeight: 600, color: C.text}}>👶 2 KIDS</span>}
              expanded={<span style={{fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em', color: C.text}}>👶 2 KIDS IN DAYCARE</span>}
              response={SPRING.SNAPPY}
            />
          </div>

          {/* Income */}
          <div style={{position: 'absolute', top: 260, ...enterStyle(incomeE)}}>
            <NumberRoll frame={frame} startFrame={incomeStart} from={0} to={Math.round(INCOME_YEARLY / 1000)} prefix="$" suffix="K/YR" fontSize={88} durationSeconds={1.1} />
          </div>

          {/* Rent + Daycare cards, side by side */}
          <div style={{position: 'absolute', top: 460, display: 'flex', gap: 48}}>
            <div style={enterStyle(rentE)}>
              <GlassCard width={420} height={200} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12}}>
                <span style={{fontSize: 24, fontWeight: 600, letterSpacing: '0.08em', color: C.muted}}>RENT</span>
                <NumberRoll frame={frame} startFrame={rentStart} from={0} to={RENT} prefix="$" suffix="/MO" fontSize={56} durationSeconds={0.8} />
              </GlassCard>
            </div>
            <div style={enterStyle(daycareE)}>
              <GlassCard width={420} height={200} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12}}>
                <span style={{fontSize: 24, fontWeight: 600, letterSpacing: '0.08em', color: C.muted}}>DAYCARE</span>
                <NumberRoll frame={frame} startFrame={daycareStart} from={0} to={DAYCARE} prefix="$" suffix="/MO" fontSize={56} durationSeconds={0.8} color={C.amber} />
              </GlassCard>
            </div>
          </div>

          {/* What's left */}
          <div style={{position: 'absolute', top: 760, ...enterStyle(leftE), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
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
            <span style={{fontSize: 28, fontWeight: 600, letterSpacing: '0.12em', color: C.muted}}>LEFT/MONTH, AFTER TAX</span>
          </div>
        </AbsoluteFill>
      </SlowPush>
    </AbsoluteFill>
  );
};
