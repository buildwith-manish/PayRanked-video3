/**
 * One countdown city as a native 1080x1920 Short (all ten cities, driven by `rank`). The landscape scene lays a map, a left text
 * column, a stack and a right-hand dial column side by side; vertically the same beats run top to bottom, one hero at a time:
 *
 *   A. rank + city + coin stack with its gap to $50,000 + the buying-power figure        (tPower)
 *   B. the A block settles small at the top; price-level dial, then the rent / goods / services bars, the driver and the median rent
 *   C. the closing "so what" card (rent share of the wage, then wage vs after prices) takes the middle while B dims behind it
 *
 * Same beats, voice, music and sound cues as the landscape scene (cityBeats). The 3D map camera runs behind it, framed for portrait
 * (see portraitMapFrame): the pin stands under the coin stack and follows it as block A settles up and shrinks.
 * Safe area: nothing above y 150 or below y 1540, 60 px side margins.
 */
import React from 'react';
import {useDesignFrame} from '../../clock';
import {C} from '../../theme';
import {glide, roll, tween} from '../../motion';
import {MaskLine} from '../../components/MaskText';
import {MOTION, ROLE, ROLE_LABEL, TYPE, FONT} from '../system';
import {CountMoney, Dial, Enter, IndexBar, Meta, Pill, RankSlam, SourceFooter} from '../parts';
import {SRC} from '../sources';
import {byRank, money} from '../layout';
import {SECRET_RANKS, safeName} from './safeName';
import {cityBeats} from '../beats';
import {BAR_DIM, CityTail, GhostStack, NoteCard, Stack, driverOf} from '../scenes';
import {MapCamera, portraitMapFrame} from '../MetroMap';
import {SeriesBar} from './SeriesBar';

/** Until the dial starts, block A sits A_DROP px lower so the hero is mid-frame instead of the top third, then glides up as it settles small. */
const A_DROP = 330;
const STACK_LEFT = 715, STACK_TOP = 190; // stack centre x = 800: room on its left for the gap label, 55 px to the frame edge on its right
const A_SHRINK = 0.34; // block A ends at scale 1 - A_SHRINK about (540, STACK_TOP)
// Where the coin stack stands (its base coin face: centre x = left + 85, y = top + 326), first with block A dropped mid-frame, then settled small at the top.
const STACK_BASE: [number, number] = [STACK_LEFT + 85, STACK_TOP + 326];
const PIN_FROM: [number, number] = [STACK_BASE[0], STACK_BASE[1] + A_DROP];
const PIN_TO: [number, number] = [540 + (STACK_BASE[0] - 540) * (1 - A_SHRINK), STACK_TOP + (STACK_BASE[1] - STACK_TOP) * (1 - A_SHRINK)];

