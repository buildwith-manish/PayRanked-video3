/**
 * Video 3 Short 2, "Miami": native 1080x1920 redesign of the Miami chapter (clips v3_26 and v3_27, 7:03 to about 7:45 of the long
 * video), cut to about 30 s of voice, a 4 s closing hold and the 2.5 s end card. Composition id Video3-Short2 (src/Root.tsx).
 *
 *   A  0 to 5 s    53.1% hero (200 px) over a rent-share bar that fills upward, then the Monday-to-Wednesday week as five tall blocks
 *   B  5 to 14 s   Miami, -$37,400: two tall columns (needed / earned), the red gap, the 57% covered
 *   C  14 to 20 s  a tall calendar column from January down to Jul 13 (it stops there), the freedom-day flag lands on it
 *   D  20 to 30 s  two vertical rank ladders: Miami's rent is 3rd highest, its pay is the lowest of ten
 *   E  30 to 34 s  back on the calendar at Jul 13: "Rent isn't the highest. Pay is the lowest." (the open loop: the hourly and
 *                  "what would it take" beats are only in the long video)
 *   last 2.5 s     end card, "Full video, 7:05"
 *
 * Rules: docs/video3-shorts-rules.md. Every figure comes from src/video3/data.ts, every beat from s2Timing.ts (exact heard words
 * through the voice cut), nothing is scaled from a 1920x1080 scene. Text and graphics sit inside x 60..1020, y 220..1500 (content
 * y 226..1280, captions y 1296..1444, source line y 1456..1492). Nothing has been rendered: how it looks is unchecked.
 */
import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile} from 'remotion';
import {Background} from '../components/Background';
import {Grade} from '../components/Grade';
import {C, F, tabular} from '../theme';
import {toReal, useDesignFrame} from '../clock';
import {exitIn, glide, ramp, slam, tween} from '../motion';
import type {Cue, SfxName} from '../audio/cues';
import {ROLE3, usd, xFor} from '../video3/system3';
import {metros, round0, round1} from '../video3/data';
import {A_EXIT, B_EXIT, B_START, C_EXIT, C_START, D_EXIT, D_START, E_START, EXIT, S2_BODY_FRAMES, S2_CUT as cut, S2_FRAMES, T, miami} from './s2Timing';
import {ShortMusic, ShortSfx, ShortVoice, voiceEnv} from './shortAudio';
import {Captions3} from './Captions3';
import {S2_TOKENS} from './s2Tokens';
import {END3_FRAMES, EndCard3, endCardCues} from './EndCard3';

export {S2_CUT, S2_VOICE_FRAMES, S2_BODY_FRAMES, S2_FRAMES} from './s2Timing';

// ------------------------------------------------------------------------------------------------------------------
// layout (px, 1080x1920; safe x 60..1020, y 220..1500; content above the captions: y 226..1280)
// ------------------------------------------------------------------------------------------------------------------
const X0 = 60, W0 = 960;
const SOURCE = 'Census ACS 2025 \u00B7 BLS OEWS May 2025 \u00B7 our calculation';
const CHAPTER_STAMP = '7:05'; // "7:05 Number one: Miami" in docs/youtube-chapters.txt

const pulse = (f: number, t: number, len = 10) => (f >= t ? Math.max(0, 1 - (f - t) / len) : 0);
const abs = (style: React.CSSProperties): React.CSSProperties => ({position: 'absolute', ...style});
/** how far a scene has left: 0 = present, 1 = gone (opacity and lift), over EXIT frames from `at` */
const leave = (f: number, at: number) => tween(f, at, EXIT, exitIn);
const ordinal = (n: number) => `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : Math.min(n % 10, 4) % 4]}`;
const label = (size: number, color: string = C.muted): React.CSSProperties => ({fontFamily: F.body, fontWeight: 700, fontSize: size, lineHeight: 1, color, letterSpacing: '0.06em'});
const display = (size: number, color: string): React.CSSProperties => ({fontFamily: F.display, fontWeight: 700, fontSize: size, lineHeight: 1, color, whiteSpace: 'nowrap', ...tabular});

