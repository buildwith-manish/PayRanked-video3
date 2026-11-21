/**
 * Clip v3_33: "Let me do it once. Dallas. Rent is $1,744. Times forty is $69,760. The typical worker earns $51,440. Yearly rent is
 * $20,928, which is forty point seven percent of that pay. Times three hundred sixty-five, and you get the twenty-ninth of May.
 * That is the day a Dallas worker has earned a full year of rent. Now do yours."
 * P12: the worked Dallas example, ONE STEP AT A TIME (label, chip, number at TYPE.hero; each step leaves as the next arrives), so a viewer can copy it. (The older text below says six-row ledger.) Every figure from data.ts (byName,
 * NEEDED_PAY_MULTIPLE, DAYS_IN_YEAR, RENT_SHARE_RULE, dayOfYearLabel). Checked by hand against the script: rentMonthly 1,744;
 * neededPay 69,760 (= rent x 40); wageYearly 51,440; rentYearly 20,928 (= rent x 12); share 40.7 % (round1); freedom day
 * "May 29" (day 149, 365 days in the year). The script's "twenty-ninth of May" matches dayOfYearLabel(freedomDay).
 *   0 "dallas"           header "Dallas"
 *   1 "rent"..dollars    Rent / month counts up to rentMonthly
 *   2 "times"..dollars 2 chip x40, pay needed counts to neededPay (punch)
 *   3 "typical"..dollars 3 typical wage counts to wageYearly
 *   4 "yearly"..dollars 4 yearly rent counts to rentYearly
 *   5 "which"..percent   share of pay counts to rentShareOfPay (punch), with a bar and the 30% line
 *   6 second "times"..ninth  chip x365, the date lands on "ninth" (punch)
 *   7 "day"              closing caption; "now" -> "Now do yours."
 * The share is shown with one decimal (round1) as spoken. Not rendered: row sizes, bar widths and the caption fit are unchecked
 * by eye; the last caption has only ~17 frames before the clip ends.
 * iOS look (step 13): the steps sit on ONE glass card that enters at the first step; each step swaps inside it on the spring (every `at`, exit and count span is unchanged),
 * the share bar is a glass track with a flat red fill (no glow), the number is 200 px (hero max, was 220), labels 36 px or more, the closing caption is a glass pill.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {C} from '../../../theme';
import {byName, DAYS_IN_YEAR, dayOfYearLabel, NEEDED_PAY_MULTIPLE, RENT_SHARE_RULE, round1} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {EASE3, FONT3, MOTION, NUM3, ROLE3, RULE_LABEL, SAFE, TRACK3, TYPE, TYPE3, WEIGHT3, glassStyle3, heroSize3, usd, xFor} from '../../system3';
import {GlassCard, Presence9, TEXT_SHADOW, ramp} from './ios9';

const ID = 'v3_33';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);
const city = byName['Dallas'];

export const workedBeats = {
  dallas: w('dallas'),
  rent: w('rent'),
  rentFig: w('one'),
  rentEnd: w('dollars'),
  times40: w('times'),
  neededFig: w('sixty'),
  neededEnd: w('dollars', 2),
  wage: w('typical'),
  wageFig: w('fifty'),
  wageEnd: w('dollars', 3),
  yearly: w('yearly'),
  yearlyFig: w('twenty'),
  yearlyEnd: w('dollars', 4),
  share: w('which'),
  shareFig: w('forty', 4),
  shareEnd: w('percent'),
  times365: w('times', 2),
  date: w('ninth'),
  day: w('day'),
  now: w('now'),
} as const;
const b = workedBeats;

export const WORKED_FRAMES = localEnd(ID) - localStart(ID);

const cues: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.4, hero = false) => cues.push({sfx, at: localStart(ID) + at, gain, hero});
add('pop', b.dallas, 0.3);
add('chip_0', b.rent, 0.3);
add('chip_1', b.times40, 0.3);
add('hit_med', b.neededEnd, 0.45);
add('chip_0', b.wage, 0.3);
add('chip_1', b.yearly, 0.3);
add('hit_med', b.shareEnd, 0.45);
add('chip_2', b.times365, 0.3);
add('hit_big', b.date, 0.6, true);
add('pop', b.now, 0.3);
export const workedCues: Cue[] = cues.sort((x, y) => x.at - y.at);

const BAR_W = 1100;
const BAR_H = 44;
const CARD_W = 1400;
const CARD_H = 600;
const CARD_TOP = 226;
const VALUE_PX = heroSize3(TYPE3.heroMax);

interface Step {
  at: number;
  label: string;
  color: string;
  chip?: string;
  chipAt?: number;
  value: string;
  valueAt: number;
  extra?: React.ReactNode;
}

/** ONE step on screen at a time, inside the shared glass card: dots, label, the operation chip, and the number at hero size. It leaves when the next step starts. */
const StepView: React.FC<{f: number; s: Step; index: number; total: number; exitAt?: number}> = ({f, s, index, total, exitAt}) => {
  const p = ramp(f, s.at, MOTION.enterFrames);
  const settle = ramp(f, s.at, MOTION.enterFrames, EASE3.settle);
  const out = exitAt === undefined ? 1 : 1 - ramp(f, exitAt, MOTION.exitFrames, EASE3.exit);
  const chipP = s.chip ? ramp(f, s.chipAt ?? s.at, MOTION.enterFrames * 0.7) : 0;
  const chipS = s.chip ? ramp(f, s.chipAt ?? s.at, MOTION.enterFrames * 0.7, EASE3.settle) : 0;
  const valP = ramp(f, s.valueAt, MOTION.enterFrames * 0.6);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: p * out, transform: `translateY(${(1 - settle) * 32}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14}}>
      <div style={{display: 'flex', gap: 14, marginBottom: 4}}>
        {Array.from({length: total}, (_, k) => (
          <div key={k} style={{width: 22, height: 22, borderRadius: 11, background: k === index ? s.color : 'rgba(255,255,255,0.18)'}} />
        ))}
      </div>
      <div style={{fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: TYPE.name, letterSpacing: TRACK3.label, color: C.text, whiteSpace: 'nowrap'}}>{s.label}</div>
      {s.chip && <div style={{fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE.figure, letterSpacing: TRACK3.hero, ...NUM3, color: ROLE3.need, opacity: chipP, transform: `scale(${1.3 - 0.3 * chipS})`, lineHeight: 1}}>{s.chip}</div>}
      <div style={{fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: VALUE_PX, letterSpacing: TRACK3.hero, lineHeight: 1, color: s.color, opacity: valP, ...NUM3, whiteSpace: 'nowrap', textShadow: TEXT_SHADOW}}>{s.value}</div>
      {s.extra}
    </div>
  );
};

const Inner: React.FC = () => {
  const f = useDesignFrame();
  const count = (at: number, end: number) => ramp(f, at, Math.max(MOTION.countFrames, end - at), EASE3.count);
  const shareP = count(b.shareFig, b.shareEnd);
  const shareBar = ramp(f, b.share, MOTION.enterFrames);
  const barPx = xFor(city.rentShareOfPay * shareP, 100, BAR_W);
  const linePx = xFor(RENT_SHARE_RULE * 100, 100, BAR_W);
  const steps: Step[] = [
    {at: b.rent - 6, label: 'Rent, per month', color: C.text, value: usd(city.rentMonthly * count(b.rentFig, b.rentEnd)), valueAt: b.rentFig - 4},
    {at: b.times40 - 6, label: 'Pay needed', color: ROLE3.need, chip: `\u00D7 ${NEEDED_PAY_MULTIPLE}`, chipAt: b.times40, value: usd(city.neededPay * count(b.neededFig, b.neededEnd)), valueAt: b.neededFig - 4},
    {at: b.wage - 6, label: 'Typical worker earns', color: ROLE3.earn, value: usd(city.wageYearly * count(b.wageFig, b.wageEnd)), valueAt: b.wageFig - 4},
    {at: b.yearly - 6, label: 'Yearly rent', color: C.text, value: usd(city.rentYearly * count(b.yearlyFig, b.yearlyEnd)), valueAt: b.yearlyFig - 4},
    {
      at: b.share - 6, label: 'Share of that pay', color: ROLE3.gap, value: `${round1(city.rentShareOfPay * shareP)}%`, valueAt: b.shareFig - 4,
      extra: (
        <div style={{position: 'relative', width: BAR_W, height: BAR_H + 76, marginTop: 24, opacity: shareBar}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: BAR_W, height: BAR_H, ...glassStyle3({level: 1, radius: 'sm'}), overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: barPx, height: BAR_H, background: ROLE3.gap}} />
          </div>
          <div style={{position: 'absolute', left: linePx - 3, top: -12, width: 6, height: BAR_H + 24, borderRadius: 3, background: ROLE3.need}} />
          <div style={{position: 'absolute', left: linePx, top: BAR_H + 20, transform: 'translateX(-50%)', fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: TYPE3.label, letterSpacing: TRACK3.label, color: ROLE3.need, whiteSpace: 'nowrap'}}>{RULE_LABEL}</div>
        </div>
      ),
    },
    {at: b.times365 - 6, label: 'Freedom day', color: ROLE3.gap, chip: `\u00D7 ${DAYS_IN_YEAR}`, chipAt: b.times365, value: dayOfYearLabel(city.freedomDay), valueAt: b.date},
  ];
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Presence9 at={b.dallas - 8} dy={12} style={{position: 'absolute', left: SAFE.left, top: SAFE.top + 24, fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE.title, letterSpacing: TRACK3.hero, lineHeight: 1.1, color: C.text}}>
        {city.name}, step by step
      </Presence9>
      <GlassCard at={steps[0].at} dy={32} scaleFrom={0.97} level={3} radius="lg" style={{position: 'absolute', left: (1920 - CARD_W) / 2, top: CARD_TOP, width: CARD_W, height: CARD_H}}>
        {steps.map((st, i) => (
          <StepView key={st.label} f={f} s={st} index={i} total={steps.length} exitAt={i < steps.length - 1 ? steps[i + 1].at - MOTION.exitFrames : undefined} />
        ))}
      </GlassCard>
      <div style={{position: 'absolute', left: SAFE.left, top: 902, width: SAFE.right - SAFE.left, height: 110, }}>
        <Presence9 at={b.day} outAt={b.now} dy={12} style={{position: 'absolute', left: 0, right: 0, top: 8, display: 'flex', justifyContent: 'center'}}>
          <div style={{...glassStyle3({level: 1, radius: 'pill'}), borderRadius: 999, padding: '14px 40px', fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: TYPE.name, letterSpacing: TRACK3.label, color: C.muted, whiteSpace: 'nowrap'}}>
            the day a {city.name} worker has earned a full year of rent
          </div>
        </Presence9>
        <Presence9 at={b.now} dy={12} dur={MOTION.enterFrames * 0.7} style={{position: 'absolute', left: 0, right: 0, top: 0, textAlign: 'center', fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE.title, letterSpacing: TRACK3.hero, lineHeight: 1.1, color: ROLE3.clear, whiteSpace: 'nowrap'}}>
          Now do yours
        </Presence9>
      </div>
    </div>
  );
};

export const Worked: React.FC = () => {
  const frames = localEnd(ID) - localStart(ID);
  return (
    <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
      <Shot3 frames={frames} enter="none" exit="none" punchAts={[b.neededEnd, b.shareEnd, b.date]}>
        <Inner />
      </Shot3>
    </Sequence>
  );
};
