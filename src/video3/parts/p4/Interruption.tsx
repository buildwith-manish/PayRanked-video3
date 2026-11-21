/**
 * Clip v3_12: "Wait. Is this fair? One wage against the rent of a whole home does overstate the problem for two-earner
 * households. So let's look at it four other ways."
 * Beats (all cued with cue(), none typed):
 *   1 wait       a hard glitch cut: dark dropout, white flash, sliced colour bars, "WAIT." with an RGB split
 *   2 fair       "Is this fair?" replaces it with a second, smaller burst
 *   3 wage/home  the dark cut fades out (calm); question shrinks to a kicker; one-wage card, then the rent-of-a-home card
 *   4 overstate  amber stamp "overstates the problem"; cards settle back
 *   5 two        cards leave, a two-earner household card arrives
 *   6 look..ways calm reset to a plain frame: only "four other ways" and four chips (each numbered in its view's accent)
 * Cue words that are position estimates ('chars') are avoided on purpose: 'rent' and 'four' in this clip. 'two' is exact.
 * iOS look (step 9): glass cards and chips, Inter via FONT3, the settle after the cut on spring3 with no overshoot (ios4.tsx calm), the four lens
 * cards on the small spring. The glitch (DarkCut hold, GlitchBurst, GlitchWord, aberration, the "Is this fair?" slam) and every start / end frame are unchanged.
 * Not rendered.
 */
import React from 'react';
import {Easing, interpolate, Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {Aberration} from '../../../components/Grade';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {EASE3, FONT3, MOTION, NUM3, ROLE3, SAFE, TRACK3, TYPE, TYPE3, WEIGHT3, glassStyle3} from '../../system3';
import {Shot3} from '../../scene3';
import {ClearingCounter, CLEARING_VALUES, clearingCounterCues} from './ClearingCounter';
import {numWord, ramp as glitchRamp} from './presence';
import {Presence4, calmRamp, ramp3} from './ios4';
import {VIEW_ACCENT} from './viewKit';

const ID = 'v3_12';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const interruptionBeats = {
  wait: w('wait'),
  fair: w('fair'),
  wage: w('wage'),
  against: w('against'),
  home: w('home'),
  overstate: w('overstate'),
  two: w('two'),
  look: w('look'),
  ways: w('ways'),
} as const;
const b = interruptionBeats;
/** The one-wage / whole-home cards and "against" start leaving this early, so they are fully gone on the frame "two" is spoken and the
 *  two-earner card (which overlaps their slots) enters on a clean frame. */
const LEAVE = b.two - MOTION.exitFrames;

/** The four lenses that follow (clips v3_13 to v3_16), as short chip labels. */
export const FOUR_WAYS = ['the renters themselves', 'renter households', 'a one-bedroom', 'split the rent'] as const;

export const INTERRUPTION_FRAMES = localEnd(ID) - localStart(ID);

const frac = (x: number) => x - Math.floor(x);
const rnd = (seed: number) => frac(Math.sin(seed * 127.1 + 311.7) * 43758.5453);
const clamp01 = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** The dark cut: near-black from `from` until `until`, then it fades out (the calm). */
const DarkCut: React.FC<{from: number; until: number}> = ({from, until}) => {
  const f = useDesignFrame();
  const o = f < from ? 0 : 1 - ramp3(f, until, MOTION.enterFrames, EASE3.enter); // the calm after the cut: same start and end, iOS curve
  if (o <= 0) return null;
  return <div style={{position: 'absolute', inset: 0, background: '#03050A', opacity: 0.94 * o}} />;
};

/** A burst over the whole frame for ~12 design frames: flash, dropouts, sliced colour bars thrown sideways. */
const GlitchBurst: React.FC<{at: number; strength?: number}> = ({at, strength = 1}) => {
  const f = useDesignFrame();
  const age = f - at;
  if (age < 0 || age > 12) return null;
  const step = Math.floor(age);
  const decay = Math.exp(-age / 6);
  const flash = age < 2 ? 0.6 * strength : 0;
  const dropout = step === 2 || step === 5 ? 0.9 : 0;
  const colours = ['rgba(255,60,90,0.6)', 'rgba(60,220,255,0.55)', 'rgba(255,255,255,0.7)'];
  const bars = Array.from({length: 12}, (_, i) => {
    const r = rnd(at + step * 7 + i * 13);
    const r2 = rnd(at + step * 3 + i * 5 + 1);
    return {top: r * 100, h: 8 + r2 * 70 * strength, dx: (r2 - 0.5) * 900 * strength * decay, c: colours[i % 3]};
  });
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none'}}>
      {dropout > 0 && <div style={{position: 'absolute', inset: 0, background: '#000', opacity: dropout}} />}
      {bars.map((bar, i) => (
        <div key={i} style={{position: 'absolute', left: 0, right: 0, top: `${bar.top}%`, height: bar.h, background: bar.c, transform: `translateX(${bar.dx}px)`, mixBlendMode: 'screen'}} />
      ))}
      {flash > 0 && <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: flash}} />}
    </div>
  );
};

