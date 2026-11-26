/**
 * Video 3 Short 3, "Atlanta, the twist": native 1080x1920 redesign of clip v3_20 plus the first line of v3_21 (long video 5:32 to
 * about 6:01), about 29 s of voice, a short hold on the "?" and the 2.5 s end card. Composition id Video3-Short3 (src/Root.tsx).
 * Nothing here is the 1920x1080 Atlanta scene scaled, cropped or imported.
 *
 *   hook     0 to 1.9 s    "#2" badge (Video 2 buying power), crash arrow, "4th WORST" badge, hook line (strongest visual on frame 0)
 *   stack    1.9 to 5.8 s  four vertical stat cards: rent, pay needed, wage, gap (the gap counts up while the number is spoken)
 *   twist    5.9 to 15 s   "AND HERE'S THE TWIST", then #2 (slam on "two"), the crash arrow, 4th WORST (slam on "fourth")
 *   freedom  15 to 17.3 s  Jun 5 hero and a year bar filling to day 156
 *   list     17.4 s on     ten cities in Video 2 order, Atlanta lit; Houston, Atlanta, Chicago pulse when named; from "Chicago" they
 *                          lift and slide sideways (NOT toward their real new places); HoldFrame on the column at about 28.4 s, a
 *                          "?" over it and the line "Let me show you what happened to the whole list."
 *   last 2.5 s             end card, "Full video, 5:32"; it fades to the navy the Short starts on, so the last frame loops into frame 0
 * The ranking flip result is never shown: the open loop is closed only by the long video.
 *
 * Rules: docs/video3-shorts-rules.md. Figures come from src/data/affordability.json (Census ACS 2025, BLS OEWS May 2025, our
 * calculation), beats from s3Timing.ts (exact heard words through the voice cut). Text and graphics sit inside x 60..1020,
 * y 220..1500 (content y 235..1210, captions y 1296..1444, source line y 1456..1492). Nothing has been rendered: how it looks is unchecked.
 */
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {Background} from '../components/Background';
import {Count} from '../components/Count';
import {Grade} from '../components/Grade';
import type {Cue, SfxName} from '../audio/cues';
import {toReal, useDesignFrame} from '../clock';
import {slam} from '../motion';
import {C, F, tabular} from '../theme';
import {HoldFrame} from '../video3/components/HoldFrame';
import {ROLE3, usd} from '../video3/system3';
import affordability from '../data/affordability.json';
import {Captions3} from './Captions3';
import {END3_FRAMES, EndCard3, endCardCues} from './EndCard3';
import {ShortMusic, ShortSfx, ShortVoice, voiceEnv} from './shortAudio';
import {FREEZE, S3_BODY_FRAMES, S3_CUT as cut, S3_FRAMES, T as TF} from './s3Timing';
import {S3_TOKENS} from './s3Tokens';

export {S3_CUT, S3_VOICE_FRAMES, S3_BODY_FRAMES, S3_FRAMES} from './s3Timing';

/* ------------------------------------------------------------------------------------------------------------------ layout / data */
const SAFE_V = {left: 60, right: 1020} as const;
const SAFE_W = SAFE_V.right - SAFE_V.left; // 960
const SOURCE = 'Census ACS 2025 \u00B7 BLS OEWS May 2025 \u00B7 our calculation';
const CHAPTER_STAMP = '5:32'; // clip v3_20 starts at 332.29 s in public/voiceover/video3_lines/timings.csv

interface AffMetro {
  name: string;
  buyingPowerRank: number;
  medianGrossRentMonthly: number;
  neededSalary30pct: number;
  medianWageAnnual: number;
  gap: number;
  rentFreedomDayOfYear: number;
  rentFreedomDate: string;
  gapRankWorstFirst: number;
  rankChangeVsBuyingPower: number;
}
const METROS = (affordability as unknown as {metros: AffMetro[]}).metros;
const ATL = METROS.find((m) => m.name === 'Atlanta') as AffMetro;
const HOU = 'Houston';
const CHI = 'Chicago';
/** Video 2 buying-power order, 1 = best. */
const OLD_ORDER = [...METROS].sort((a, z) => a.buyingPowerRank - z.buyingPowerRank);
const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;

