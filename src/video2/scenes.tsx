import React from 'react';
import {Img, staticFile} from 'remotion';
import {useDesignFrame} from '../clock';
import {C, mix} from '../theme';
import {glide, ramp, roll, settleSoft, slam, tween} from '../motion';
import {CoinStack} from '../components/CoinStack';
import {CARD, FONT, MOTION, ROLE, ROLE_LABEL, TYPE, coinsFor, defocus, heroShadow} from './system';
import {MetroMap} from './MetroMap';
import {ChapterTag, Dial, Enter, CountMoney, IndexBar, Label, Pill, Meta, RankSlam, Source, SourceFooter, Tag, Card} from './parts';
import {SRC} from './sources';
import {MaskLine, MaskWords} from '../components/MaskText';
import {END_SCREEN_SECONDS, METROS, Metro, byRank, cue, d, group, money, shownName} from './layout';
import {MethodFormula} from './MethodFormula';
import {breakBeats, cityBeats, coldBeats, methodBeats, outroBeats, twistBeats} from './beats';

export const Stack: React.FC<{dollars: number; at: number; color: string; left: number; top: number; ref10?: boolean; scale?: number; dropFrom?: number; gap?: boolean}> = ({dollars, at, color, left, top, ref10 = true, scale = 1, dropFrom, gap}) => (
  <div style={{position: 'absolute', left, top, transform: `scale(${scale})`, transformOrigin: '0% 0%'}}>
    <CoinStack count={coinsFor(dollars)} max={12} appearAt={at} color={color} refLineAt={ref10 ? 10 : undefined} refLabel="$50,000" width={170} dropFrom={dropFrom} gapColor={gap ? color : undefined} />
  </div>
);

/* ------------------------------------------------------------------ "lost to prices" ghost stack */
// Where the finished coin stack sits on screen (Stack at left 625, top 450, scale 1): centre x, and the y of a coin face N coins up.
const GHOST_RX = 77, GHOST_RY = 19, GHOST_PITCH = 24.6;
// measured on a render: for a Stack at (left, top) the stack's centre is left + 85 and the base coin face is top + 326
const GHOST_DX = 85, GHOST_DY = 326;

/**
 * Behind a city's coin stack: a dashed ghost of the full $50,000 stack, and the difference drawn as a band between the real
 * stack's top and the ghost's top (red = lost to prices, mint = extra buying power), with a bracket and a label that counts up.
 * The ghost fades in as the coins start to fall, the band fills upward once they have landed.
 */
export const GhostStack: React.FC<{dollars: number; at: number; left: number; top: number}> = ({dollars, at, left, top}) => {
  const f = useDesignFrame();
  const GHOST_X = left + GHOST_DX;
  const faceY = (n: number) => top + GHOST_DY - GHOST_PITCH * n;
  const diff = dollars - 50000;
  if (diff === 0) return null;
  const good = diff > 0;
  const col = good ? ROLE.buying : ROLE.loss;
  const realN = Math.min(12, coinsFor(dollars)), ghostN = coinsFor(50000);
  const yReal = faceY(realN), yGhost = faceY(ghostN);
  const yTop = Math.min(yReal, yGhost), yBot = Math.max(yReal, yGhost);
  const tBand = at + Math.ceil(Math.min(realN, ghostN)) * 3 + 14;
  const o = tween(f, at - 4, 16);
  const fill = tween(f, tBand, 22, glide);
  const brk = tween(f, tBand + 6, 14, glide);
  const L = GHOST_X - GHOST_RX, R = GHOST_X + GHOST_RX, B = faceY(0);
  const bx = L - 30; // bracket and label sit left of the stack (the city name is on its right)
  // Short gaps (under 70 px): the label stands centred above the stack, clear of the title block and the figure on the left,
  // with a vertical dotted leader that ends exactly on the top rim of the band. Taller gaps keep the bracket on the left.
  const short = yBot - yTop < 70;
  const LAB_H = 86, LEAD = 40;
  const labY = Math.max(96, yTop - GHOST_RY - LEAD - LAB_H);
  const rimY = yTop - GHOST_RY;
  const dash = '7 9';
  const amount = Math.round(Math.abs(diff) * tween(f, tBand + 8, 26, roll));
  const id = `ghost${good ? 'g' : 'l'}`;
  return (
    <>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <defs>
          <pattern id={`${id}h`} width={10} height={10} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={10} height={10} fill={col} fillOpacity={0.16} />
            <line x1={0} y1={0} x2={0} y2={10} stroke={col} strokeOpacity={0.55} strokeWidth={3} />
          </pattern>
          <clipPath id={`${id}c`}><rect x={L - 4} y={yBot + GHOST_RY - (yBot - yTop + GHOST_RY * 2) * fill} width={R - L + 8} height={(yBot - yTop + GHOST_RY * 2) * fill} /></clipPath>
        </defs>
        {/* the ghost of the full $50,000 stack */}
        <g opacity={0.8 * o} fill="none" stroke="#fff" strokeOpacity={0.4} strokeWidth={2} strokeDasharray={dash} strokeLinecap="round">
          <path d={`M ${L} ${B} L ${L} ${yGhost}`} />
          <path d={`M ${R} ${B} L ${R} ${yGhost}`} />
          <ellipse cx={GHOST_X} cy={yGhost} rx={GHOST_RX} ry={GHOST_RY} />
          <path d={`M ${L} ${B} A ${GHOST_RX} ${GHOST_RY} 0 0 0 ${R} ${B}`} />
        </g>
        {/* the difference: a hatched band between the two tops */}
        <g clipPath={`url(#${id}c)`} opacity={tween(f, tBand, 6)}>
          <path d={`M ${L} ${yTop} L ${L} ${yBot} A ${GHOST_RX} ${GHOST_RY} 0 0 0 ${R} ${yBot} L ${R} ${yTop} A ${GHOST_RX} ${GHOST_RY} 0 0 0 ${L} ${yTop} Z`} fill={`url(#${id}h)`} />
          <ellipse cx={GHOST_X} cy={yTop} rx={GHOST_RX} ry={GHOST_RY} fill={col} fillOpacity={0.16} stroke={col} strokeOpacity={0.9} strokeWidth={2.5} />
        </g>
        {/* bracket on the right of the band */}
        <g opacity={brk} stroke={col} strokeWidth={3} strokeLinecap="round" fill="none">
          {yBot - yTop >= 70 ? (
            <path d={`M ${bx + 10} ${yTop} H ${bx} V ${yBot} H ${bx + 10}`} strokeDasharray="1 0" style={{filter: `drop-shadow(0 0 8px ${col}88)`}} />
          ) : (
            <>
              <path d={`M ${GHOST_X} ${labY + LAB_H + 6} V ${rimY - 4}`} strokeDasharray="2 8" strokeWidth={2.5} />
              <circle cx={GHOST_X} cy={rimY} r={4.5} fill={col} stroke="none" />
            </>
          )}
        </g>
      </svg>
      <Enter at={tBand + 6} style={short ? {left: GHOST_X - 220, width: 440, top: labY, textAlign: 'center'} : {right: 1920 - (bx - 22), top: (yTop + yBot) / 2 - 38, textAlign: 'right'}}>
        <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.label, color: col, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', textShadow: `0 0 22px ${col}66`}}>{good ? '+' : '−'}{money(amount)}</div>
        <div style={{fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.footnote, color: C.muted, letterSpacing: '0.02em', whiteSpace: 'nowrap'}}>{good ? 'extra buying power' : 'lost to prices'}</div>
      </Enter>
    </>
  );
};