/** A word that slams in, splits into red / cyan ghosts and jitters in five slices for a few frames, then sits still until `outAt`. */
const GlitchWord: React.FC<{text: string; at: number; outAt: number; size: number; color: string}> = ({text, at, outAt, size, color}) => {
  const f = useDesignFrame();
  const age = f - at;
  const out = interpolate(f, [outAt, outAt + MOTION.exitFrames], [1, 0], clamp01);
  if (age < 0 || out <= 0) return null;
  const amp = 80 * Math.exp(-age / 7);
  const split = 26 * Math.exp(-age / 9);
  const slam = interpolate(age, [0, MOTION.slamFrames], [1.4, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const slices: [number, number][] = [[0, 22], [22, 41], [41, 60], [60, 80], [80, 100]];
  const base: React.CSSProperties = {position: 'absolute', left: 0, top: 0};
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: out, transform: `scale(${slam})`}}>
      <div style={{position: 'relative', fontFamily: FONT3.num, fontWeight: 800, fontSize: size, color, whiteSpace: 'nowrap', lineHeight: 1}}>
        <span style={{visibility: 'hidden'}}>{text}</span>
        <span style={{...base, color: 'rgb(255,60,90)', mixBlendMode: 'screen', transform: `translateX(${-split}px)`}}>{text}</span>
        <span style={{...base, color: 'rgb(60,220,255)', mixBlendMode: 'screen', transform: `translateX(${split}px)`}}>{text}</span>
        {slices.map(([a, z], i) => (
          <span key={i} style={{...base, clipPath: `inset(${a}% 0 ${100 - z}% 0)`, transform: `translateX(${(rnd(Math.floor(age) * 3 + i) - 0.5) * amp * 2}px)`}}>
            {text}
          </span>
        ))}
      </div>
    </div>
  );
};

const PersonIcon: React.FC<{color: string; size?: number}> = ({color, size = 120}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
    <circle cx={50} cy={30} r={18} fill={color} />
    <path d="M14 92 C14 64 30 54 50 54 C70 54 86 64 86 92 Z" fill={color} />
  </svg>
);

const HomeIcon: React.FC<{color: string; size?: number}> = ({color, size = 120}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
    <path d="M8 48 L50 12 L92 48 L82 48 L82 88 L18 88 L18 48 Z" fill={color} />
    <rect x={42} y={60} width={16} height={28} fill="rgba(5,14,29,0.85)" />
  </svg>
);

const InfoCard: React.FC<{at: number; outAt?: number; recedeAt?: number; accent: string; title: string; sub: string; icons: React.ReactNode}> = ({
  at,
  outAt,
  recedeAt,
  accent,
  title,
  sub,
  icons,
}) => {
  const f = useDesignFrame();
  const rec = recedeAt === undefined ? 0 : ramp3(f, recedeAt, MOTION.recedeFrames);
  return (
    <Presence4 at={at} outAt={outAt} dy={24} scaleFrom={0.97}>
      <div
        style={{
          width: 600,
          height: 330,
          ...glassStyle3({level: 2, radius: 'card', accent}),
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          opacity: 1 - (1 - MOTION.recedeTo) * rec,
        }}
      >
        <div style={{display: 'flex', gap: 24}}>{icons}</div>
        <div style={{fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE.name, letterSpacing: `${TRACK3.support}em`, color: accent, lineHeight: 1}}>{title}</div>
        <div style={{fontFamily: FONT3.label, fontWeight: WEIGHT3.label, fontSize: TYPE3.labelMin, letterSpacing: `${TRACK3.label}em`, color: ROLE3.ghost}}>{sub}</div>
      </div>
    </Presence4>
  );
};

export const Interruption: React.FC = () => {
  const chipAt = (i: number) => b.look + ((b.ways - b.look) * i) / (FOUR_WAYS.length - 1);
  return (
    <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
      <Shot3 frames={INTERRUPTION_FRAMES} enter="none" exit="none" punchAts={[b.wait, b.fair]}>
        <Aberration at={[b.wait, b.fair]} peak={30}>
          <Scene chipAt={chipAt} />
        </Aberration>
      </Shot3>
    </Sequence>
  );
};

