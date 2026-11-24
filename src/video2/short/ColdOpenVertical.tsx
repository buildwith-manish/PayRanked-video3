/**
 * Short 1, cold open: the first shot of Video 2 designed natively for 1080x1920. Not the landscape scene zoomed or cropped: the two
 * people are stacked as two wide cards, the figures are big, and the gap gets the whole width underneath.
 *
 * Same story and the same voice-over cues as the landscape ColdOpen (coldBeats), so the existing voice, music and sound cues fit:
 * two people at $50,000 -> each person's buying power lands (A, then B) -> THE GAP -> "#1 stops winning" -> "Let's start at the bottom."
 *
 * Shorts safe area: nothing above y 150 or below y 1540 (the platform's top bar and the title / channel / related-video block), and
 * nothing in the last 120 px on the right (the like / comment / share column), so every card and figure sits inside that.
 */
import React from 'react';
import {Img, staticFile} from 'remotion';
import {useDesignFrame} from '../../clock';
import {C} from '../../theme';
import {glide, ramp, roll, slam, tween} from '../../motion';
import {CoinStack} from '../../components/CoinStack';
import {MaskWords} from '../../components/MaskText';
import {CARD, FONT, ROLE, TYPE, coinsFor} from '../system';
import {CountMoney, Enter, Label, Meta} from '../parts';
import {SRC} from '../sources';
import {byRank, money} from '../layout';
import {coldBeats} from '../beats';

export const SHORT_W = 1080;
export const SHORT_H = 1920;

const CARD_X = 60, CARD_W = 960, CARD_H = 430; // two cards, 60 px side margins (a 120 px strip stays clear on the right below 1000)
const TOP_A = 310, TOP_B = 760;                 // 20 px between the cards: the VS badge sits on the gap
const AVS = 168;                                // portrait diameter
const STACK_CX = 740;                           // coin stack centre, card-relative (the stack's own centre is 85 px into its box)

