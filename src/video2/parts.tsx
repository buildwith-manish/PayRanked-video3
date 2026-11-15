import React from 'react';
import {useDesignFrame} from '../clock';
import {C} from '../theme';
import {glide, roll, slam, tween} from '../motion';
import {MaskLine} from '../components/MaskText';
import {CARD, FONT, FOOTER, MOTION, ROLE, TYPE, heroShadow} from './system';
import {money} from './layout';

/**
 * Fade + rise on entry, with weight. `weight` picks the curve so not everything arrives the same way:
 *   light  (default for small text): glide, short travel, no overshoot
 *   heavy  (panels, big figures):    glide with a longer travel, and the fade leads the move by a few frames
 * After it lands, `idle` px of slow sine float keeps it alive (0 = perfectly still). `at` is a design frame local to the scene.
 */
export const Enter: React.FC<{at: number; style?: React.CSSProperties; children: React.ReactNode; rise?: number; weight?: 'light' | 'heavy'; idle?: number}> = ({
  at, style, children, rise, weight = 'light', idle = 0,
}) => {
  const f = useDesignFrame();
  const heavy = weight === 'heavy';
  const travel = rise ?? (heavy ? 40 : 22);
  const move = tween(f, at, heavy ? MOTION.enterFrames + 6 : MOTION.enterFrames - 4, glide); // one easing family for everything that appears: glide, no overshoot (overshoot is for rank slams only)
  const fade = tween(f, at, 10, glide); // opacity finishes before the move settles
  const float = idle > 0 && f > at + MOTION.enterFrames ? Math.sin((f - at) / 38) * idle : 0;
  return <div style={{position: 'absolute', opacity: fade, transform: `translateY(${(1 - move) * travel + float}px)`, ...style}}>{children}</div>;
};

/** A number that counts from `from` to `to` between `at` and `at + dur`. */
export const CountMoney: React.FC<{from: number; to: number; at: number; dur?: number; color?: string; size?: number; prefix?: string; style?: React.CSSProperties}> = ({
  from, to, at, dur = MOTION.countFrames, color = C.text, size = TYPE.number, prefix = '', style,
}) => {
  const f = useDesignFrame();
  const v = from + (to - from) * tween(f, at, dur, roll); // leaves fast, brakes hard: the last digits click into place
  const vis = f >= at;
  // One brief glow pulse on the final digit as the count lands: up fast, back down over about half a second.
  const land = at + dur;
  const pulse = f >= land ? Math.max(0, 1 - (f - land) / 16) : 0;
  const text = `${prefix}${money(v)}`;
  return (
    <span style={{fontFamily: FONT.num, fontWeight: 700, fontSize: size, color, fontVariantNumeric: 'tabular-nums', opacity: vis ? 1 : 0, textShadow: heroShadow(color), ...style}}>
      {text.slice(0, -1)}
      <span style={pulse > 0.02 ? {textShadow: `${heroShadow(color)}, 0 0 ${(10 + 34 * pulse).toFixed(1)}px ${color}, 0 0 ${(24 * pulse).toFixed(1)}px #ffffff` } : undefined}>{text.slice(-1)}</span>
    </span>
  );
};

/** Delta chip that slides in beside a number once it has landed: "+$2,100". Plain glide, no overshoot. */
export const DeltaChip: React.FC<{text: string; color: string; at: number; left: number; top: number}> = ({text, color, at, left, top}) => {
  const f = useDesignFrame();
  const p = tween(f, at, 16, glide);
  if (p <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left, top, opacity: p, transform: `translateX(${(1 - p) * -28}px)`}}>
      <Pill text={text} color={color} size={TYPE.caption} />
    </div>
  );
};

export const Label: React.FC<{children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties}> = ({children, color = C.muted, size = TYPE.label, style}) => (
  <div style={{fontFamily: FONT.text, fontWeight: 600, fontSize: size, color, letterSpacing: '0.03em', ...style}}>{children}</div>
);

/** Hairline outlined tag: quieter than a solid Pill, for secondary notes and labels. */
export const Tag: React.FC<{text: string; color?: string; size?: number}> = ({text, color = C.muted, size = TYPE.footnote}) => (
  <div style={{display: 'inline-block', fontFamily: FONT.text, fontWeight: 600, fontSize: size, color, border: `1.5px solid ${color}`, borderRadius: 999, padding: '6px 20px', letterSpacing: 1}}>{text}</div>
);

