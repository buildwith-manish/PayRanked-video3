/**
 * Short 2, the method: Video 2's second shot designed natively for 1080x1920 (not the landscape scene cropped or zoomed).
 *
 * Landscape lays the calculation out left to right under the dial; here it flows DOWN the frame, which is the way a vertical screen
 * reads: the dial on top, the three cards stacked under it, and the dial's 114.2 flies down the right edge to dock beside the ÷.
 *
 *   dial (BEA price level, 100 = U.S. average)  ->  "above 100 / below 100", how to read 114.2
 *   then, on "multiply your salary by one hundred, divide by that number":  $50,000 -> x 100 -> $5,000,000 -> ÷ 114.2 -> $43,800
 *
 * Same beats and voice cues as the landscape Method (methodBeats). Cut after the voice finishes explaining the formula
 * (SHORT2_COLD_FRAMES): the rent / goods / services split and the data notes stay in the long video.
 * Safe area: nothing above y 150 or below y 1540, 60 px side margins.
 */
import React from 'react';
import {useDesignFrame} from '../../clock';
import {C} from '../../theme';
import {glide, ramp, roll, snap, tween} from '../../motion';
import {CARD, FONT, ROLE, TYPE, heroShadow} from '../system';
import {ChapterTag, Card, CountMoney, Dial, Enter, Meta} from '../parts';
import {SRC} from '../sources';
import {METROS, byRank, cue} from '../layout';
import {methodBeats} from '../beats';

export const SHORT2_COLD_FRAMES = 702; // design frames: the formula clip ends at 698.7, the next clip starts at 704.7

const PX = 60, PW = 960, PH = 128;       // the three cards: full width, 60 px margins
const CX = 540;                          // centre line: circles, connecting lines
const POD1 = 850, POD2 = 1070, POD3 = 1290; // card tops (92 px between cards for the x and ÷ circles)
const CIRCLE = 80, CHIP_W = 150, CHIP_H = 52;
const CH_X = CX + 200;                   // the "100" and "114.2" chips sit to the right of their circle
const Y_MUL = POD1 + PH + (POD2 - POD1 - PH) / 2;  // centre of the x circle (1024)
const Y_DIV = POD2 + PH + (POD3 - POD2 - PH) / 2;  // centre of the ÷ circle (1244)
const DIAL = {left: 140, top: 215, width: 800};     // the dial's reading (114.2) sits at its centre, under the hub
const DIAL_VALUE = {x: DIAL.left + DIAL.width / 2, y: 727};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** The ten price-level bars carry letters, never city names (the cities are the payoff of the long video). */
const LETTERS = 'ABCDEFGHIJ';

const Pod: React.FC<{top: number; at: number; label: string; accent?: string; glow?: number; children: React.ReactNode}> = ({top, at, label, accent, glow = 0, children}) => {
  const f = useDesignFrame();
  const p = tween(f, at, 18, glide);
  if (p <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: PX, top, width: PW, height: PH, opacity: p, transform: `translateY(${(1 - p) * 26}px) scale(${0.97 + 0.03 * p})`, transformOrigin: '50% 100%'}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: CARD.radius, background: CARD.fill, border: `1.5px solid ${CARD.rim}`, boxShadow: CARD.shadow}} />
      {accent && <div style={{position: 'absolute', inset: 0, borderRadius: CARD.radius, border: `2px solid ${accent}CC`, boxShadow: `0 0 ${24 + 30 * glow}px ${accent}${glow > 0.5 ? '66' : '33'}, inset 0 0 50px ${accent}14`, opacity: Math.min(1, 0.55 + glow)}} />}
      <div style={{position: 'relative', padding: '14px 36px 0'}}>
        <Meta size={TYPE.footnote} color={accent ?? C.muted}>{label}</Meta>
        <div style={{marginTop: 6, whiteSpace: 'nowrap'}}>{children}</div>
      </div>
    </div>
  );
};

