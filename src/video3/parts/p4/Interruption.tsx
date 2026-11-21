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
 * Not rendered.
 */
import React from 'react';
import {Easing, interpolate, Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {Aberration} from '../../../components/Grade';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {CARD, FONT, MOTION, ROLE3, SAFE, TYPE} from '../../system3';
import {Shot3} from '../../scene3';
import {ClearingCounter, CLEARING_VALUES, clearingCounterCues} from './ClearingCounter';
import {Presence, numWord, ramp} from './presence';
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
  const o = f < from ? 0 : interpolate(f, [until, until + MOTION.enterFrames], [1, 0], clamp01);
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
      <div style={{position: 'relative', fontFamily: FONT.num, fontWeight: 800, fontSize: size, color, whiteSpace: 'nowrap', lineHeight: 1}}>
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
  const rec = recedeAt === undefined ? 0 : ramp(f, recedeAt, MOTION.recedeFrames);
  return (
    <Presence at={at} outAt={outAt} dy={24}>
      <div
        style={{
          width: 600,
          height: 330,
          borderRadius: CARD.radius,
          background: CARD.fill,
          border: `2px solid ${accent}`,
          boxShadow: CARD.shadow,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          opacity: 1 - (1 - MOTION.recedeTo) * rec,
        }}
      >
        <div style={{display: 'flex', gap: 24}}>{icons}</div>
        <div style={{fontFamily: FONT.num, fontWeight: 700, fontSize: TYPE.name, color: accent, lineHeight: 1}}>{title}</div>
        <div style={{fontFamily: FONT.text, fontSize: TYPE.caption, color: ROLE3.ghost}}>{sub}</div>
      </div>
    </Presence>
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
  const k = ramp(f, b.wage, MOTION.enterFrames); // question -> kicker
  const kickerOut = interpolate(f, [b.look, b.look + MOTION.exitFrames], [1, 0], clamp01);
  const questionIn = ramp(f, b.fair, MOTION.slamFrames);
  const stampIn = ramp(f, b.overstate, MOTION.slamFrames);
  const stampOut = interpolate(f, [b.look, b.look + MOTION.exitFrames], [1, 0], clamp01);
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
            fontFamily: FONT.num,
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
        <Presence at={b.against} outAt={LEAVE} style={{position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center', fontFamily: FONT.text, fontSize: TYPE.name, color: ROLE3.ghost}}>
          against
        </Presence>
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
            transform: `rotate(-3deg) scale(${1.3 - 0.3 * stampIn})`,
          }}
        >
          <div style={{padding: '14px 42px', border: `4px solid ${ROLE3.need}`, borderRadius: 16, color: ROLE3.need, fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.title, letterSpacing: 2, whiteSpace: 'nowrap'}}>
            overstates the problem
          </div>
        </div>
      )}
      {/* 6: the calm reset. A plain frame: one title, four chips. No jitter, no aberration after "fair". */}
      <Presence at={b.look} dy={10} style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.number, color: '#E8EEF7', lineHeight: 1}}>
        {numWord(FOUR_WAYS.length)} other ways
      </Presence>
      <div style={{position: 'absolute', left: SAFE.left, right: 1920 - SAFE.right, top: 520, display: 'flex', gap: 24, justifyContent: 'center'}}>
        {FOUR_WAYS.map((label, i) => (
          <Presence key={label} at={chipAt(i)} dy={22}>
            <div style={{padding: '22px 30px', borderRadius: CARD.radius, background: CARD.fill, border: `2px solid ${VIEW_ACCENT[i]}`, boxShadow: CARD.shadow, fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.caption + 4, color: '#E8EEF7', whiteSpace: 'nowrap'}}>
              <span style={{color: VIEW_ACCENT[i], fontWeight: 800, marginRight: 14}}>{i + 1}</span>
              {label}
            </div>
          </Presence>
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