/** Outlined tag with a faint tint (no solid neon fill, no glow). */
export const Pill: React.FC<{text: string; color: string; size?: number}> = ({text, color, size = TYPE.caption}) => (
  <div style={{display: 'inline-block', fontFamily: FONT.text, fontWeight: 600, fontSize: size, color, background: `${color}1F`, border: `1.5px solid ${color}`, borderRadius: 999, padding: '10px 28px'}}>{text}</div>
);

/** Small tracked-out meta text (kickers and captions), the quiet third tier under the numeral and the name. */
export const Meta: React.FC<{children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties}> = ({children, color = C.muted, size = TYPE.caption, style}) => (
  <div style={{fontFamily: FONT.text, fontWeight: 600, fontSize: size, color, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.85, ...style}}>{children}</div>
);

export const Source: React.FC<{text: string}> = ({text}) => (
  <div style={{display: 'inline-block', fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.source, color: C.muted, border: `1.5px solid ${C.muted}88`, borderRadius: 8, padding: '4px 12px', marginRight: 10}}>{text}</div>
);

/** A small "Source: ..." line that sits next to the number it backs. Shown on the same cue as the number (wrap it in Enter at that cue). */
export const SourceLine: React.FC<{text: string; size?: number; wrap?: boolean}> = ({text, size = TYPE.footnote, wrap = false}) => (
  <div style={{fontFamily: FONT.text, fontWeight: 600, fontSize: size, color: C.muted, whiteSpace: wrap ? 'normal' : 'nowrap', lineHeight: 1.25, textShadow: '0 1px 6px rgba(3,8,18,0.75)'}}>Source: {text}</div>
);


/** The one data container. `accent` tints the rim with a role colour; everything else is identical across the video. */
export const Card: React.FC<{accent?: string; padding?: number | string; style?: React.CSSProperties; children?: React.ReactNode}> = ({accent, padding = 28, style, children}) => (
  <div style={{borderRadius: CARD.radius, padding, background: CARD.fill, border: `1.5px solid ${accent ? `${accent}99` : CARD.rim}`, boxShadow: accent ? `${CARD.shadow}, 0 0 30px ${accent}22` : CARD.shadow, boxSizing: 'border-box', ...style}}>
    {children}
  </div>
);

/**
 * The single source footer. Every scene passes the sources it needs as {at, text}; the one that has most recently started is
 * shown, and it cross-fades into the next. Fixed position (FOOTER), one size (TYPE.source), so sources never wander around the frame.
 * An item with empty text clears the footer.
 */
export const SourceFooter: React.FC<{items: {at: number; text: string}[]}> = ({items}) => {
  const f = useDesignFrame();
  const sorted = [...items].sort((a, b) => a.at - b.at);
  let idx = -1;
  sorted.forEach((it, i) => { if (f >= it.at) idx = i; });
  if (idx < 0) return null;
  const line = (text: string, o: number) => text && o > 0.01 ? (
    <div style={{position: 'absolute', left: FOOTER.left, top: FOOTER.top, whiteSpace: 'nowrap', opacity: 0.8 * o, fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.source, lineHeight: 1.25, color: C.muted, textShadow: '0 1px 6px rgba(3,8,18,0.75)'}}>
      Source: {text}
    </div>
  ) : null;
  const cur = sorted[idx];
  const t = tween(f, cur.at, 10);
  const prev = idx > 0 ? sorted[idx - 1] : null;
  return (
    <>
      {prev && line(prev.text, 1 - t)}
      {line(cur.text, t)}
    </>
  );
};

/** Rank number that slams in. */
export const RankSlam: React.FC<{text: string; at: number; color?: string; size?: number}> = ({text, at, color = ROLE.buying, size = TYPE.hero}) => {
  const f = useDesignFrame();
  const p = tween(f, at, MOTION.slamFrames, slam);
  const o = tween(f, at, 6);
  const settled = f > at + MOTION.slamFrames;
  const breathe = settled ? Math.sin((f - at) / 30) * 0.006 : 0; // the numeral keeps breathing after it lands
  const glowPulse = settled ? (0.5 + 0.5 * Math.sin((f - at) / 22)) * 18 : 0;
  return (
    <div style={{position: 'absolute', fontFamily: FONT.num, fontWeight: 700, fontSize: size, color, lineHeight: 1, opacity: o, transform: `scale(${1 + (1 - p) * 0.8 + breathe})`, transformOrigin: '0% 50%', textShadow: `0 10px 30px rgba(2,6,14,0.5), 0 0 ${50 + glowPulse}px ${color}88`}}>
      {text}
    </div>
  );
};

