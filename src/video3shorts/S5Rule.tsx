/**
 * Video 3 Short 5, "the x40 rule": native 1080x1920 redesign of the long video's rule explanation (clip v3_04), the Dallas worked
 * example (v3_33) and the comment prompt (v3_35). Composition id Video3-Short5 (src/Root.tsx).
 *
 *   0 to 4 s     "MONTHLY RENT x 40 = THE SALARY YOU NEED" as a big saveable card (120 px and up), "SAVE THIS" chip
 *   4 to 11 s    a vertical income bar, the 30 % line draws across it, "yearly pay >= yearly rent / 0.3" builds under the line
 *   11 to 14 s   "OR, EASIER:" and the card comes back as the answer
 *   14.4 to 33 s Dallas, top to bottom: $1,744 x 40 = $69,760, typical wage $51,440, yearly rent $20,928 = 40.7 % of pay
 *   33 to 40 s   x 365 = day 149, a calendar page flips from May 28 to May 29 as "May" is spoken, "RENT FREEDOM DAY"
 *   40 to 46 s   "COMMENT YOUR CITY + YOUR RENT" over a mock comment box (typing, send, reply)
 *   last 2.5 s   end card, "Full video" with the rule and Miami chapter stamps
 *
 * Rules: docs/video3-shorts-rules.md. Every figure comes from src/video3/data.ts (Dallas), every beat from s5Timing.ts (layout3 heard
 * words through the voice cut), nothing is scaled from a 1920x1080 scene. Text and graphics sit inside x 60..1020, y 220..1500
 * (scenes end at y 1180, the disclaimer is y 1196..1288, captions y 1296..1444, source line y 1456..1492). Nothing has been rendered.
 */
import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile} from 'remotion';
import {Background} from '../components/Background';
import {Grade} from '../components/Grade';
import {Count} from '../components/Count';
import {C, F, tabular} from '../theme';
import {toReal, useDesignFrame} from '../clock';
import {exitIn, glide, ramp, slam, tween} from '../motion';
import type {Cue, SfxName} from '../audio/cues';
import {ROLE3, usd} from '../video3/system3';
import {
  A_END, EXIT, FLIP_AT, FREEDOM, MIAMI_STAMP, RULE_STAMP, S5_CUT as cut, S5_FRAMES, S5_VOICE_FRAMES, S4_START, SC1A_EXIT, SC1B_EXIT, SC1B_START, SC1C_EXIT,
  SC1C_START, SC2_EXIT, SC2_START, SC3_EXIT, SC3_START, T, dallas,
} from './s5Timing';
import {ShortMusic, ShortSfx, ShortVoice, voiceEnv} from './shortAudio';
import {Captions3} from './Captions3';
import {S5_TOKENS} from './s5Tokens';
import {END3_FRAMES, EndCard3, endCardCues} from './EndCard3';

export {S5_CUT, S5_VOICE_FRAMES, S5_FRAMES} from './s5Timing';

// ------------------------------------------------------------------------------------------------------------------
// layout (px, 1080x1920; safe x 60..1020, y 220..1500)
// ------------------------------------------------------------------------------------------------------------------
const X0 = 60, W0 = 960;
const SOURCE = 'Census ACS 2025 · BLS OEWS May 2025 · our calculation';
const DISCLAIMER = ['30% is a common guideline, not a law.', 'Gross pay, before tax.'];

const abs = (style: React.CSSProperties): React.CSSProperties => ({position: 'absolute', ...style});
const pulse = (f: number, t: number, len = 10) => (f >= t ? Math.max(0, 1 - (f - t) / len) : 0);
const leave = (f: number, at: number) => tween(f, at, EXIT, exitIn);
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const typed = (txt: string, f: number, start: number, per = 4) => txt.slice(0, clamp(Math.floor((f - start) / per), 0, txt.length));
const disp = (size: number, color: string, extra: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: F.display, fontWeight: 700, fontSize: size, lineHeight: 1.05, color, whiteSpace: 'nowrap', ...extra});
const lab = (extra: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: F.body, fontWeight: 700, fontSize: 40, lineHeight: '44px', color: C.muted, letterSpacing: '0.08em', whiteSpace: 'nowrap', ...extra});