/* ------------------------------------------------------------------ cold open */
export const ColdOpen: React.FC = () => {
  const f = useDesignFrame();
  const {g, tOther, tOnly, tFirst, tGap, tWinner, tStops, tTitle} = coldBeats();
  const rel = g.rel;
  const hou = byRank(1), mia = byRank(10);
  const gap = hou.buyingPower50k - mia.buyingPower50k;
  const split = tween(f, tOther, 30, glide);
  const crack = tween(f, tStops, 14, slam);
  const X0 = 160; // left edge of the Person A column; matches FOOTER.left so the caption and Source line below share one left edge
  const SHIFT = 108; // vertical: the pair starts this far lower (frame-centred), settles up as the first figure arrives
  const HS = 310; // horizontal: the pair starts this far right (frame-centred), glides left to make room as THE GAP arrives
  const settle = tween(f, tFirst - 10, 26, glide);
  const hsettle = tween(f, tGap - 12, 30, glide);
  const colB = 575; // column B offset from column A
  const cA = X0 + 255, cB = cA + colB; // column centres: card, avatar block, coin stack and figure all share one centre per person
  const CW = 500, CT = 60, CH = 830; // card width, top, height
  const AVS = 128; // avatar circle diameter
  const pair = [
    {key: 'A', cx: cA, at: 0, labelAt: 4, salaryAt: rel[0] + 30, figAt: tFirst, to: hou.buyingPower50k, color: ROLE.buying, flip: false, ring: ROLE.buying},
    {key: 'B', cx: cB, at: 6, labelAt: 10, salaryAt: rel[0] + 36, figAt: tOnly, to: mia.buyingPower50k, color: ROLE.loss, flip: true, ring: ROLE.loss},
  ];
  const badge: React.CSSProperties = {position: 'absolute', right: -6, bottom: -6, width: 48, height: 48, borderRadius: 24, background: C.navy3, border: `2px solid ${C.text}`, color: C.text, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.caption, lineHeight: '44px', textAlign: 'center', boxShadow: '0 6px 14px rgba(2,6,14,0.5)'};
  const hair = 'linear-gradient(90deg, transparent, rgba(255,255,255,0.16) 18%, rgba(255,255,255,0.16) 82%, transparent)';
  return (
    <>
      {/* Pair: two cards (same CARD tokens as the rest of the video), each with a ringed portrait, the salary, the coin stack and the
          buying-power figure. Final layout y 60-960. It starts centred in the frame on both axes (SHIFT lower, HS to the right) and settles
          into place as the figures and then THE GAP arrive. Card rims light up mint / red when each person's figure lands. */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${(1 - hsettle) * HS}px, ${(1 - settle) * SHIFT}px) scale(${1 + 0.035 * ramp(f, 0, tStops, (t) => t * t * (3 - 2 * t))})`, transformOrigin: '50% 52%'}}>
        {pair.map((P) => {
          const lit = tween(f, P.figAt, 14, glide);
          const ringC = lit > 0.5 ? P.ring : '#8DA2BB'; // neutral until each person's figure lands, so the red does not give the reveal away
          const cardLeft = P.cx - CW / 2;
          return (
            <React.Fragment key={P.key}>
              <Enter at={P.at} weight="heavy" rise={26} style={{left: cardLeft, top: CT, width: CW, height: CH}}>
                <div style={{position: 'absolute', inset: 0, borderRadius: CARD.radius + 8, background: CARD.fill, border: `1.5px solid ${CARD.rim}`, boxShadow: CARD.shadow}} />
                <div style={{position: 'absolute', inset: 0, borderRadius: CARD.radius + 8, border: `1.5px solid ${P.ring}AA`, boxShadow: `0 0 36px ${P.ring}2A, inset 0 0 60px ${P.ring}10`, opacity: lit * (0.8 + 0.2 * Math.sin(f / 16 + (P.flip ? 1.6 : 0)))}} />
                <div style={{position: 'absolute', left: 36, right: 36, top: 232, height: 1, background: hair}} />
              </Enter>
              {/* portrait in a ring, with the A / B badge on its rim */}
              <Enter at={P.at} idle={2} rise={14} style={{left: cardLeft + 36, top: 92}}>
                <div style={{position: 'relative', width: AVS + 8, height: AVS + 8}}>
                  <div style={{width: AVS + 8, height: AVS + 8, borderRadius: '50%', padding: 4, boxSizing: 'border-box', background: `linear-gradient(135deg, ${ringC}EE 0%, rgba(255,255,255,0.18) 55%, rgba(255,255,255,0.05) 100%)`, boxShadow: `0 10px 26px rgba(2,6,14,0.5), 0 0 30px ${ringC}30`}}>
                    <div style={{width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', position: 'relative', background: `radial-gradient(circle at 50% 30%, ${C.navy1} 0%, ${C.navy3} 100%)`}}>
                      <Img src={staticFile(P.flip ? 'avatar-b.png' : 'avatar.png')} style={{position: 'absolute', width: 168, left: -20, top: 10}} />
                    </div>
                  </div>
                  <div style={badge}>{P.key}</div>
                </div>
              </Enter>
              <Enter at={P.labelAt} style={{left: cardLeft + 36 + AVS + 8 + 28, top: 100}}>
                <Meta>Person {P.key}</Meta>
              </Enter>
              <Enter at={P.salaryAt} style={{left: cardLeft + 36 + AVS + 8 + 28, top: 146}}>
                <div style={{lineHeight: 1, letterSpacing: '-0.01em'}}><CountMoney from={0} to={50000} at={P.salaryAt} dur={26} color={C.text} size={TYPE.name} /></div>
                <Label size={TYPE.caption} style={{marginTop: 6}}>a year</Label>
              </Enter>
              <Stack dollars={P.key === 'A' ? 50000 : 50000 - (50000 - mia.buyingPower50k) * split} at={P.key === 'A' ? 4 : 10} color={P.key === 'A' ? ROLE.buying : split > 0.5 ? ROLE.loss : ROLE.buying} left={P.cx - 102} top={282} scale={1.2} dropFrom={70} ref10={false} />
              <Enter at={P.figAt} style={{left: cardLeft, top: 722, width: CW}}>
                <div style={{textAlign: 'center'}}>
                  <Meta size={TYPE.footnote} style={{marginBottom: 10}}>Buying power</Meta>
                  <CountMoney from={50000} to={P.to} at={P.figAt} color={P.color} size={TYPE.title} />
                </div>
              </Enter>
            </React.Fragment>
          );
        })}
        <Enter at={8} style={{left: (cA + cB) / 2 - 30, top: 420}}>
          <div style={{width: 60, height: 60, borderRadius: 30, background: C.navy3, border: `1.5px solid ${CARD.rim}`, boxShadow: CARD.shadow, color: C.muted, fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.footnote, letterSpacing: '0.06em', lineHeight: '57px', textAlign: 'center'}}>VS</div>
        </Enter>
        <Enter at={rel[1] + 20} style={{left: X0 + 10, top: 920, width: cB - cA + CW - 20, textAlign: 'center'}}><Label size={TYPE.caption}>buys this much at average U.S. prices</Label></Enter>
      </div>
      <SourceFooter items={[{at: rel[1] + 20, text: SRC.beaCalc}]} />
      <div style={{position: 'absolute', left: 1292, top: 255, opacity: tween(f, tGap, 8), transform: `scale(${1 + (1 - tween(f, tGap, 14, slam)) * 0.8})`, transformOrigin: '0% 50%'}}>
        <div style={{fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.label, color: C.muted}}>THE GAP</div>
        <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.number, color: ROLE.loss, textShadow: `0 0 ${(40 + 26 * (0.5 + 0.5 * Math.sin(Math.max(0, f - tGap - 24) / 14))).toFixed(1)}px ${ROLE.loss}88`, fontVariantNumeric: 'tabular-nums'}}>{money(gap * tween(f, tGap, 26, roll))}</div>
        <div style={{fontFamily: FONT.text, fontSize: TYPE.caption, color: C.text}}>just from where they live</div>
      </div>
      <Enter at={tWinner} style={{left: 1292, top: 655}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
          <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.figure, color: crack > 0.5 ? C.muted : ROLE.buying, transform: `rotate(${crack * -8}deg)`}}>#1</div>
          <Label color={C.text} size={TYPE.caption}>{crack > 0.5 ? 'stops winning' : '10 metros ranked'}</Label>
        </div>
      </Enter>
      <Enter at={tTitle} weight="heavy" rise={0} style={{left: 0, top: 0, width: 1920, height: 1080, background: 'rgba(5,14,29,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.number, color: C.text}}><MaskWords text="Let's start at the bottom." start={tTitle + 4} step={5} dur={20} /></div>
      </Enter>
    </>
  );
};

/* ------------------------------------------------------------------ method */
export const Method: React.FC = () => {
  const f = useDesignFrame();
  const {g, tDial, tAbove, tSal, tMul, tDiv, tFly, tLand, tCount, tDone, tWorth, tRent, tGoods, tServ, tSources, tMap, tMapOut} = methodBeats();
  const rel = g.rel;
  const mapIn = tween(f, tMap, 22, glide) * (1 - tween(f, tMapOut, 14));
  return (
    <>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - mapIn, transform: `scale(${1 + 0.025 * ramp(f, 0, tMap, (t) => t * t * (3 - 2 * t))})`, transformOrigin: '50% 45%'}}>
      <ChapterTag n={1} title="The method" at={6} />
      <Enter at={rel[0] + 24} style={{left: 160, top: 140}}><Dial value={byRank(10).bea.allItems} at={tDial} width={700} /></Enter>
      <SourceFooter items={[{at: rel[0] + 24, text: SRC.bea}]} />
      <Enter at={rel[0] + 10} style={{left: 960, top: 190}}>
        <div style={{fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.label, color: C.text, width: 800}}>Bureau of Economic Analysis<br /><span style={{color: C.muted}}>price level of every metro area</span></div>
      </Enter>
      <Enter at={tAbove} style={{left: 960, top: 360}}>
        <div style={{fontFamily: FONT.text, fontSize: TYPE.label, color: C.text, lineHeight: 1.5}}>
          <span style={{color: ROLE.rent}}>Above 100</span> prices run higher<br /><span style={{color: ROLE.buying}}>Below 100</span> prices run lower
        </div>
      </Enter>
      {/* how to read the dial: the same 114.2 reading, said as a percentage, in the free band under the text above and clear of the formula below (top 640) */}
      <Enter at={tAbove + 12} style={{left: 960, top: 505, width: 800}}>
        <Card accent={ROLE.rent} padding="14px 28px">
          <Meta size={TYPE.footnote}>How to read it</Meta>
          <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.label, color: C.text, marginTop: 4, whiteSpace: 'nowrap'}}>
            <span style={{color: ROLE.rent, fontVariantNumeric: 'tabular-nums'}}>{(100 + (byRank(10).bea.allItems - 100) * tween(f, tAbove + 14, 30, roll)).toFixed(1)}</span> <span style={{color: C.muted}}>=</span> <span style={{fontVariantNumeric: 'tabular-nums'}}>{((byRank(10).bea.allItems - 100) * tween(f, tAbove + 14, 30, roll)).toFixed(1)}</span>% above average
          </div>
        </Card>
      </Enter>
      {/* the calculation, built step by step on the voice (MethodFormula.tsx): salary, x 100, the dial's 114.2 flies in as the divisor, the answer counts down */}
      <MethodFormula beats={{tSal, tMul, tDiv, tFly, tLand, tCount, tDone, tWorth}} salary={50000} priceLevel={byRank(10).bea.allItems} power={byRank(10).buyingPower50k} dial={{x: 514, y: 577}} />
      <div style={{position: 'absolute', left: 160, top: 852, width: 1300}}>
        <div style={{display: 'flex', gap: 36}}>
          <Enter at={tRent} style={{position: 'relative'}}><Pill text={ROLE_LABEL.rent} color={ROLE.rent} /></Enter>
          <Enter at={tGoods} style={{position: 'relative'}}><Pill text={ROLE_LABEL.goods} color={ROLE.goods} /></Enter>
          <Enter at={tServ} style={{position: 'relative'}}><Pill text="Other services" color={ROLE.services} /></Enter>
        </div>
      </div>
      <Enter at={rel[2] + 60} style={{left: 160, top: 925}}><Label>2024 data · metro areas, not just city limits</Label></Enter>
      <Enter at={tSources} style={{left: 1040, top: 925, width: 800}}><Source text={SRC.chips.bea} /><Source text={SRC.chips.rent} /><Source text={SRC.chips.wage} /></Enter>
      </div>
      <MetroMap at={tMap} out={tMapOut} />
    </>
  );
};

/**
 * The "why": the one price component that moves this city's price level the most, in the direction of its overall level
 * (a pricey city: the biggest component above average; a cheap one: the biggest below). Computed from the same BEA numbers
 * the bars show, so it never says anything the bars do not.
 */
/** every bar that is not the story of its city: one dim slate, so colour only ever points at what the voiceover is talking about */
export const BAR_DIM = '#7C8FAE';
export const driverOf = (m: Metro) => {
  const parts = [
    {key: 'rent', label: ROLE_LABEL.rent, v: m.bea.rents, color: ROLE.rent},
    {key: 'goods', label: ROLE_LABEL.goods, v: m.bea.goods, color: ROLE.goods},
    {key: 'services', label: ROLE_LABEL.services, v: m.bea.otherServices, color: ROLE.services},
  ];
  const up = m.bea.allItems >= 100;
  const best = parts.reduce((a, b) => ((up ? b.v - a.v : a.v - b.v) > 0 ? b : a));
  const pct = Math.round(Math.abs(best.v - 100));
  return {text: `${best.label}: ${pct}% ${best.v >= 100 ? 'above' : 'below'} average, the biggest ${up ? 'cost driver' : 'saver'}`, short: `${best.key === 'services' ? 'Services' : best.label} ${best.v >= 100 ? '+' : '−'}${pct}% vs avg · biggest ${up ? 'driver' : 'saver'}`, color: best.color, key: best.key};
};

/* ------------------------------------------------------------------ one city of the countdown */
const PIN_X = 960, PIN_Y = 640, STACK_TOP = 242; // map pin (PIN_SCREEN in MetroMap) and the stack box top that puts the coins' base ~12 px above the pin's y
// The stack no longer stands ON the pin (it hid the city on the map). It stands beside it, to the right, in the free band between the
// left text block (ends ~x 750) and the right column (starts x 1230): centre PIN_X + 130, so it spans ~1005-1175, and a dotted leader links the pin to it.
const STACK_DX = 130, STACK_CX = PIN_X + STACK_DX;

/**
 * Left-column note: a bold figure on line 1 and a short caption on line 2, in one rounded card. Replaces the old single-line Tag/Pill for
 * these notes: their width followed the text ("$2,400 more than #7 Washington, DC" ran to ~680 px, past the wage card that starts at x 720),
 * so on cities with long names they overlapped the card. Two lines keep the widest case near 400 px, so the right edge stays at about x 560,
 * with 160 px of clear air before the card, whatever the city is called.
 */
export const NoteCard: React.FC<{top: number; at: number; color: string; head: string; sub: string; left?: number}> = ({top, at, color, head, sub, left = 160}) => (
  <Enter at={at} style={{left, top}}>
    <div style={{display: 'inline-block', maxWidth: 500, boxSizing: 'border-box', border: `1.5px solid ${color}`, borderRadius: 26, background: `${color}1A`, padding: '10px 26px 12px'}}>
      <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.caption, lineHeight: 1.15, color, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>{head}</div>
      <div style={{fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.footnote, lineHeight: 1.3, color: C.text, opacity: 0.85, letterSpacing: '0.02em', whiteSpace: 'nowrap', marginTop: 2}}>{sub}</div>
    </div>
  </Enter>
);

/** Dotted leader from the city's map pin to a small ground marker under the coin stack, so the pin stays visible and the stack still reads as "this city". */
const PinLeader: React.FC<{at: number; color: string}> = ({at, color}) => {
  const f = useDesignFrame();
  const o = tween(f, at - 4, 16), draw = tween(f, at, 22, glide);
  const x0 = PIN_X + 18, x1 = STACK_CX - 10;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o}}>
      <path d={`M ${x0} ${PIN_Y} H ${x0 + (x1 - x0) * draw}`} stroke={color} strokeOpacity={0.85} strokeWidth={2.5} strokeDasharray="2 8" strokeLinecap="round" fill="none" />
      <ellipse cx={STACK_CX} cy={PIN_Y} rx={26} ry={7} fill="none" stroke={color} strokeOpacity={0.8 * draw} strokeWidth={2.5} />
    </svg>
  );
};
/** Closing "so what" card for each city, in the free band between the coin stack and the right column. Two beats ~5 s apart so the long
 *  tail of each city keeps moving: (1) a ring fills to the share of the median wage that goes to rent, (2) the median wage next to what it
 *  is worth after prices. Only figures from metros.json are used. */
export const CityTail: React.FC<{m: Metro; at: number; at2: number; frames: number; box?: {left: number; top: number; width: number}}> = ({m, at, at2, frames, box = {left: 720, top: 724, width: 490}}) => {
  const f = useDesignFrame();
  if (at > frames - 30) return null;
  const share = m.rentShareOfWagePct, hot = share > 40;
  const col = hot ? ROLE.rent : ROLE.goods;
  const first = tween(f, at, 14) * (1 - tween(f, at2 - 8, 10));
  const second = tween(f, at2, 14);
  const prog = tween(f, at + 8, 44, roll);
  const R = 62, CIRC = 2 * Math.PI * R;
  const pulse = 0.5 + 0.5 * Math.sin(f / 6);
  const wage = m.wage.medianAnnual, after = m.wageAfterPrices;
  const dl = after - wage, up = dl >= 0;
  const grow = tween(f, at2 + 6, 36, glide);
  const val = wage + dl * tween(f, at2 + 12, 40, roll);
  const bar = (w: number, c: string, o = 0.9) => <div style={{height: 20, width: w * 220, borderRadius: 10, background: c, opacity: o}} />;
  return (
    <Enter at={at} style={{left: box.left, top: box.top, width: box.width}}>
      <Card accent={second > 0.5 ? ROLE.wage : col} padding="18px 22px" style={{height: 236, position: 'relative', overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: '18px 22px', opacity: first, transform: `translateY(${(1 - first) * 8}px)`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
            <svg width={140} height={140} viewBox="0 0 150 150" style={{flex: 'none'}}>
              <circle cx={75} cy={75} r={R} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={14} />
              <circle cx={75} cy={75} r={R} fill="none" stroke={col} strokeWidth={14} strokeLinecap="round" strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - (Math.min(share, 100) / 100) * prog)} transform="rotate(-90 75 75)" style={{filter: `drop-shadow(0 0 ${6 + pulse * 8}px ${col})`}} />
              <text x={75} y={86} textAnchor="middle" fill={C.text} fontSize={36} fontWeight={700} fontFamily={FONT.num}>{(share * prog).toFixed(0)}%</text>
            </svg>
            <div>
              <Meta color={col} size={TYPE.footnote} style={{whiteSpace: 'nowrap'}}>Rent vs. wage</Meta>
              <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.name, color: C.text, whiteSpace: 'nowrap', marginTop: 6}}>{(share * 12 / 100 * prog).toFixed(1)}</div>
              <Meta size={TYPE.footnote} style={{whiteSpace: 'nowrap'}}>months of pay</Meta>
            </div>
          </div>
        </div>
        <div style={{position: 'absolute', inset: '18px 22px', opacity: second, transform: `translateY(${(1 - second) * 8}px)`}}>
          <Meta color={ROLE.wage} size={TYPE.footnote} style={{whiteSpace: 'nowrap'}}>Wage vs. after prices</Meta>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12}}>
            {bar(grow, ROLE.wage, 0.55)}
            <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.footnote, color: C.muted, fontVariantNumeric: 'tabular-nums'}}>{money(wage)}</div>
          </div>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10}}>
            {bar(grow * (after / wage), up ? C.emerald : ROLE.loss)}
            <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.caption, color: C.text, fontVariantNumeric: 'tabular-nums'}}>{money(val)}</div>
          </div>
          <div style={{marginTop: 14, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.caption, color: up ? C.emerald : ROLE.loss, whiteSpace: 'nowrap', opacity: tween(f, at2 + 40, 10)}}>{up ? '▲ +' : '▼ −'}{money(Math.abs(dl))} a year</div>
        </div>
      </Card>
    </Enter>
  );
};

/** Rank 1 bridge into the twist: ten identical $50,000 bars (what the countdown assumed) slide to each city's real median wage,
 *  with a +/- change chip per row. Plain gradients, no filters. */
const WageMorph: React.FC<{at: number; morphAt: number; outAt: number}> = ({at, morphAt, outAt}) => {
  const f = useDesignFrame();
  const vis = tween(f, at, 14) * (1 - tween(f, outAt, 10));
  if (vis <= 0.001) return null;
  const rows = [...METROS].sort((a, b) => a.rank - b.rank);
  const trackL = 520, trackW = 900, maxV = 75000, rowH = 64, top0 = 250;
  const p = tween(f, morphAt, 46, glide);
  const x50 = trackL + (50000 / maxV) * trackW;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: '#050e1d', opacity: vis}}>
      <div style={{position: 'absolute', left: 160, top: 96, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.title, color: C.text, whiteSpace: 'nowrap'}}>
        <span style={{opacity: 1 - p}}>{p < 0.5 ? 'Everyone earns $50,000?' : ''}</span>
        <span style={{opacity: p}}>{p >= 0.5 ? 'Wages differ by city' : ''}</span>
      </div>
      <div style={{position: 'absolute', left: x50 - 1, top: top0 - 18, width: 0, height: rows.length * rowH + 20, borderLeft: `2px dashed ${C.muted}`, opacity: 0.6}} />
      <div style={{position: 'absolute', left: x50 - 100, width: 200, textAlign: 'center', top: top0 - 58, fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.caption, color: C.muted}}>$50,000</div>
      {rows.map((m, i) => {
        const rowIn = tween(f, at + 4 + i * 3, 14, glide);
        const v = 50000 + (m.wage.medianAnnual - 50000) * p;
        const delta = m.wage.medianAnnual - 50000;
        return (
          <div key={m.rank} style={{position: 'absolute', left: 160, top: top0 + i * rowH, width: 1600, height: 44, display: 'flex', alignItems: 'center', opacity: rowIn, transform: `translateX(${(1 - rowIn) * -30}px)`}}>
            <div style={{width: 360, fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.label, color: C.text, whiteSpace: 'nowrap'}}>{shownName(m)}</div>
            <div style={{width: trackW, height: 22, position: 'relative'}}>
              <div style={{position: 'absolute', left: 0, top: 0, height: 22, width: (v / maxV) * trackW, borderRadius: 11, background: `linear-gradient(90deg, ${mix(ROLE.wage, '#0b1830', 0.55)}, ${ROLE.wage})`, opacity: 0.85}} />
            </div>
            <div style={{width: 190, textAlign: 'right', fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.caption, color: C.text, fontVariantNumeric: 'tabular-nums'}}>{money(Math.round(v))}</div>
            <div style={{width: 150, textAlign: 'right', fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.footnote, color: delta >= 0 ? C.emerald : ROLE.loss, opacity: p, fontVariantNumeric: 'tabular-nums'}}>{delta >= 0 ? '+' : '−'}{money(Math.abs(delta))}</div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 160, top: 920, fontFamily: FONT.text, fontWeight: 500, fontSize: TYPE.footnote, color: C.muted, opacity: p}}>Median annual wage · BLS OEWS May 2024 · before taxes</div>
    </div>
  );
};

export const CityScene: React.FC<{rank: number}> = ({rank}) => {
  const f = useDesignFrame();
  const m = byRank(rank);
  const {g: cg, tPower, tDial, tRentBar, tGoodsBar, tServBar, tRent, tWin, tRemember, tTail, tTail2} = cityBeats(rank);
  const tBars = tDial;
  const power = m.buyingPower50k;
  const diff = power - 50000;
  const good = diff >= 0;
  const atAvg = diff === 0;
  // One hero per beat: once the next beat's elements start entering, the previous beat's elements quiet down
  // (shrink a little, nudge toward the corner, dim slightly) instead of all three staying full-size at once.
  // The ladder, the NEXT teaser and the locator map are gone: the persistent map camera (MapCamera, mounted by Video2
  // behind this scene) now shows where each city is, flying in from the previous one at the start of every scene.
  const recede1 = tween(f, tDial, MOTION.recedeFrames, glide);
  const recede2 = tween(f, tRentBar, MOTION.recedeFrames, glide);
  const srcItems = [
    {at: tPower + 24, text: SRC.beaCalc},
    {at: tBars + 10, text: SRC.bea},
    {at: tRent, text: SRC.rent},
    ...(rank === 7 ? [{at: tRemember, text: SRC.wage}] : []),
    ...(tWin >= 0 ? [{at: tWin, text: SRC.beaCalc}] : []),
  ];
  return (
    <>
      <SourceFooter items={srcItems} />
      {/* Rank 10 only. Stacked above the rank number there is no room (safe top 54 + the tag's ~31 px leaves its bottom at ~85, the
          number's box starts at 100), so it sits beside it instead, on the right column's left edge (x 1000), same baseline as the
          other acts' tags. The number ends near x 945, so there is ~55 px of clear air between them. */}
      {rank === 10 && <ChapterTag n={2} title="The countdown" at={10} leaveAt={100} />}
      {/* The coin stack stands BESIDE the city's map pin (STACK_DX to the right), never on it, so the pin and the coast stay visible in every
          city; a dotted leader links the pin to a ground marker under the stack. It recedes like the group above it (smaller, softer) but
          about its own base, so it stays put. */}
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${STACK_CX}px ${STACK_TOP + 330}px`, transform: `scale(${1 - 0.2 * recede1})`, opacity: 1 - 0.22 * recede1}}>
        <PinLeader at={tPower} color={good ? ROLE.buying : ROLE.loss} />
        <GhostStack dollars={power} at={tPower} left={STACK_CX - 85} top={STACK_TOP} />
        <Stack dollars={power} at={tPower} color={good ? ROLE.buying : ROLE.loss} left={STACK_CX - 85} top={STACK_TOP} gap={!atAvg} />
      </div>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1 - 0.28 * recede1}) translate(${-recede1 * 50}px, ${-recede1 * 28}px)`, transformOrigin: '0% 0%', opacity: 1 - 0.22 * recede1}}>
        {/* soft dark scrim behind the rank number and the city name, so state borders never cut through them (plain gradient, no filter) */}
        <div style={{position: 'absolute', left: 60, top: 90, width: 780, height: 340, opacity: tween(f, 0, 14), background: 'radial-gradient(ellipse closest-side at 50% 50%, rgba(5,14,29,0.8) 0%, rgba(5,14,29,0.8) 55%, rgba(5,14,29,0) 100%)', pointerEvents: 'none'}} />
        <div style={{position: 'absolute', left: 160, top: 128}}><RankSlam text={`#${rank}`} at={0} /></div>
        <div style={{position: 'absolute', left: 160, top: 326, fontFamily: FONT.num, fontWeight: 700, fontSize: shownName(m).length > 10 ? TYPE.name : TYPE.title, color: C.text, whiteSpace: 'nowrap'}}><MaskLine start={10} dur={20}>{shownName(m)}</MaskLine></div>
        {/* soft dark scrim behind the label and the figure, so coastlines and borders on the map never cut through the text (plain gradient, no filter) */}
        <div style={{position: 'absolute', left: 90, top: 430, width: 660, height: 280, opacity: tween(f, tPower, 14), background: 'radial-gradient(ellipse closest-side at 50% 50%, rgba(5,14,29,0.8) 0%, rgba(5,14,29,0.8) 55%, rgba(5,14,29,0) 100%)', pointerEvents: 'none'}} />
        <Enter at={tPower} style={{left: 160, top: 456}}><Meta size={TYPE.caption}>Buying power of $50,000</Meta></Enter>
        <div style={{position: 'absolute', left: 160, top: 500}}>
          <CountMoney from={50000} to={power} at={tPower} color={good ? ROLE.buying : ROLE.loss} size={TYPE.figure} />
        </div>
        {atAvg ? (
          <Enter at={tPower + 24} style={{left: 160, top: 640}}><Label color={C.text}>RIGHT AT THE AVERAGE</Label></Enter>
        ) : null /* the gap is shown once, beside the stack (GhostStack's label), not repeated here */}
      </div>
      {/* soft dark scrims, same recipe as the one behind the buying-power figure: right column (price level, dial, bars) and the wage card,
          so coastlines and borders on the map never cut through the numbers (plain gradients, no filter) */}
      <div style={{position: 'absolute', left: 1080, top: 100, width: 840, height: 900, opacity: tween(f, tBars - 6, 16), background: 'radial-gradient(ellipse closest-side at 50% 50%, rgba(5,14,29,0.78) 0%, rgba(5,14,29,0.78) 70%, rgba(5,14,29,0) 100%)', pointerEvents: 'none'}} />
      <div style={{position: 'absolute', left: 600, top: 680, width: 760, height: 360, opacity: tween(f, tTail, 16), background: 'radial-gradient(ellipse closest-side at 50% 50%, rgba(5,14,29,0.72) 0%, rgba(5,14,29,0.72) 65%, rgba(5,14,29,0) 100%)', pointerEvents: 'none'}} />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1 - 0.06 * recede2})`, transformOrigin: '0% 0%', opacity: 1 - 0.18 * recede2}}>
        <div style={{position: 'absolute', left: 1310, top: 330}}><Dial value={m.bea.allItems} at={tBars} width={420} hideValue /></div>
        <Enter at={tBars + 10} style={{left: 1230, top: 208, width: 580}}>
          <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 24}}>
            <Meta size={TYPE.caption}>Price level</Meta>
            <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.stat, color: m.bea.allItems > 100 ? ROLE.rent : ROLE.buying}}>{m.bea.allItems.toFixed(1)}</div>
          </div>
        </Enter>
      </div>
      {/* top 607 (was 625): the 100 markers hang 8 px below each track, so the last bar now ends about 46 px above the driver pill (968), not 28 */}
      <div style={{position: 'absolute', left: 1230, top: 607, display: 'flex', flexDirection: 'column', gap: 20}}>
        <IndexBar label={ROLE_LABEL.rent} value={m.bea.rents} color={driverOf(m).key === 'rent' ? ROLE.rent : BAR_DIM} at={tRentBar} hero={driverOf(m).key === 'rent'} width={580} />
        <IndexBar label={ROLE_LABEL.goods} value={m.bea.goods} color={driverOf(m).key === 'goods' ? ROLE.goods : BAR_DIM} at={tGoodsBar} hero={driverOf(m).key === 'goods'} width={580} />
        <IndexBar label="Other services" value={m.bea.otherServices} color={driverOf(m).key === 'services' ? ROLE.services : BAR_DIM} at={tServBar} hero={driverOf(m).key === 'services'} width={580} />
      </div>
      {rank !== 7 && rank !== 1 && (
        <Enter at={tServBar + 24} style={{left: 1230, top: 968}}><Pill text={driverOf(m).short} color={driverOf(m).color} size={TYPE.footnote} /></Enter>
      )}
      {rank < 10 && (
        // a different line per city: how far this city's $50,000 goes beyond the one revealed just before it (pure arithmetic on the same buying-power figures).
        // Two lines (NoteCard) so a long name can never reach the wage card at x 720; top 690 keeps ~20 px of air above the rent pill (806).
        <NoteCard top={690} at={tServBar + 36} color={ROLE.buying} head={`+${money(power - byRank(rank + 1).buyingPower50k)}`} sub={`more than #${rank + 1} ${shownName(byRank(rank + 1))}`} />
      )}
      <Enter at={tRent} style={{left: 160, top: 806}}>
        <Pill text={`Median rent ${money(m.census.medianGrossRent)}/mo`} color={ROLE.rent} />
      </Enter>
      <CityTail m={m} at={tTail} at2={tTail2} frames={cg.frames} />
      {rank === 7 && <NoteCard top={880} at={tRemember} color={ROLE.wage} head={`Median wage ${money(m.wage.medianAnnual)}`} sub="remember this" />}
      {tWin >= 0 && <NoteCard top={880} at={tWin} color={C.text} head={`+${money(power - byRank(10).buyingPower50k)}`} sub="more than Miami" />}
      {rank === 1 && (() => {
        // the bridge into the twist: the bars stand equal on "...everyone as earning fifty thousand dollars" (last clip, hou_f),
        // then slide to the real wages on "what happens"
        const tEq = cue(cg, 'fifty', cg.rel[5] + 150, {from: 5});
        const tSlide = cue(cg, 'happens', tEq + 140, {from: 5});
        return <WageMorph at={tEq} morphAt={tSlide} outAt={cg.frames - 14} />;
      })()}
    </>
  );
};

