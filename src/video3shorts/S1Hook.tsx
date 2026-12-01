/**
 * Video 3 Short 1, "the hook": native 1080x1920 redesign of the long video's cold open (clips v3_01 to v3_03, 0:00 to 0:37),
 * cut to about 32 s of voice plus the 2.5 s end card. Composition id Video3-Short1 (src/Root.tsx).
 *
 *   0 to 11 s   ZERO of 10 cities, -$37,400 slams over two stacked bars (needed vs earned), then the Miami figure on the voice
 *   11 to 19 s  the work week as five tall 8-hour blocks, the first 21 hours fill red (RENT), ending Wednesday afternoon
 *   19 to 32 s  ten city dots in a column (the countdown teaser, the last one pulsing), the three views, "one of those views flips the result"
 *   last 2.5 s  end card, "Full video, from 0:00"
 *
 * Rules: docs/video3-shorts-rules.md. Every figure comes from src/video3/data.ts, every beat from cut.f() (layout3 cue() through the
 * voice cut), nothing is scaled from a 1920x1080 scene. Text and graphics sit inside x 60..1020, y 220..1500 (captions y 1296..1444,
 * source line y 1456..1492). Nothing has been rendered: how it looks is unchecked.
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
import {countdown, round0, WEEK_HOURS} from '../video3/data';
import {FILL_END, EXIT, S1_CUT as cut, S1_EXIT, S1_FRAMES, S1_VOICE_FRAMES, S2_EXIT, S2_START, S3_START, T, miami} from './s1Timing';
import {ShortMusic, ShortSfx, ShortVoice, voiceEnv} from './shortAudio';
import {Captions3} from './Captions3';
import {S1_TOKENS} from './s1Tokens';
import {CtaVariant, SHORT_CTA_FRAMES, ShortEndCard, ShortEndCardAudio} from '../video2/short/EndCard';

export {S1_CUT, S1_VOICE_FRAMES, S1_FRAMES} from './s1Timing';

// timing: s1Timing.ts (voice cut and every beat)

// ------------------------------------------------------------------------------------------------------------------
// layout (px, 1080x1920; safe x 60..1020, y 220..1500)
// ------------------------------------------------------------------------------------------------------------------
const X0 = 60, W0 = 960;
const BAR_H = 100;
const SHORT_ALPHA = 0.35; // the gap segment: flat red at about 35 %
const SOURCE = 'Census ACS 2025 · BLS OEWS May 2025 · our calculation';

const pulse = (f: number, t: number, len = 10) => (f >= t ? Math.max(0, 1 - (f - t) / len) : 0);
const abs = (style: React.CSSProperties): React.CSSProperties => ({position: 'absolute', ...style});

/** how far a scene has left: 0 = present, 1 = gone (opacity and lift), over EXIT frames from `at` */
const leave = (f: number, at: number) => tween(f, at, EXIT, exitIn);