/** Beats as seconds on the Short's clock (s3Timing.ts has them as design frames). */
const T = Object.fromEntries(Object.entries(TF).map(([k, v]) => [k, v / 30])) as Record<keyof typeof TF, number>;
const FREEZE_S = FREEZE / 30;
const d = (s: number): number => s * 30;
const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
/** 0 -> 1 over `durS` seconds from `atS` seconds (ease-out cubic). `f` is the design frame. */
const rampS = (f: number, atS: number, durS = 0.4): number => 1 - Math.pow(1 - clamp01((f - d(atS)) / d(durS)), 3);
const fadeOutS = (f: number, atS: number, durS = 0.3): number => 1 - clamp01((f - d(atS)) / d(durS));
const glass = (accent?: string): React.CSSProperties => ({
  background: 'rgba(255,255,255,0.06)',
  border: `1.5px solid ${accent ? accent + '99' : 'rgba(255,255,255,0.22)'}`,
  borderRadius: 32,
  boxShadow: '0 18px 48px rgba(2,6,14,0.45)',
});
/** A block that is on from `from` to `to` seconds (fades out over `outS`) and unmounted outside. */
const Phase: React.FC<{from: number; to: number; outS?: number; children: React.ReactNode}> = ({from, to, outS = 0.25, children}) => {
  const f = useDesignFrame();
  if (f < d(from) || f > d(to + outS)) return null;
  return <div style={{position: 'absolute', inset: 0, opacity: fadeOutS(f, to, outS)}}>{children}</div>;
};
const TYPE_V = {label: 40, hero: 160} as const;
const FONT3 = {num: F.display, label: F.body} as const;
const NUM3 = tabular;

/* ------------------------------------------------------------------------------------------------------------------ sound */
const cues: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.3, hero = false) => cues.push({sfx, at, gain, hero});
const addS = (sfx: SfxName, s: number, gain = 0.3, hero = false) => add(sfx, Math.round(d(s)), gain, hero);
addS('hit_big', 0.03, 0.45, true);
addS('whoosh_s', 0.25, 0.25, true);
addS('hit_med', 0.45, 0.4, true);
addS('pop', 1.85, 0.3);
addS('pop', 2.2, 0.3);
addS('pop', 2.55, 0.3);
addS('hit_med', 2.85, 0.35, true);
for (let t = 2.95, i = 0; t < T.dollars; t += 0.12, i++) addS(`tick_${i % 3}` as SfxName, t, 0.2);
addS('hit_big', T.dollars, 0.5, true);
addS('whoosh_m', T.and - 0.1, 0.3);
addS('hit_med', T.twist, 0.4, true);
addS('hit_big', T.two, 0.5, true);
addS('whoosh_s', T.onWord + 0.25, 0.3);
addS('glitch', T.fourth - 0.02, 0.3);
addS('hit_big', T.fourth, 0.5, true);
addS('lose_pair', T.worst, 0.3);
addS('whoosh_m', T.rent - 0.1, 0.3);
addS('hit_med', T.freedom, 0.4, true);
addS('pin_land', T.freedom + 1.0, 0.3);
addS('whoosh_m', T.let, 0.3);
OLD_ORDER.forEach((_, i) => addS(`chip_${i % 3}` as SfxName, T.let + i * 0.1, 0.18));
addS('swish_long', T.ten, 0.25);
addS('ping', T.houston, 0.3);
addS('ping', T.atlantaCame, 0.3);
addS('ping_lo', T.chicago, 0.3);
addS('riser_short', FREEZE_S, 0.35);
addS('hit_big', FREEZE_S, 0.55, true);
export const S3_CUES: Cue[] = [...cues, ...endCardCues(S3_BODY_FRAMES)].sort((a, b) => a.at - b.at);
const HERO_BEATS = S3_CUES.filter((c) => c.hero).map((c) => c.at);
const ENV = voiceEnv(cut.placed);