/* ------------------------------------------------------------------ rent vs paycheck */
const RB_ROW_W = 1600, RB_MON_W = 270; // row width and the new "months of pay" column
/** Recap strip for the rent-break scene: the six cities revealed so far (#10 to #5) land one by one, then the four still to come are teased
 *  as locked slots. It fills the empty band under the chart title while the voice sets up the rent question, and clears before the rows fill in. */
const CountdownRecap: React.FC = () => {
  const f = useDesignFrame();
  const {tRecap, tRecapStep, tTease, tRecapOut} = breakBeats();
  const out = 1 - tween(f, tRecapOut, 10);
  if (out <= 0) return null;
  const done = [10, 9, 8, 7, 6, 5].map((r) => byRank(r));
  const pulse = 0.5 + 0.5 * Math.sin(f / 6);
  const tScan = tRecap + 6 * tRecapStep + 10;
  const lit = f >= tScan ? Math.floor((f - tScan) / 20) % 6 : -1; // a glow steps along the revealed cities
  return (
    <div style={{position: 'absolute', inset: 0, opacity: out}}>
      <Enter at={tRecap - 6} style={{left: 160, top: 292}}><Meta size={TYPE.footnote}>Revealed so far · #10 → #5</Meta></Enter>
      {done.map((m, i) => {
        const good = m.buyingPower50k >= 50000;
        const c = good ? ROLE.buying : ROLE.loss;
        const on = i === lit;
        return (
          <Enter key={m.rank} at={tRecap + i * tRecapStep} style={{left: 160 + i * 270, top: 330, width: 250}}>
            <Card accent={on ? c : undefined} padding="14px 18px" style={{height: 170, boxShadow: on ? `0 0 ${18 + pulse * 18}px ${c}88` : undefined}}>
              <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.name, color: C.muted}}>#{m.rank}</div>
              <div style={{fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.caption, color: C.text, whiteSpace: 'nowrap', marginTop: 4}}>{shownName(m)}</div>
              <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.caption, color: c, marginTop: 10, whiteSpace: 'nowrap'}}>{money(m.buyingPower50k)}</div>
            </Card>
          </Enter>
        );
      })}
      <Enter at={tTease - 6} style={{left: 160, top: 540}}><Meta color={ROLE.wage} size={TYPE.footnote}>Top 4 coming</Meta></Enter>
      {[4, 3, 2, 1].map((r, i) => {
        const p = tween(f, tTease + i * 8, 16, slam);
        const o = tween(f, tTease + i * 8, 8);
        return (
          <div key={r} style={{position: 'absolute', left: 160 + i * 406, top: 578, width: 380, height: 120, borderRadius: 18, border: `2px dashed ${ROLE.wage}`, boxSizing: 'border-box', opacity: o * (0.55 + 0.25 * Math.sin(f / 8 - i)), transform: `scale(${1 + (1 - p) * 0.12})`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, background: 'rgba(120,160,255,0.05)'}}>
            <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.name, color: C.muted}}>#{r}</div>
            <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.stat, color: ROLE.wage, opacity: 0.6 + pulse * 0.4}}>?</div>
          </div>
        );
      })}
    </div>
  );
};