const share = round1(miami.rentShareOfPay);
const coverage = round0(miami.coveragePct);

// ------------------------------------------------------------------------------------------------------------------
// scene A: 53.1% hero over a rent-share bar that fills upward, then the Monday-to-Wednesday week
// ------------------------------------------------------------------------------------------------------------------
const BAR = {x: X0, w: 170, top: 640, h: 600};
const ROWS = {labelX: 270, blockX: 400, blockW: 620, h: 104, gap: 20, top: 640};
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
const SceneA: React.FC = () => {
  const f = useDesignFrame();
  if (f > A_EXIT + EXIT + 1) return null;
  const out = leave(f, A_EXIT);
  const slamP = tween(f, 1, 12, slam);
  const heroPulse = 0.04 * (pulse(f, T.fifty, 9) + pulse(f, T.percent, 9)) + 0.07 * pulse(f, T.pay, 12);
  const heroScale = 1 + (1 - slamP) * 0.15 + heroPulse; // the hero is about 600 px wide: 1.15 at most stays inside 960
  const glow = 0.5 + 0.5 * pulse(f, T.pay, 18);
  const fillP = tween(f, 2, 22, glide);
  const fillH = BAR.h * (share / 100) * fillP;
  const lastFill = (miami.hoursOfFortyHourWeek - 16) / 8; // Wednesday's share of the block (21.2 hours: 8 + 8 + 5.2)
  const starts = [T.monday, T.to, T.wednesday];
  return (
    <div style={abs({inset: 0, opacity: 1 - out, transform: `translateY(${-70 * out}px)`})}>
      {/* hook: who, the hero, what it is */}
      <div style={abs({left: X0, top: 226, width: W0, textAlign: 'center', opacity: tween(f, 0, 4)})}>
        <div style={label(44, C.text)}>TYPICAL MIAMI WORKER</div>
      </div>
      <div style={abs({left: X0, top: 284, width: W0, height: 200, textAlign: 'center', opacity: tween(f, 1, 3, glide), transform: `translateY(${(1 - slamP) * -50}px) scale(${heroScale})`, transformOrigin: '50% 50%'})}>
        <div style={{...display(200, ROLE3.gap), lineHeight: '200px', textShadow: `0 0 ${(26 + 30 * glow).toFixed(1)}px ${ROLE3.gap}77`}}>{share.toFixed(1)}%</div>
      </div>
      <div style={abs({left: X0, top: 506, width: W0, textAlign: 'center', opacity: tween(f, 8, 8)})}>
        <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 56, lineHeight: 1, color: C.text}}>of their pay goes to rent</div>
      </div>

      {/* the paycheck as a tall bar: the rent share fills upward */}
      <div style={abs({left: BAR.x, top: BAR.top - 52, width: BAR.w, textAlign: 'center', opacity: tween(f, 2, 8)})}>
        <div style={label(44, C.muted)}>PAY</div>
      </div>
      <div style={abs({left: BAR.x, top: BAR.top, width: BAR.w, height: BAR.h, borderRadius: 22, boxSizing: 'border-box', background: 'rgba(255,255,255,0.07)', border: '1.5px solid rgba(255,255,255,0.22)', overflow: 'hidden', opacity: tween(f, 1, 6)})}>
        <div style={abs({left: 0, bottom: 0, width: '100%', height: fillH, background: ROLE3.gap})} />
        <div style={abs({left: 0, bottom: 0, width: '100%', height: Math.max(fillH, 1), display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ramp(f, 14, 22)})}>
          <div style={label(44, '#FFFFFF')}>RENT</div>
        </div>
        <div style={abs({left: 0, top: 0, width: '100%', height: BAR.h - fillH, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ramp(f, 16, 24)})}>
          <div style={label(40, C.muted)}>LEFT</div>
        </div>
      </div>

      {/* the work week: five tall blocks, the first 21 hours red (Monday to Wednesday afternoon) */}
      {DAYS.map((d, i) => {
        const top = ROWS.top + i * (ROWS.h + ROWS.gap);
        const enter = tween(f, T.pay + 6 + i * 4, 14, glide);
        const start = starts[i];
        const frac = i < 3 ? (i < 2 ? 1 : lastFill) * ramp(f, start, start + 10, glide) : 0;
        const tag = i < 3 ? tween(f, start + 4, 10, slam) : 0;
        return (
          <React.Fragment key={d}>
            <div style={abs({left: ROWS.labelX, top, width: 120, height: ROWS.h, display: 'flex', alignItems: 'center', fontFamily: F.display, fontWeight: 700, fontSize: 52, color: i < 3 ? C.text : C.muted, opacity: enter})}>{d}</div>
            <div style={abs({left: ROWS.blockX, top, width: ROWS.blockW, height: ROWS.h, borderRadius: 22, background: 'rgba(255,255,255,0.07)', border: '1.5px solid rgba(255,255,255,0.18)', overflow: 'hidden', opacity: enter, transform: `translateX(${(1 - enter) * 50}px)`})}>
              <div style={abs({left: 0, top: 0, width: ROWS.blockW * frac, height: '100%', background: ROLE3.gap})} />
              {i < 3 && (
                <div style={abs({left: 28, top: 0, height: '100%', display: 'flex', alignItems: 'center', opacity: tag, transform: `scale(${0.7 + 0.3 * tag})`, transformOrigin: '0% 50%'})}>
                  <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 44, color: '#FFFFFF', letterSpacing: '0.1em'}}>RENT</div>
                </div>
              )}
            </div>
          </React.Fragment>
        );
      })}
      {/* Wednesday afternoon: where the red stops */}
      <div style={abs({left: ROWS.blockX + ROWS.blockW * lastFill - 2, top: ROWS.top + 2 * (ROWS.h + ROWS.gap), width: 4, height: ROWS.h, background: '#FFFFFF', opacity: tween(f, T.week - 4, 6)})} />
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// scene B: -$37,400, two tall columns (needed / earned), the red gap, the 57% covered
// ------------------------------------------------------------------------------------------------------------------
const COL = {base: 1240, maxH: 590, needX: X0, earnX: 750, w: 270};
const SceneB: React.FC = () => {
  const f = useDesignFrame();
  if (f < B_START - 1 || f > B_EXIT + EXIT + 1) return null;
  const out = leave(f, B_EXIT);
  const needed = miami.neededPay, earned = miami.wageYearly;
  const earnH = xFor(earned, needed, COL.maxH);
  const gapH = COL.maxH - earnH;
  const needTop = COL.base - COL.maxH;
  const needP = tween(f, B_START + 2, 16, glide);
  const earnP = tween(f, B_START + 6, 16, glide);
  const slamP = tween(f, T.short, 12, slam);
  const heroPulse = 0.04 * (pulse(f, T.thirty, 9) + pulse(f, T.thousand, 9) + pulse(f, T.four, 9) + pulse(f, T.hundred, 9)) + 0.08 * pulse(f, T.dollars, 14);
  const heroScale = 1 + (1 - slamP) * 0.15 + heroPulse; // about 770 px wide at 160 px: 1.15 at most stays inside 960
  const glow = 0.5 + 0.5 * pulse(f, T.dollars, 18);
  const badgeP = tween(f, T.fiftySeven, 12, slam);
  const badgePulse = 0.07 * (pulse(f, T.fiftySeven, 9) + pulse(f, T.percent57, 9));
  return (
    <div style={abs({inset: 0, opacity: 1 - out, transform: `translateY(${-70 * out}px)`})}>
      {/* who */}
      <div style={abs({left: X0, top: 226, display: 'flex', alignItems: 'center', gap: 22, opacity: tween(f, B_START, 8), transform: `translateY(${(1 - tween(f, B_START, 14, glide)) * 40}px)`})}>
        <div style={{width: 96, height: 96, borderRadius: 48, overflow: 'hidden', border: `3px solid ${C.muted}`, position: 'relative', background: C.navy2, flex: 'none', transform: `scale(${1 + 0.1 * (pulse(f, T.miamiWord, 10) + pulse(f, T.miami2, 10))})`}}>
          <Img src={staticFile('avatar.png')} style={{position: 'absolute', width: 128, left: -15, top: 7}} />
        </div>
        <div style={label(44, C.text)}>TYPICAL MIAMI WORKER</div>
      </div>
      {/* the hero: -$37,400 */}
      <div style={abs({left: X0, top: 346, width: W0, height: 160, textAlign: 'center', opacity: tween(f, T.short, 3, glide), transform: `translateY(${(1 - slamP) * -50}px) scale(${heroScale})`, transformOrigin: '50% 50%'})}>
        <div style={{...display(160, ROLE3.gap), lineHeight: '160px', textShadow: `0 0 ${(26 + 30 * glow).toFixed(1)}px ${ROLE3.gap}77`}}>{'\u2212'}{usd(miami.shortBy)}</div>
      </div>

      {/* needed (amber) and earned (emerald), same baseline, the gap in red above earned */}
      <div style={abs({left: COL.needX, top: COL.base - COL.maxH * needP, width: COL.w, height: COL.maxH * needP, borderRadius: '22px 22px 0 0', background: ROLE3.need, overflow: 'hidden'})}>
        <div style={abs({left: 0, top: 22, width: '100%', textAlign: 'center', opacity: ramp(f, B_START + 12, B_START + 18)})}>
          <div style={label(40, C.navy3)}>NEEDED</div>
          <div style={{...display(56, C.navy3), marginTop: 10}}>{usd(needed)}</div>
        </div>
      </div>
      <div style={abs({left: COL.earnX, top: COL.base - earnH * earnP, width: COL.w, height: earnH * earnP, borderRadius: '22px 22px 0 0', background: ROLE3.earn, overflow: 'hidden'})}>
        <div style={abs({left: 0, top: 22, width: '100%', textAlign: 'center', opacity: ramp(f, B_START + 16, B_START + 22)})}>
          <div style={label(40, C.navy3)}>EARNED</div>
          <div style={{...display(56, C.navy3), marginTop: 10}}>{usd(earned)}</div>
        </div>
      </div>
      <div style={abs({left: COL.earnX, top: needTop, width: COL.w, height: gapH * tween(f, T.short, 12, glide), background: ROLE3.gap, opacity: 0.35, borderRadius: '22px 22px 0 0'})} />
      <div style={abs({left: COL.earnX, top: needTop, width: COL.w, height: gapH, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: tween(f, T.short + 4, 8)})}>
        <div style={label(44, C.text)}>SHORT</div>
      </div>
      {/* the need line, carried across to the earned column */}
      <div style={abs({left: COL.needX + COL.w, top: needTop - 2, width: (COL.earnX - COL.needX - COL.w) * tween(f, T.short, 12, glide), height: 0, borderTop: `4px dashed ${ROLE3.need}`})} />

      {/* the 57% covered */}
      <div style={abs({left: 340, top: 930, width: 400, textAlign: 'center', opacity: badgeP, transform: `scale(${(0.8 + 0.2 * badgeP) * (1 + badgePulse)})`})}>
        <div style={display(140, C.text)}>{coverage}%</div>
        <div style={{...label(40, C.muted), marginTop: 12}}>COVERED</div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// calendar (scenes C and E): a tall column from January down to Jul 13 that stops there, the freedom-day flag lands on it
// ------------------------------------------------------------------------------------------------------------------
const CAL = {top: 330, ppd: 3, barX: 170, barW: 110, labelX: X0};
const MONTHS = [['JAN', 0], ['FEB', 31], ['MAR', 59], ['APR', 90], ['MAY', 120], ['JUN', 151], ['JUL', 181]] as const; // day offsets of the month starts
const END_DAY = miami.freedomDay; // 194
const dayY = (d: number) => CAL.top + d * CAL.ppd;
const Calendar: React.FC<{f: number; fillStart: number; fillEnd: number; heroAt: number; live: boolean}> = ({f, fillStart, fillEnd, heroAt, live}) => {
  const p = ramp(f, fillStart, fillEnd, glide);
  const endY = dayY(END_DAY);
  const flagP = tween(f, fillEnd - 4, 12, slam);
  const heroP = tween(f, heroAt, 12, slam);
  const day = live ? Math.max(1, Math.round(END_DAY * p)) : END_DAY;
  const landed = p >= 1;
  return (
    <>
      {MONTHS.map(([m, d]) => (
        <div key={m} style={abs({left: CAL.labelX, top: dayY(d) + 4, width: 100, ...label(44, C.muted), opacity: ramp(f, fillStart - 6, fillStart + 2)})}>{m}</div>
      ))}
      <div style={abs({left: CAL.barX, top: CAL.top, width: CAL.barW, height: END_DAY * CAL.ppd, borderRadius: 18, boxSizing: 'border-box', background: 'rgba(255,255,255,0.07)', border: '1.5px solid rgba(255,255,255,0.22)', overflow: 'hidden', opacity: ramp(f, fillStart - 6, fillStart)})}>
        <div style={abs({left: 0, top: 0, width: '100%', height: END_DAY * CAL.ppd * p, background: ROLE3.gap})} />
        {MONTHS.slice(1).map(([m, d]) => (
          <div key={m} style={abs({left: 0, top: d * CAL.ppd - 1, width: '100%', height: 2, background: 'rgba(255,255,255,0.3)'})} />
        ))}
      </div>
      {/* the flag on Jul 13 */}
      <div style={abs({left: CAL.barX + CAL.barW + 12, top: endY - 130, width: 90, height: 130, opacity: flagP, transform: `translateY(${(1 - flagP) * -120}px)`})}>
        <div style={abs({left: 0, top: 0, width: 8, height: 130, background: C.text, borderRadius: 4})} />
        <div style={abs({left: 8, top: 4, width: 0, height: 0, borderTop: '32px solid transparent', borderBottom: '32px solid transparent', borderLeft: `74px solid ${C.text}`})} />
      </div>
      {/* right: the date as the hero, the day count */}
      <div style={abs({left: 400, top: 430, width: 620, opacity: heroP})}>
        <div style={label(44, C.muted)}>RENT FREEDOM DAY</div>
      </div>
      <div style={abs({left: 400, top: 490, width: 620, height: 150, opacity: heroP, transform: `translateY(${(1 - heroP) * -40}px) scale(${1 + 0.08 * pulse(f, fillEnd, 12)})`, transformOrigin: '0% 50%'})}>
        <div style={{...display(150, C.text), lineHeight: '150px', textShadow: landed ? `0 0 28px ${ROLE3.gap}77` : 'none'}}>{miami.freedomLabel}</div>
      </div>
      <div style={abs({left: 400, top: 668, width: 620, opacity: ramp(f, fillStart, fillStart + 6)})}>
        <div style={display(56, ROLE3.gap)}>DAY {day}{landed ? ' OF 365' : ''}</div>
      </div>
    </>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// scene C: the calendar fills down to Jul 13 on "Rent freedom day: July thirteenth", then "more than half the year is gone"
// ------------------------------------------------------------------------------------------------------------------
const BAND = {top: 1010, h: 80};
const SceneC: React.FC = () => {
  const f = useDesignFrame();
  if (f < C_START - 1 || f > C_EXIT + EXIT + 1) return null;
  const out = leave(f, C_EXIT);
  const l1 = tween(f, T.more, 12, glide), l2 = tween(f, T.year, 12, glide);
  return (
    <div style={abs({inset: 0, opacity: 1 - out, transform: `translateY(${-70 * out}px)`})}>
      <Calendar f={f} fillStart={T.freedom} fillEnd={T.thirteenth} heroAt={T.july} live />
      <div style={abs({left: X0, top: BAND.top, width: W0, height: BAND.h, textAlign: 'center', opacity: l1, transform: `translateY(${(1 - l1) * 30}px)`})}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 72, lineHeight: '80px', color: C.text}}>More than half</div>
      </div>
      <div style={abs({left: X0, top: BAND.top + BAND.h, width: W0, height: BAND.h, textAlign: 'center', opacity: l2, transform: `translateY(${(1 - l2) * 30}px)`})}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 72, lineHeight: '80px', color: C.text}}>the year is <span style={{color: ROLE3.gap}}>gone.</span></div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// scene D: two vertical rank ladders, rent (highest first) and pay (highest first): Miami 3rd highest rent, lowest pay
// ------------------------------------------------------------------------------------------------------------------
const rentRank = [...metros].sort((a, b) => b.rentMonthly - a.rentMonthly);
const payRank = [...metros].sort((a, b) => b.wageYearly - a.wageYearly);
const miamiRentPos = rentRank.findIndex((m) => m.name === 'Miami');
const miamiPayPos = payRank.findIndex((m) => m.name === 'Miami');
const LAD = {leftX: X0, rightX: 580, w: 440, rungTop: 390, pitch: 84, rungH: 72};
const SceneD: React.FC = () => {
  const f = useDesignFrame();
  if (f < D_START - 1 || f > D_EXIT + EXIT + 1) return null;
  const out = leave(f, D_EXIT);
  const title = tween(f, D_START, 12, glide);
  const rail = (x: number, op: number) => <div style={abs({left: x, top: LAD.rungTop - 10, width: 4, height: LAD.pitch * 10 + 4, borderRadius: 2, background: 'rgba(255,255,255,0.18)', opacity: op})} />;
  const rungBox = (x: number, i: number, p: number, hot: string | null, lit: number, name: string | null, num: number) => {
    const top = LAD.rungTop + i * LAD.pitch;
    return (
      <div key={`${x}-${i}`} style={abs({left: x, top, width: LAD.w, height: LAD.rungH, borderRadius: 18, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', background: hot ? `${hot}${lit > 0.5 ? '33' : '1A'}` : 'rgba(255,255,255,0.06)', border: hot && lit > 0.05 ? `3px solid ${hot}` : '1.5px solid rgba(255,255,255,0.16)', opacity: p, transform: `translateX(${(1 - p) * (x === LAD.leftX ? -40 : 40)}px) scale(${1 + 0.04 * lit})`})}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 40, lineHeight: 1, color: C.muted, width: 52, textAlign: 'right', ...tabular}}>{num}</div>
        <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 40, lineHeight: 1, color: hot && lit > 0.05 ? C.text : C.muted, whiteSpace: 'nowrap'}}>{name ?? ''}</div>
      </div>
    );
  };
  const payIn = T.lowest - 6;
  return (
    <div style={abs({inset: 0, opacity: 1 - out, transform: `translateY(${-70 * out}px)`})}>
      {/* titles */}
      <div style={abs({left: LAD.leftX, top: 226, width: LAD.w, opacity: title, transform: `translateY(${(1 - title) * 30}px)`})}>
        <div style={display(88, C.text)}>RENT</div>
        <div style={{...label(40, C.muted), marginTop: 10}}>highest first</div>
      </div>
      <div style={abs({left: LAD.rightX, top: 226, width: LAD.w, opacity: title, transform: `translateY(${(1 - title) * 30}px)`})}>
        <div style={display(88, C.text)}>PAY</div>
        <div style={{...label(40, C.muted), marginTop: 10}}>highest first</div>
      </div>
      {rail(LAD.leftX + 24, title)}
      {rail(LAD.leftX + LAD.w - 28, title)}
      {rail(LAD.rightX + 24, title)}
      {rail(LAD.rightX + LAD.w - 28, title)}

      {/* rent ladder: the ten cities by monthly rent; Miami lights on "Miami's rent", Los Angeles and Washington on their names */}
      {rentRank.map((m, i) => {
        const p = tween(f, D_START + 4 + i * 2, 12, slam);
        const isMiami = m.name === 'Miami';
        const at = isMiami ? T.miamisRent : m.name === 'Los Angeles' ? T.los : m.name === 'Washington' ? T.washington : Infinity;
        const lit = Math.max(f >= at ? 1 : 0, 0);
        const hot = isMiami ? ROLE3.need : at < Infinity ? C.text : null;
        return rungBox(LAD.leftX, i, p, hot, lit * (0.7 + 0.3 * pulse(f, at, 10)), m.name, i + 1);
      })}
      {/* pay ladder: empty rungs first, the cities drop in on "lowest" and Miami lands on the bottom rung */}
      {payRank.map((m, i) => {
        const empty = tween(f, D_START + 10 + i * 2, 12, glide) * 0.5;
        const filled = tween(f, payIn + i * 1.5, 10, slam);
        const isMiami = m.name === 'Miami';
        const lit = isMiami && f >= T.lowest ? 1 : 0;
        return rungBox(LAD.rightX, i, Math.max(empty, filled), isMiami ? ROLE3.gap : null, lit * (0.7 + 0.3 * pulse(f, T.lowest, 10)), filled > 0.3 ? m.name : null, i + 1);
      })}
      {/* the two verdicts under the ladders */}
      <div style={abs({left: LAD.leftX, top: 1236, width: LAD.w, textAlign: 'center', opacity: tween(f, T.third, 8), transform: `translateY(${(1 - tween(f, T.third, 12, glide)) * 20}px)`})}>
        <div style={label(40, ROLE3.need)}>{ordinal(miamiRentPos + 1).toUpperCase()} HIGHEST</div>
      </div>
      <div style={abs({left: LAD.rightX, top: 1236, width: LAD.w, textAlign: 'center', opacity: tween(f, T.pay3, 8), transform: `translateY(${(1 - tween(f, T.pay3, 12, glide)) * 20}px)`})}>
        <div style={label(40, ROLE3.gap)}>{miamiPayPos === metros.length - 1 ? 'LOWEST OF TEN' : `${ordinal(metros.length - miamiPayPos)} LOWEST`}</div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// scene E: back on the calendar at Jul 13, the closing line (the open loop)
// ------------------------------------------------------------------------------------------------------------------
const E_LINE1 = E_START + 24, E_LINE2 = E_START + 62, E_FLASH = E_START + 94;
const SceneE: React.FC = () => {
  const f = useDesignFrame();
  if (f < E_START - 1) return null;
  const enter = tween(f, E_START, 8);
  const l1 = tween(f, E_LINE1, 12, glide), l2 = tween(f, E_LINE2, 12, slam);
  const flash = pulse(f, E_FLASH, 14);
  return (
    <div style={abs({inset: 0, opacity: enter})}>
      <Calendar f={f} fillStart={E_START + 2} fillEnd={E_START + 18} heroAt={E_START + 8} live={false} />
      <div style={abs({left: X0, top: BAND.top, width: W0, height: BAND.h, textAlign: 'center', opacity: l1, transform: `translateY(${(1 - l1) * 30}px)`})}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 72, lineHeight: '80px', color: C.text}}>Rent isn{'\u2019'}t the highest.</div>
      </div>
      <div style={abs({left: X0, top: BAND.top + BAND.h + 8, width: W0, height: BAND.h, textAlign: 'center', opacity: l2, transform: `translateY(${(1 - l2) * 30}px) scale(${1 + 0.06 * flash})`})}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 80, lineHeight: '80px', color: ROLE3.gap, textShadow: `0 0 ${(18 + 26 * flash).toFixed(1)}px ${ROLE3.gap}88`}}>Pay is the lowest.</div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// source line, captions, sound
// ------------------------------------------------------------------------------------------------------------------
const SourceLine: React.FC = () => {
  const f = useDesignFrame();
  return (
    <div style={abs({left: X0, top: 1456, width: W0, height: 36, textAlign: 'center', opacity: tween(f, 6, 8) * (1 - tween(f, S2_BODY_FRAMES - 6, 6))})}>
      <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 32, lineHeight: '36px', color: C.muted, whiteSpace: 'nowrap'}}>{SOURCE}</div>
    </div>
  );
};

const cues: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.3, hero = false) => cues.push({sfx, at, gain, hero});
// scene A
add('hit_big', 2, 0.5, true);
add('chip_0', T.fifty, 0.3);
add('chip_1', T.pay, 0.25);
for (let i = 0; i < 5; i++) add('pop', T.pay + 6 + i * 4, 0.2);
[T.monday, T.to, T.wednesday].forEach((t, i) => add(('chip_' + i) as SfxName, t, 0.28));
add('hit_med', T.week, 0.4, true);
add('whoosh_m', A_EXIT, 0.4);
// scene B
add('pop', B_START + 2, 0.25);
add('pop', B_START + 6, 0.25);
add('hit_big', T.short, 0.5, true);
[T.thirty, T.thousand, T.four, T.hundred].forEach((t, i) => add(('tick_' + (i % 3)) as SfxName, t, 0.3));
add('chip_2', T.dollars, 0.3);
add('hit_med', T.fiftySeven, 0.45, true);
add('whoosh_m', B_EXIT, 0.4);
// scene C
for (let i = 0; i < 8; i++) add(('tick_' + (i % 3)) as SfxName, Math.round(T.freedom + (i * (T.thirteenth - T.freedom)) / 8), 0.16);
add('pop', T.july, 0.3);
add('hit_big', T.thirteenth, 0.5, true);
add('chip_0', T.more, 0.28);
add('chip_1', T.year, 0.28);
add('whoosh_m', C_EXIT, 0.4);
// scene D
for (let i = 0; i < 10; i++) add('pop', D_START + 4 + i * 2, 0.12);
add('chip_0', T.miamisRent, 0.28);
add('chip_1', T.los, 0.25);
add('chip_2', T.washington, 0.25);
add('hit_med', T.third, 0.35, true);
for (let i = 0; i < 10; i++) add(('tick_' + (i % 3)) as SfxName, Math.round(T.lowest - 6 + i * 1.5), 0.12);
add('hit_big', T.lowest, 0.5, true);
add('whoosh_m', D_EXIT, 0.4);
// scene E
add('hit_med', E_START + 18, 0.4, true);
add('chip_0', E_LINE1, 0.28);
add('hit_big', E_LINE2, 0.5, true);
add('shimmer', E_FLASH, 0.25);
export const S2_CUES: Cue[] = [...cues, ...endCardCues(S2_BODY_FRAMES)].sort((a, b) => a.at - b.at);
const HERO_BEATS = S2_CUES.filter((c) => c.hero).map((c) => c.at);
const ENV = voiceEnv(cut.placed);