// ------------------------------------------------------------------------------------------------------------------
// scene 1: ZERO of 10 cities, -$37,400 over two stacked bars
// ------------------------------------------------------------------------------------------------------------------
const Scene1: React.FC = () => {
  const f = useDesignFrame();
  if (f > S1_EXIT + EXIT + 1) return null;
  const out = leave(f, S1_EXIT);
  const needed = miami.neededPay, earned = miami.wageYearly;
  const earnedW = xFor(earned, needed, W0);
  const slamP = tween(f, T.slam, 12, slam);
  const heroPulse = 0.045 * (pulse(f, T.thirty, 9) + pulse(f, T.thousand, 9) + pulse(f, T.four, 9) + pulse(f, T.hundred, 9)) + 0.09 * pulse(f, T.short, 14);
  const punch = 14 * pulse(f, T.none, 8); // a vertical kick, not a scale: the bars are 960 px wide
  const heroScale = 1 + (1 - slamP) * 0.15 + heroPulse; // the hero is about 810 px wide: 1.15 at most keeps it inside 960
  const glow = 0.5 + 0.5 * pulse(f, T.short, 18);
  const zeroFlash = pulse(f, T.none, 10);
  const rows = (top: number, name: string, value: string, color: string, at: number) => (
    <div style={abs({left: X0, top, width: W0, height: 64, display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: tween(f, at, 8)})}>
      <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 44, color: C.muted, letterSpacing: '0.06em'}}>{name}</div>
      <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 64, color, ...tabular}}>{value}</div>
    </div>
  );
  return (
    <div style={abs({inset: 0, opacity: 1 - out, transform: `translateY(${-70 * out - punch}px)`})}>
      {/* hook */}
      <div style={abs({left: X0, top: 226, width: W0, textAlign: 'center'})}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 150, lineHeight: 1, color: zeroFlash > 0.05 ? '#FFFFFF' : ROLE3.gap, transform: `scale(${1 + 0.1 * zeroFlash})`, letterSpacing: '0.02em'}}>ZERO</div>
        <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 64, lineHeight: 1, color: C.text, marginTop: 8}}>of 10 cities</div>
      </div>
      {/* ten hollow dots: no city lit */}
      {Array.from({length: 10}).map((_, i) => {
        const p = tween(f, T.ten + i * 2, 8, slam);
        const ring = pulse(f, T.none + i, 10);
        return <div key={i} style={abs({left: X0 + (i * (W0 - 40)) / 9, top: 462, width: 40, height: 40, borderRadius: 20, boxSizing: 'border-box', border: `4px solid ${ROLE3.gap}`, opacity: p, transform: `scale(${(0.4 + 0.6 * p) * (1 + 0.35 * ring)})`})} />;
      })}

      {/* the hero: -$37,400 slams in */}
      <div style={abs({left: X0, top: 520, width: W0, textAlign: 'center', opacity: tween(f, 1, 3, glide), transform: `translateY(${(1 - slamP) * -50}px) scale(${heroScale})`, transformOrigin: '50% 50%'})}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 176, lineHeight: 1, color: ROLE3.gap, whiteSpace: 'nowrap', textShadow: `0 0 ${(26 + 30 * glow).toFixed(1)}px ${ROLE3.gap}77`, ...tabular}}>{'\u2212'}{usd(miami.shortBy)}</div>
      </div>
      <div style={abs({left: X0, top: 706, width: W0, textAlign: 'center', opacity: tween(f, 8, 8)})}>
        <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 40, lineHeight: 1, color: C.muted}}>typical Miami worker, per year</div>
      </div>

      {/* two stacked bars: needed on top, earned under it, the gap between the end of earned and the need line */}
      {rows(790, 'NEEDED', usd(needed), ROLE3.need, 0)}
      <div style={abs({left: X0, top: 862, width: W0 * tween(f, 0, 10, glide), height: BAR_H, borderRadius: 14, background: ROLE3.need, opacity: 0.95, transform: `scale(${1 + 0.02 * pulse(f, T.rentWord, 10)})`, transformOrigin: '0% 50%'})} />
      {rows(1000, 'EARNED', usd(earned), ROLE3.earn, 3)}
      <div style={abs({left: X0, top: 1072, width: earnedW * tween(f, 2, 12, glide), height: BAR_H, borderRadius: 14, background: ROLE3.earn, transform: `scale(${1 + 0.02 * pulse(f, T.pay, 10)})`, transformOrigin: '0% 50%'})} />
      <div style={abs({left: X0 + earnedW, top: 1072, width: (W0 - earnedW) * tween(f, 8, 10, glide), height: BAR_H, background: ROLE3.gap, opacity: SHORT_ALPHA, borderRadius: '0 14px 14px 0'})} />
      <div style={abs({left: X0 + earnedW, top: 1072, width: W0 - earnedW, height: BAR_H, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: tween(f, T.afford, 8)})}>
        <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 40, color: C.text, letterSpacing: '0.08em'}}>SHORT</div>
      </div>
      <div style={abs({left: X0 + W0 - 6, top: 1072, width: 6, height: BAR_H, background: ROLE3.need, opacity: tween(f, 10, 6)})} />
      {/* one paycheck: a bracket under the earned bar */}
      <div style={abs({left: X0, top: 1184, width: earnedW, opacity: tween(f, T.pay, 10), transform: `translateY(${(1 - tween(f, T.pay, 10, glide)) * 16}px)`})}>
        <div style={{height: 12, borderLeft: `4px solid ${C.text}`, borderRight: `4px solid ${C.text}`, borderBottom: `4px solid ${C.text}`, boxSizing: 'border-box'}} />
        <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 40, lineHeight: 1, color: C.text, textAlign: 'center', marginTop: 12, letterSpacing: '0.06em'}}>ONE PAYCHECK</div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// scene 2: the work week, five tall 8-hour blocks, the first 21 hours red (RENT)