export const RentBreak: React.FC = () => {
  const f = useDesignFrame();
  const {tMiami, tLA, tNote} = breakBeats();
  const rows = [...METROS].sort((a, b) => b.rentShareOfWagePct - a.rentShareOfWagePct);
  return (
    <>
      <div style={{position: 'absolute', left: 160, top: 70, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.title, color: ROLE.rent}}>
        <MaskWords text="A year of rent vs. the typical paycheck" start={4} step={4} dur={18} />
      </div>
      <CountdownRecap />
      {/* axis: faint gridlines every 10 %, the 40 % threshold drawn as a dashed white line; numbers along the bottom */}
      {(() => {
        const trackL = 160 + 360, trackW = RB_ROW_W - 360 - 120 - RB_MON_W, rowsTop = 196, rowsH = 9 * 68 + 36;
        const on = tween(f, tMiami - 4, 16);
        const x40 = trackL + (40 / 60) * trackW, zoneW = (trackW * 20) / 60, wipe = tween(f, tMiami + 6, 26, glide);
        return (
          <>
            {/* the "over 40 %" zone: a faint amber wash from the threshold to the end of the axis, wiping rightward as the line appears (plain gradient, no filter) */}
            <div style={{position: 'absolute', left: x40, top: rowsTop - 14, width: zoneW * wipe, height: rowsH + 28, borderRadius: '0 14px 14px 0', background: `linear-gradient(90deg, ${ROLE.rent}30, ${ROLE.rent}0c)`, opacity: on}} />
            {[0, 10, 20, 30, 40, 50, 60].map((v) => {
              const x = trackL + (v / 60) * trackW, thr = v === 40;
              return (
                <React.Fragment key={v}>
                  <div style={{position: 'absolute', left: x - (thr ? 1.5 : 0.5), top: rowsTop - 14, width: thr ? 3 : 1, height: rowsH + 28, background: thr ? 'transparent' : 'rgba(255,255,255,0.07)', borderLeft: thr ? '3px dashed rgba(232,238,247,0.75)' : undefined, opacity: on}} />
                  <div style={{position: 'absolute', left: x - 60, width: 120, textAlign: 'center', top: rowsTop + rowsH + 18, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.footnote, color: thr ? C.text : C.muted, opacity: on * (thr ? 1 : 0.75), fontVariantNumeric: 'tabular-nums'}}>{v}%</div>
                </React.Fragment>
              );
            })}
          </>
        );
      })()}
      {rows.map((m, i) => {
        const at = i === 0 ? tMiami : tLA + (i - 1) * 8;
        const p = tween(f, at, 26, settleSoft);
        const hot = m.rentShareOfWagePct > 40;
        const pct = Math.max(0, (m.rentShareOfWagePct / 60) * 100 * p);
        // mix() takes hex colours and returns rgb(): build every shade from a hex base (mixing a mix gave NaN and a black bar).
        const barFrom = hot ? mix(ROLE.rent, C.navy3, 0.3) : mix(ROLE.goods, C.navy3, 0.45);
        const barTo = hot ? mix(ROLE.rent, '#ffffff', 0.3) : mix(ROLE.goods, '#ffffff', 0.05);
        return (
          <div key={m.rank} style={{position: 'absolute', left: 160, top: 196 + i * 68, width: RB_ROW_W, opacity: tween(f, at, 8), display: 'flex', alignItems: 'center'}}>
            <div style={{width: 360, fontFamily: FONT.text, fontWeight: hot ? 700 : 600, fontSize: TYPE.caption, color: hot ? C.text : C.muted}}>{shownName(m)}</div>
            <div style={{flex: 1, height: 36, borderRadius: 18, background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.11))', boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.38)', border: '1px solid rgba(255,255,255,0.06)', boxSizing: 'border-box', position: 'relative'}}>
              <div style={{position: 'absolute', left: 0, top: 2, width: `${pct}%`, height: 30, borderRadius: 15, background: `linear-gradient(90deg, ${barFrom}, ${barTo})`, boxShadow: `inset 0 2px 0 rgba(255,255,255,0.32)${hot ? `, 0 0 24px ${ROLE.rent}55` : ''}`}} />
              {pct > 3 && <div style={{position: 'absolute', top: 10, left: `calc(${pct}% - 12px)`, width: 14, height: 14, borderRadius: 7, background: '#fff', opacity: hot ? 0.92 : 0.5, boxShadow: hot ? `0 0 14px 3px ${ROLE.rent}` : 'none'}} />}
            </div>
            <div style={{width: 120, textAlign: 'right', fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.label, color: hot ? ROLE.rent : C.muted, fontVariantNumeric: 'tabular-nums', textShadow: hot ? `0 0 20px ${ROLE.rent}66` : undefined}}>{(m.rentShareOfWagePct * Math.min(1, p)).toFixed(0)}%</div>
            <div style={{width: RB_MON_W, textAlign: 'right', fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.caption, color: C.muted, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>{((m.rentShareOfWagePct * 12 / 100) * Math.min(1, p)).toFixed(1)} months of pay</div>
          </div>
        );
      })}
      <Enter at={tNote} style={{left: 160, top: 958}}><Tag text="OUR OWN CALCULATION · 12 × Census ACS 2024 rent ÷ BLS OEWS May 2024 median wage, before taxes" size={TYPE.footnote} /></Enter>
      <Enter at={tNote + 6} style={{left: 160 + 360 + (40 / 60) * (RB_ROW_W - 360 - 120 - RB_MON_W) - 320, top: 894, width: 640, textAlign: 'center', whiteSpace: 'nowrap'}}><Label size={TYPE.footnote}>dashed line = 40%, our own threshold</Label></Enter>
    </>
  );
};