export const CityVertical: React.FC<{rank: number; frames?: number}> = ({rank, frames}) => {
  const f = useDesignFrame();
  const m = byRank(rank);
  const {g: cg0, tPower, tDial, tRentBar, tGoodsBar, tServBar, tRent, tWin, tRemember, tTail, tTail2} = cityBeats(rank);
  const cg = {...cg0, frames: frames ?? cg0.frames}; // the Short may end the scene early (a cut): the map's fade-out and the closing card follow the cut
  const power = m.buyingPower50k;
  const diff = power - 50000;
  const good = diff >= 0, atAvg = diff === 0;
  const driver = driverOf(m);
  const recede = tween(f, tDial, MOTION.recedeFrames, glide);     // A settles small once the dial starts
  const tail = tween(f, tTail - 6, 14, glide);                    // B dims behind the closing card
  const showTail = tTail <= cg.frames - 30;
  // the first thing of block B on screen. The bars are cued to the words 'rent', 'goods' and 'services', which some scripts say before the 'price' word that cues the dial (Phoenix), so it is not always the dial.
  const firstB = Math.min(tDial, tRentBar, tGoodsBar, tServBar);
  const longName = safeName(m).length > 10;
  const srcItems = [
    {at: tPower + 24, text: SRC.beaCalc},
    {at: tDial + 10, text: SRC.bea},
    {at: tRent, text: SRC.rent},
    ...(rank === 7 ? [{at: tRemember, text: SRC.wage}] : []),
    ...(tWin >= 0 ? [{at: tWin, text: SRC.beaCalc}] : []),
  ];
  // one note slot (row 2, right of the rent pill): "+$X more than #prev", handed over to the wage / winner note on ranks 7 and 1
  const swapAt = rank === 7 ? tRemember : tWin;
  const noteOut = swapAt >= 0 ? 1 - tween(f, swapAt - 6, 8) : 1;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}}>
      {/* the 3D map camera, behind everything: the same fly / pin drop / ticks as the long video, framed for portrait */}
      <MapCamera rank={rank} local={f} frames={cg.frames} frame={portraitMapFrame(1080, 1920, {from: PIN_FROM, to: PIN_TO, at: tDial, dur: MOTION.recedeFrames})} skipRanks={[...SECRET_RANKS]} />
      <SourceFooter items={srcItems} pos={{left: 60, top: 1566}} />
      {/* what this video is, from the first frame: topic line + the ten-pip countdown, until block A settles up into this space */}
      <SeriesBar rank={rank} until={tDial} />

      {/* A: rank, city, stack with its gap, buying power */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `540px ${STACK_TOP}px`, transform: `translateY(${(1 - recede) * A_DROP}px) scale(${1 - A_SHRINK * recede})`, opacity: 1 - 0.2 * recede}}>
        <div style={{position: 'absolute', left: 60, top: STACK_TOP - 12}}><RankSlam text={`#${rank}`} at={0} size={170} /></div>
        <div style={{position: 'absolute', left: 60, top: STACK_TOP + 196, fontFamily: FONT.num, fontWeight: 700, fontSize: longName ? TYPE.name : TYPE.title, color: C.text, whiteSpace: 'nowrap'}}><MaskLine start={10} dur={20}>{safeName(m)}</MaskLine></div>
        <GhostStack dollars={power} at={tPower} left={STACK_LEFT} top={STACK_TOP} />
        <Stack dollars={power} at={tPower} color={good ? ROLE.buying : ROLE.loss} left={STACK_LEFT} top={STACK_TOP} ref10={false} gap={!atAvg} />
        <Enter at={tPower} style={{left: 60, top: STACK_TOP + 372}}><Meta size={TYPE.caption}>Buying power of $50,000</Meta></Enter>
        <div style={{position: 'absolute', left: 60, top: STACK_TOP + 416}}>
          <CountMoney from={50000} to={power} at={tPower} color={good ? ROLE.buying : ROLE.loss} size={TYPE.number} />
        </div>
        {atAvg && <Enter at={tPower + 24} style={{left: 60, top: STACK_TOP + 560}}><Meta color={C.text}>RIGHT AT THE AVERAGE</Meta></Enter>}
      </div>

      {/* A, lower half: salary vs what it buys here, two bars that fill the space under the hero until the dial starts */}
      {(() => {
        const vis = tween(f, tPower + 4, 16, glide) * (1 - tween(f, firstB - 4, 10, glide)); // gone before the first B element, so the two never overlap
        if (vis <= 0.001) return null;
        const k = tween(f, tPower + 10, 34, roll);
        const now = 50000 + diff * k;
        const col = good ? ROLE.buying : ROLE.loss;
        const W = 960, ratio = Math.min(1, power / 50000);
        const fill = 1 + (ratio - 1) * k;
        const sheen = ((f - tPower) % 70) / 70;
        const row = (top: number, label: string, value: string, color: string, frac: number, ghost = 0) => (
          <div style={{position: 'absolute', left: 60, top, width: W}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10}}>
              <Meta size={TYPE.footnote}>{label}</Meta>
              <span style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.name, color, fontVariantNumeric: 'tabular-nums'}}>{value}</span>
            </div>
            <div style={{position: 'relative', height: 30, borderRadius: 15, background: 'rgba(255,255,255,0.07)', overflow: 'hidden'}}>
              {ghost > 0 && <div style={{position: 'absolute', left: `${frac * 100}%`, width: `${ghost * 100}%`, top: 0, bottom: 0, border: `2px dashed ${ROLE.loss}99`, borderLeft: 'none', borderRadius: '0 15px 15px 0', boxSizing: 'border-box', opacity: 0.8}} />}
              <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${frac * 100}%`, borderRadius: 15, background: `linear-gradient(90deg, ${color}99, ${color})`, boxShadow: `0 0 22px ${color}66`, overflow: 'hidden'}}>
                <div style={{position: 'absolute', top: 0, bottom: 0, width: 120, left: `${-15 + sheen * 130}%`, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)'}} />
              </div>
            </div>
          </div>
        );
        return (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: vis, transform: `translateY(${(1 - vis) * 24}px)`, pointerEvents: 'none'}}>
            {row(1196, 'Salary', money(50000), ROLE.wage, 1)}
            {row(1306, 'What it buys here', money(now), col, fill, good ? 0 : 1 - fill)}
            {!atAvg && <div style={{position: 'absolute', left: 60, width: W, top: 1416, textAlign: 'center', opacity: tween(f, tPower + 30, 14), fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.label, color: col}}>{good ? '+' : '−'}{money(Math.abs(diff))} {good ? 'extra from prices' : 'lost to prices'}</div>}
          </div>
        );
      })()}

      {/* B: price level, dial, the three bars, then the driver, the median rent and the comparison note */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: 1 - 0.88 * tail, transform: `scale(${1 - 0.04 * tail})`, transformOrigin: '50% 40%'}}>
        <Enter at={tDial + 10} style={{left: 60, top: 556, width: 960}}>
          <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 24}}>
            <Meta size={TYPE.caption}>Price level</Meta>
            <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.stat, color: m.bea.allItems > 100 ? ROLE.rent : ROLE.buying}}>{m.bea.allItems.toFixed(1)}</div>
          </div>
        </Enter>
        <div style={{position: 'absolute', left: 320, top: 688}}><Dial value={m.bea.allItems} at={tDial} width={440} hideValue /></div>
        <div style={{position: 'absolute', left: 90, top: 1000, display: 'flex', flexDirection: 'column', gap: 18}}>
          <IndexBar label={ROLE_LABEL.rent} value={m.bea.rents} color={driver.key === 'rent' ? ROLE.rent : BAR_DIM} at={tRentBar} hero={driver.key === 'rent'} width={900} />
          <IndexBar label={ROLE_LABEL.goods} value={m.bea.goods} color={driver.key === 'goods' ? ROLE.goods : BAR_DIM} at={tGoodsBar} hero={driver.key === 'goods'} width={900} />
          <IndexBar label="Other services" value={m.bea.otherServices} color={driver.key === 'services' ? ROLE.services : BAR_DIM} at={tServBar} hero={driver.key === 'services'} width={900} />
        </div>
        {rank !== 7 && rank !== 1 && <Enter at={tServBar + 24} style={{left: 60, top: 1336}}><Pill text={driver.short} color={driver.color} size={TYPE.footnote} /></Enter>}
        <Enter at={tRent} style={{left: 60, top: 1412}}><Pill text={`Median rent ${money(m.census.medianGrossRent)}/mo`} color={ROLE.rent} size={TYPE.footnote} /></Enter>
        {rank < 10 && (
          <div style={{opacity: noteOut}}>
            <NoteCard left={560} top={1394} at={tServBar + 36} color={ROLE.buying} head={`+${money(power - byRank(rank + 1).buyingPower50k)}`} sub={`more than #${rank + 1} ${safeName(byRank(rank + 1))}`} />
          </div>
        )}
        {rank === 7 && <NoteCard left={560} top={1394} at={tRemember} color={ROLE.wage} head={`Median wage ${money(m.wage.medianAnnual)}`} sub="remember this" />}
        {tWin >= 0 && <NoteCard left={560} top={1394} at={tWin} color={C.text} head={`+${money(power - byRank(10).buyingPower50k)}`} sub={`more than ${safeName(byRank(10))}`} />}
      </div>

      {/* C: the closing "so what" card, full width in the middle */}
      {showTail && <CityTail m={m} at={tTail} at2={tTail2} frames={cg.frames} box={{left: 60, top: 790, width: 960}} />}
    </div>
  );
};
