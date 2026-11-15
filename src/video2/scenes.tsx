import React from 'react';
import {Img, staticFile} from 'remotion';
import {useDesignFrame} from '../clock';
import {C, mix} from '../theme';
import {glide, roll, settleSoft, slam, tween} from '../motion';
import {CoinStack} from '../components/CoinStack';
import {CARD, FONT, MOTION, ROLE, ROLE_LABEL, TYPE, coinsFor, defocus, heroShadow} from './system';
import {MetroMap} from './MetroMap';
import {ChapterTag, Dial, Enter, CountMoney, IndexBar, Label, Pill, Meta, RankSlam, Source, SourceFooter, Tag, Card, DeltaChip} from './parts';
import {SRC} from './sources';
import {MaskLine, MaskWords} from '../components/MaskText';
import {END_SCREEN_SECONDS, METROS, Metro, byRank, d, group, money, shownName} from './layout';
import {breakBeats, cityBeats, coldBeats, methodBeats, twistBeats} from './beats';

const Stack: React.FC<{dollars: number; at: number; color: string; left: number; top: number; ref10?: boolean; scale?: number; dropFrom?: number}> = ({dollars, at, color, left, top, ref10 = true, scale = 1, dropFrom}) => (
  <div style={{position: 'absolute', left, top, transform: `scale(${scale})`, transformOrigin: '0% 0%'}}>
    <CoinStack count={coinsFor(dollars)} max={12} appearAt={at} color={color} refLineAt={ref10 ? 10 : undefined} refLabel="$50,000" width={170} dropFrom={dropFrom} />
  </div>
);