/* ------------------------------------------------------------------ the twist */
/** Rank change chip: slams in, green up-arrow for a climb, red down-arrow for a drop. */
const RankChip: React.FC<{from: number; to: number; at: number; size?: number}> = ({from, to, at, size = TYPE.name}) => {
  const f = useDesignFrame();
  const p = tween(f, at, 14, slam);
  const up = to < from, same = to === from;
  const col = same ? C.muted : up ? C.emerald : ROLE.loss;
  return (
    <div style={{display: 'inline-block', marginTop: size < 44 ? 0 : 10, opacity: tween(f, at, 6), transform: `scale(${1 + (1 - p) * 0.6})`, transformOrigin: '100% 50%', fontFamily: FONT.num, fontWeight: 700, fontSize: size, color: col, whiteSpace: 'nowrap'}}>
      {same ? '•' : up ? '▲' : '▼'} #{from} → #{to}{same ? '' : ` (${up ? '+' : '−'}${Math.abs(from - to)})`}
    </div>
  );
};

export const Twist: React.FC = () => {
  const f = useDesignFrame();
  const {g, tBadge, tHou, tDC, tNY, tMia, tPill} = twistBeats();
  const rel = g.rel;
  const rowH = 80, top0 = 190;
  const stage = f >= tMia ? 4 : f >= tNY ? 3 : f >= tDC ? 2 : f >= tHou ? 1 : 0;
  const hou = byRank(1), dc = byRank(7), ny = byRank(8), phl = byRank(3), mia = byRank(10);
  const featured: Metro[] = stage === 1 ? [hou] : stage === 2 ? [dc] : stage === 3 ? [ny, phl] : stage >= 4 ? [mia] : [];
  // rank movement: emerald up / red down. Mint (ROLE.buying) is reserved for buying power, so it never means "moved up".
  const UP = C.emerald;
  const avgWage = METROS.reduce((a, m) => a + m.wageAfterPrices, 0) / METROS.length;
  const BAR_W = 300; // bar track width; the +/- change label gets its own lane right after the track, so it never touches a bar end or the average line
  const maxV = 65000; // bars start at $0, so a $5k gap looks like a $5k gap
  // metros whose after-price paycheck is the same to the nearest $100 are shown as ties, so ranks 4/5 and 7/8 are not read as real gaps
  const byTwist = [...METROS].sort((x, y) => x.twistRank - y.twistRank);
  const tiePairs = byTwist.slice(1).map((m, i) => [byTwist[i], m] as const).filter(([a, b]) => Math.abs(a.wageAfterPrices - b.wageAfterPrices) < 50);
  const pulse = 0.5 + 0.5 * Math.sin(f / 7);
  const changed = Math.round(METROS.filter((m) => m.twistRank !== m.rank).length * tween(f, tHou, 60, roll));
  return (
    <>
      <Enter at={tHou} style={{left: 1390, top: 150}}><Meta size={TYPE.footnote}>Ranks changed</Meta></Enter>
      <Enter at={tHou} style={{left: 1690, top: 128}}>
        <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.stat, color: ROLE.wage, fontVariantNumeric: 'tabular-nums'}}>{changed}/10</div>
      </Enter>
      <ChapterTag n={3} title="The twist" at={4} />
      <Enter at={4} style={{left: 160, top: 98}}>
        <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.stat, color: ROLE.wage}}>
          {f >= tHou ? 'Paycheck after prices' : 'Same ranking…'}
        </div>
      </Enter>
      <Enter at={tBadge} style={{left: 960, top: 70}}><Pill text="OUR OWN CALCULATION · wage ÷ price level" color={ROLE.wage} size={TYPE.caption} /></Enter>
      <Enter at={rel[1] + 60} style={{left: 1330, top: 812, width: 490}}><Label color={C.text} size={TYPE.caption}>Atlanta/Chicago and Dallas/Phoenix are within about $20 of each other: treat each pair as a tie.</Label></Enter>
      {/* pre-phase: a scanner line sweeps the buying-power table while the voice sets up the twist */}
      {f > 40 && f < tHou && (
        <div style={{position: 'absolute', left: 160, width: 1000, height: 3, top: top0 + ((f - 40) % 150) / 150 * (10 * rowH - 10), borderRadius: 2, background: `linear-gradient(90deg, transparent, ${ROLE.wage}, transparent)`, boxShadow: `0 0 24px ${ROLE.wage}`, opacity: 0.8 * tween(f, 40, 20)}} />
      )}
      {f < tHou - 8 && (
        <Enter at={Math.min(150, tHou - 40)} style={{left: 1330, top: 300, width: 490}}>
          <div style={{opacity: 1 - tween(f, tHou - 16, 8)}}>
            <Tag text="What do people actually earn?" color={ROLE.wage} size={TYPE.caption} />
          </div>
        </Enter>
      )}
      {METROS.map((m) => {
        const stag = (m.rank - 1) * 6;
        const p = tween(f, tHou + stag, 30, glide);
        const mover = m.twistRank !== m.rank;
        const y = top0 + ((m.rank - 1) + (m.twistRank - m.rank) * p) * rowH;
        const value = m.buyingPower50k + (m.wageAfterPrices - m.buyingPower50k) * p;
        const lit = featured.includes(m);
        const dim = f < tPill && featured.length > 0 && !lit;
        const col = f >= tHou ? (m.twistRank < m.rank ? UP : m.twistRank > m.rank ? ROLE.loss : C.text) : C.text;
        const shownRank = p > 0.5 ? m.twistRank : m.rank;
        const eIn = tween(f, 6 + stag, 24, glide); // rows fly in one after another
        const barIn = tween(f, 14 + stag, 34, glide); // bars grow from $0
        const flip = 1 + 0.35 * Math.max(0, 1 - Math.abs(p - 0.5) * 8); // rank numeral pops as it flips
        const delta = m.wageAfterPrices - m.buyingPower50k;
        const dCol = delta >= 0 ? UP : ROLE.loss;
        return (
          <React.Fragment key={m.rank}>
            {/* motion trail: three echoes lag behind a moving row */}
            {mover && [1, 2, 3].map((k) => {
              const pk = tween(f, tHou + stag + k * 3, 30, glide);
              const yk = top0 + ((m.rank - 1) + (m.twistRank - m.rank) * pk) * rowH;
              const o = (0.3 / k) * Math.min(1, (1 - pk) * 6) * Math.min(1, p * 6);
              return <div key={k} style={{position: 'absolute', left: 160, top: yk, height: rowH - 10, width: 1000, borderRadius: 14, background: `${col}33`, border: `1.5px solid ${col}`, opacity: o}} />;
            })}
            <div style={{position: 'absolute', left: 160, top: y, height: rowH - 10, width: 1000, display: 'flex', alignItems: 'center', borderRadius: 14, padding: '0 16px', overflow: 'hidden', opacity: eIn * (dim ? 0.45 : 1), transform: `translateX(${(1 - eIn) * -70}px) scale(${lit ? 1.015 + pulse * 0.01 : 1})`, background: lit ? `${col}22` : CARD.fill, border: `1.5px solid ${lit ? col : CARD.rim}`, boxShadow: lit ? `0 0 ${16 + pulse * 22}px ${col}77` : 'none'}}>
              <div style={{width: 60, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.label, color: col, transform: `scale(${flip})`, transformOrigin: '30% 50%'}}>{shownRank}</div>
              <div style={{width: 300, fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.caption, color: C.text}}>{shownName(m)}</div>
              <div style={{position: 'relative', width: BAR_W, height: 22}}>
                {/* the "before" bar stays as a dashed outline so you see the bar race from old to new */}
                {mover && <div style={{position: 'absolute', left: 0, top: 0, width: (m.buyingPower50k / maxV) * BAR_W * barIn, height: 22, borderRadius: 11, border: `2px dashed ${C.muted}`, boxSizing: 'border-box', opacity: 0.75 * tween(f, tHou + stag, 12)}} />}
                <div style={{position: 'absolute', left: 0, top: 0, width: (value / maxV) * BAR_W * barIn, height: 22, borderRadius: 11, background: lit ? col : ROLE.wage, opacity: lit ? 0.6 + pulse * 0.3 : 0.5}} />
              </div>
              <div style={{marginLeft: 'auto', fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.caption, color: C.text, fontVariantNumeric: 'tabular-nums'}}>{money(value)}</div>
              {mover && (
                <div style={{position: 'absolute', left: 16 + 60 + 300 + BAR_W + 14, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.footnote, color: dCol, opacity: tween(f, tHou + stag + 24, 12), whiteSpace: 'nowrap'}}>
                  {delta >= 0 ? '+' : '−'}{money(Math.abs(delta))}
                </div>
              )}
              {lit && <div style={{position: 'absolute', top: 0, bottom: 0, width: 170, left: ((f * 9) % 1500) - 250, background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.2), transparent)'}} />}
            </div>
          </React.Fragment>
        );
      })}
      {/* thin reference marker at the average paycheck after prices (bars start at $0) */}
      <div style={{position: 'absolute', left: 160 + 16 + 60 + 300 + (avgWage / maxV) * BAR_W, top: top0 - 6, width: 0, height: 10 * rowH, borderLeft: `2px dashed ${C.muted}`, opacity: 0.55 * tween(f, tHou + 40, 20)}} />
      <svg width={150} height={1080} style={{position: 'absolute', left: 1166, top: 0, opacity: tween(f, tHou + 40, 20), overflow: 'visible'}}>
        {METROS.map((m) => {
          const p = tween(f, tHou + (m.rank - 1) * 6, 30, glide);
          const yNew = top0 + ((m.rank - 1) + (m.twistRank - m.rank) * p) * rowH + (rowH - 10) / 2;
          const yOld = top0 + (m.rank - 1) * rowH + (rowH - 10) / 2;
          const c = m.twistRank < m.rank ? UP : m.twistRank > m.rank ? ROLE.loss : C.muted;
          return (
            <g key={`slope-${m.rank}`}>
              <path d={`M 0 ${yNew} C 50 ${yNew}, 50 ${yOld}, 100 ${yOld}`} fill="none" stroke={c} strokeWidth={m.twistRank === m.rank ? 2 : 3.5} strokeOpacity={m.twistRank === m.rank ? 0.5 : 0.95} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tween(f, tHou + (m.rank - 1) * 6 + 4, 26)} />
              {m.twistRank !== m.rank && p > 0 && p < 1 && <circle cx={0} cy={yNew} r={7} fill={c} style={{filter: `drop-shadow(0 0 8px ${c})`}} />}
              <text x={112} y={yOld + 9} fill={C.muted} fontSize={TYPE.caption} fontWeight={700} fontFamily={FONT.num}>{m.rank}</text>
            </g>
          );
        })}
      </svg>
      <Enter at={tHou + 40} style={{left: 1250, top: top0 - 46}}><Meta color={C.text} size={TYPE.label} style={{opacity: 1}}>Was</Meta></Enter>
      <SourceFooter items={[{at: tHou, text: `${SRC.afterPrices} · bars start at $0 · wages are before taxes`}]} />
      {tiePairs.map(([a, b]) => {
        const y1 = top0 + (a.twistRank - 1) * rowH + 6, y2 = top0 + b.twistRank * rowH - 16;
        const o = tween(f, tHou + 80, 16);
        return (
          <React.Fragment key={`tie-${a.rank}-${b.rank}`}>
            <svg width={40} height={y2 - y1 + 4} style={{position: 'absolute', left: 116, top: y1 - 2, opacity: o, overflow: 'visible'}}>
              <path d={`M 34 2 H 12 V ${y2 - y1 + 2} H 34`} fill="none" stroke={C.text} strokeOpacity={0.75} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div style={{position: 'absolute', left: 100, top: (y1 + y2) / 2 - 30, opacity: o, fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.footnote, letterSpacing: 3, color: C.text, writingMode: 'vertical-rl', transform: 'rotate(180deg)'}}>TIE</div>
          </React.Fragment>
        );
      })}
      {featured.map((m, i) => {
        const two = featured.length > 1;
        const at0 = stage === 1 ? tHou + 10 : stage === 2 ? tDC : stage === 3 ? tNY + i * 40 : tMia;
        return (
          <Enter key={`${stage}-${m.rank}`} at={at0} style={{left: 1330, top: two ? 235 + i * 255 : 250, width: 490}}>
            <Card accent={ROLE.wage} padding={two ? '16px 20px' : 24}>
              {two ? (
                <>
                  <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between'}}>
                    <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.label, color: C.text, whiteSpace: 'nowrap'}}>{shownName(m)}</div>
                    <RankChip from={m.rank} to={m.twistRank} at={at0 + 60} size={TYPE.caption} />
                  </div>
                  {/* two stacked rows (label left, figure right) so neither the label nor the figure can wrap or run past the card edge */}
                  {[
                    {label: 'Median wage', color: ROLE.wage, node: <span style={{color: ROLE.wage}}>{money(m.wage.medianAnnual)}</span>},
                    {label: 'After prices', color: C.text, node: <CountMoney from={m.wage.medianAnnual} to={m.wageAfterPrices} at={at0 + 20} dur={36} color={C.text} size={TYPE.name} />},
                  ].map((r, k) => (
                    <div key={r.label} style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, marginTop: k === 0 ? 10 : 2, whiteSpace: 'nowrap'}}>
                      <Meta color={r.color} size={TYPE.footnote} style={{whiteSpace: 'nowrap', letterSpacing: '0.05em'}}>{r.label}</Meta>
                      <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.name, fontVariantNumeric: 'tabular-nums', textAlign: 'right'}}>{r.node}</div>
                    </div>
                  ))}
                </>
              ) : (
                <>
                  <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.name, color: C.text}}>{shownName(m)}</div>
                  <Meta color={ROLE.wage} size={TYPE.caption} style={{whiteSpace: 'nowrap'}}>Median wage</Meta>
                  <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.stat, color: ROLE.wage, whiteSpace: 'nowrap'}}>{money(m.wage.medianAnnual)}</div>
                  <Meta color={C.text} size={TYPE.caption} style={{whiteSpace: 'nowrap', marginTop: 8}}>After prices</Meta>
                  <div style={{whiteSpace: 'nowrap'}}><CountMoney from={m.wage.medianAnnual} to={m.wageAfterPrices} at={at0 + 20} dur={36} color={C.text} size={TYPE.stat} /></div>
                  <RankChip from={m.rank} to={m.twistRank} at={at0 + 60} />
                </>
              )}
            </Card>
          </Enter>
        );
      })}
      <Enter at={tPill} style={{left: 1330, top: 735}}>
        <Tag text="Cheapest isn't automatically best" color={C.text} size={TYPE.caption} />
      </Enter>
    </>
  );
};