export const ColdOpenVertical: React.FC = () => {
  const f = useDesignFrame();
  const {g, tOther, tOnly, tFirst, tGap, tWinner, tStops, tTitle} = coldBeats();
  const rel = g.rel;
  const top = byRank(1), bottom = byRank(10);
  const gap = top.buyingPower50k - bottom.buyingPower50k;
  const split = tween(f, tOther, 30, glide);
  const crack = tween(f, tStops, 14, slam);
  const push = 1 + 0.03 * ramp(f, 0, tStops, (t) => t * t * (3 - 2 * t)); // slow push-in until the winner cracks
  const people = [
    {key: 'A', top: TOP_A, at: 0, labelAt: 4, salaryAt: rel[0] + 30, figAt: tFirst, to: top.buyingPower50k, color: ROLE.buying, ring: ROLE.buying, flip: false},
    {key: 'B', top: TOP_B, at: 6, labelAt: 10, salaryAt: rel[0] + 36, figAt: tOnly, to: bottom.buyingPower50k, color: ROLE.loss, ring: ROLE.loss, flip: true},
  ];
  const badge: React.CSSProperties = {position: 'absolute', right: -6, bottom: -6, width: 48, height: 48, borderRadius: 24, background: C.navy3, border: `2px solid ${C.text}`, color: C.text, fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.caption, lineHeight: '44px', textAlign: 'center'};
  const hair = 'linear-gradient(90deg, rgba(255,255,255,0.16), rgba(255,255,255,0.16) 80%, transparent)';
  const pulse = 0.5 + 0.5 * Math.sin(Math.max(0, f - tGap - 24) / 14);
  return (
    <>
      <div style={{position: 'absolute', left: 0, top: 0, width: SHORT_W, height: SHORT_H, transform: `scale(${push})`, transformOrigin: '50% 45%'}}>
        {/* hook line + its source, in the top safe area */}
        <Enter at={92} style={{left: CARD_X, top: 168, width: CARD_W}}>
          <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.stat, color: C.text, lineHeight: 1.1}}>Same $50,000 salary.</div>
        </Enter>
        <Enter at={rel[1] + 20} style={{left: CARD_X, top: 1566}}>
          <div style={{fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.footnote, color: C.muted, opacity: 0.85}}>Source: {SRC.beaCalc}</div>
        </Enter>

        {people.map((P) => {
          const lit = tween(f, P.figAt, 14, glide);
          const ringC = lit > 0.5 ? P.ring : '#8DA2BB'; // neutral until the figure lands, so the red does not give the reveal away
          const dollars = P.key === 'A' ? 50000 : 50000 - (50000 - bottom.buyingPower50k) * split;
          const stackColor = P.key === 'A' ? ROLE.buying : split > 0.5 ? ROLE.loss : ROLE.buying;
          return (
            <React.Fragment key={P.key}>
              <Enter at={P.at} weight="heavy" rise={26} style={{left: CARD_X, top: P.top, width: CARD_W, height: CARD_H}}>
                <div style={{position: 'absolute', inset: 0, borderRadius: CARD.radius + 8, background: CARD.fill, border: `1.5px solid ${CARD.rim}`, boxShadow: CARD.shadow}} />
                <div style={{position: 'absolute', inset: 0, borderRadius: CARD.radius + 8, border: `1.5px solid ${P.ring}AA`, boxShadow: `0 0 36px ${P.ring}2A, inset 0 0 60px ${P.ring}10`, opacity: lit * (0.8 + 0.2 * Math.sin(f / 16 + (P.flip ? 1.6 : 0)))}} />
                <div style={{position: 'absolute', left: 36, width: 500, top: 232, height: 1, background: hair}} />
              </Enter>
              {/* portrait in a ring, with the A / B badge on its rim */}
              <Enter at={P.at} idle={2} rise={14} style={{left: CARD_X + 36, top: P.top + 30}}>
                <div style={{position: 'relative', width: AVS + 8, height: AVS + 8}}>
                  <div style={{width: AVS + 8, height: AVS + 8, borderRadius: '50%', padding: 4, boxSizing: 'border-box', background: `linear-gradient(135deg, ${ringC}EE 0%, rgba(255,255,255,0.18) 55%, rgba(255,255,255,0.05) 100%)`, boxShadow: `0 10px 26px rgba(2,6,14,0.5), 0 0 30px ${ringC}30`}}>
                    <div style={{width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', position: 'relative', background: `radial-gradient(circle at 50% 30%, ${C.navy1} 0%, ${C.navy3} 100%)`}}>
                      <Img src={staticFile(P.flip ? 'avatar-b.png' : 'avatar.png')} style={{position: 'absolute', width: 220, left: -26, top: 12}} />
                    </div>
                  </div>
                  <div style={badge}>{P.key}</div>
                </div>
              </Enter>
              <Enter at={P.labelAt} style={{left: CARD_X + 36 + AVS + 8 + 28, top: P.top + 38}}>
                <Meta>Person {P.key}</Meta>
              </Enter>
              <Enter at={P.salaryAt} style={{left: CARD_X + 36 + AVS + 8 + 28, top: P.top + 86}}>
                <div style={{lineHeight: 1, letterSpacing: '-0.01em'}}><CountMoney from={0} to={50000} at={P.salaryAt} dur={26} color={C.text} size={TYPE.stat} /></div>
                <Label size={TYPE.caption} style={{marginTop: 6}}>a year</Label>
              </Enter>
              {/* the coin stack: B's loses coins and turns red once the voice says "the other" */}
              <div style={{position: 'absolute', left: CARD_X + STACK_CX - 85, top: P.top + 36}}>
                <CoinStack count={coinsFor(dollars)} max={12} appearAt={P.key === 'A' ? 4 : 10} color={stackColor} width={170} dropFrom={70} />
              </div>
              <Enter at={P.figAt} style={{left: CARD_X + 36, top: P.top + 256}}>
                <Meta size={TYPE.footnote} style={{marginBottom: 8}}>Buying power</Meta>
                <CountMoney from={50000} to={P.to} at={P.figAt} color={P.color} size={TYPE.figure} />
              </Enter>
            </React.Fragment>
          );
        })}

        <Enter at={8} style={{left: SHORT_W / 2 - 28, top: (TOP_A + CARD_H + TOP_B) / 2 - 28}}>
          <div style={{width: 56, height: 56, borderRadius: 28, background: C.navy3, border: `1.5px solid ${CARD.rim}`, boxShadow: CARD.shadow, color: C.muted, fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.footnote, letterSpacing: '0.06em', lineHeight: '53px', textAlign: 'center'}}>VS</div>
        </Enter>

        {/* THE GAP: full width under the cards */}
        <div style={{position: 'absolute', left: CARD_X, top: 1206, width: CARD_W, textAlign: 'center', opacity: tween(f, tGap, 8), transform: `scale(${1 + (1 - tween(f, tGap, 14, slam)) * 0.6})`, transformOrigin: '50% 50%'}}>
          <div style={{fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.label, color: C.muted, letterSpacing: '0.12em'}}>THE GAP</div>
          <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.number, lineHeight: 1.05, color: ROLE.loss, textShadow: `0 0 ${(40 + 26 * pulse).toFixed(1)}px ${ROLE.loss}88`, fontVariantNumeric: 'tabular-nums'}}>{money(gap * tween(f, tGap, 26, roll))}</div>
        </div>
        {/* one caption slot under the gap: "just from where they live", then the winner line */}
        <div style={{position: 'absolute', left: CARD_X, top: 1394, width: CARD_W, textAlign: 'center', opacity: tween(f, tGap + 30, 10) * (1 - tween(f, tWinner - 6, 8))}}>
          <Label color={C.text} size={TYPE.caption}>just from where they live</Label>
        </div>
        <div style={{position: 'absolute', left: CARD_X, top: 1384, width: CARD_W, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, opacity: tween(f, tWinner, 10)}}>
          <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.stat, color: crack > 0.5 ? C.muted : ROLE.buying, transform: `rotate(${crack * -8}deg)`}}>#1</div>
          <Label color={C.text} size={TYPE.caption}>{crack > 0.5 ? 'stops winning' : '10 metros ranked'}</Label>
        </div>
      </div>

      <Enter at={tTitle} weight="heavy" rise={0} style={{left: 0, top: 0, width: SHORT_W, height: SHORT_H, background: 'rgba(5,14,29,0.88)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.figure, color: C.text, textAlign: 'center', lineHeight: 1.1}}>
          <MaskWords text="Let's start" start={tTitle + 4} step={5} dur={20} />
          <MaskWords text="at the bottom." start={tTitle + 14} step={5} dur={20} />
        </div>
      </Enter>
    </>
  );
};