const Scene: React.FC<{chipAt: (i: number) => number}> = ({chipAt}) => {
  const f = useDesignFrame();
  const k = calmRamp(f, b.wage, MOTION.enterFrames); // question -> kicker: spring3, no overshoot
  const kickerOut = 1 - ramp3(f, b.look, MOTION.exitFrames, EASE3.exit);
  const questionIn = glitchRamp(f, b.fair, MOTION.slamFrames); // part of the glitch: old curve kept on purpose
  const stampIn = ramp3(f, b.overstate, MOTION.slamFrames);
  const stampSettle = calmRamp(f, b.overstate, MOTION.slamFrames);
  const stampOut = 1 - ramp3(f, b.look, MOTION.exitFrames, EASE3.exit);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {/* 1: the cut. The dark frame holds until "wage", then fades out into the calm. */}
      <DarkCut from={b.wait} until={b.wage} />
      <GlitchWord text="WAIT." at={b.wait} outAt={b.fair} size={TYPE.hero * 1.2} color="#E8EEF7" />
      <GlitchBurst at={b.wait} />
      {/* 2 and the kicker it shrinks into */}
      {f >= b.fair && kickerOut > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: '50%',
            marginTop: -TYPE.number / 2,
            textAlign: 'center',
            fontFamily: FONT3.num,
            fontWeight: 800,
            fontSize: TYPE.number,
            lineHeight: 1,
            color: '#E8EEF7',
            opacity: questionIn * kickerOut * (1 - 0.45 * k),
            transform: `translateY(${-(1080 / 2 - SAFE.top - 120) * k}px) scale(${(1.15 - 0.15 * questionIn) * (1 - 0.5 * k)})`,
          }}
        >
          Is this fair?
        </div>
      )}
      <GlitchBurst at={b.fair} strength={0.5} />
      {/* 3 */}
      <div style={{position: 'absolute', left: SAFE.left, right: 1920 - SAFE.right, top: 330, height: 330}}>
        <div style={{position: 'absolute', left: 0, top: 0}}>
          <InfoCard at={b.wage} outAt={LEAVE} recedeAt={b.overstate} accent={ROLE3.earn} title="one wage" sub="a typical paycheck" icons={<PersonIcon color={ROLE3.earn} />} />
        </div>
        <Presence4 at={b.against} outAt={LEAVE} style={{position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center', fontFamily: FONT3.label, fontWeight: WEIGHT3.label, fontSize: TYPE.name, color: ROLE3.ghost}}>
          against
        </Presence4>
        <div style={{position: 'absolute', right: 0, top: 0}}>
          <InfoCard at={b.home} outAt={LEAVE} recedeAt={b.overstate} accent={ROLE3.need} title="a whole home" sub="its rent" icons={<HomeIcon color={ROLE3.need} />} />
        </div>
        {/* 5 */}
        <div style={{position: 'absolute', left: '50%', top: 0, marginLeft: -300}}>
          <InfoCard at={b.two} outAt={b.look} accent={ROLE3.earn} title="two earners" sub="the household" icons={<><PersonIcon color={ROLE3.earn} /><PersonIcon color={ROLE3.earn} /></>} />
        </div>
      </div>
      {/* 4 */}
      {f >= b.overstate && stampOut > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 740,
            display: 'flex',
            justifyContent: 'center',
            opacity: stampIn * stampOut,
            transform: `rotate(-3deg) scale(${1.3 - 0.3 * stampSettle})`,
          }}
        >
          <div style={{...glassStyle3({level: 1, radius: 'md', accent: ROLE3.need}), padding: '14px 42px', color: ROLE3.need, fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE.title, letterSpacing: `${TRACK3.caps}em`, whiteSpace: 'nowrap'}}>
            overstates the problem
          </div>
        </div>
      )}
      {/* 6: the calm reset. A plain frame: one title, four chips. No jitter, no aberration after "fair". */}
      <Presence4 at={b.look} dy={10} style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE.number, letterSpacing: `${TRACK3.hero}em`, color: '#E8EEF7', lineHeight: 1}}>
        {numWord(FOUR_WAYS.length)} other ways
      </Presence4>
      <div style={{position: 'absolute', left: SAFE.left, right: 1920 - SAFE.right, top: 520, display: 'flex', gap: 24, justifyContent: 'center'}}>
        {FOUR_WAYS.map((label, i) => (
          <Presence4 key={label} at={chipAt(i)} dy={22} scaleFrom={0.96} spring>
            <div style={{...glassStyle3({level: 2, radius: 'card', accent: VIEW_ACCENT[i]}), padding: '22px 28px', fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: TYPE3.labelMin, letterSpacing: `${TRACK3.label}em`, color: '#E8EEF7', whiteSpace: 'nowrap'}}>
              <span style={{...NUM3, fontFamily: FONT3.num, color: VIEW_ACCENT[i], fontWeight: WEIGHT3.hero, marginRight: 14}}>{i + 1}</span>
              {label}
            </div>
          </Presence4>
        ))}
      </div>
      <ClearingCounter value={CLEARING_VALUES.onePaycheck} at={b.look} />
    </div>
  );
};

/* SFX cues: design frames from the START OF THE PART (localStart + beat). Add partStartFrame(n) for the master timeline. */
const o = localStart(ID);
const out: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.5, hero = false) => out.push({sfx, at: o + at, gain, hero});
add('glitch', b.wait, 0.8);
add('hit_med', b.wait + 1, 0.6);
add('glitch', b.wait + 4, 0.45);
add('glitch', b.fair, 0.5);
add('hit_med', b.fair + 1, 0.5);
add('chip_0', b.wage, 0.35);
add('chip_1', b.home, 0.35);
add('stamp', b.overstate, 0.55);
add('pop', b.two, 0.4);
add('whoosh_s', b.look, 0.3);
for (let i = 0; i < FOUR_WAYS.length; i++) add(`tick_${i % 3}` as SfxName, (b.look + ((b.ways - b.look) * i) / (FOUR_WAYS.length - 1)), 0.3);
for (const c of clearingCounterCues(b.look)) out.push({...c, at: o + c.at});
export const interruptionCues: Cue[] = out.sort((a, c) => a.at - c.at);