/** A line that draws downward between two cards, with a light dot running along it. */
const VLine: React.FC<{y1: number; y2: number; at: number; color: string}> = ({y1, y2, at, color}) => {
  const f = useDesignFrame();
  const draw = tween(f, at, 14, glide);
  const dot = tween(f, at + 2, 18, glide);
  return (
    <>
      <div style={{position: 'absolute', left: CX - 1.5, top: y1, width: 3, height: y2 - y1, borderRadius: 2, background: `linear-gradient(180deg, ${color}00, ${color}88)`, transform: `scaleY(${draw})`, transformOrigin: '50% 0%', opacity: 0.9}} />
      {dot > 0.001 && dot < 0.999 && <div style={{position: 'absolute', left: CX - 9, top: lerp(y1, y2, dot) - 9, width: 18, height: 18, borderRadius: 9, background: '#fff', boxShadow: `0 0 18px 6px ${color}, 0 0 40px 12px ${color}77`}} />}
    </>
  );
};

const Circle: React.FC<{cy: number; at: number; glyph: string; color: string}> = ({cy, at, glyph, color}) => {
  const f = useDesignFrame();
  const p = tween(f, at, 14, snap);
  if (p <= 0.001) return null;
  const ring = tween(f, at, 20, glide);
  const box: React.CSSProperties = {position: 'absolute', left: CX - CIRCLE / 2, top: cy - CIRCLE / 2, width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2};
  return (
    <>
      <div style={{...box, background: C.navy3, border: `2.5px solid ${color}`, boxShadow: `0 0 26px ${color}55, 0 10px 24px rgba(2,6,14,0.5)`, color, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.name, lineHeight: `${CIRCLE - 5}px`, textAlign: 'center', transform: `scale(${p})`}}>{glyph}</div>
      {ring < 0.999 && <div style={{...box, border: `2px solid ${color}`, transform: `scale(${1 + 0.9 * ring})`, opacity: 0.8 * (1 - ring)}} />}
    </>
  );
};

const Chip: React.FC<{cx: number; cy: number; text: string; color: string; scale?: number; glow?: number}> = ({cx, cy, text, color, scale = 1, glow = 0.35}) => (
  <div style={{position: 'absolute', left: cx - CHIP_W / 2, top: cy - CHIP_H / 2, width: CHIP_W, height: CHIP_H, borderRadius: CHIP_H / 2, background: C.navy3, border: `2px solid ${color}`, boxShadow: `0 0 ${14 + 30 * glow}px ${color}${glow > 0.5 ? '99' : '55'}`, color, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.caption, lineHeight: `${CHIP_H - 4}px`, textAlign: 'center', fontVariantNumeric: 'tabular-nums', transform: `scale(${scale})`}}>{text}</div>
);

