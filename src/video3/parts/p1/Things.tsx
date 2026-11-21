/**
 * Clip v3_05: "Three things to know. This is one earner against the typical rent for a whole home. Pay is before tax. And thirty
 * percent is a guideline, not a law. I'll test all three."
 * ONE card at a time in the hero zone. A card leaves (MOTION3.exitFrames, 10) and is fully gone on the frame the next card's word is
 * spoken, so the next card enters on a clean frame: no two cards are ever on screen together.
 * Cards (Glass, level 3): SVG icon in a ring, number badge, headline (88 px), supporting line (44 px).
 *   "three" (1st)   title "3 things to know" (the count is cards.length)
 *   "earner"        card 1 enters (earner icon): one earner / against the typical rent for a whole home
 *   "tax"           card 2 enters (tax icon): pay is before tax
 *   "guideline"     card 3 enters (guideline icon): 30% is a guideline / not a law (30 from RENT_SHARE_RULE)
 *   "test"          card 3 has left (CARD_OUT_BEFORE_TEST frames earlier); the three icons have settled into a row; a check mark
 *                   draws in on each, one after another, STARTING on "test"; then a quick, text-free preview of what comes next:
 *                   a pay bar grows, the 30% line drops in, the red gap fills (the picture Part 2 is built on)
 * "one earner" -> "one" at 2.45 s is a word match; "ran" (typical) and "pages" (pay) are mis-aligned in the audio, so the cards ride
 * on "earner", "tax" and "guideline". Only ~31 design frames remain after "test" before the clip ends, so the closing beat is fast.
 * Not rendered: sizes, text fit and the timing of the closing beat are unchecked by eye.
 */
import React from 'react';
import {interpolate, Sequence} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {useDesignFrame} from '../../../clock';
import {C} from '../../../theme';
import {RENT_SHARE_RULE, round0} from '../../data';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {Glass} from '../../components/Glass';
import {EASE3, FONT3, HERO_ZONE3, MOTION3, NUM3, RADIUS3, ROLE3, SHADOW3, TRACK3, TYPE, TYPE3, WEIGHT3} from '../../system3';

const ID = 'v3_05';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

export const thingsBeats = {
  title: w('three'),
  one: w('earner'),
  two: w('tax'),
  three: w('guideline'),
  test: w('test'),
} as const;
const b = thingsBeats;

export const THINGS_FRAMES = localEnd(ID) - localStart(ID);