/* ------------------------------------------------------------------ takeaway */
/** Each rule card is two columns: the message on the left (x 160-940), the evidence as a panel on the right (x ~1000-1760), vertically centred. */
const TakeawayPanel: React.FC<{at: number; left: number; top: number; width: number; height: number; accent?: string; children?: React.ReactNode}> = ({at, left, top, width, height, accent, children}) => (
  <Enter at={at} style={{left, top, width, height}}>
    <Card accent={accent} padding={0} style={{width, height, position: 'relative'}}>{children}</Card>
  </Enter>
);

/** Header for each takeaway rule: an icon that draws itself in, the rule title, and a line that draws out under it with a bright dot that
 *  keeps travelling along it, so the long hold on each rule always has something moving. */
const RULE_ICON: Record<'coin' | 'house' | 'offer', string[]> = {
  coin: ['M24 6a18 18 0 1 0 0.01 0z', 'M24 13v22', 'M29 18c-1-1.5-3-2.2-5-2.2-3 0-5 1.4-5 3.6s2 3 5 3.6 5 1.4 5 3.6-2 3.6-5 3.6c-2 0-4-.8-5-2.2'],
  house: ['M5 23L24 7l19 16', 'M10 20v21h28V20', 'M20 41V29h8v12'],
  offer: ['M6 18a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z', 'M18 14v-4h12v4', 'M6 27h36'],
};
const RuleHead: React.FC<{at: number; color: string; kind: 'coin' | 'house' | 'offer'; text: string}> = ({at, color, kind, text}) => {
  const f = useDesignFrame();
  const L = 900;
  const draw = tween(f, at + 10, 36, glide);
  const loop = ((f - at - 50) % 110) / 110; // the dot travels again and again after the line is drawn
  const dotX = f < at + 46 ? L * draw : f > at + 50 ? L * loop : L;
  return (
    <>
      <Enter at={at} style={{left: 160, top: 104}}>
        <svg width={60} height={60} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" style={{filter: `drop-shadow(0 0 8px ${color}88)`}}>
          {RULE_ICON[kind].map((d0, i) => <path key={i} d={d0} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tween(f, at + 4 + i * 8, 30)} />)}
        </svg>
      </Enter>
      <Enter at={at} style={{left: 240, top: 120}}><Label color={color} size={TYPE.name}>{text}</Label></Enter>
      <div style={{position: 'absolute', left: 160, top: 186, width: L * draw, height: 4, borderRadius: 2, background: `linear-gradient(90deg, ${color}, ${color}00)`, boxShadow: `0 0 14px ${color}66`}} />
      {f > at + 10 && <div style={{position: 'absolute', left: 160 + dotX - 7, top: 181, width: 14, height: 14, borderRadius: 7, background: '#fff', boxShadow: `0 0 16px 4px ${color}`, opacity: f > at + 50 ? Math.sin(loop * Math.PI) : 1}} />}
    </>
  );
};