const Bookmark: React.FC<{color: string}> = ({color}) => (
  <svg width={28} height={36} viewBox="0 0 28 36" style={{flex: 'none'}}>
    <path d="M2 2h24v32L14 25 2 34z" fill={color} />
  </svg>
);

// ------------------------------------------------------------------------------------------------------------------
// the rule card: MONTHLY / RENT x 40 / = THE SALARY / YOU NEED
// ------------------------------------------------------------------------------------------------------------------
interface CardAt {l1: number; l2: number; x40: number; l3: number; l4: number; tag: number; hits: number[]}
const RuleCard: React.FC<{at: CardAt; top?: number}> = ({at, top = 236}) => {
  const f = useDesignFrame();
  const line = (txt: React.ReactNode, size: number, t: number, color: string, y: number) => {
    const p = tween(f, t, 10, slam);
    return (
      <div style={abs({left: 0, width: W0, top: y, textAlign: 'center', opacity: tween(f, t, 4, glide), transform: `translateY(${(1 - p) * 40}px) scale(${0.94 + 0.06 * p})`})}>
        <div style={disp(size, color, {letterSpacing: '-0.01em'})}>{txt}</div>
      </div>
    );
  };
  const hit = at.hits.reduce((m, h) => Math.max(m, pulse(f, h, 12)), 0);
  const tagP = tween(f, at.tag, 10, slam);
  return (
    <div style={abs({left: X0, top, width: W0, height: 700, borderRadius: 44, boxSizing: 'border-box', background: 'rgba(255,255,255,0.07)', border: '2px solid rgba(255,255,255,0.22)', boxShadow: '0 30px 80px -30px rgba(0,0,0,0.6)'})}>
      <div style={abs({left: 44, top: 34, ...lab(), opacity: tween(f, at.l1, 6)})}>THE RENT RULE</div>
      <div style={abs({right: 36, top: 22, height: 64, padding: '0 26px', borderRadius: 32, background: C.mint, display: 'flex', alignItems: 'center', gap: 14, opacity: tween(f, at.tag, 6), transform: `scale(${0.6 + 0.4 * tagP})`, transformOrigin: '100% 50%'})}>
        <Bookmark color={C.navy3} />
        <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 40, color: C.navy3, letterSpacing: '0.06em'}}>SAVE THIS</div>
      </div>
      {line('MONTHLY', 130, at.l1, C.text, 112)}
      <div style={abs({left: 0, width: W0, top: 252, textAlign: 'center', opacity: tween(f, at.l2, 4, glide)})}>
        <div style={{...disp(140, C.text, {letterSpacing: '-0.01em'}), transform: `translateY(${(1 - tween(f, at.l2, 10, slam)) * 40}px)`}}>
          RENT <span style={{color: ROLE3.need, display: 'inline-block', opacity: tween(f, at.x40, 3), transform: `scale(${(0.5 + 0.5 * tween(f, at.x40, 10, slam)) * (1 + 0.12 * hit)})`, textShadow: `0 0 ${20 + 30 * hit}px ${ROLE3.need}88`}}>{'\u00D7'} 40</span>
        </div>
      </div>
      {line('= THE SALARY', 120, at.l3, C.text, 412)}
      {line('YOU NEED', 120, at.l4, ROLE3.earn, 546)}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// scene 1: the rule (three phases)
// ------------------------------------------------------------------------------------------------------------------
const CARD_A: CardAt = {l1: 2, l2: 8, x40: 14, l3: 22, l4: 28, tag: 56, hits: [56]};
const Scene1A: React.FC = () => {
  const f = useDesignFrame();
  if (f > SC1A_EXIT + EXIT + 1) return null;
  const out = leave(f, SC1A_EXIT);
  return (
    <div style={abs({inset: 0, opacity: 1 - out, transform: `translateY(${-70 * out}px)`})}>
      <RuleCard at={CARD_A} />
    </div>
  );
};