/** Half-circle dial for a price level, national average = 100 at the top. */
export const Dial: React.FC<{value: number; at: number; width?: number; hideValue?: boolean}> = ({value, at, width = 340, hideValue = false}) => {
  const f = useDesignFrame();
  const lo = 70, hi = 130;
  const ang = (v: number) => Math.PI - ((v - lo) / (hi - lo)) * Math.PI;
  const p = tween(f, at, 34, glide);
  const cur = 100 + (value - 100) * p;
  const R = width / 2 - 20, cx = width / 2, cy = width / 2 + 30;
  const pt = (v: number, r: number) => [cx + r * Math.cos(ang(v)), cy - r * Math.sin(ang(v))];
  const [nx, ny] = pt(cur, R - 8);
  const [t0x, t0y] = pt(100, R + 8), [t1x, t1y] = pt(100, R - 22);
  const col = value > 100 ? ROLE.rent : ROLE.buying;
  return (
    <svg width={width} height={cy + 60} style={{position: 'absolute', opacity: tween(f, at - 4, 10)}}>
      <path d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`} stroke="rgba(255,255,255,0.14)" strokeWidth={18} fill="none" strokeLinecap="round" />
      <line x1={t0x} y1={t0y} x2={t1x} y2={t1y} stroke={C.text} strokeWidth={4} />
      <text x={cx} y={cy - R - 18} textAnchor="middle" fill={C.muted} fontSize={22} fontFamily={FONT.text}>100 = U.S. average</text>
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={col} strokeWidth={8} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={12} fill={col} />
      {!hideValue && <text x={cx} y={cy + 50} textAnchor="middle" fill={col} fontSize={34} fontWeight={700} fontFamily={FONT.num} style={{fontVariantNumeric: 'tabular-nums'}}>{cur.toFixed(1)}</text>}
    </svg>
  );
};

/** Index bar centred on 100 (the national average): longer to the right = pricier than average, to the left = cheaper. */
export const IndexBar: React.FC<{label: string; value: number; color: string; at: number; width?: number; span?: number}> = ({label, value, color, at, width = 800, span = 75}) => {
  const f = useDesignFrame();
  const p = tween(f, at, MOTION.enterFrames + 10, glide);
  const half = width / 2;
  const px = Math.max(-half, Math.min(half, ((value - 100) / span) * half)) * p;
  const barW = Math.max(p > 0 ? 6 : 0, Math.abs(px));
  return (
    <div style={{width, opacity: tween(f, at, 8)}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.label, color: C.text, marginBottom: 8}}>
        <span>{label}</span>
        <span style={{color, fontFamily: FONT.num, fontVariantNumeric: 'tabular-nums'}}>{(100 + (value - 100) * tween(f, at, MOTION.enterFrames + 10, roll)).toFixed(1)}</span>
      </div>
      <div style={{position: 'relative', height: 30, borderRadius: 15, background: 'rgba(255,255,255,0.08)'}}>
        <div style={{position: 'absolute', top: 0, height: '100%', left: half + (px < 0 ? -barW : 0), width: barW, borderRadius: 15, background: color}} />
        <div style={{position: 'absolute', left: half - 1.5, top: -8, width: 3, height: 46, background: C.text, opacity: 0.8}} />
      </div>
    </div>
  );
};

/**
 * Chapter tag: the same small marker at the same spot (left 160, top 56) for every act, so the video reads as structured:
 * a number in the buying colour, a hairline that draws out, then the title rising from behind a clip line. It adds no time
 * (the voiceover sets every duration); it just labels the act. `leaveAt` takes it away again (local scene frame).
 */
export const ChapterTag: React.FC<{n: number; title: string; at: number; leaveAt?: number; left?: number; top?: number}> = ({n, title, at, leaveAt, left = 160, top = 56}) => {
  const f = useDesignFrame();
  const line = tween(f, at + 4, 22, glide) * (leaveAt === undefined ? 1 : 1 - tween(f, leaveAt, 12, glide));
  return (
    <div style={{position: 'absolute', left, top, display: 'flex', alignItems: 'center', gap: 18, fontFamily: FONT.text, fontWeight: 700, fontSize: TYPE.footnote, letterSpacing: 5, textTransform: 'uppercase', whiteSpace: 'nowrap'}}>
      <MaskLine start={at} leaveAt={leaveAt} dur={16}><span style={{color: ROLE.buying, fontFamily: FONT.num, fontVariantNumeric: 'tabular-nums'}}>{String(n).padStart(2, '0')}</span></MaskLine>
      <div style={{width: 64 * line, height: 2, background: C.muted, opacity: 0.8}} />
      <MaskLine start={at + 3} leaveAt={leaveAt} dur={16}><span style={{color: C.text}}>{title}</span></MaskLine>
    </div>
  );
};