type Ease = (t: number) => number;
const ramp = (f: number, at: number, dur: number, ease: Ease = EASE3.enter) =>
  interpolate(f, [at, at + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

/* ---- icons: 48 x 48 viewBox, drawn as strokes ---- */
const Icon: React.FC<{kind: 'earner' | 'tax' | 'guideline'; color: string; size: number}> = ({kind, color, size}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {kind === 'earner' && (
      <>
        <circle cx={24} cy={15} r={8} />
        <path d="M8 42 C8 31 15 27 24 27 C33 27 40 31 40 42" />
      </>
    )}
    {kind === 'tax' && (
      <>
        <path d="M12 5 H28 L36 13 V43 H12 Z" />
        <path d="M28 5 V13 H36" />
        <circle cx={19} cy={24} r={2.6} />
        <circle cx={29} cy={34} r={2.6} />
        <path d="M30 22 L18 36" />
      </>
    )}
    {kind === 'guideline' && (
      <>
        <rect x={4} y={16} width={40} height={16} rx={3} />
        <path d="M10 16 V23 M17 16 V21 M24 16 V23 M31 16 V21 M38 16 V23" />
      </>
    )}
  </svg>
);

type Card = {at: number; kind: 'earner' | 'tax' | 'guideline'; color: string; head: string; sub: string};
const cards: Card[] = [
  {at: b.one, kind: 'earner', color: ROLE3.earn, head: 'One earner', sub: 'against the typical rent for a whole home'},
  {at: b.two, kind: 'tax', color: ROLE3.earn, head: 'Pay is before tax', sub: 'gross pay, not take-home'},
  {at: b.three, kind: 'guideline', color: ROLE3.need, head: `${round0(RENT_SHARE_RULE * 100)}% is a guideline`, sub: 'not a law'},
];

/* ---- layout (px, 1920 x 1080): the card sits in the hero zone, under the reserved top-right zone (ends y 314) ---- */
const CARD_W = 1400;
const CARD_H = 540;
const CARD_LEFT = HERO_ZONE3.left + (HERO_ZONE3.width - CARD_W) / 2;
const CARD_TOP = 350;
const RING = 280; // the icon ring in a card
const ICON_IN_RING = 150;
const HEAD = 88;
const SUB = 44;

/** The closing row: the same three icons, smaller, centred; a check badge on each. */
const ROW_RING = 200;
const ROW_GAP = 130;
const ROW_W = cards.length * ROW_RING + (cards.length - 1) * ROW_GAP;
const ROW_LEFT = HERO_ZONE3.left + (HERO_ZONE3.width - ROW_W) / 2;
const ROW_TOP = 350;
const BADGE = 72;

/** Timing of the closing beat, in design frames from the spoken "test". */
const CARD_OUT_BEFORE_TEST = 18; // card 3 starts leaving this long before "test" (10 frames out, 8 frames of clean frame)
const SETTLE_START = -8; // icons start settling here (stagger MOTION3.staggerFrames between them)
const SETTLE_DUR = 14;
const CHECK_EVERY = 6; // a check starts this often, the first ON "test"
const CHECK_DRAW = 8;
const PREVIEW_AT = 14; // the text-free preview starts here
const PREVIEW_DUR = 14;

// the preview: decorative proportions of a pay bar against the line (layout only, not data)
const PREVIEW = {left: 360, width: 1200, top: 700, thick: 64, earnShare: 0.58, lineShare: 0.82} as const;

/** Title words rise one at a time (TITLE_WORD_EVERY frames apart) from a clipped mask; the count scales up in an amber circle badge. */
const TITLE_WORDS = ['things', 'to', 'know'] as const;
const TITLE_WORD_EVERY = 6;
const TITLE_BADGE = 124;
const TITLE_SETTLED = TITLE_WORDS.length * TITLE_WORD_EVERY + MOTION3.enterFrames; // frames after "three" until the last word has landed

const TitleWord: React.FC<{at: number; children: string}> = ({at, children}) => {
  const f = useDesignFrame();
  const p = ramp(f, at, MOTION3.enterFrames, EASE3.settle);
  return (
    <span style={{display: 'inline-block', overflow: 'hidden', paddingBottom: 14, marginBottom: -14, verticalAlign: 'bottom'}}>
      <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * 110}%)`, opacity: Math.min(1, p * 3)}}>{children}</span>
    </span>
  );
};

const Title: React.FC = () => {
  const f = useDesignFrame();
  const k = ramp(f, b.title, 16, EASE3.settle); // the badge settles in on a spring (damping OVERSHOOT)
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 150 - 20, height: TITLE_BADGE, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36, fontFamily: FONT3.label, fontWeight: WEIGHT3.hero, letterSpacing: TRACK3.support, fontSize: TYPE.title, lineHeight: 1.05, color: C.text, whiteSpace: 'nowrap'}}>
      <div style={{flex: '0 0 auto', width: TITLE_BADGE, height: TITLE_BADGE, borderRadius: TITLE_BADGE / 2, background: ROLE3.need, color: '#06101F', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE.title + 24, lineHeight: 1, opacity: Math.min(1, k * 3), transform: `scale(${0.85 + 0.15 * k})`, ...NUM3}}>
        {cards.length}
      </div>
      <div style={{display: 'flex', gap: 24, alignItems: 'flex-end'}}>
        {TITLE_WORDS.map((word, i) => (
          <TitleWord key={word} at={b.title + (i + 1) * TITLE_WORD_EVERY}>{word}</TitleWord>
        ))}
      </div>
    </div>
  );
};

/** Three numbered slots under the title, filled with the scene's own three points (cards), so the screen is not bare while the
 *  voice goes on. They fade in once the title has settled and leave (MOTION3.exitFrames) before the first card's word. */
const SLOT_W = 1160;
const SLOT_H = 112;
const SLOT_GAP = 26;
const SLOT_TOP = 330;
const SLOT_AT = b.title + TITLE_SETTLED + 2;

const Slots: React.FC = () => {
  const f = useDesignFrame();
  const out = ramp(f, b.one - MOTION3.exitFrames, MOTION3.exitFrames, EASE3.exit);
  if (out >= 0.999) return null;
  return (
    <div style={{position: 'absolute', left: HERO_ZONE3.left + (HERO_ZONE3.width - SLOT_W) / 2, top: SLOT_TOP, width: SLOT_W}}>
      {cards.map((c, i) => {
        const t0 = SLOT_AT + i * MOTION3.staggerFrames;
        const p = ramp(f, t0, MOTION3.enterFrames, EASE3.enter);
        return (
          <Glass key={c.kind} level={2} radius="card" accent={c.color} style={{position: 'absolute', left: 0, top: i * (SLOT_H + SLOT_GAP), width: SLOT_W, height: SLOT_H, boxSizing: 'border-box', padding: '0 32px', display: 'flex', alignItems: 'center', gap: 28, opacity: p * (1 - out), transform: `translateY(${(1 - p) * 20 - out * 16}px)`}}>
            <div style={{flex: '0 0 auto', width: 68, height: 68, borderRadius: 34, background: c.color, color: '#06101F', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE3.support - 8, lineHeight: 1, ...NUM3}}>{i + 1}</div>
            <div style={{fontFamily: FONT3.label, fontWeight: WEIGHT3.support, letterSpacing: TRACK3.support, fontSize: 56, lineHeight: 1.1, color: C.text, whiteSpace: 'nowrap'}}>{c.head}</div>
          </Glass>
        );
      })}
    </div>
  );
};

const CardView: React.FC<{c: Card; i: number; outAt: number}> = ({c, i, outAt}) => {
  const f = useDesignFrame();
  const p = ramp(f, c.at, MOTION3.enterFrames);
  const out = ramp(f, outAt, MOTION3.exitFrames, EASE3.exit);
  if (f < c.at || out >= 0.999) return null;
  return (
    <Glass
      level={3}
      radius="card"
      accent={c.color}
      style={{
        position: 'absolute',
        left: CARD_LEFT,
        top: CARD_TOP,
        width: CARD_W,
        height: CARD_H,
        boxSizing: 'border-box',
        padding: '0 72px',
        display: 'flex',
        alignItems: 'center',
        gap: 64,
        opacity: p * (1 - out),
        transform: `translateY(${(1 - p) * 24 - out * 24}px)`,
      }}
    >
      <div style={{position: 'relative', width: RING, height: RING, flex: '0 0 auto', borderRadius: RING / 2, border: `3px solid ${c.color}`, background: `${c.color}1F`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Icon kind={c.kind} color={c.color} size={ICON_IN_RING} />
        <div style={{position: 'absolute', left: -14, top: -14, width: 76, height: 76, borderRadius: 38, background: c.color, color: '#06101F', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE3.support - 8, lineHeight: 1, ...NUM3}}>
          {i + 1}
        </div>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 18, minWidth: 0}}>
        <div style={{fontFamily: FONT3.label, fontWeight: WEIGHT3.support, letterSpacing: TRACK3.support, fontSize: HEAD, lineHeight: 1.05, color: C.text}}>{c.head}</div>
        <div style={{fontFamily: FONT3.label, fontWeight: WEIGHT3.label, letterSpacing: TRACK3.label, fontSize: SUB, lineHeight: 1.2, color: C.muted}}>{c.sub}</div>
      </div>
    </Glass>
  );
};

/** One icon of the closing row with its check badge. */
const RowItem: React.FC<{c: Card; i: number}> = ({c, i}) => {
  const f = useDesignFrame();
  const t0 = b.test + SETTLE_START + i * MOTION3.staggerFrames;
  const s = ramp(f, t0, SETTLE_DUR, EASE3.settle);
  if (f < t0) return null;
  const checkAt = b.test + i * CHECK_EVERY;
  const draw = ramp(f, checkAt, CHECK_DRAW, EASE3.snap);
  const pop = ramp(f, checkAt, 6, EASE3.hit);
  return (
    <div style={{position: 'absolute', left: ROW_LEFT + i * (ROW_RING + ROW_GAP), top: ROW_TOP, width: ROW_RING, height: ROW_RING, opacity: Math.min(1, s * 2), transform: `translateY(${(1 - s) * -20}px)`}}>
      <div style={{width: ROW_RING, height: ROW_RING, borderRadius: ROW_RING / 2, border: `3px solid ${c.color}`, background: `${c.color}1F`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', boxShadow: SHADOW3[2]}}>
        <Icon kind={c.kind} color={c.color} size={ROW_RING * 0.54} />
      </div>
      <svg width={BADGE} height={BADGE} viewBox="0 0 72 72" style={{position: 'absolute', right: -10, bottom: -10, opacity: pop, transform: `scale(${0.6 + 0.4 * pop})`}} aria-hidden>
        <circle cx={36} cy={36} r={34} fill={ROLE3.clear} />
        <path d="M20 37 L31 48 L53 24" fill="none" stroke="#06101F" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      </svg>
    </div>
  );
};

/** Text-free preview: a pay bar grows, the line drops in, the gap fills. */
const Preview: React.FC = () => {
  const f = useDesignFrame();
  const at = b.test + PREVIEW_AT;
  const k = ramp(f, at, PREVIEW_DUR);
  if (f < at) return null;
  const earnW = PREVIEW.width * PREVIEW.earnShare * k;
  const lineX = PREVIEW.width * PREVIEW.lineShare;
  const gapK = ramp(f, at + 6, PREVIEW_DUR);
  const gapW = (lineX - PREVIEW.width * PREVIEW.earnShare) * gapK;
  return (
    <div style={{position: 'absolute', left: PREVIEW.left, top: PREVIEW.top, width: PREVIEW.width, height: PREVIEW.thick, opacity: Math.min(1, k * 2)}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: RADIUS3.sm, background: 'rgba(255,255,255,0.06)'}} />
      <div style={{position: 'absolute', left: 0, top: 0, height: PREVIEW.thick, width: earnW, borderRadius: RADIUS3.sm, background: `linear-gradient(90deg, ${ROLE3.earn}CC, ${ROLE3.earn})`}} />
      <div style={{position: 'absolute', left: PREVIEW.width * PREVIEW.earnShare, top: 0, height: PREVIEW.thick, width: gapW, borderRadius: RADIUS3.sm, background: `${ROLE3.gap}59`}} />
      <div style={{position: 'absolute', left: lineX - 3, top: -22, width: 6, height: PREVIEW.thick + 44, borderRadius: 3, background: ROLE3.need, transform: `scaleY(${ramp(f, at + 3, 10)})`, transformOrigin: 'top'}} />
    </div>
  );
};

const Things3: React.FC = () => {
  const outAt = (i: number) => (i + 1 < cards.length ? cards[i + 1].at - MOTION3.exitFrames : b.test - CARD_OUT_BEFORE_TEST);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Title />
      <Slots />
      {cards.map((c, i) => (
        <CardView key={c.kind} c={c} i={i} outAt={outAt(i)} />
      ))}
      {cards.map((c, i) => (
        <RowItem key={c.kind} c={c} i={i} />
      ))}
      <Preview />
    </div>
  );
};

/** Mount at Part 1's timeline; places itself at the clip start. */
export const Things: React.FC = () => (
  <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID)}>
    <Shot3 frames={THINGS_FRAMES} enter="none" exit="none" punchAts={[b.test]}>
      <Things3 />
    </Shot3>
  </Sequence>
);

/* SFX cues: design frames from the START OF THE PART. */
const cues: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.4, hero = false) => cues.push({sfx, at: localStart(ID) + at, gain, hero});
add('pop', b.title, 0.3);
cards.forEach((c) => add('chip_0', c.at, 0.3));
cards.forEach((_, i) => add(`tick_${i % 3}` as SfxName, b.test + i * CHECK_EVERY, 0.35));
add('hit_med', b.test, 0.45);
add('whoosh_s', b.test + PREVIEW_AT, 0.25);
export const thingsCues: Cue[] = cues.sort((x, y) => x.at - y.at);