const BAR = {x: X0, w: 250, top: 300, bottom: 1130};
const Scene1B: React.FC = () => {
  const f = useDesignFrame();
  if (f < SC1B_START - 1 || f > SC1B_EXIT + EXIT + 1) return null;
  const out = leave(f, SC1B_EXIT);
  const H = BAR.bottom - BAR.top;
  const rentH = H * 0.3;
  const lineY = BAR.bottom - rentH;
  const grow = tween(f, SC1B_START, 14, glide);
  const lineW = W0 * tween(f, T.thirty, 14, glide);
  const heroP = tween(f, T.thirty, 12, slam);
  const fill = tween(f, T.thirty + 6, 16, glide);
  const f1 = tween(f, T.yearly1, 8, slam), f2 = tween(f, T.yearly2, 8, slam), f3 = tween(f, T.point, 10, slam);
  return (
    <div style={abs({inset: 0, opacity: 1 - out, transform: `translateY(${-70 * out}px)`})}>
      <div style={abs({left: X0, top: 238, width: 520, ...lab({color: C.text}), opacity: tween(f, SC1B_START + 6, 8), transform: `scale(${1 + 0.06 * pulse(f, T.income, 12)})`, transformOrigin: '0% 50%'})}>100% OF INCOME</div>
      {/* the bar */}
      <div style={abs({left: BAR.x, top: BAR.top, width: BAR.w, height: H, borderRadius: 22, boxSizing: 'border-box', border: '3px solid rgba(255,255,255,0.32)', background: 'rgba(255,255,255,0.07)', overflow: 'hidden', clipPath: `inset(${(1 - grow) * 100}% 0 0 0)`})}>
        <div style={abs({left: 0, right: 0, top: 0, height: H - rentH, display: 'flex', alignItems: 'center', justifyContent: 'center'})}>
          <div style={lab({color: C.muted})}>THE REST</div>
        </div>
        <div style={abs({left: 0, right: 0, bottom: 0, height: rentH * fill, background: ROLE3.need, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'})}>
          <div style={lab({color: C.navy3})}>RENT</div>
        </div>
      </div>
      {/* the 30 % line draws across the bar and on to the right edge */}
      <div style={abs({left: X0, top: lineY - 4, width: lineW, height: 8, borderRadius: 4, background: ROLE3.need, boxShadow: `0 0 24px ${ROLE3.need}aa`})} />
      <div style={abs({left: 560, top: lineY - 56, width: 460, textAlign: 'right', ...lab({color: ROLE3.need}), opacity: tween(f, T.thirty + 10, 8)})}>THE 30% LINE</div>
      {/* hero */}
      <div style={abs({left: 360, top: 292, width: 660, opacity: tween(f, T.thirty, 3, glide), transform: `scale(${0.85 + 0.15 * heroP + 0.04 * pulse(f, T.percent, 10)})`, transformOrigin: '0% 50%'})}>
        <div style={disp(210, ROLE3.need, {textShadow: `0 0 36px ${ROLE3.need}66`, ...tabular})}>30%</div>
        <div style={disp(64, C.text, {marginTop: 4, opacity: tween(f, T.percent, 8)})}>OF INCOME</div>
        <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 44, lineHeight: 1.15, color: C.muted, marginTop: 14, width: 640, whiteSpace: 'normal', opacity: tween(f, T.thirty + 8, 10)}}>is the most rent that counts as affordable</div>
      </div>
      {/* yearly pay >= yearly rent / 0.3 */}
      <div style={abs({left: 360, top: 912, width: 660})}>
        <div style={{...disp(64, C.text), height: 72, opacity: f1, transform: `translateX(${(1 - f1) * 40}px)`}}>YEARLY PAY</div>
        <div style={{...disp(64, C.text), height: 72, opacity: f2, transform: `translateX(${(1 - f2) * 40}px)`}}>{'\u2265'} YEARLY <span style={{color: ROLE3.need}}>RENT</span></div>
        <div style={{...disp(96, ROLE3.need), height: 100, opacity: f3, transform: `translateX(${(1 - f3) * 40}px) scale(${1 + 0.08 * pulse(f, T.three, 10)})`, transformOrigin: '0% 50%', ...tabular}}>{'\u00F7'} 0.3</div>
      </div>
    </div>
  );
};

const CARD_C: CardAt = {l1: T.monthly - 2, l2: T.rent3 - 2, x40: T.times1 - 2, l3: T.forty1 + 4, l4: T.forty1 + 10, tag: T.forty1 + 14, hits: [T.forty1]};
const Scene1C: React.FC = () => {
  const f = useDesignFrame();
  if (f < SC1C_START - 1 || f > SC1C_EXIT + EXIT + 1) return null;
  const out = leave(f, SC1C_EXIT);
  const orP = tween(f, T.or, 10, slam);
  const orOut = ramp(f, T.monthly - 6, T.monthly);
  return (
    <div style={abs({inset: 0, opacity: 1 - out, transform: `translateY(${-70 * out}px)`})}>
      <div style={abs({left: X0, top: 520, width: W0, textAlign: 'center', opacity: tween(f, T.or, 4, glide) * (1 - orOut), transform: `scale(${0.9 + 0.1 * orP})`})}>
        <div style={disp(130, C.mint)}>OR, EASIER:</div>
      </div>
      {f >= T.monthly - 6 && <RuleCard at={CARD_C} />}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// scene 2: Dallas, line by line, top to bottom
// ------------------------------------------------------------------------------------------------------------------
const ROWS = {head: 226, r1: 318, r2: 482, r3: 686, r4: 848, r5: 1012};
const Scene2: React.FC = () => {
  const f = useDesignFrame();
  if (f < SC2_START - 1 || f > SC2_EXIT + EXIT + 1) return null;
  const out = leave(f, SC2_EXIT);
  const dim = (nextAt: number) => 1 - 0.32 * ramp(f, nextAt, nextAt + 10);
  const label = (top: number, text: string, at: number) => <div style={abs({left: X0, top, ...lab(), opacity: tween(f, at, 8)})}>{text}</div>;
  const val = (top: number, h: number, node: React.ReactNode, at: number, op = 1) => (
    <div style={abs({left: X0, top, width: W0, height: h, whiteSpace: 'nowrap', opacity: tween(f, at, 4, glide) * op, ...tabular})}>{node}</div>
  );
  const x40 = tween(f, T.times2, 10, slam);
  const hit2 = pulse(f, T.dollars2, 12);
  const hit5 = pulse(f, T.percent3, 14);
  return (
    <div style={abs({inset: 0, opacity: 1 - out, transform: `translateY(${-70 * out}px)`})}>
      <div style={abs({left: X0, top: ROWS.head, width: W0, height: 80, opacity: tween(f, SC2_START, 6)})}>
        <div style={disp(80, C.mint, {transform: `scale(${0.9 + 0.1 * tween(f, T.dallas, 10, slam)})`, transformOrigin: '0% 50%'})}>DALLAS</div>
        <div style={abs({right: 0, top: 22, ...lab()})}>WORKED EXAMPLE</div>
      </div>
      {/* 1: rent x 40 */}
      {label(ROWS.r1, 'MONTHLY RENT', T.rent - 2)}
      {val(ROWS.r1 + 44, 108, <Count to={dallas.rentMonthly} start={T.thousand1 - 6} duration={54} size={108} color={C.text} />, T.thousand1 - 8, dim(T.times2))}
      <div style={abs({right: 60, top: ROWS.r1 + 44, ...disp(108, ROLE3.need), opacity: tween(f, T.times2, 3), transform: `scale(${0.5 + 0.5 * x40})`, transformOrigin: '100% 50%'})}>{'\u00D7'} 40</div>
      {/* 2: = $69,760 (hero) */}
      {label(ROWS.r2, 'SALARY NEEDED', T.times2)}
      {val(ROWS.r2 + 44, 150, <Count to={dallas.neededPay} prefix={'= $'} start={T.sixty - 4} duration={66} size={150} color={ROLE3.need} glow={0.3 + 0.5 * hit2} />, T.sixty - 6, dim(T.typical))}
      {/* 3: typical wage */}
      {label(ROWS.r3, 'TYPICAL WAGE', T.typical)}
      {val(ROWS.r3 + 44, 108, <Count to={dallas.wageYearly} start={T.fifty - 3} duration={62} size={108} color={ROLE3.earn} />, T.fifty - 5, dim(T.yearlyRent))}
      {/* 4: yearly rent */}
      {label(ROWS.r4, 'YEARLY RENT', T.yearlyRent)}
      {val(ROWS.r4 + 44, 108, <Count to={dallas.rentYearly} start={T.twenty1 - 3} duration={60} size={108} color={C.text} />, T.twenty1 - 5, dim(T.which))}
      {/* 5: = 40.7 % of pay (hero) */}
      {val(ROWS.r5, 150, <Count to={dallas.rentShareOfPay} decimals={1} prefix={'= '} suffix={'%'} start={T.which + 4} duration={32} size={150} color={ROLE3.gap} glow={0.3 + 0.6 * hit5} />, T.which + 2)}
      <div style={abs({right: 60, top: ROWS.r5 + 78, ...lab({fontSize: 56, lineHeight: '60px', color: C.text, letterSpacing: '0.04em'}), opacity: tween(f, T.percent3, 8)})}>OF PAY</div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// scene 3: x 365 = day 149, the calendar page flips to May 29
// ------------------------------------------------------------------------------------------------------------------
const CAL = {left: 260, top: 680, w: 560, h: 490, head: 90};
const FlipDate: React.FC<{from: string; to: string; at: number; w: number; h: number; size: number}> = ({from, to, at, w, h, size}) => {
  const f = useDesignFrame();
  const half = h / 2;
  const p = ramp(f, at, at + 10);
  const p1 = Math.min(1, p * 2), p2 = Math.max(0, p * 2 - 1);
  const face = (txt: string, top: boolean) => (
    <div style={abs({left: 0, width: w, top: top ? 0 : -half, height: h, lineHeight: `${h}px`, textAlign: 'center', fontFamily: F.display, fontWeight: 700, fontSize: size, color: C.navy3, ...tabular})}>{txt}</div>
  );
  const halfBox = (top: boolean, txt: string, style: React.CSSProperties = {}) => (
    <div style={abs({left: 0, width: w, top: top ? 0 : half, height: half, overflow: 'hidden', background: '#F2F5FA', backfaceVisibility: 'hidden', ...style})}>{face(txt, top)}</div>
  );
  return (
    <div style={abs({left: 0, top: 0, width: w, height: h, perspective: 1400})}>
      {halfBox(true, to)}
      {halfBox(false, from)}
      {p < 0.5 && halfBox(true, from, {transformOrigin: '50% 100%', transform: `rotateX(${-90 * p1}deg)`, zIndex: 3})}
      {p >= 0.5 && halfBox(false, to, {transformOrigin: '50% 0%', transform: `rotateX(${90 * (1 - p2)}deg)`, zIndex: 3})}
      <div style={abs({left: 0, width: w, top: half - 2, height: 4, background: 'rgba(5,14,29,0.35)', zIndex: 4})} />
    </div>
  );
};
const Scene3: React.FC = () => {
  const f = useDesignFrame();
  if (f < SC3_START - 1 || f > SC3_EXIT + EXIT + 1) return null;
  const out = leave(f, SC3_EXIT);
  const l1 = tween(f, T.times3, 10, slam);
  const calP = tween(f, T.and, 14, slam);
  const flipHit = pulse(f, FLIP_AT + 5, 14);
  const dayP = tween(f, T.day, 10, slam);
  return (
    <div style={abs({inset: 0, opacity: 1 - out, transform: `translateY(${-70 * out}px)`})}>
      <div style={abs({left: X0, top: 238, width: W0, textAlign: 'center', opacity: tween(f, T.times3, 3, glide), transform: `scale(${0.88 + 0.12 * l1})`})}>
        <div style={disp(120, C.text, tabular)}><span style={{color: ROLE3.gap}}>{dallas.rentShareOfPay.toFixed(1)}%</span> {'\u00D7'} 365</div>
      </div>
      <div style={abs({left: X0, top: 392, width: W0, height: 190, textAlign: 'center', opacity: tween(f, T.sixty5, 4, glide), ...tabular})}>
        <Count to={FREEDOM.dayOfYear} prefix={'= DAY '} start={T.sixty5 - 2} duration={Math.max(30, T.twenty9 - T.sixty5)} size={170} color={ROLE3.need} glow={0.3 + 0.5 * flipHit} />
      </div>
      <div style={abs({left: X0, top: 604, width: W0, textAlign: 'center', opacity: tween(f, T.day, 3, glide), transform: `scale(${0.9 + 0.1 * dayP})`})}>
        <div style={disp(56, C.mint, {letterSpacing: '0.08em'})}>RENT FREEDOM DAY</div>
      </div>
      {/* the calendar page */}
      <div style={abs({left: CAL.left, top: CAL.top, width: CAL.w, height: CAL.h, borderRadius: 28, overflow: 'hidden', boxShadow: `0 30px 70px -20px rgba(0,0,0,0.7), 0 0 ${30 * flipHit}px ${ROLE3.need}`, opacity: tween(f, T.and, 4, glide), transform: `translateY(${(1 - calP) * 80}px) scale(${1 + 0.035 * flipHit})`, transformOrigin: '50% 50%'})}>
        <div style={abs({left: 0, top: 0, width: CAL.w, height: CAL.head, background: ROLE3.gap, display: 'flex', alignItems: 'center', justifyContent: 'center'})}>
          <div style={disp(64, '#FFFFFF', {letterSpacing: '0.14em'})}>{FREEDOM.month.toUpperCase()}</div>
        </div>
        <div style={abs({left: 0, top: CAL.head, width: CAL.w, height: CAL.h - CAL.head})}>
          <FlipDate from={String(FREEDOM.prevDay)} to={String(FREEDOM.day)} at={FLIP_AT} w={CAL.w} h={CAL.h - CAL.head} size={330} />
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// scene 4: COMMENT YOUR CITY + YOUR RENT over a mock comment box
// ------------------------------------------------------------------------------------------------------------------
const COMMENT_TEXT = `Dallas, ${usd(dallas.rentMonthly)}`;
const REPLY_TEXT = "I'll work out your rent freedom day.";
const Scene4: React.FC = () => {
  const f = useDesignFrame();
  if (f < S4_START - 1) return null;
  const heroLine = (txt: React.ReactNode, i: number) => {
    const at = S4_START + i * 5;
    const p = tween(f, at, 12, slam);
    return <div style={{...disp(124, C.text), height: 130, opacity: tween(f, at, 4, glide), transform: `translateY(${(1 - p) * 60}px) scale(${0.92 + 0.08 * p})`, transformOrigin: '50% 50%'}}>{txt}</div>;
  };
  const cityHot = pulse(f, T.city, 14), rentHot = pulse(f, T.rentE1, 14);
  const boxP = tween(f, S4_START + 18, 14, slam);
  const typeStart = T.now;
  const sendAt = T.rentE1 + 6;
  const sent = f >= sendAt;
  const typedTxt = typed(COMMENT_TEXT, f, typeStart, 4);
  const caret = !sent && Math.floor(f / 8) % 2 === 0;
  const press = pulse(f, sendAt, 8);
  const replyAt = T.work - 10;
  const replyP = tween(f, replyAt, 12, slam);
  const dots = f >= replyAt && f < T.work + 2;
  return (
    <div style={abs({inset: 0})}>
      <div style={abs({left: X0, top: 232, width: W0, textAlign: 'center'})}>
        {heroLine('COMMENT', 0)}
        {heroLine(<span style={{color: cityHot > 0.05 ? C.mint : C.text}}>YOUR CITY</span>, 1)}
        {heroLine(<span style={{color: ROLE3.need}}>+ <span style={{color: rentHot > 0.05 ? C.mint : C.text}}>YOUR RENT</span></span>, 2)}
      </div>
      {/* mock comment box */}
      <div style={abs({left: X0, top: 690, width: W0, height: 250, borderRadius: 28, boxSizing: 'border-box', background: 'rgba(255,255,255,0.09)', border: '2px solid rgba(255,255,255,0.24)', opacity: tween(f, S4_START + 18, 6, glide), transform: `translateY(${(1 - boxP) * 50}px)`})}>
        <div style={abs({left: 32, top: 30, width: 80, height: 80, borderRadius: 40, background: C.navy1, border: `3px solid ${C.mint}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontWeight: 700, fontSize: 44, color: C.mint})}>Y</div>
        <div style={abs({left: 136, top: 34, right: 32, height: 76, borderBottom: `3px solid ${sent ? 'rgba(255,255,255,0.2)' : C.mint}`, display: 'flex', alignItems: 'center'})}>
          {typedTxt.length === 0 && !sent ? (
            <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 44, color: C.muted}}>Add a comment{'\u2026'}</div>
          ) : (
            <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 52, color: C.text, whiteSpace: 'nowrap', ...tabular}}>{typedTxt}{caret ? <span style={{color: C.mint}}>|</span> : ''}</div>
          )}
        </div>
        <div style={abs({right: 32, bottom: 24, height: 72, padding: '0 40px', borderRadius: 36, background: sent ? 'rgba(61,240,168,0.28)' : typedTxt.length > 0 ? C.mint : 'rgba(255,255,255,0.14)', display: 'flex', alignItems: 'center', transform: `scale(${1 - 0.08 * press})`})}>
          <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 40, color: sent ? C.mint : typedTxt.length > 0 ? C.navy3 : C.muted, letterSpacing: '0.06em'}}>{sent ? 'POSTED' : 'COMMENT'}</div>
        </div>
      </div>
      {/* the reply */}
      <div style={abs({left: X0, top: 972, width: W0, height: 208, borderRadius: 28, boxSizing: 'border-box', background: 'rgba(61,240,168,0.10)', border: `2px solid ${C.mint}66`, opacity: tween(f, replyAt, 6, glide), transform: `translateY(${(1 - replyP) * 40}px)`})}>
        <Img src={staticFile('profile.png')} style={{position: 'absolute', left: 32, top: 28, width: 80, height: 80, borderRadius: 40, objectFit: 'cover'}} />
        <div style={abs({left: 136, top: 28, ...lab({color: C.text, fontSize: 40})})}>@PayRanked</div>
        <div style={abs({left: 136, top: 84, right: 28, fontFamily: F.body, fontWeight: 600, fontSize: 44, lineHeight: 1.15, color: C.text, whiteSpace: 'normal'})}>
          {dots ? <span style={{color: C.muted, letterSpacing: '0.2em'}}>{'\u2022'.repeat(1 + (Math.floor(f / 5) % 3))}</span> : typed(REPLY_TEXT, f, T.work - 2, 2)}
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// disclaimer, source line, captions, sound
// ------------------------------------------------------------------------------------------------------------------
const Disclaimer: React.FC = () => {
  const f = useDesignFrame();
  const a = tween(f, T.income, 10) * (1 - tween(f, SC3_EXIT, EXIT));
  if (a <= 0.001) return null;
  return (
    <div style={abs({left: X0, top: 1196, width: W0, height: 92, textAlign: 'center', opacity: a})}>
      {DISCLAIMER.map((t) => (
        <div key={t} style={{fontFamily: F.body, fontWeight: 600, fontSize: 40, lineHeight: '46px', color: C.muted, whiteSpace: 'nowrap'}}>{t}</div>
      ))}
    </div>
  );
};
const SourceLine: React.FC = () => {
  const f = useDesignFrame();
  return (
    <div style={abs({left: X0, top: 1456, width: W0, height: 36, textAlign: 'center', opacity: tween(f, 6, 8) * (1 - tween(f, S5_VOICE_FRAMES - 6, 6))})}>
      <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 32, lineHeight: '36px', color: C.muted, whiteSpace: 'nowrap'}}>{SOURCE}</div>
    </div>
  );
};

const cues: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.3, hero = false) => cues.push({sfx, at, gain, hero});
// scene 1: card
add('hit_big', 3, 0.5, true);
[8, 14, 22, 28].forEach((t, i) => add(('chip_' + (i % 3)) as SfxName, t, 0.25));
add('pop', CARD_A.tag, 0.3);
add('whoosh_m', SC1A_EXIT, 0.35);
// scene 1: bar and 30 % line
add('pop', SC1B_START + 2, 0.22);
add('hit_med', T.thirty, 0.45, true);
[T.yearly1, T.yearly2, T.point].forEach((t, i) => add(('chip_' + i) as SfxName, t, 0.28));
add('whoosh_m', SC1B_EXIT, 0.35);
// scene 1: card back
add('pop', T.or, 0.25);
add('chip_0', CARD_C.l1, 0.25);
add('chip_1', CARD_C.x40, 0.25);
add('hit_med', T.forty1, 0.45, true);
add('whoosh_m', SC1C_EXIT, 0.3);
// scene 2: Dallas
add('pop', T.dallas, 0.3);
add('chip_0', T.rent, 0.22);
for (let i = 0; i < 4; i++) add(('tick_' + (i % 3)) as SfxName, T.thousand1 + i * 8, 0.15);
add('chip_1', T.times2, 0.3);
for (let i = 0; i < 6; i++) add(('tick_' + (i % 3)) as SfxName, T.sixty + i * 8, 0.15);
add('hit_med', T.dollars2, 0.4, true);
add('chip_2', T.typical, 0.25);
for (let i = 0; i < 5; i++) add(('tick_' + (i % 3)) as SfxName, T.fifty + i * 9, 0.14);
add('chip_0', T.yearlyRent, 0.25);
for (let i = 0; i < 5; i++) add(('tick_' + (i % 3)) as SfxName, T.twenty1 + i * 9, 0.14);
add('hit_big', T.percent3, 0.5, true);
add('whoosh_m', SC2_EXIT, 0.35);
// scene 3: day 149 and the flip
add('chip_1', T.times3, 0.3);
for (let i = 0; i < 6; i++) add(('tick_' + (i % 3)) as SfxName, T.sixty5 + i * 8, 0.14);
add('whoosh_s', T.and, 0.25);
add('hit_big', FLIP_AT + 5, 0.55, true);
add('shimmer', FLIP_AT + 10, 0.25);
add('chip_2', T.day, 0.3);
add('whoosh_m', SC3_EXIT, 0.3);
// scene 4: comment
add('hit_med', S4_START + 2, 0.4, true);
add('chip_0', S4_START + 7, 0.2);
add('chip_1', S4_START + 12, 0.2);
add('pop', S4_START + 20, 0.25);
for (let i = 0; i < 6; i++) add(('tick_' + (i % 3)) as SfxName, T.now + i * 8, 0.12);
add('click', T.rentE1 + 6, 0.35);
add('pop', T.work - 10, 0.25);
add('shimmer', T.freedom, 0.3);
export const S5_CUES: Cue[] = [...cues, ...endCardCues(S5_VOICE_FRAMES)].sort((a, b) => a.at - b.at);
const HERO_BEATS = S5_CUES.filter((c) => c.hero).map((c) => c.at);
const ENV = voiceEnv(cut.placed);

// ------------------------------------------------------------------------------------------------------------------
// composition
// ------------------------------------------------------------------------------------------------------------------
export const S5Rule: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: C.navy3}}>
    <Grade>
      <Sequence from={0} durationInFrames={toReal(S5_VOICE_FRAMES)} name="S5 rule">
        <Background mood={0.3} grid={1} glowX={540} glowY={760} brand={0} />
        <Scene1A />
        <Scene1B />
        <Scene1C />
        <Scene2 />
        <Scene3 />
        <Scene4 />
        <Disclaimer />
        <Captions3 tokens={S5_TOKENS} />
        <SourceLine />
      </Sequence>
      <Sequence from={toReal(S5_VOICE_FRAMES)} durationInFrames={toReal(END3_FRAMES)} name="S5 end card">
        <Background mood={1} grid={0.3} glowX={540} glowY={760} brand={0} />
        <EndCard3
          stamp={RULE_STAMP}
          lines={[`${RULE_STAMP} for the rule`, `${MIAMI_STAMP} for Miami`]}
          pillText={`${RULE_STAMP} rule \u00B7 ${MIAMI_STAMP} Miami`}
          badge={RULE_STAMP}
          poster={
            <div style={{position: 'absolute', inset: 0, background: `linear-gradient(160deg, ${C.navy1} 0%, ${C.navy3} 100%)`}}>
              <div style={{position: 'absolute', left: 36, top: 30, fontFamily: F.display, fontWeight: 700, fontSize: 56, color: C.text}}>THE RENT RULE</div>
              <div style={{position: 'absolute', left: 36, top: 120, fontFamily: F.display, fontWeight: 700, fontSize: 110, color: ROLE3.need, whiteSpace: 'nowrap', ...tabular}}>{'\u00D7'} 40</div>
            </div>
          }
        />
      </Sequence>
      <ShortVoice placed={cut.placed} />
      <ShortMusic env={ENV} heroBeats={HERO_BEATS} totalFrames={S5_FRAMES} />
      <ShortSfx cues={S5_CUES} env={ENV} />
    </Grade>
  </AbsoluteFill>
);
