import React from 'react';
import {useDesignFrame} from '../clock';
import {C} from '../theme';
import {glide, snap, tween} from '../motion';
import {CARD, FONT, ROLE, TYPE, heroShadow} from './system';
import {CountMoney, Meta} from './parts';

/**
 * The method's calculation, built step by step on the words of the voice-over instead of one line fading up:
 *
 *   [ Salary $50,000 ] --(x)-- [ Salary x 100  $5,000,000 ] --(÷)-- [ Buying power $43,800 ]
 *                       "100"                                 "114.2"
 *
 * "multiply your salary ... by one hundred"  -> the salary card appears, a light pulse runs to the next card, the x circle pops with a
 *                                              "100" chip and the number rolls up to $5,000,000;
 * "divide by that number"                    -> the dial's 114.2 lifts off the gauge, flies over and docks under the ÷ circle;
 * "and you get what your pay is really worth"-> a second pulse runs on, and the last card counts the number DOWN to the buying power,
 *                                              then lights up with a ring. So the viewer watches the answer being computed from the dial.
 * Same example as the dial: Miami's price level (114.2) on a $50,000 salary. Geometry below is on the 1920 x 1080 design canvas.
 */
const PW = 400, PH = 136, TOP = 655, X1 = 160, X2 = 760, X3 = 1360;     // three cards and their gaps (200 px each)
const MID1 = (X1 + PW + X2) / 2, MID2 = (X2 + PW + X3) / 2, CY = TOP + PH / 2;
const CIRCLE = 84, CHIP_W = 150, CHIP_H = 52, CHIP_TOP = CY + CIRCLE / 2 + 10;

export type MethodFormulaBeats = {tSal: number; tMul: number; tDiv: number; tFly: number; tLand: number; tCount: number; tDone: number; tWorth: number};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Pod: React.FC<{x: number; at: number; label: string; accent?: string; glow?: number; children: React.ReactNode}> = ({x, at, label, accent, glow = 0, children}) => {
  const f = useDesignFrame();
  const p = tween(f, at, 18, glide);
  if (p <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x, top: TOP, width: PW, height: PH, opacity: p, transform: `translateY(${(1 - p) * 26}px) scale(${0.96 + 0.04 * p})`, transformOrigin: '50% 100%'}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: CARD.radius, background: CARD.fill, border: `1.5px solid ${CARD.rim}`, boxShadow: CARD.shadow}} />
      {accent && <div style={{position: 'absolute', inset: 0, borderRadius: CARD.radius, border: `2px solid ${accent}CC`, boxShadow: `0 0 ${24 + 30 * glow}px ${accent}${glow > 0.5 ? '66' : '33'}, inset 0 0 50px ${accent}14`, opacity: Math.min(1, 0.55 + glow)}} />}
      <div style={{position: 'relative', padding: "16px 28px 0"}}>
        <Meta size={TYPE.footnote} color={accent ?? C.muted}>{label}</Meta>
        <div style={{marginTop: 8, whiteSpace: 'nowrap'}}>{children}</div>
      </div>
    </div>
  );
};

const Line: React.FC<{x1: number; x2: number; at: number; color: string}> = ({x1, x2, at, color}) => {
  const f = useDesignFrame();
  const draw = tween(f, at, 14, glide);
  const dot = tween(f, at + 2, 18, glide);
  return (
    <>
      <div style={{position: 'absolute', left: x1, top: CY - 1.5, width: x2 - x1, height: 3, borderRadius: 2, background: `linear-gradient(90deg, ${color}00, ${color}88)`, transform: `scaleX(${draw})`, transformOrigin: '0% 50%', opacity: 0.9}} />
      {dot > 0.001 && dot < 0.999 && <div style={{position: 'absolute', left: lerp(x1, x2, dot) - 9, top: CY - 9, width: 18, height: 18, borderRadius: 9, background: '#fff', boxShadow: `0 0 18px 6px ${color}, 0 0 40px 12px ${color}77`}} />}
    </>
  );
};

const Circle: React.FC<{cx: number; at: number; glyph: string; color: string}> = ({cx, at, glyph, color}) => {
  const f = useDesignFrame();
  const p = tween(f, at, 14, snap);
  if (p <= 0.001) return null;
  const ring = tween(f, at, 20, glide);
  return (
    <>
      <div style={{position: 'absolute', left: cx - CIRCLE / 2, top: CY - CIRCLE / 2, width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2, background: C.navy3, border: `2.5px solid ${color}`, boxShadow: `0 0 26px ${color}55, 0 10px 24px rgba(2,6,14,0.5)`, color, fontFamily: FONT.num, fontWeight: 700, fontSize: glyph === '÷' ? 60 : TYPE.name, lineHeight: `${CIRCLE - (glyph === '÷' ? 10 : 6)}px`, textAlign: 'center', transform: `scale(${0.35 + 0.65 * p})`, opacity: Math.min(1, p * 2)}}>{glyph}</div>
      {ring < 0.999 && <div style={{position: 'absolute', left: cx - CIRCLE / 2, top: CY - CIRCLE / 2, width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2, border: `2px solid ${color}`, transform: `scale(${1 + 0.9 * ring})`, opacity: 0.8 * (1 - ring)}} />}
    </>
  );
};