// ------------------------------------------------------------------------------------------------------------------
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
const BLK = {x: 220, w: 800, h: 126, gap: 16, top: 548};
const Scene2: React.FC = () => {
  const f = useDesignFrame();
  if (f < S2_START - 1 || f > S2_EXIT + EXIT + 1) return null;
  const out = leave(f, S2_EXIT);
  const hours = miami.hoursOfFortyHourWeek;
  const prog = hours * ramp(f, T.monday, FILL_END);
  const landP = pulse(f, FILL_END, 12);
  const shown = round0(prog);
  const swap = ramp(f, T.monday - 4, T.monday + 2);
  const lastFill = (hours - 16) / 8; // Wednesday's share of the block
  const fillEndX = BLK.x + BLK.w * lastFill;
  return (
    <div style={abs({inset: 0, opacity: 1 - out, transform: `translateY(${-70 * out}px)`})}>
      {/* who: avatar + label */}
      <div style={abs({left: X0, top: 226, display: 'flex', alignItems: 'center', gap: 24, opacity: tween(f, S2_START, 8), transform: `translateY(${(1 - tween(f, S2_START, 14, glide)) * 40}px)`})}>
        <div style={{width: 112, height: 112, borderRadius: 56, overflow: 'hidden', border: `3px solid ${C.muted}`, position: 'relative', background: C.navy2, flex: 'none', transform: `scale(${1 + 0.1 * pulse(f, cut.f('v3_02', 'miami'), 10)})`}}>
          <Img src={staticFile('avatar.png')} style={{position: 'absolute', width: 150, left: -18, top: 8}} />
        </div>
        <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 44, color: C.text, letterSpacing: '0.06em'}}>TYPICAL MIAMI WORKER</div>
      </div>
      {/* row 2: the 40-hour week, then the live count of hours that go to rent */}
      <div style={abs({left: X0, top: 356, width: W0, height: 170, textAlign: 'center', opacity: tween(f, S2_START + 6, 8) * (1 - swap)})}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 110, lineHeight: '170px', color: C.text, ...tabular}}>{WEEK_HOURS}-hour week</div>
      </div>
      <div style={abs({left: X0, top: 356, width: W0, height: 170, textAlign: 'center', opacity: swap, transform: `scale(${1 + 0.08 * landP})`})}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 150, lineHeight: '170px', color: ROLE3.gap, whiteSpace: 'nowrap', ...tabular}}>{shown} hours</div>
      </div>

      {/* five tall blocks, stacked */}
      {DAYS.map((d, i) => {
        const top = BLK.top + i * (BLK.h + BLK.gap);
        const enter = tween(f, S2_START + 4 + i * 4, 14, glide);
        const frac = Math.min(1, Math.max(0, (prog - 8 * i) / 8));
        const tag = tween(f, T.working + i * 4, 10, slam);
        return (
          <React.Fragment key={d}>
            <div style={abs({left: X0, top, width: 150, height: BLK.h, display: 'flex', alignItems: 'center', fontFamily: F.display, fontWeight: 700, fontSize: 56, color: i === 2 ? C.text : C.muted, opacity: enter})}>{d}</div>
            <div style={abs({left: BLK.x, top, width: BLK.w, height: BLK.h, borderRadius: 22, background: 'rgba(255,255,255,0.07)', border: '1.5px solid rgba(255,255,255,0.18)', overflow: 'hidden', opacity: enter, transform: `translateX(${(1 - enter) * -50}px)`})}>
              <div style={abs({left: 0, top: 0, width: BLK.w * frac, height: '100%', background: ROLE3.gap})} />
              {i < 3 && (
                <div style={abs({left: 28, top: 0, height: '100%', display: 'flex', alignItems: 'center', opacity: tag, transform: `scale(${0.7 + 0.3 * tag})`, transformOrigin: '0% 50%'})}>
                  <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 48, color: '#FFFFFF', letterSpacing: '0.1em'}}>RENT</div>
                </div>
              )}
            </div>
          </React.Fragment>
        );
      })}
      {/* Wednesday afternoon: where the red stops */}
      <div style={abs({left: fillEndX - 2, top: BLK.top + 2 * (BLK.h + BLK.gap), width: 4, height: BLK.h, background: '#FFFFFF', opacity: tween(f, FILL_END - 4, 6)})} />
      <div style={abs({left: fillEndX + 16, top: BLK.top + 2 * (BLK.h + BLK.gap), height: BLK.h, display: 'flex', alignItems: 'center', opacity: tween(f, T.afternoon, 8), transform: `translateX(${(1 - tween(f, T.afternoon, 12, glide)) * -24}px)`})}>
        <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 40, color: C.text}}>afternoon</div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// scene 3: ten city dots in a column (the countdown teaser), the three views, the open loop