/* ------------------------------------------------------------------ cold open */
export const ColdOpen: React.FC = () => {
  const f = useDesignFrame();
  const {g, tOther, tOnly, tFirst, tGap, tWinner, tStops, tTitle} = coldBeats();
  const rel = g.rel;
  const hou = byRank(1), mia = byRank(10);
  const gap = hou.buyingPower50k - mia.buyingPower50k;
  const split = tween(f, tOther, 30, glide);
  const crack = tween(f, tStops, 14, slam);
  const big = TYPE.stat;
  const AV = 255; // avatar width
  const X0 = 160; // left edge of the Person A column; matches FOOTER.left so the caption and Source line below share one left edge
  const SHIFT = 108; // vertical: the pair starts this far lower (frame-centred), settles up as the first figure arrives
  const HS = 310; // horizontal: the pair starts this far right (frame-centred), glides left to make room as THE GAP arrives
  const settle = tween(f, tFirst - 10, 26, glide);
  const hsettle = tween(f, tGap - 12, 30, glide);
  const colB = 580; // column B offset from column A; wider than the avatar/coin spacing alone so the two "$50,000 a year" lines clear each other
  const cA = X0 + 255, cB = X0 + 255 + colB; // column centres: avatar, coin stack and the "$50,000 a year" line all share one centre per person
  const badge: React.CSSProperties = {position: 'absolute', left: '50%', bottom: 8, transform: 'translateX(-50%)', width: 76, height: 76, borderRadius: 38, background: C.navy3, border: `3px solid ${C.text}`, color: C.text, fontFamily: FONT.num, fontWeight: 700, fontSize: 44, lineHeight: '70px', textAlign: 'center'};
  const shadow = 'drop-shadow(0 10px 22px rgba(2,6,14,0.45))';
  return (
    <>
      {/* Pair (avatars, labels, coin stacks, "$50,000 a year", figures, caption), final layout y 56-970. It starts centred in the frame on both axes
          (SHIFT lower, HS to the right) and settles into place as the figures and then THE GAP arrive. Avatars sit above the coins (z-index) with a
          30 px gap, and the coins only drop 60 px, so they never fall across a person. */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${(1 - hsettle) * HS}px, ${(1 - settle) * SHIFT}px)`}}>
        <Stack dollars={50000} at={4} color={ROLE.buying} left={cA - 85} top={307} scale={1.05} dropFrom={60} />
        <Stack dollars={50000 - (50000 - mia.buyingPower50k) * split} at={10} color={split > 0.5 ? ROLE.loss : ROLE.buying} left={cB - 85} top={307} scale={1.05} dropFrom={60} />
        <Enter at={0} idle={3} rise={14} style={{left: cA - AV / 2, top: 92, zIndex: 3}}>
          <div style={{position: 'relative', width: AV}}>
            <Img src={staticFile('avatar.png')} style={{width: AV, height: 'auto', display: 'block', filter: shadow}} />
            <div style={badge}>A</div>
          </div>
        </Enter>
        <Enter at={4} style={{left: cA - 90, top: 54}}><Meta style={{width: 180, textAlign: 'center'}}>Person A</Meta></Enter>
        <Enter at={6} idle={3} rise={14} style={{left: cB - AV / 2, top: 92, zIndex: 3}}>
          <div style={{position: 'relative', width: AV}}>
            <Img src={staticFile('avatar.png')} style={{width: AV, height: 'auto', display: 'block', transform: 'scaleX(-1)', filter: shadow}} />
            <div style={badge}>B</div>
          </div>
        </Enter>
        <Enter at={10} style={{left: cB - 90, top: 54}}><Meta style={{width: 180, textAlign: 'center'}}>Person B</Meta></Enter>
        <Enter at={rel[0] + 30} style={{left: X0, top: 720}}><div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: big, color: C.text}}>$50,000 a year</div></Enter>
        <Enter at={rel[0] + 36} style={{left: X0 + colB, top: 720}}><div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: big, color: C.text}}>$50,000 a year</div></Enter>
        <Enter at={tFirst} style={{left: X0, top: 820}}><CountMoney from={50000} to={hou.buyingPower50k} at={tFirst} color={ROLE.buying} size={TYPE.figure} /></Enter>
        <Enter at={tOnly} style={{left: X0 + colB, top: 820}}><CountMoney from={50000} to={mia.buyingPower50k} at={tOnly} color={ROLE.loss} size={TYPE.figure} /></Enter>
        <Enter at={rel[1] + 20} style={{left: X0, top: 932}}><Label size={TYPE.caption}>buys this much at average U.S. prices</Label></Enter>
      </div>
      <SourceFooter items={[{at: rel[1] + 20, text: SRC.beaCalc}]} />
      <div style={{position: 'absolute', left: 1292, top: 255, opacity: tween(f, tGap, 8), transform: `scale(${1 + (1 - tween(f, tGap, 14, slam)) * 0.8})`, transformOrigin: '0% 50%'}}>
        <div style={{fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.label, color: C.muted}}>THE GAP</div>
        <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.number, color: ROLE.loss, textShadow: `0 0 50px ${ROLE.loss}88`}}>{money(gap)}</div>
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
  const {g, tDial, tAbove, tEq, tRent, tGoods, tServ, tSources, tMap, tMapOut} = methodBeats();
  const rel = g.rel;
  const eq = tween(f, tEq, 20, glide);
  const mapIn = tween(f, tMap, 22, glide) * (1 - tween(f, tMapOut, 14));
  return (
    <>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - mapIn}}>
      <ChapterTag n={1} title="The method" at={6} />
      <Enter at={rel[0] + 24} style={{left: 160, top: 120}}><Dial value={byRank(10).bea.allItems} at={tDial} width={700} /></Enter>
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
            <span style={{color: ROLE.rent}}>{byRank(10).bea.allItems.toFixed(1)}</span> <span style={{color: C.muted}}>=</span> {(byRank(10).bea.allItems - 100).toFixed(1)}% above average
          </div>
        </Card>
      </Enter>
      <div style={{position: 'absolute', left: 160, top: 640, opacity: eq, transform: `translateY(${(1 - eq) * 30}px)`, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.title, color: C.text}}>
        salary <span style={{color: C.muted}}>×</span> 100 <span style={{color: C.muted}}>÷</span> <span style={{color: ROLE.rent}}>price level</span> <span style={{color: C.muted}}>=</span> <span style={{color: ROLE.buying}}>buying power</span>
      </div>
      <div style={{position: 'absolute', left: 160, top: 790, width: 1300}}>
        <div style={{display: 'flex', gap: 36}}>
          <Enter at={tRent} style={{position: 'relative'}}><Pill text={ROLE_LABEL.rent} color={ROLE.rent} /></Enter>
          <Enter at={tGoods} style={{position: 'relative'}}><Pill text={ROLE_LABEL.goods} color={ROLE.goods} /></Enter>
          <Enter at={tServ} style={{position: 'relative'}}><Pill text="Other services" color={ROLE.services} /></Enter>
        </div>
      </div>
      <Enter at={rel[2] + 60} style={{left: 160, top: 900}}><Label>2024 data · metro areas, not just city limits</Label></Enter>
      <Enter at={tSources} style={{left: 1040, top: 900, width: 800}}><Source text={SRC.chips.bea} /><Source text={SRC.chips.rent} /><Source text={SRC.chips.wage} /></Enter>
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
const BAR_DIM = '#7C8FAE';
const driverOf = (m: Metro) => {
  const parts = [
    {key: 'rent', label: ROLE_LABEL.rent, v: m.bea.rents, color: ROLE.rent},
    {key: 'goods', label: ROLE_LABEL.goods, v: m.bea.goods, color: ROLE.goods},
    {key: 'services', label: ROLE_LABEL.services, v: m.bea.otherServices, color: ROLE.services},
  ];
  const up = m.bea.allItems >= 100;
  const best = parts.reduce((a, b) => ((up ? b.v - a.v : a.v - b.v) > 0 ? b : a));
  const pct = Math.round(Math.abs(best.v - 100));
  return {text: `${best.label}: ${pct}% ${best.v >= 100 ? 'above' : 'below'} average, the biggest ${up ? 'cost driver' : 'saver'}`, color: best.color, key: best.key};
};

/* ------------------------------------------------------------------ one city of the countdown */
const PIN_X = 400, STACK_TOP = 262; // map pin x (PIN_SCREEN in MetroMap) and the stack box top that puts the coins' base ~12 px above the pin ball
export const CityScene: React.FC<{rank: number}> = ({rank}) => {
  const f = useDesignFrame();
  const m = byRank(rank);
  const {tPower, tDial, tRentBar, tGoodsBar, tServBar, tRent, tWin, tRemember} = cityBeats(rank);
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
      {rank === 10 && <ChapterTag n={2} title="The countdown" at={10} leaveAt={100} left={1000} />}
      {/* The coin stack stands on the city's map pin: centred on the pin's x (PIN_X) with its base just above the pin ball, in every city.
          It recedes like the group above it (smaller, softer) but about its own base, so it stays on the pin. */}
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${PIN_X}px ${STACK_TOP + 330}px`, transform: `scale(${1 - 0.2 * recede1})`, opacity: 1 - 0.22 * recede1}}>
        <Stack dollars={power} at={tPower} color={good ? ROLE.buying : ROLE.loss} left={PIN_X - 85} top={STACK_TOP} />
      </div>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1 - 0.28 * recede1}) translate(${-recede1 * 50}px, ${-recede1 * 28}px)`, transformOrigin: '0% 0%', opacity: 1 - 0.22 * recede1}}>
        <div style={{position: 'absolute', left: 500, top: 100}}><RankSlam text={`#${rank}`} at={0} /></div>
        <div style={{position: 'absolute', left: 500, top: 300, fontFamily: FONT.num, fontWeight: 700, fontSize: shownName(m).length > 10 ? TYPE.name : TYPE.title, color: C.text, whiteSpace: 'nowrap'}}><MaskLine start={10} dur={20}>{shownName(m)}</MaskLine></div>
        {/* soft dark scrim behind the label and the figure, so coastlines and borders on the map never cut through the text (plain gradient, no filter) */}
        <div style={{position: 'absolute', left: 930, top: 60, width: 560, height: 230, opacity: tween(f, tPower, 14), background: 'radial-gradient(ellipse closest-side at 50% 50%, rgba(5,14,29,0.8) 0%, rgba(5,14,29,0.8) 55%, rgba(5,14,29,0) 100%)', pointerEvents: 'none'}} />
        <Enter at={tPower} style={{left: 1000, top: 110}}><Meta size={TYPE.caption}>Buying power of $50,000</Meta></Enter>
        <div style={{position: 'absolute', left: 1000, top: 160}}>
          <CountMoney from={50000} to={power} at={tPower} color={good ? ROLE.buying : ROLE.loss} size={TYPE.figure} />
        </div>
        {atAvg ? (
          <Enter at={tPower + 24} style={{left: 1000, top: 285}}><Label color={C.text}>RIGHT AT THE AVERAGE</Label></Enter>
        ) : (
          // slides in beside the figure once its count has landed; left is the figure's approximate width (tabular digits)
          <DeltaChip
            at={tPower + MOTION.countFrames}
            left={1000 + money(power).length * TYPE.figure * 0.6 + 40}
            top={196}
            color={good ? ROLE.buying : ROLE.loss}
            text={`${good ? '+' : '−'}${money(Math.abs(diff))}`}
          />
        )}
      </div>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1 - 0.06 * recede2})`, transformOrigin: '0% 0%', opacity: 1 - 0.18 * recede2}}>
        <div style={{position: 'absolute', left: 1000, top: 325}}><Dial value={m.bea.allItems} at={tBars} width={460} hideValue /></div>
        <Enter at={tBars + 10} style={{left: 1490, top: 410}}>
          <Meta size={TYPE.caption}>Price level</Meta>
          <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.stat, color: m.bea.allItems > 100 ? ROLE.rent : ROLE.buying}}>{m.bea.allItems.toFixed(1)}</div>
        </Enter>
      </div>
      <div style={{position: 'absolute', left: 1000, top: 625, display: 'flex', flexDirection: 'column', gap: 20}}>
        <IndexBar label={ROLE_LABEL.rent} value={m.bea.rents} color={driverOf(m).key === 'rent' ? ROLE.rent : BAR_DIM} at={tRentBar} hero={driverOf(m).key === 'rent'} />
        <IndexBar label={ROLE_LABEL.goods} value={m.bea.goods} color={driverOf(m).key === 'goods' ? ROLE.goods : BAR_DIM} at={tGoodsBar} hero={driverOf(m).key === 'goods'} />
        <IndexBar label="Other services" value={m.bea.otherServices} color={driverOf(m).key === 'services' ? ROLE.services : BAR_DIM} at={tServBar} hero={driverOf(m).key === 'services'} />
      </div>
      {rank !== 7 && rank !== 1 && (
        <Enter at={tServBar + 24} style={{left: 1000, top: 962}}><Pill text={driverOf(m).text} color={driverOf(m).color} size={TYPE.caption} /></Enter>
      )}
      {rank < 10 && (
        // a different line per city: how far this city's $50,000 goes beyond the one revealed just before it (pure arithmetic on the same buying-power figures)
        <Enter at={tServBar + 36} style={{left: 160, top: 772}}>
          <Tag text={`${money(power - byRank(rank + 1).buyingPower50k)} more than #${rank + 1} ${shownName(byRank(rank + 1))}`} color={ROLE.buying} size={TYPE.caption} />
        </Enter>
      )}
      <Enter at={tRent} style={{left: 500, top: 874}}>
        <Pill text={`Median rent ${money(m.census.medianGrossRent)}/mo`} color={ROLE.rent} />
      </Enter>
      {rank === 7 && (
        <Enter at={tRemember} style={{left: 500, top: 944}}>
          <Pill text={`Median wage ${money(m.wage.medianAnnual)} — remember this`} color={ROLE.wage} size={TYPE.caption} />
        </Enter>
      )}
      {tWin >= 0 && (
        <Enter at={tWin} style={{left: 500, top: 944}}>
          <Tag text={`${money(power - byRank(10).buyingPower50k)} more than Miami`} color={C.text} size={TYPE.caption} />
        </Enter>
      )}
    </>
  );
};