const Chip: React.FC<{cx: number; cy: number; text: string; color: string; scale?: number; glow?: number}> = ({cx, cy, text, color, scale = 1, glow = 0.35}) => (
  <div style={{position: 'absolute', left: cx - CHIP_W / 2, top: cy - CHIP_H / 2, width: CHIP_W, height: CHIP_H, borderRadius: CHIP_H / 2, background: C.navy3, border: `2px solid ${color}`, boxShadow: `0 0 ${14 + 30 * glow}px ${color}${glow > 0.5 ? '99' : '55'}`, color, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.caption, lineHeight: `${CHIP_H - 4}px`, textAlign: 'center', transform: `scale(${scale})`, whiteSpace: 'nowrap'}}>{text}</div>
);

export const MethodFormula: React.FC<{beats: MethodFormulaBeats; salary: number; priceLevel: number; power: number; dial: {x: number; y: number}}> = ({beats, salary, priceLevel, power, dial}) => {
  const f = useDesignFrame();
  const {tSal, tMul, tDiv, tFly, tLand, tCount, tDone, tWorth} = beats;
  const scaled = salary * 100;
  const chip100 = tween(f, tMul + 4, 14, snap);
  // the 114.2 chip: lifts off the dial, arcs over the cards, docks under the ÷ circle, then stays as the divisor
  const fly = tween(f, tFly, tLand - tFly, glide);
  const flying = f >= tFly && f < tLand;
  const dockY = CHIP_TOP + CHIP_H / 2;
  const fx = lerp(dial.x, MID2, fly), fy = lerp(dial.y, dockY, fly) - 70 * Math.sin(Math.PI * fly);
  const docked = f >= tLand;
  const dockPop = docked ? Math.sin(Math.min(1, (f - tLand) / 10) * Math.PI) * 0.12 : 0;
  // result: ring burst + a slow glow when the count lands
  const done = tween(f, tDone, 22, glide), breathe = f >= tDone ? 0.5 + 0.5 * Math.sin((f - tDone) / 14) : 0;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <Line x1={X1 + PW} x2={X2} at={tMul} color={C.text} />
      <Line x1={X2 + PW} x2={X3} at={tLand} color={ROLE.rent} />

      <Pod x={X1} at={tSal - 4} label="Salary">
        <span style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.name, color: C.text, textShadow: heroShadow(C.text)}}>{`$${salary.toLocaleString('en-US')}`}</span>
      </Pod>
      <Circle cx={MID1} at={tMul - 2} glyph="×" color={C.text} />
      {chip100 > 0.001 && <Chip cx={MID1} cy={CHIP_TOP + CHIP_H / 2} text="100" color={C.text} scale={0.5 + 0.5 * chip100} glow={0.2} />}

      <Pod x={X2} at={tMul + 10} label="Salary × 100">
        <CountMoney from={salary} to={scaled} at={tMul + 12} dur={22} color={C.text} size={TYPE.name} />
      </Pod>
      <Circle cx={MID2} at={tDiv - 2} glyph="÷" color={ROLE.rent} />
      {docked && <Chip cx={MID2} cy={dockY} text={priceLevel.toFixed(1)} color={ROLE.rent} scale={1 + dockPop} glow={0.5} />}

      <Pod x={X3} at={tLand + 10} label="= Buying power" accent={ROLE.buying} glow={f >= tDone ? 0.35 + 0.35 * breathe : 0}>
        <CountMoney from={scaled} to={power} at={tCount} dur={tDone - tCount} color={ROLE.buying} size={TYPE.name} />
      </Pod>
      {done > 0.001 && done < 0.999 && <div style={{position: 'absolute', left: X3, top: TOP, width: PW, height: PH, borderRadius: CARD.radius, border: `3px solid ${ROLE.buying}`, transform: `scale(${1 + 0.22 * done})`, opacity: 0.9 * (1 - done)}} />}

      {/* the chip in flight, with a short fading trail */}
      {flying && [0.16, 0.11, 0.07, 0.035].map((lag, i) => {
        const q = Math.max(0, fly - lag);
        return <div key={i} style={{position: 'absolute', left: lerp(dial.x, MID2, q) - 14, top: lerp(dial.y, dockY, q) - 70 * Math.sin(Math.PI * q) - 14, width: 28, height: 28, borderRadius: 14, background: ROLE.rent, opacity: 0.35 - i * 0.08, filter: 'blur(4px)'}} />;
      })}
      {flying && <Chip cx={fx} cy={fy} text={priceLevel.toFixed(1)} color={ROLE.rent} scale={1 + 0.12 * Math.sin(Math.PI * fly)} glow={0.9} />}

      <div style={{position: 'absolute', left: X3, top: TOP + PH + 14, width: PW, textAlign: 'right', opacity: tween(f, tWorth, 16, glide), transform: `translateY(${(1 - tween(f, tWorth, 16, glide)) * 10}px)`, fontFamily: FONT.text, fontSize: TYPE.caption, color: C.muted}}>at average U.S. prices</div>
    </div>
  );
};