export const Takeaway: React.FC = () => {
  const f = useDesignFrame();
  const {rel} = group('s05_');
  const mia = byRank(10), hou = byRank(1), dc = byRank(7);
  const over40 = METROS.filter((m) => m.rentShareOfWagePct > 40).length;
  const wageUp = (dc.wage.medianAnnual / hou.wage.medianAnnual - 1) * 100;
  const priceUp = (dc.bea.allItems / hou.bea.allItems - 1) * 100;
  const card = (i: number) => ({opacity: tween(f, rel[i], 10) * (1 - (i < 3 ? tween(f, rel[i + 1] - 6, 8) : 0))});
  const ranked = [...METROS].sort((a, b) => b.rentShareOfWagePct - a.rentShareOfWagePct);
  const lost = 50000 - mia.buyingPower50k;
  const track = 'rgba(255,255,255,0.07)';
  // Rule 1: salary vs what it buys in Miami
  const buyAt = rel[0] + 140;
  const buyNow = 50000 + (mia.buyingPower50k - 50000) * tween(f, buyAt, MOTION.countFrames, roll);
  // Rule 3: vertical bars
  const BAR_MAX = 330;
  const pulseT = 0.5 + 0.5 * Math.sin(f / 9);
  return (
    <>
      <ChapterTag n={4} title="The takeaway" at={4} />

      {/* RULE 1 */}
      <div style={{position: 'absolute', inset: 0, ...card(0)}}>
        <RuleHead at={rel[0]} color={ROLE.buying} kind="coin" text="RULE 1 · compare what salaries buy" />
        <Enter at={rel[0] + 60} style={{left: 160, top: 330}}>
          <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.title, color: C.text, whiteSpace: 'nowrap'}}>$50,000 <span style={{color: C.muted}}>×</span> 100 <span style={{color: C.muted}}>÷</span> <span style={{color: ROLE.rent}}>{mia.bea.allItems.toFixed(1)}</span></div>
          <Label size={TYPE.caption} style={{marginTop: 10}}>your salary × 100 ÷ your city's price level</Label>
        </Enter>
        <div style={{position: 'absolute', left: 100, top: 520, width: 760, height: 220, opacity: tween(f, buyAt + MOTION.countFrames, 20) * (0.35 + 0.35 * pulseT), background: `radial-gradient(ellipse closest-side, ${ROLE.loss}55, transparent)`}} />
        <div style={{position: 'absolute', left: 160, top: 560}}><CountMoney from={50000} to={mia.buyingPower50k} at={buyAt} color={ROLE.loss} size={TYPE.number} /></div>
        <Enter at={buyAt} style={{left: 160, top: 725}}><Label size={TYPE.label}>what $50,000 buys in Miami</Label></Enter>
        <TakeawayPanel at={rel[0] + 60} left={1110} top={300} width={650} height={470}>
          <div style={{position: 'absolute', left: 44, top: 44, right: 44}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
              <Label color={C.text} size={TYPE.label}>Your salary</Label>
              <span style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.label, color: ROLE.buying, fontVariantNumeric: 'tabular-nums'}}>$50,000</span>
            </div>
            <div style={{height: 40, borderRadius: 20, background: track, marginTop: 14}}>
              <div style={{height: 40, borderRadius: 20, width: `${100 * tween(f, rel[0] + 80, 30, glide)}%`, background: `linear-gradient(90deg, ${ROLE.buying}99, ${ROLE.buying})`, boxShadow: `0 0 22px ${ROLE.buying}55`}} />
            </div>
          </div>
          <div style={{position: 'absolute', left: 44, top: 200, right: 44}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
              <Label color={C.text} size={TYPE.label} style={{whiteSpace: 'nowrap'}}>Buys in Miami</Label>
              <span style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.label, color: ROLE.loss, fontVariantNumeric: 'tabular-nums', opacity: f >= buyAt ? 1 : 0}}>{money(buyNow)}</span>
            </div>
            <div style={{height: 40, borderRadius: 20, background: track, marginTop: 14}}>
              <div style={{height: 40, borderRadius: 20, width: `${(buyNow / 50000) * 100 * (f >= buyAt ? 1 : 0)}%`, background: `linear-gradient(90deg, ${ROLE.loss}99, ${ROLE.loss})`, boxShadow: `0 0 22px ${ROLE.loss}55`}} />
            </div>
          </div>
          <Enter at={buyAt + MOTION.countFrames} style={{left: 44, top: 340}}><Pill text={`${money(lost)} less than it looks`} color={ROLE.loss} size={TYPE.caption} /></Enter>
        </TakeawayPanel>
      </div>

      {/* RULE 2 */}
      <div style={{position: 'absolute', inset: 0, ...card(1)}}>
        <RuleHead at={rel[1]} color={ROLE.rent} kind="house" text="RULE 2 · put rent next to your pay" />
        <Enter at={rel[1] + 30} style={{left: 160, top: 330}}>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 24, whiteSpace: 'nowrap'}}>
            <span style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.hero, color: ROLE.rent, lineHeight: 1, textShadow: heroShadow(ROLE.rent)}}>{over40}</span>
            <span style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.title, color: C.muted}}>of 10</span>
          </div>
        </Enter>
        <Enter at={rel[1] + 90} style={{left: 160, top: 600, width: 740}}>
          <div style={{fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.label, lineHeight: 1.3, color: C.text}}>cities where a year of typical rent takes over 40% of the typical wage, before taxes</div>
        </Enter>
        <TakeawayPanel at={rel[1] + 10} left={960} top={200} width={800} height={728}>
          <div style={{position: 'absolute', left: 28 + 250 + (40 / 60) * 380 - 40, top: 14, width: 80, textAlign: 'center', fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.footnote, color: ROLE.rent, opacity: tween(f, rel[1] + 60, 12)}}>40%</div>
          <div style={{position: 'absolute', left: 28 + 250 + (40 / 60) * 380, top: 50, height: 10 * 64 - 4, borderLeft: `2px dashed ${ROLE.rent}99`, opacity: tween(f, rel[1] + 60, 12)}} />
          {ranked.map((m, i) => {
            const at = rel[1] + 30 + i * 4;
            const hot = m.rentShareOfWagePct > 40;
            const col = hot ? ROLE.rent : ROLE.goods;
            return (
              <Enter key={m.rank} at={at} rise={14} style={{left: 28, top: 60 + i * 64, width: 744, height: 56}}>
                <div style={{display: 'flex', alignItems: 'center', height: 56}}>
                  <span style={{width: 250, fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.caption, color: hot ? C.text : C.muted, whiteSpace: 'nowrap'}}>{shownName(m)}</span>
                  <div style={{width: 380, height: 30, borderRadius: 15, background: track}}>
                    <div style={{height: 30, borderRadius: 15, width: (m.rentShareOfWagePct / 60) * 380 * tween(f, at, 30, glide), background: `linear-gradient(90deg, ${col}77, ${col})`, boxShadow: i === 0 && f > at + 30 ? `0 0 ${20 + pulseT * 30}px ${col}` : hot ? `0 0 18px ${col}55` : undefined}} />
                  </div>
                  <span style={{width: 86, textAlign: 'right', fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.label, fontVariantNumeric: 'tabular-nums', color: col}}>{(m.rentShareOfWagePct * tween(f, at, 30, roll)).toFixed(0)}%</span>
                </div>
              </Enter>
            );
          })}
        </TakeawayPanel>
      </div>

      {/* RULE 3 */}
      <div style={{position: 'absolute', inset: 0, ...card(2)}}>
        <RuleHead at={rel[2]} color={ROLE.wage} kind="offer" text="RULE 3 · judge a job offer the same way" />
        <Enter at={rel[2] + 20} style={{left: 160, top: 250}}><Meta>Washington vs Houston</Meta></Enter>
        <Enter at={rel[2] + 40} style={{left: 160, top: 310}}>
          <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.number, lineHeight: 1.05, color: ROLE.wage, fontVariantNumeric: 'tabular-nums', textShadow: heroShadow(ROLE.wage)}}>+{(wageUp * tween(f, rel[2] + 40, MOTION.countFrames * 2.5, roll)).toFixed(0)}%</div>
          <Label color={ROLE.wage} size={TYPE.label}>median wage</Label>
        </Enter>
        <Enter at={rel[2] + 90} style={{left: 160, top: 560}}>
          <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.number, lineHeight: 1.05, color: ROLE.rent, fontVariantNumeric: 'tabular-nums', textShadow: heroShadow(ROLE.rent)}}>+{(priceUp * tween(f, rel[2] + 90, MOTION.countFrames, roll)).toFixed(0)}%</div>
          <Label color={ROLE.rent} size={TYPE.label}>prices</Label>
        </Enter>
        <Enter at={rel[2] + 150} style={{left: 160, top: 850}}><Pill text={`Pay grows ${wageUp > priceUp ? 'faster' : 'slower'} than prices: ${Math.abs(wageUp - priceUp).toFixed(0)} points`} color={wageUp > priceUp ? ROLE.buying : ROLE.loss} size={TYPE.caption} /></Enter>
        <TakeawayPanel at={rel[2] + 20} left={1000} top={250} width={760} height={580}>
          <div style={{position: 'absolute', left: 48, right: 48, top: 60 + BAR_MAX + 4, height: 2, background: 'rgba(255,255,255,0.22)'}} />
          {[{v: wageUp, c: ROLE.wage, at: rel[2] + 40, x: 110, label: 'Wages'}, {v: priceUp, c: ROLE.rent, at: rel[2] + 90, x: 430, label: 'Prices'}].map((b) => {
            const h = Math.max(10, (b.v / Math.max(wageUp, priceUp)) * BAR_MAX * tween(f, b.at, 36, glide));
            return (
              <React.Fragment key={b.label}>
                <div style={{position: 'absolute', left: b.x, width: 220, top: 60 + BAR_MAX + 4 - h, height: h, borderRadius: '18px 18px 0 0', background: `linear-gradient(0deg, ${b.c}66, ${b.c})`, boxShadow: `0 0 28px ${b.c}44`, opacity: f >= b.at ? 1 : 0}} />
                <div style={{position: 'absolute', left: b.x, width: 220, top: 60 + BAR_MAX + 30, textAlign: 'center', fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.label, color: b.c}}>{b.label}</div>
              </React.Fragment>
            );
          })}
        </TakeawayPanel>
      </div>

      {/* CLOSING */}
      <div style={{position: 'absolute', inset: 0, ...card(3)}}>
        <Enter at={rel[3]} style={{left: 160, top: 250, width: 800}}>
          <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.title, lineHeight: 1.1, color: C.text}}>Medians for each metro area, 2024.</div>
          <div style={{fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.name, lineHeight: 1.2, color: C.muted, marginTop: 24}}>Your own situation will differ.</div>
          <Label size={TYPE.caption} style={{marginTop: 24}}>Wages are before taxes; rent is the metro median.</Label>
        </Enter>
        <Enter at={rel[3] + 40} style={{left: 160, top: 760, width: 800}}>
          <div style={{lineHeight: 2}}><Source text={SRC.chips.bea} /><Source text={SRC.chips.rent} /><Source text={SRC.chips.wage} /><Source text="formula + sources in description" /></div>
        </Enter>
        <TakeawayPanel at={rel[3] + 20} left={1040} top={250} width={720} height={540}>
          <div style={{position: 'absolute', left: 44, top: 36}}><Meta>The three rules</Meta></div>
          {[
            {n: 1, c: ROLE.buying, t: 'Compare what salaries buy'},
            {n: 2, c: ROLE.rent, t: 'Put rent next to your pay'},
            {n: 3, c: ROLE.wage, t: 'Judge offers the same way'},
          ].map((r, i) => (
            <React.Fragment key={r.n}>
            {i < 2 && <div style={{position: 'absolute', left: 80, top: 110 + i * 130 + 78, width: 3, height: 50 * tween(f, rel[3] + 54 + i * 24, 16), background: `linear-gradient(${r.c}, ${r.c}00)`}} />}
            <Enter at={rel[3] + 40 + i * 24} rise={16} style={{left: 44, top: 110 + i * 130, width: 632}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 28}}>
                <div style={{width: 76, height: 76, borderRadius: 38, flex: 'none', border: `3px solid ${r.c}`, background: `${r.c}22`, color: r.c, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.name, lineHeight: '70px', textAlign: 'center', boxShadow: `0 0 24px ${r.c}44`}}>{r.n}</div>
                <div style={{fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.label, lineHeight: 1.2, color: C.text}}>{r.t}</div>
              </div>
            </Enter>
            </React.Fragment>
          ))}
        </TakeawayPanel>
      </div>

      <SourceFooter
        items={[
          {at: rel[0] + 140, text: `${SRC.beaCalc} · Miami`},
          {at: rel[1] + 30, text: SRC.rentShare},
          {at: rel[2] + 40, text: `${SRC.wage} · ${SRC.bea} · our calculation`},
          {at: rel[3], text: ''},
        ]}
      />
    </>
  );
};