export const MethodVertical: React.FC = () => {
  const f = useDesignFrame();
  const {g, tDial, tAbove, tSal, tMul, tDiv, tFly, tLand, tCount, tDone, tWorth} = methodBeats();
  const rel = g.rel;
  const level = byRank(10).bea.allItems; // 114.2: the worst price level of the ten, the same example as the long video (a number only, never a name)
  const power = byRank(10).buyingPower50k;
  const salary = 50000, scaled = salary * 100;
  const push = 1 + 0.025 * ramp(f, 0, SHORT2_COLD_FRAMES, (t) => t * t * (3 - 2 * t));
  // the explaining text hands over to the calculation: it fades out just before the salary card arrives
  const reading = 1 - tween(f, tSal - 18, 12, glide);
  // the calculation
  const chip100 = tween(f, tMul + 4, 14, snap);
  const fly = tween(f, tFly, tLand - tFly, glide);
  const flying = f >= tFly && f < tLand;
  const docked = f >= tLand;
  const dockPop = docked ? Math.sin(Math.min(1, (f - tLand) / 10) * Math.PI) * 0.12 : 0;
  const pathX = (q: number) => lerp(DIAL_VALUE.x, CH_X, q) + 150 * Math.sin(Math.PI * q); // bulges out to the right, over the cards' edge
  const pathY = (q: number) => lerp(DIAL_VALUE.y, Y_DIV, q);
  const done = tween(f, tDone, 22, glide), breathe = f >= tDone ? 0.5 + 0.5 * Math.sin((f - tDone) / 14) : 0;
  const worth = tween(f, tWorth, 16, glide);
  // while the voice explains the BEA index (before "above 100"), the ten metros' price levels grow as bars around the 100 line
  const tList = cue(g, ['analysis', 'bea'], rel[0] + 90, {ahead: 0});
  const listOut = tween(f, tAbove - 8, 8, glide);
  const rows = [...METROS].sort((a, b) => b.bea.allItems - a.bea.allItems);
  const LX = 330, LW = 640, LO = 80, LH = 130; // bar track: x 330..970, index 80..130
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${push})`, transformOrigin: '50% 40%'}}>
      <ChapterTag n={1} title="The method" at={6} left={PX} top={162} />
      <Enter at={rel[0] + 24} style={{left: DIAL.left, top: DIAL.top}}><Dial value={level} at={rel[0] + 30} width={DIAL.width} /></Enter>

      {/* reading the dial (fades out when the calculation starts) */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: reading, pointerEvents: 'none'}}>
        <Enter at={rel[0] + 10} style={{left: PX, top: 836}}>
          <div style={{fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.label, color: C.text, lineHeight: 1.25}}>Bureau of Economic Analysis<br /><span style={{color: C.muted}}>price level of every metro area</span></div>
        </Enter>
        {listOut < 0.999 && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: 1 - listOut}}>
            <Enter at={tList} style={{left: PX, top: 950}}><Meta size={TYPE.footnote}>Price level · 10 metros</Meta></Enter>
            {rows.map((m, i) => {
              const p = tween(f, tList + 6 + i * 4, 20, glide);
              const v = m.bea.allItems, hi = v > 100;
              const w = Math.max(4, ((Math.min(LH, Math.max(LO, v)) - LO) / (LH - LO)) * LW) * p;
              const top = 1000 + i * 44;
              return (
                <div key={m.rank} style={{position: 'absolute', left: PX, top, width: 960, height: 34, opacity: Math.min(1, p * 2)}}>
                  <div style={{position: 'absolute', left: 0, top: 0, lineHeight: '34px', fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.caption, color: C.text, whiteSpace: 'nowrap'}}>{LETTERS[i]}</div>
                  <div style={{position: 'absolute', left: LX - PX, top: 6, width: w, height: 22, borderRadius: 11, background: `linear-gradient(90deg, ${hi ? ROLE.rent : ROLE.buying}88, ${hi ? ROLE.rent : ROLE.buying})`, boxShadow: `0 0 14px ${hi ? ROLE.rent : ROLE.buying}55`}} />
                  <div style={{position: 'absolute', left: LX - PX + w + 12, top: 0, lineHeight: '34px', fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.caption, color: hi ? ROLE.rent : ROLE.buying, fontVariantNumeric: 'tabular-nums', opacity: p}}>{v.toFixed(1)}</div>
                </div>
              );
            })}
            <div style={{position: 'absolute', left: LX + ((100 - LO) / (LH - LO)) * LW - 1, top: 996, width: 2, height: 448, background: 'repeating-linear-gradient(180deg, rgba(255,255,255,0.7) 0 8px, transparent 8px 14px)', opacity: tween(f, tList + 10, 14)}} />
            <Enter at={tList + 14} style={{left: LX + ((100 - LO) / (LH - LO)) * LW - 130, top: 1448, width: 260}}><div style={{whiteSpace: 'nowrap', textAlign: 'center', fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.footnote, color: C.text}}>100 = U.S. average</div></Enter>
          </div>
        )}
        <Enter at={tAbove} style={{left: PX, top: 960}}>
          <div style={{fontFamily: FONT.text, fontSize: TYPE.label, color: C.text, lineHeight: 1.45}}>
            <span style={{color: ROLE.rent}}>Above 100</span> prices run higher<br /><span style={{color: ROLE.buying}}>Below 100</span> prices run lower
          </div>
        </Enter>
        <Enter at={tAbove + 12} style={{left: PX, top: 1120, width: PW}}>
          <Card accent={ROLE.rent} padding="16px 32px">
            <Meta size={TYPE.footnote}>How to read it</Meta>
            <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.name, color: C.text, marginTop: 4, whiteSpace: 'nowrap'}}>
              <span style={{color: ROLE.rent, fontVariantNumeric: 'tabular-nums'}}>{(100 + (level - 100) * tween(f, tAbove + 14, 30, roll)).toFixed(1)}</span> <span style={{color: C.muted}}>=</span> <span style={{fontVariantNumeric: 'tabular-nums'}}>{((level - 100) * tween(f, tAbove + 14, 30, roll)).toFixed(1)}% above average</span>
            </div>
          </Card>
        </Enter>
      </div>

      {/* the calculation, flowing down: salary -> x 100 -> salary x 100 -> ÷ the dial's reading -> buying power */}
      <VLine y1={POD1 + PH} y2={POD2} at={tMul} color={C.text} />
      <VLine y1={POD2 + PH} y2={POD3} at={tLand} color={ROLE.rent} />
      <Pod top={POD1} at={tSal - 4} label="Salary">
        <span style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.stat, color: C.text, textShadow: heroShadow(C.text)}}>{`$${salary.toLocaleString('en-US')}`}</span>
      </Pod>
      <Circle cy={Y_MUL} at={tMul - 2} glyph="×" color={C.text} />
      {chip100 > 0.001 && <Chip cx={CH_X} cy={Y_MUL} text="100" color={C.text} scale={0.5 + 0.5 * chip100} glow={0.2} />}
      <Pod top={POD2} at={tMul + 10} label="Salary × 100">
        <CountMoney from={salary} to={scaled} at={tMul + 12} dur={22} color={C.text} size={TYPE.stat} />
      </Pod>
      <Circle cy={Y_DIV} at={tDiv - 2} glyph="÷" color={ROLE.rent} />
      {docked && <Chip cx={CH_X} cy={Y_DIV} text={level.toFixed(1)} color={ROLE.rent} scale={1 + dockPop} glow={0.5} />}
      <Pod top={POD3} at={tLand + 10} label="= Buying power" accent={ROLE.buying} glow={f >= tDone ? 0.35 + 0.35 * breathe : 0}>
        <CountMoney from={scaled} to={power} at={tCount} dur={tDone - tCount} color={ROLE.buying} size={TYPE.stat} />
      </Pod>
      {done > 0.001 && done < 0.999 && <div style={{position: 'absolute', left: PX, top: POD3, width: PW, height: PH, borderRadius: CARD.radius, border: `3px solid ${ROLE.buying}`, transform: `scale(${1 + 0.12 * done})`, opacity: 0.9 * (1 - done)}} />}

      {/* the chip in flight: lifts off the dial, bulges out to the right, docks beside the ÷ */}
      {flying && [0.16, 0.11, 0.07, 0.035].map((lag, i) => {
        const q = Math.max(0, fly - lag);
        return <div key={i} style={{position: 'absolute', left: pathX(q) - 14, top: pathY(q) - 14, width: 28, height: 28, borderRadius: 14, background: ROLE.rent, opacity: 0.35 - i * 0.08, filter: 'blur(4px)'}} />;
      })}
      {flying && <Chip cx={pathX(fly)} cy={pathY(fly)} text={level.toFixed(1)} color={ROLE.rent} scale={1 + 0.12 * Math.sin(Math.PI * fly)} glow={0.9} />}

      {/* the answer in words, then the source, in the last free rows above the bottom safe line */}
      <div style={{position: 'absolute', left: PX, top: POD3 + PH + 14, width: PW, textAlign: 'center', opacity: worth, transform: `translateY(${(1 - worth) * 10}px)`, fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.caption, color: C.text}}>what your pay is really worth at average U.S. prices</div>
      <Enter at={rel[0] + 24} style={{left: PX, top: 1566}}>
        <div style={{fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.footnote, color: C.muted, opacity: 0.85}}>Source: {SRC.bea}</div>
      </Enter>
    </div>
  );
};