// ------------------------------------------------------------------------------------------------------------------
// composition
// ------------------------------------------------------------------------------------------------------------------
export const S2Miami: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: C.navy3}}>
    <Grade>
      <Sequence from={0} durationInFrames={toReal(S2_BODY_FRAMES)} name="S2 body">
        <Background mood={0.3} grid={1} glowX={540} glowY={760} brand={0} />
        <SceneA />
        <SceneB />
        <SceneC />
        <SceneD />
        <SceneE />
        <Captions3 tokens={S2_TOKENS} />
        <SourceLine />
      </Sequence>
      <Sequence from={toReal(S2_BODY_FRAMES)} durationInFrames={toReal(END3_FRAMES)} name="S2 end card">
        <Background mood={1} grid={0.3} glowX={540} glowY={760} brand={0} />
        <EndCard3
          stamp={CHAPTER_STAMP}
          from={CHAPTER_STAMP}
          poster={
            <div style={{position: 'absolute', inset: 0, background: `linear-gradient(160deg, ${C.navy1} 0%, ${C.navy3} 100%)`}}>
              <div style={{position: 'absolute', left: 36, top: 30, fontFamily: F.display, fontWeight: 700, fontSize: 56, color: C.text}}>Number one: Miami</div>
              <div style={{position: 'absolute', left: 36, top: 130, fontFamily: F.display, fontWeight: 700, fontSize: 120, color: ROLE3.gap, whiteSpace: 'nowrap', ...tabular}}>{'\u2212'}{usd(miami.shortBy)}</div>
            </div>
          }
        />
      </Sequence>
      <ShortVoice placed={cut.placed} />
      <ShortMusic env={ENV} heroBeats={HERO_BEATS} totalFrames={S2_FRAMES} />
      <ShortSfx cues={S2_CUES} env={ENV} />
    </Grade>
  </AbsoluteFill>
);