/** Beats the picture hangs on, seconds on the Short's clock: card times are chosen, the rest are spoken words. */
const B = {
  hookOut: 1.85, cardRent: 1.85, need: 2.2, wage: 2.55, gap: 2.85, gapDone: T.dollars, cardsOut: T.and - 0.1,
  twistA: T.and, twistB: T.twist, twistTxtOut: T.inWord - 0.1, vid2: T.inWord, rank2: T.two, onPay: T.onWord, rank4: T.fourth, worst: T.worst,
  twistOut: T.rent - 0.1, fd: T.freedom, june: T.june, fdOut: T.let - 0.1, listIn: T.let, ten: T.ten, buys: T.buys,
  houston: T.houston, atlanta: T.atlantaCame, chicago: T.chicago, six: T.six,
} as const;

/* ------------------------------------------------------------------------------------------------------------------ small pieces */
const num = (size: number, color: string, extra?: React.CSSProperties): React.CSSProperties => ({
  fontFamily: FONT3.num, fontWeight: 800, fontSize: size, lineHeight: 1, color, whiteSpace: 'nowrap', ...NUM3, ...extra,
});
const label = (size: number, color: string, extra?: React.CSSProperties): React.CSSProperties => ({
  fontFamily: FONT3.label, fontWeight: 700, fontSize: size, color, whiteSpace: 'nowrap', ...extra,
});
const center: React.CSSProperties = {position: 'absolute', left: SAFE_V.left, width: SAFE_W, textAlign: 'center'};