// ------------------------------------------------------------------------------------------------------------------
const ROW = {top: 470, h: 76};
const VIEWS = [
  {text: 'Rent with someone', at: T.someone},
  {text: 'Rent smaller', at: T.smaller},
  {text: 'Household income', at: T.household},
];
const DOT_START = T.every3;
const DOT_STEP = (T.biggest - 6 - DOT_START) / 9; // the ten dots land one by one, the last on "biggest"
const ARROW_OUT = T.someone - 8;
const Scene3: React.FC = () => {
  const f = useDesignFrame();
  if (f < S3_START - 1) return null;
  const enter = tween(f, S3_START, 12, glide);
  const flip = f >= T.one;
  const swapIn = tween(f, T.one, 12, glide);
  const arrow = tween(f, T.smallest - 6, T.biggest - T.smallest + 6, glide) * (1 - tween(f, ARROW_OUT, 8));
  const cycle = flip ? Math.floor((f - T.one) / 10) % 3 : -1;
  return (
    <div style={abs({inset: 0})}>
      {/* header: all 10 cities, then the open loop */}
      <div style={abs({left: X0, top: 226, width: W0, opacity: enter * (1 - ramp(f, T.one - 6, T.one)), transform: `translateY(${(1 - enter) * 40}px)`})}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 100, lineHeight: 1, color: C.text}}>All 10 cities</div>
        <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 44, lineHeight: 1, color: C.muted, marginTop: 14}}>smallest to biggest gap</div>
      </div>
      <div style={abs({left: X0, top: 226, width: W0, opacity: swapIn, transform: `translateY(${(1 - swapIn) * 30}px)`})}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 80, lineHeight: 1.08, color: C.text}}>
          One of those views <span style={{color: C.mint}}>flips</span> the result.
        </div>
      </div>

      {/* the column: countdown order, 10 at the top, 1 (Miami) at the bottom */}
      {countdown.map((m, i) => {
        const at = DOT_START + i * DOT_STEP;
        const p = tween(f, at, 10, slam);
        const top = ROW.top + i * ROW.h;
        const last = i === countdown.length - 1;
        const ph = last && f >= T.biggest ? ((f - T.biggest) % 20) / 20 : 0;
        return (
          <React.Fragment key={m.name}>
            <div style={abs({left: X0, top, width: 60, height: ROW.h, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontFamily: F.display, fontWeight: 700, fontSize: 40, color: C.muted, opacity: p, ...tabular})}>{m.countdownNumber}</div>
            <div style={abs({left: 140, top: top + (ROW.h - 40) / 2, width: 40, height: 40, borderRadius: 20, background: ROLE3.gap, opacity: p * (last ? 1 : 0.85), transform: `scale(${0.3 + 0.7 * p})`})} />
            {last && f >= T.biggest && <div style={abs({left: 140, top: top + (ROW.h - 40) / 2, width: 40, height: 40, borderRadius: 20, border: `4px solid ${ROLE3.gap}`, boxSizing: 'border-box', opacity: 1 - ph, transform: `scale(${1 + 1.1 * ph})`})} />}
            <div style={abs({left: 200, top, height: ROW.h, display: 'flex', alignItems: 'center', fontFamily: F.body, fontWeight: 700, fontSize: 40, color: last ? C.text : C.muted, opacity: p, transform: `translateX(${(1 - p) * -24}px)`})}>{m.name}</div>
          </React.Fragment>
        );
      })}

      {/* right: the gap arrow, then the three views */}
      <div style={abs({left: 560, top: ROW.top, width: 460, height: 40, fontFamily: F.body, fontWeight: 700, fontSize: 40, color: C.text, textAlign: 'center', opacity: arrow * (0.45 + 0.55 * tween(f, T.smallest, 6))})}>SMALLEST GAP</div>
      <div style={abs({left: 786, top: ROW.top + 64, width: 8, height: 580 * arrow, borderRadius: 4, background: `linear-gradient(180deg, rgba(255,92,92,0.25), ${ROLE3.gap})`, opacity: arrow})} />
      <div style={abs({left: 770, top: ROW.top + 64 + 580 * arrow - 2, width: 0, height: 0, borderLeft: '20px solid transparent', borderRight: '20px solid transparent', borderTop: `30px solid ${ROLE3.gap}`, opacity: arrow})} />
      <div style={abs({left: 560, top: ROW.top + 720, width: 460, height: 40, fontFamily: F.body, fontWeight: 700, fontSize: 40, color: C.text, textAlign: 'center', opacity: arrow * (0.45 + 0.55 * tween(f, T.biggest, 6))})}>BIGGEST GAP</div>
      {VIEWS.map((v, i) => {
        const p = tween(f, v.at, 14, slam);
        const hot = cycle === i;
        return (
          <div key={v.text} style={abs({left: 560, top: 612 + i * 172, width: 440, height: 132, borderRadius: 26, boxSizing: 'border-box', background: hot ? 'rgba(255,176,32,0.14)' : 'rgba(255,255,255,0.07)', border: hot ? `3px solid ${ROLE3.need}` : '1.5px solid rgba(255,255,255,0.22)', boxShadow: '0 18px 40px -16px rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `translateX(${(1 - p) * 30}px) scale(${hot ? 1.04 : 1})`})}>
            <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 44, color: C.text, textAlign: 'center'}}>{v.text}</div>
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------------------
// source line, captions, sound
// ------------------------------------------------------------------------------------------------------------------
const SourceLine: React.FC = () => {
  const f = useDesignFrame();
  return (
    <div style={abs({left: X0, top: 1456, width: W0, height: 36, textAlign: 'center', opacity: tween(f, 6, 8) * (1 - tween(f, S1_VOICE_FRAMES - 6, 6))})}>
      <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 32, lineHeight: '36px', color: C.muted, whiteSpace: 'nowrap'}}>{SOURCE}</div>
    </div>
  );
};

const cues: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.3, hero = false) => cues.push({sfx, at, gain, hero});
// scene 1
add('hit_big', T.slam + 1, 0.5, true);
for (let i = 0; i < 10; i++) add(('tick_' + (i % 3)) as SfxName, T.ten + i * 2, 0.15);
add('chip_0', T.afford, 0.3);
add('chip_1', T.rentWord, 0.25);
add('hit_med', T.none, 0.45, true);
add('pop', T.miami, 0.3);
[T.thirty, T.thousand, T.four, T.hundred].forEach((t, i) => add(('tick_' + (i % 3)) as SfxName, t, 0.3));
add('chip_2', T.short, 0.35);
add('whoosh_m', S1_EXIT, 0.4);
// scene 2
for (let i = 0; i < 5; i++) add('pop', S2_START + 4 + i * 4, 0.22);
for (let i = 0; i < 8; i++) add(('tick_' + (i % 3)) as SfxName, T.monday + Math.round((i * (FILL_END - T.monday)) / 8), 0.18);
add('hit_med', FILL_END, 0.4, true);
for (let i = 0; i < 3; i++) add(('chip_' + i) as SfxName, T.working + i * 4, 0.28);
add('whoosh_m', S2_EXIT, 0.4);
// scene 3
for (let i = 0; i < 10; i++) add('pop', Math.round(DOT_START + i * DOT_STEP), 0.15);
add('hit_med', T.biggest, 0.35, true);
add('whoosh_s', ARROW_OUT, 0.25);
VIEWS.forEach((v, i) => add(('chip_' + i) as SfxName, v.at, 0.3));
add('whoosh_s', T.one, 0.3);
add('shimmer', T.one + 8, 0.25);
export const S1_CUES: Cue[] = [...cues].sort((a, b) => a.at - b.at); // the end card's own sound is ShortEndCardAudio
const HERO_BEATS = S1_CUES.filter((c) => c.hero).map((c) => c.at);
const ENV = voiceEnv(cut.placed);

// ------------------------------------------------------------------------------------------------------------------
// composition
// ------------------------------------------------------------------------------------------------------------------
/** The sound of the Short (voice, music, SFX, end-card sound): used by the picture composition and by the sound-only twin (render split). */
const S1Sound: React.FC<{cta: CtaVariant}> = ({cta}) => (
  <>
    <ShortVoice placed={cut.placed} />
    <ShortMusic env={ENV} heroBeats={HERO_BEATS} totalFrames={S1_FRAMES} />
    <ShortSfx cues={S1_CUES} env={ENV} />
    <Sequence from={toReal(S1_VOICE_FRAMES)} durationInFrames={toReal(SHORT_CTA_FRAMES)} name="S1 end card sound">
      <ShortEndCardAudio variant={cta} />
    </Sequence>
  </>
);
export const S1Audio: React.FC<{cta?: CtaVariant}> = ({cta = 'youtube'}) => (
  <AbsoluteFill>
    <S1Sound cta={cta} />
  </AbsoluteFill>
);

export const S1Hook: React.FC<{cta?: CtaVariant}> = ({cta = 'youtube'}) => (
  <AbsoluteFill style={{backgroundColor: C.navy3}}>
    <Grade>
      <Sequence from={0} durationInFrames={toReal(S1_VOICE_FRAMES)} name="S1 hook">
        <Background mood={0.3} grid={1} glowX={540} glowY={760} brand={0} />
        <Scene1 />
        <Scene2 />
        <Scene3 />
        <Captions3 tokens={S1_TOKENS} />
        <SourceLine />
      </Sequence>
      <Sequence from={toReal(S1_VOICE_FRAMES)} durationInFrames={toReal(SHORT_CTA_FRAMES)} name="S1 end card">
        <ShortEndCard variant={cta} />
      </Sequence>
      <S1Sound cta={cta} />
    </Grade>
  </AbsoluteFill>
);