/* ------------------------------------------------------------------ outro + end card */
export const Outro: React.FC = () => {
  const f = useDesignFrame();
  const {g, tHou, tDC, tMia, tComments, tDec, tSub} = outroBeats();
  const rel = g.rel;
  const hou = byRank(1), dc = byRank(7), mia = byRank(10);
  const endAt = g.frames - d(END_SCREEN_SECONDS);
  const CARD_H = 400, CARD_TOP = 110, CARD_TOP_ALONE = Math.round((1080 - CARD_H) / 2);
  const settle = tween(f, rel[1] - 12, 30, glide);
  const cards = [
    {title: 'Cheapest prices', city: shownName(hou), value: money(hou.buyingPower50k), num: hou.buyingPower50k, col: ROLE.buying},
    {title: 'Best paycheck after prices', city: shownName(dc), value: money(dc.wageAfterPrices), num: dc.wageAfterPrices, col: ROLE.wage},
    {title: 'Hardest on your wallet', city: shownName(mia), value: 'last in both', num: 0, col: ROLE.loss},
  ];
  // spotlight: each card lifts and glows while the voice names its city; the other two dim a little
  const spotAt = [tHou, tDC, tMia], spotEnd = [tDC - 6, tMia - 6, rel[1] - 6];
  const spot = spotAt.map((t, i) => tween(f, t, 10) * (1 - tween(f, spotEnd[i], 10)));
  const push = 1 + 0.03 * ramp(f, 0, endAt, (t) => t * t * (3 - 2 * t)); // slow push-in so the long recap is never a held frame
  const shine = (at: number, dur = 40) => ramp(f, at, at + dur);
  return (
    <>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - tween(f, endAt, 14), transform: `scale(${push})`, transformOrigin: '50% 50%'}}>
      {cards.map((c, i) => (
        // The cards start vertically centred in the frame (CARD_TOP_ALONE) and glide up to CARD_TOP when the question arrives below them,
        // so the group is balanced both while it is alone and once the full layout is on screen.
        <Enter key={c.title} at={rel[0] + 30 + i * 70} style={{left: 160 + i * 540, top: CARD_TOP + (CARD_TOP_ALONE - CARD_TOP) * (1 - settle) + Math.sin(f / 20 + i * 2) * 6, width: 520}}>
          <div style={{transform: `scale(${1 + 0.03 * spot[i]})`, transformOrigin: '50% 50%', opacity: 1 - 0.35 * Math.max(0, ...spot.filter((_, j) => j !== i)), filter: `drop-shadow(0 0 ${(30 * spot[i]).toFixed(1)}px ${c.col}88)`}}>
          <Card accent={c.col} padding="32px 24px" style={{height: CARD_H, display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
            <div>
              {/* two-line slot, so the city names and the numbers line up across the three cards */}
              <Label color={c.col} style={{minHeight: 96, lineHeight: 1.2}}>{c.title.toUpperCase()}</Label>
              <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.name, color: C.text, marginTop: 8, whiteSpace: 'nowrap'}}>{c.city}</div>
            </div>
            <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.title, lineHeight: 1.1, color: c.col, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>{c.num ? money(c.num * tween(f, rel[0] + 50 + i * 70, MOTION.countFrames, roll)) : c.value}</div>
          </Card>
          </div>
        </Enter>
      ))}
      <SourceFooter items={[{at: rel[0] + 100, text: 'BEA price levels 2024 · BLS OEWS May 2024 · our calculations'}]} />
      <Enter at={rel[1]} style={{left: 160, top: 590}}><div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.title, color: C.text, textShadow: `0 0 ${14 + 14 * (0.5 + 0.5 * Math.sin(f / 9))}px ${ROLE.wage}66`}}>Which city surprised you most?</div></Enter>
      <Enter at={rel[1] + 80} style={{left: 160, top: 725, width: 1500}}><Label style={{textWrap: 'balance'}}>New price data is due in December. If it covers metro areas, this ranking may be updated.</Label></Enter>
      <Enter at={rel[1] + 100} style={{left: 160, top: 880}}><Label size={TYPE.caption}>General information, not financial advice.</Label></Enter>
      {/* the asks, each on its word: a comment bubble, a December badge, a subscribe pill that pings */}
      <Enter at={tComments} style={{left: 1240, top: 752}}>
        <div style={{position: 'relative', display: 'inline-block', fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.caption, color: C.text, background: `${ROLE.wage}1F`, border: `1.5px solid ${ROLE.wage}`, borderRadius: 28, padding: '12px 28px', whiteSpace: 'nowrap', transform: `translateY(${Math.sin(f / 14) * 4}px)`}}>
          Tell me in the comments
          <div style={{position: 'absolute', left: 36, top: -12, width: 20, height: 20, background: C.navy3, borderLeft: `1.5px solid ${ROLE.wage}`, borderTop: `1.5px solid ${ROLE.wage}`, transform: 'rotate(45deg)'}} />
        </div>
      </Enter>
      <Enter at={tDec} style={{left: 900, top: 872}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.caption, color: ROLE.rent, background: `${ROLE.rent}1F`, border: `1.5px solid ${ROLE.rent}`, borderRadius: 999, padding: '10px 26px', whiteSpace: 'nowrap'}}>
          <span style={{width: 14, height: 14, borderRadius: 7, background: ROLE.rent, boxShadow: `0 0 ${8 + 10 * (0.5 + 0.5 * Math.sin(f / 7))}px ${ROLE.rent}`}} />
          New data: December
        </div>
      </Enter>
      <Enter at={tSub} style={{left: 1400, top: 872}}>
        <div style={{position: 'relative'}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 999, border: `2px solid ${ROLE.buying}`, opacity: 0.6 * (1 - ((f - tSub) % 36) / 36), transform: `scale(${1 + 0.25 * (((f - tSub) % 36) / 36)})`}} />
          <div style={{position: 'relative', overflow: 'hidden', fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.caption, color: C.navy3, background: ROLE.buying, borderRadius: 999, padding: '10px 30px', whiteSpace: 'nowrap'}}>
            Subscribe
            <div style={{position: 'absolute', top: 0, bottom: 0, width: 50, left: -60 + 300 * shine(tSub + 14, 36), background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)', transform: 'skewX(-20deg)'}} />
          </div>
        </div>
      </Enter>
      </div>
      {f >= endAt && (() => {
        // End screen: two clear slots for YouTube's end-screen elements (next video, channel), each labelled, plus a subscribe button.
        const e = tween(f, endAt, 14);
        const pop = (d: number) => tween(f, endAt + d, 18, glide);
        const breathe = 0.5 + 0.5 * Math.sin(f / 12);
        return (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: 'rgba(5,14,29,0.96)', opacity: e, transform: `scale(${1 + 0.02 * ramp(f, endAt, g.frames)})`, transformOrigin: '50% 50%'}}>
            <div style={{position: 'absolute', left: 160, top: 58, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.number, color: C.text, opacity: pop(0), transform: `translateY(${(1 - pop(0)) * 20}px)`}}>Keep ranking cities</div>
            {/* next-video slot */}
            <div style={{position: 'absolute', left: 160, top: 220, width: 800, height: 450, borderRadius: 24, border: `3px dashed ${ROLE.buying}`, background: `${ROLE.buying}0d`, opacity: pop(6), transform: `translateY(${(1 - pop(6)) * 30}px)`}}>
              <div style={{position: 'absolute', left: 28, top: 24, fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.caption, letterSpacing: 3, color: ROLE.buying}}>NEXT VIDEO</div>
              <div style={{position: 'absolute', left: 400 - 38, top: 225 - 44, width: 0, height: 0, borderTop: '44px solid transparent', borderBottom: '44px solid transparent', borderLeft: `76px solid ${ROLE.buying}`, opacity: 0.35 + 0.25 * breathe}} />
            </div>
            {/* channel slot */}
            <div style={{position: 'absolute', left: 1040, top: 220, width: 450, height: 450, borderRadius: 225, border: `3px dashed ${ROLE.wage}`, background: `${ROLE.wage}0d`, opacity: pop(14), transform: `translateY(${(1 - pop(14)) * 30}px)`}}>
              <div style={{position: 'absolute', left: 0, right: 0, top: 205, textAlign: 'center', fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.title, color: ROLE.wage, opacity: 0.8}}>P</div>
            </div>
            <div style={{position: 'absolute', left: 1040, width: 450, textAlign: 'center', top: 694, fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.caption, letterSpacing: 3, color: ROLE.wage, opacity: pop(14)}}>PAY RANKED</div>
            <div style={{position: 'absolute', left: 160, top: 760, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.title, color: C.text, opacity: pop(22)}}>Subscribe for the December update</div>
            {/* button */}
            <div style={{position: 'absolute', left: 160, top: 880, height: 92, padding: '0 48px', borderRadius: 46, display: 'flex', alignItems: 'center', background: ROLE.buying, color: C.navy3, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.name, boxShadow: `0 0 ${18 + 22 * breathe}px ${ROLE.buying}66`, opacity: pop(30), transform: `scale(${0.9 + 0.1 * pop(30)})`, transformOrigin: '0% 50%', overflow: 'hidden'}}>Subscribe<div style={{position: 'absolute', top: 0, bottom: 0, width: 90, left: -120 + 520 * (((f - endAt - 40) % 60 + 60) % 60) / 60, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)', transform: 'skewX(-20deg)'}} /></div>
          </div>
        );
      })()}
    </>
  );
};