/* ------------------------------------------------------------------ rent vs paycheck */
const RB_ROW_W = 1600, RB_MON_W = 270; // row width and the new "months of pay" column
export const RentBreak: React.FC = () => {
  const f = useDesignFrame();
  const {tMiami, tLA, tNote} = breakBeats();
  const rows = [...METROS].sort((a, b) => b.rentShareOfWagePct - a.rentShareOfWagePct);
  return (
    <>
      <div style={{position: 'absolute', left: 160, top: 70, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.title, color: ROLE.rent}}>
        <MaskWords text="A year of rent vs. the typical paycheck" start={4} step={4} dur={18} />
      </div>
      {/* axis: faint gridlines every 10 %, the 40 % threshold drawn as a dashed white line; numbers along the bottom */}
      {(() => {
        const trackL = 160 + 360, trackW = RB_ROW_W - 360 - 120 - RB_MON_W, rowsTop = 196, rowsH = 9 * 68 + 36;
        const on = tween(f, tMiami - 4, 16);
        return (
          <>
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
      <Enter at={rel[1] + 60} style={{left: 1330, top: 830, width: 490}}><Label color={C.text} size={TYPE.caption}>Atlanta/Chicago and Dallas/Phoenix are within about $20 of each other: treat each pair as a tie.</Label></Enter>
      {METROS.map((m) => {
        const stag = (m.rank - 1) * 6;
        const p = tween(f, tHou + stag, 30, glide);
        const y = top0 + ((m.rank - 1) + (m.twistRank - m.rank) * p) * rowH;
        const value = m.buyingPower50k + (m.wageAfterPrices - m.buyingPower50k) * p;
        const lit = featured.includes(m);
        const col = f >= tHou ? (m.twistRank < m.rank ? UP : m.twistRank > m.rank ? ROLE.loss : C.text) : C.text;
        const shownRank = p > 0.5 ? m.twistRank : m.rank;
        return (
          <div key={m.rank} style={{position: 'absolute', left: 160, top: y, height: rowH - 10, width: 1000, display: 'flex', alignItems: 'center', borderRadius: 14, padding: '0 16px', background: lit ? `${col}22` : CARD.fill, border: `1.5px solid ${lit ? col : CARD.rim}`, boxShadow: lit ? `0 0 ${16 + pulse * 22}px ${col}77` : 'none'}}>
            <div style={{width: 60, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.label, color: col}}>{shownRank}</div>
            <div style={{width: 300, fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.caption, color: C.text}}>{shownName(m)}</div>
            <div style={{width: (value / maxV) * 380, height: 22, borderRadius: 11, background: ROLE.wage, opacity: 0.5}} />
            <div style={{marginLeft: 'auto', fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.caption, color: C.text, fontVariantNumeric: 'tabular-nums'}}>{money(value)}</div>
          </div>
        );
      })}
      {/* thin reference marker at the average paycheck after prices (bars start at $0) */}
      <div style={{position: 'absolute', left: 160 + 16 + 60 + 300 + (avgWage / maxV) * 380, top: top0 - 6, width: 0, height: 10 * rowH, borderLeft: `2px dashed ${C.muted}`, opacity: 0.55 * tween(f, tHou + 40, 20)}} />
      <svg width={150} height={1080} style={{position: 'absolute', left: 1166, top: 0, opacity: tween(f, tHou + 40, 20), overflow: 'visible'}}>
        {METROS.map((m) => {
          const p = tween(f, tHou + (m.rank - 1) * 6, 30, glide);
          const yNew = top0 + ((m.rank - 1) + (m.twistRank - m.rank) * p) * rowH + (rowH - 10) / 2;
          const yOld = top0 + (m.rank - 1) * rowH + (rowH - 10) / 2;
          const c = m.twistRank < m.rank ? UP : m.twistRank > m.rank ? ROLE.loss : C.muted;
          return (
            <g key={`slope-${m.rank}`}>
              <path d={`M 0 ${yNew} C 50 ${yNew}, 50 ${yOld}, 100 ${yOld}`} fill="none" stroke={c} strokeWidth={m.twistRank === m.rank ? 2 : 3.5} strokeOpacity={m.twistRank === m.rank ? 0.5 : 0.95} strokeLinecap="round" />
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
            <Card accent={ROLE.wage} padding={two ? '16px 24px' : 24}>
              {two ? (
                <>
                  <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between'}}>
                    <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.label, color: C.text, whiteSpace: 'nowrap'}}>{shownName(m)}</div>
                    <RankChip from={m.rank} to={m.twistRank} at={at0 + 60} size={TYPE.caption} />
                  </div>
                  <div style={{display: 'flex', gap: 28, marginTop: 6}}>
                    <div>
                      <Meta color={ROLE.wage} size={TYPE.footnote}>Median wage</Meta>
                      <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.name, color: ROLE.wage}}>{money(m.wage.medianAnnual)}</div>
                    </div>
                    <div>
                      <Meta color={C.text} size={TYPE.footnote}>After prices</Meta>
                      <div><CountMoney from={m.wage.medianAnnual} to={m.wageAfterPrices} at={at0 + 20} dur={36} color={C.text} size={TYPE.name} /></div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.name, color: C.text}}>{shownName(m)}</div>
                  <Meta color={ROLE.wage} size={TYPE.caption}>Median wage</Meta>
                  <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.stat, color: ROLE.wage}}>{money(m.wage.medianAnnual)}</div>
                  <Meta color={C.text} size={TYPE.caption}>After prices</Meta>
                  <div><CountMoney from={m.wage.medianAnnual} to={m.wageAfterPrices} at={at0 + 20} dur={36} color={C.text} size={TYPE.stat} /></div>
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
  return (
    <>
      <ChapterTag n={4} title="The takeaway" at={4} />

      {/* RULE 1 */}
      <div style={{position: 'absolute', inset: 0, ...card(0)}}>
        <Enter at={rel[0]} style={{left: 160, top: 120}}><Label color={ROLE.buying} size={TYPE.name}>RULE 1 · compare what salaries buy</Label></Enter>
        <Enter at={rel[0] + 60} style={{left: 160, top: 330}}>
          <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.title, color: C.text, whiteSpace: 'nowrap'}}>$50,000 <span style={{color: C.muted}}>×</span> 100 <span style={{color: C.muted}}>÷</span> <span style={{color: ROLE.rent}}>{mia.bea.allItems.toFixed(1)}</span></div>
          <Label size={TYPE.caption} style={{marginTop: 10}}>your salary × 100 ÷ your city's price level</Label>
        </Enter>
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
        <Enter at={rel[1]} style={{left: 160, top: 120}}><Label color={ROLE.rent} size={TYPE.name}>RULE 2 · put rent next to your pay</Label></Enter>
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
                    <div style={{height: 30, borderRadius: 15, width: (m.rentShareOfWagePct / 60) * 380 * tween(f, at, 30, glide), background: `linear-gradient(90deg, ${col}77, ${col})`, boxShadow: hot ? `0 0 18px ${col}55` : undefined}} />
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
        <Enter at={rel[2]} style={{left: 160, top: 120}}><Label color={ROLE.wage} size={TYPE.name}>RULE 3 · judge a job offer the same way</Label></Enter>
        <Enter at={rel[2] + 20} style={{left: 160, top: 250}}><Meta>Washington vs Houston</Meta></Enter>
        <Enter at={rel[2] + 40} style={{left: 160, top: 310}}>
          <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.number, lineHeight: 1.05, color: ROLE.wage, fontVariantNumeric: 'tabular-nums', textShadow: heroShadow(ROLE.wage)}}>+{(wageUp * tween(f, rel[2] + 40, MOTION.countFrames, roll)).toFixed(0)}%</div>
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
            <Enter key={r.n} at={rel[3] + 40 + i * 24} rise={16} style={{left: 44, top: 110 + i * 130, width: 632}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 28}}>
                <div style={{width: 76, height: 76, borderRadius: 38, flex: 'none', border: `3px solid ${r.c}`, background: `${r.c}22`, color: r.c, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.name, lineHeight: '70px', textAlign: 'center', boxShadow: `0 0 24px ${r.c}44`}}>{r.n}</div>
                <div style={{fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.label, lineHeight: 1.2, color: C.text}}>{r.t}</div>
              </div>
            </Enter>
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
  const g = group('s06_');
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
  return (
    <>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - tween(f, endAt, 14)}}>
      {cards.map((c, i) => (
        // The cards start vertically centred in the frame (CARD_TOP_ALONE) and glide up to CARD_TOP when the question arrives below them,
        // so the group is balanced both while it is alone and once the full layout is on screen.
        <Enter key={c.title} at={rel[0] + 30 + i * 70} style={{left: 160 + i * 540, top: CARD_TOP + (CARD_TOP_ALONE - CARD_TOP) * (1 - settle) + Math.sin(f / 20 + i * 2) * 6, width: 520}}>
          <Card accent={c.col} padding="32px 24px" style={{height: CARD_H, display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
            <div>
              {/* two-line slot, so the city names and the numbers line up across the three cards */}
              <Label color={c.col} style={{minHeight: 96, lineHeight: 1.2}}>{c.title.toUpperCase()}</Label>
              <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.name, color: C.text, marginTop: 8, whiteSpace: 'nowrap'}}>{c.city}</div>
            </div>
            <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.title, lineHeight: 1.1, color: c.col, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>{c.num ? money(c.num * tween(f, rel[0] + 50 + i * 70, MOTION.countFrames, roll)) : c.value}</div>
          </Card>
        </Enter>
      ))}
      <SourceFooter items={[{at: rel[0] + 100, text: 'BEA price levels 2024 · BLS OEWS May 2024 · our calculations'}]} />
      <Enter at={rel[1]} style={{left: 160, top: 590}}><div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.title, color: C.text, textShadow: `0 0 ${14 + 14 * (0.5 + 0.5 * Math.sin(f / 9))}px ${ROLE.wage}66`}}>Which city surprised you most?</div></Enter>
      <Enter at={rel[1] + 80} style={{left: 160, top: 725, width: 1500}}><Label style={{textWrap: 'balance'}}>New price data is due in December. If it covers metro areas, this ranking may be updated.</Label></Enter>
      <Enter at={rel[1] + 100} style={{left: 160, top: 880}}><Label size={TYPE.caption}>General information, not financial advice.</Label></Enter>
      </div>
      {f >= endAt && (() => {
        // End screen: two clear slots for YouTube's end-screen elements (next video, channel), each labelled, plus a subscribe button.
        const e = tween(f, endAt, 14);
        const pop = (d: number) => tween(f, endAt + d, 18, glide);
        const breathe = 0.5 + 0.5 * Math.sin(f / 12);
        return (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: 'rgba(5,14,29,0.96)', opacity: e}}>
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
            <div style={{position: 'absolute', left: 160, top: 880, height: 92, padding: '0 48px', borderRadius: 46, display: 'flex', alignItems: 'center', background: ROLE.buying, color: C.navy3, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.name, boxShadow: `0 0 ${18 + 22 * breathe}px ${ROLE.buying}66`, opacity: pop(30), transform: `scale(${0.9 + 0.1 * pop(30)})`, transformOrigin: '0% 50%'}}>Subscribe</div>
          </div>
        );
      })()}
    </>
  );
};