/** Number that slams in at `atS`: scale 1.3 to 1 on the slam curve, quick fade. */
const Slam: React.FC<{atS: number; amp?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({atS, amp = 0.3, children, style}) => {
  const f = useDesignFrame();
  if (f < d(atS)) return null;
  const p = slam(clamp01((f - d(atS)) / 10));
  return <div style={{opacity: clamp01((f - d(atS)) / 3), transform: `scale(${1 + (1 - p) * amp})`, ...style}}>{children}</div>;
};

/** Hook arrow: a thick red diagonal that draws itself, pointing down and to the right (the crash). */
const CrashArrow: React.FC<{atS: number}> = ({atS}) => {
  const f = useDesignFrame();
  const p = clamp01((f - d(atS)) / d(0.4));
  const len = 280;
  return (
    <svg width={160} height={300} viewBox="0 0 160 300" style={{position: 'absolute', left: 460, top: 590}}>
      <path d="M 22 30 L 112 210" stroke={ROLE3.gap} strokeWidth={22} strokeLinecap="round" fill="none" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      <path d="M 64 214 L 120 252 L 128 186" stroke={ROLE3.gap} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={clamp01((p - 0.7) / 0.3)} />
    </svg>
  );
};

/* ------------------------------------------------------------------------------------------------------------------ 1. hook */
const Hook: React.FC = () => {
  const f = useDesignFrame();
  const left = 0.9 + 0.1 * rampS(f, 0, 0.3); // visible from frame 0, settles in
  return (
    <Phase from={0} to={B.hookOut} outS={0.15}>
      <div style={{...center, top: 245}}>
        <div style={label(60, C.text, {fontWeight: 800})}>ATLANTA WAS #{ATL.buyingPowerRank}.</div>
        <div style={label(60, ROLE3.gap, {fontWeight: 800, marginTop: 6})}>THEN THIS HAPPENED.</div>
      </div>
      <div style={{position: 'absolute', left: 60, top: 520, width: 400, height: 560, ...glass(ROLE3.earn), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, transform: `scale(${left})`}}>
        <div style={{...label(TYPE_V.label, C.muted, {textAlign: 'center', lineHeight: 1.2, letterSpacing: 2})}}>VIDEO 2<br />BUYING POWER</div>
        <div style={num(270, ROLE3.earn)}>#{ATL.buyingPowerRank}</div>
      </div>
      <CrashArrow atS={0.15} />
      <div style={{position: 'absolute', left: 620, top: 520, width: 400, height: 560, ...glass(ROLE3.gap), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, opacity: rampS(f, 0.2, 0.2), transform: `scale(${0.88 + 0.12 * rampS(f, 0.2, 0.3)})`}}>
        <div style={{...label(TYPE_V.label, C.muted, {textAlign: 'center', lineHeight: 1.2, letterSpacing: 2, marginBottom: 14})}}>ON A PAYCHECK</div>
        <div style={num(220, ROLE3.gap)}>{ordinal(ATL.gapRankWorstFirst)}</div>
        <div style={label(78, ROLE3.gap, {fontWeight: 800, letterSpacing: 2})}>WORST</div>
      </div>
    </Phase>
  );
};

/* ------------------------------------------------------------------------------------------------------------------ 2. stat cards */
const StatCard: React.FC<{atS: number; top: number; title: string; unit: string; value: string; color: string}> = ({atS, top, title, unit, value, color}) => {
  const f = useDesignFrame();
  const p = rampS(f, atS, 0.35);
  return (
    <div style={{position: 'absolute', left: SAFE_V.left, width: SAFE_W, top, height: 150, ...glass(color), display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px', boxSizing: 'border-box', opacity: p, transform: `translateY(${(1 - p) * 40}px)`}}>
      <div>
        <div style={label(TYPE_V.label, C.text, {letterSpacing: 2})}>{title}</div>
        <div style={label(TYPE_V.label, C.muted, {fontWeight: 600})}>{unit}</div>
      </div>
      <div style={num(92, color)}>{value}</div>
    </div>
  );
};

const Stack: React.FC = () => {
  const f = useDesignFrame();
  const s = f / 30;
  const land = s >= B.gapDone ? Math.exp(-(s - B.gapDone) * 3) : 0;
  const gp = rampS(f, B.gap, 0.35);
  return (
    <Phase from={B.cardRent} to={B.cardsOut} outS={0.2}>
      <div style={{...center, top: 352, opacity: rampS(f, B.cardRent, 0.3)}}>
        <div style={label(48, C.text, {letterSpacing: 3})}>ATLANTA · ONE PAYCHECK</div>
      </div>
      <StatCard atS={B.cardRent} top={432} title="TYPICAL RENT" unit="per month" value={usd(ATL.medianGrossRentMonthly)} color={C.text} />
      <StatCard atS={B.need} top={598} title="PAY NEEDED" unit="per year, rent x 40" value={usd(ATL.neededSalary30pct)} color={ROLE3.need} />
      <StatCard atS={B.wage} top={764} title="TYPICAL WAGE" unit="per year" value={usd(ATL.medianWageAnnual)} color={ROLE3.earn} />
      <div style={{position: 'absolute', left: SAFE_V.left, width: SAFE_W, top: 940, height: 262, ...glass(ROLE3.gap), boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: gp, transform: `translateY(${(1 - gp) * 40}px)`, boxShadow: `0 18px 48px rgba(2,6,14,0.45), 0 0 ${Math.round(70 * land)}px ${ROLE3.gap}99`}}>
        <div style={label(TYPE_V.label, C.text, {letterSpacing: 2})}>THE GAP</div>
        <Count from={0} to={Math.abs(ATL.gap)} start={d(B.gap)} duration={d(B.gapDone - B.gap)} prefix="−$" size={TYPE_V.hero} color={ROLE3.gap} />
      </div>
    </Phase>
  );
};

/* ------------------------------------------------------------------------------------------------------------------ 3. twist */
const Twist: React.FC = () => {
  const f = useDesignFrame();
  const placesLost = Math.abs(ATL.rankChangeVsBuyingPower);
  const arrowP = clamp01((f - d(B.onPay + 0.25)) / d(0.5));
  return (
    <>
      <Phase from={B.twistA} to={B.twistTxtOut} outS={0.15}>
        <div style={{...center, top: 560, opacity: rampS(f, B.twistA, 0.25)}}>
          <div style={label(100, ROLE3.need, {fontWeight: 800})}>AND HERE'S</div>
        </div>
        <Slam atS={B.twistB} style={{...center, top: 690}}>
          <div style={label(120, C.text, {fontWeight: 800})}>THE TWIST</div>
        </Slam>
      </Phase>
      <Phase from={B.vid2} to={B.twistOut} outS={0.2}>
        <div style={{...center, top: 362, opacity: rampS(f, B.vid2, 0.3)}}>
          <div style={label(TYPE_V.label, ROLE3.need, {letterSpacing: 3})}>VIDEO 2 · BUYING POWER</div>
          <div style={label(64, C.text, {fontWeight: 800, marginTop: 2})}>ATLANTA</div>
        </div>
        <Slam atS={B.rank2} style={{...center, top: 480, ...num(290, ROLE3.earn)}}>#{ATL.buyingPowerRank}</Slam>
        {/* crash arrow, pointing down */}
        <svg width={140} height={130} viewBox="0 0 140 130" style={{position: 'absolute', left: 470, top: 765}}>
          <path d="M 70 8 L 70 96" stroke={ROLE3.gap} strokeWidth={22} strokeLinecap="round" fill="none" strokeDasharray={90} strokeDashoffset={90 * (1 - arrowP)} />
          <path d="M 30 80 L 70 122 L 110 80" stroke={ROLE3.gap} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={clamp01((arrowP - 0.7) / 0.3)} />
        </svg>
        <div style={{...center, top: 896, opacity: rampS(f, B.onPay, 0.3)}}>
          <div style={label(TYPE_V.label, C.muted, {letterSpacing: 3})}>ON A PAYCHECK</div>
        </div>
        <Slam atS={B.rank4} style={{position: 'absolute', left: SAFE_V.left, width: SAFE_W, top: 944, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28}}>
          <div style={num(220, ROLE3.gap)}>{ordinal(ATL.gapRankWorstFirst)}</div>
          <div style={label(84, ROLE3.gap, {fontWeight: 800, letterSpacing: 2})}>WORST</div>
        </Slam>
        <div style={{...center, top: 1150, opacity: rampS(f, B.worst, 0.3)}}>
          <span style={{...num(TYPE_V.label + 4, C.text), padding: '4px 28px', borderRadius: 999, border: `2px solid ${ROLE3.gap}`, display: 'inline-block'}}>▼ {placesLost} places</span>
        </div>
      </Phase>
    </>
  );
};

/* ------------------------------------------------------------------------------------------------------------------ 4. rent freedom day */
const Freedom: React.FC = () => {
  const f = useDesignFrame();
  const fill = (ATL.rentFreedomDayOfYear / 365) * rampS(f, B.fd, 1.0);
  return (
    <Phase from={B.twistOut} to={B.fdOut} outS={0.2}>
      <div style={{...center, top: 430, opacity: rampS(f, B.fd - 0.1, 0.25)}}>
        <div style={label(52, ROLE3.need, {letterSpacing: 4})}>RENT FREEDOM DAY</div>
      </div>
      <Slam atS={B.fd} style={{...center, top: 510, ...num(220, C.text)}}>{ATL.rentFreedomDate}</Slam>
      <div style={{position: 'absolute', left: SAFE_V.left, width: SAFE_W, top: 820, height: 64, borderRadius: 32, background: 'rgba(255,255,255,0.1)', overflow: 'hidden', opacity: rampS(f, B.fd, 0.3)}}>
        <div style={{width: `${fill * 100}%`, height: '100%', background: ROLE3.gap, opacity: 0.85}} />
      </div>
      <div style={{position: 'absolute', left: SAFE_V.left, width: SAFE_W, top: 900, display: 'flex', justifyContent: 'space-between', opacity: rampS(f, B.fd, 0.3)}}>
        <span style={label(TYPE_V.label, C.muted)}>Jan 1</span>
        <span style={label(TYPE_V.label, C.muted)}>Dec 31</span>
      </div>
      <div style={{...center, top: 1000, opacity: rampS(f, B.june, 0.3)}}>
        <div style={label(52, C.text, {fontWeight: 800})}>Until then, you work</div>
        <div style={label(52, C.text, {fontWeight: 800, marginTop: 6})}>only for rent.</div>
      </div>
    </Phase>
  );
};

/* ------------------------------------------------------------------------------------------------------------------ 5. the list */
const ROW_TOP = 360;
const ROW_PITCH = 82;
const ROW_H = 72;

/** Ten rows in Video 2 order. Atlanta is lit. Houston, Atlanta and Chicago pulse when named; from "Chicago" they lift and slide sideways (never toward their real new rank). */
const RankColumn: React.FC = () => {
  const f = useDesignFrame();
  const s = f / 30;
  const sh = Math.pow(clamp01((s - B.chicago) / (FREEZE_S - B.chicago)), 2);
  const pulseAt: Record<string, number> = {[HOU]: B.houston, Atlanta: B.atlanta, [CHI]: B.chicago};
  const slide: Record<string, {dx: number; rot: number}> = {[HOU]: {dx: -46, rot: -2.2}, Atlanta: {dx: 46, rot: 1.8}, [CHI]: {dx: -46, rot: -1.6}};
  const scanP = clamp01((s - B.ten) / (B.buys - B.ten));
  const scanOn = s >= B.ten && s <= B.buys + 0.3;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {scanOn && <div style={{position: 'absolute', left: SAFE_V.left, width: SAFE_W, top: ROW_TOP + ROW_PITCH * 9 * scanP, height: ROW_H, borderRadius: 20, background: 'rgba(61,240,168,0.16)', border: `2px solid ${C.mint}88`, opacity: clamp01((B.buys + 0.3 - s) / 0.3)}} />}
      {OLD_ORDER.map((m, i) => {
        const inP = rampS(f, B.listIn + i * 0.1, 0.3);
        const isAtl = m.name === 'Atlanta';
        const moves = slide[m.name];
        const pulse = pulseAt[m.name] !== undefined && s >= pulseAt[m.name] ? Math.exp(-(s - pulseAt[m.name]) * 4) : 0;
        const accent = isAtl ? ROLE3.need : m.name === HOU ? C.mint : C.text;
        const wob = moves ? 14 * Math.sin(sh * Math.PI * 2 + i) : 0;
        const tx = moves ? moves.dx * sh : 0;
        const rot = moves ? moves.rot * sh : 0;
        const lift = moves ? 1 + 0.04 * sh : 1;
        const dim = moves ? 1 : 1 - 0.45 * sh;
        return (
          <div key={m.name} style={{position: 'absolute', left: SAFE_V.left, width: SAFE_W, top: ROW_TOP + i * ROW_PITCH, height: ROW_H, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', gap: 26, padding: '0 34px',
            background: isAtl ? 'rgba(255,176,32,0.18)' : 'rgba(255,255,255,0.05)',
            border: isAtl ? `3px solid ${ROLE3.need}` : `1.5px solid ${pulse > 0.05 ? accent : 'rgba(255,255,255,0.16)'}`,
            boxShadow: isAtl ? `0 0 ${24 + 40 * pulse + 14 * (0.5 + 0.5 * Math.sin(f / 9)) * (1 - sh)}px ${ROLE3.need}77` : pulse > 0.05 ? `0 0 ${40 * pulse}px ${accent}88` : moves ? `0 ${22 * sh}px ${40 * sh}px rgba(2,6,14,0.6)` : undefined,
            opacity: inP * dim, transform: `translate(${tx}px, ${(1 - inP) * 16 + wob}px) rotate(${rot}deg) scale(${lift + 0.03 * pulse})`, zIndex: moves ? 2 : 1}}>
            <div style={{...num(60, isAtl ? ROLE3.need : C.muted), width: 90, textAlign: 'right'}}>{m.buyingPowerRank}</div>
            <div style={label(52, isAtl ? C.text : C.text, {fontWeight: isAtl ? 800 : 600})}>{m.name}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Top slot (y 235 to 345): the kicker while the list builds, then the question line from "Chicago". Not frozen, so it can animate in. */
const ListHead: React.FC = () => {
  const f = useDesignFrame();
  const s = f / 30;
  const kick = rampS(f, B.listIn, 0.3) * (1 - clamp01((s - B.chicago) / 0.2));
  const line = rampS(f, B.chicago, 0.3);
  if (s < B.listIn) return null;
  return (
    <>
      <div style={{...center, top: 290, opacity: kick}}>
        <div style={label(TYPE_V.label, ROLE3.need, {letterSpacing: 3})}>VIDEO 2 · BUYING POWER RANK</div>
      </div>
      <div style={{...center, top: 240, opacity: line, transform: `translateY(${(1 - line) * 12}px)`}}>
        <div style={label(52, C.text, {fontWeight: 800})}>Let me show you what happened</div>
        <div style={label(52, C.text, {fontWeight: 800, marginTop: 4})}>to the whole list.</div>
      </div>
    </>
  );
};

/** The "?" over the held column: slams in at the freeze, then breathes. Drawn outside HoldFrame. */
const Question: React.FC = () => {
  const f = useDesignFrame();
  if (f < d(FREEZE_S)) return null;
  const age = f - d(FREEZE_S);
  const p = slam(clamp01(age / 9));
  const breathe = 1 + 0.025 * Math.sin(age / 4);
  return (
    <div style={{position: 'absolute', left: SAFE_V.left, width: SAFE_W, top: 520, height: 520, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: clamp01(age / 3), transform: `scale(${(1 + (1 - p) * 0.35) * breathe})`, pointerEvents: 'none'}}>
      <div style={{...num(520, '#FFFFFF'), textShadow: `0 0 60px ${ROLE3.need}CC, 0 10px 0 rgba(2,6,14,0.7)`}}>?</div>
    </div>
  );
};

/* ------------------------------------------------------------------------------------------------------------------ source line, composition */
const SourceLine: React.FC = () => {
  const f = useDesignFrame();
  return (
    <div style={{position: 'absolute', left: SAFE_V.left, top: 1456, width: SAFE_W, height: 36, textAlign: 'center', opacity: clamp01(f / 8) * (1 - clamp01((f - (S3_BODY_FRAMES - 6)) / 6))}}>
      <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 32, lineHeight: '36px', color: C.muted, whiteSpace: 'nowrap'}}>{SOURCE}</div>
    </div>
  );
};

const FREEZE_REAL = Math.round(FREEZE * 2); // render frames (60 fps)

export const S3Atlanta: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: C.navy3}}>
    <Grade>
      <Sequence from={0} durationInFrames={toReal(S3_BODY_FRAMES)} name="S3 body">
        <Background mood={0.3} grid={1} glowX={540} glowY={760} brand={0} />
        <Hook />
        <Stack />
        <Twist />
        <Freedom />
        <HoldFrame frame={FREEZE_REAL} active={(fr) => fr >= FREEZE_REAL}>
          <RankColumn />
        </HoldFrame>
        <ListHead />
        <Question />
        <Captions3 tokens={S3_TOKENS} />
        <SourceLine />
      </Sequence>
      <Sequence from={toReal(S3_BODY_FRAMES)} durationInFrames={toReal(END3_FRAMES)} name="S3 end card">
        <Background mood={1} grid={0.3} glowX={540} glowY={760} brand={0} />
        <EndCard3
          stamp={CHAPTER_STAMP}
          from={CHAPTER_STAMP}
          poster={
            <div style={{position: 'absolute', inset: 0, background: `linear-gradient(160deg, ${C.navy1} 0%, ${C.navy3} 100%)`}}>
              <div style={{position: 'absolute', left: 36, top: 30, fontFamily: F.display, fontWeight: 700, fontSize: 56, color: C.text}}>Number four: Atlanta</div>
              <div style={{position: 'absolute', left: 36, top: 130, fontFamily: F.display, fontWeight: 700, fontSize: 120, color: ROLE3.gap, whiteSpace: 'nowrap', ...tabular}}>{'\u2212'}{usd(Math.abs(ATL.gap))}</div>
            </div>
          }
        />
      </Sequence>
      <ShortVoice placed={cut.placed} />
      <ShortMusic env={ENV} heroBeats={HERO_BEATS} totalFrames={S3_FRAMES} />
      <ShortSfx cues={S3_CUES} env={ENV} />
    </Grade>
  </AbsoluteFill>
);
