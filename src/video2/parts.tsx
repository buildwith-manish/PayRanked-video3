import React from 'react';
import {useDesignFrame} from '../clock';
import {C, mix} from '../theme';
import {glide, roll, settleSoft, slam, tween} from '../motion';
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
  // the number itself never overshoots (it would show a wrong figure); instead the whole figure gives one tiny scale bump as it lands
  const bump = f >= land ? Math.sin(Math.min(1, (f - land) / 12) * Math.PI) * 0.035 : 0;
  return (
    <span style={{display: 'inline-block', transform: bump > 0.0005 ? `scale(${1 + bump})` : undefined, transformOrigin: '0% 60%', fontFamily: FONT.num, fontWeight: 700, fontSize: size, color, fontVariantNumeric: 'tabular-nums', opacity: vis ? 1 : 0, textShadow: heroShadow(color), ...style}}>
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
export const SourceFooter: React.FC<{items: {at: number; text: string}[]; pos?: {left: number; top: number}}> = ({items, pos = FOOTER}) => {
  const f = useDesignFrame();
  const sorted = [...items].sort((a, b) => a.at - b.at);
  let idx = -1;
  sorted.forEach((it, i) => { if (f >= it.at) idx = i; });
  if (idx < 0) return null;
  const line = (text: string, o: number) => text && o > 0.01 ? (
    <div style={{position: 'absolute', left: pos.left, top: pos.top, whiteSpace: 'nowrap', opacity: 0.8 * o, fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.source, lineHeight: 1.25, color: C.muted, textShadow: '0 1px 6px rgba(3,8,18,0.75)'}}>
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

/**
 * Price-level gauge. Scale 70-130 with the U.S. average (100) at the top: a green zone for "cheaper than average" and an amber
 * zone for "pricier", a bright arc from 100 to the reading, ticks (and numbers on the big dial), a tapered needle that swings out
 * of 100 and settles with a small overshoot, a hub, and a glowing readout. `width < 480` is the compact version used in the city
 * scenes: the same scale numbers (70 to 130) sit just outside the arc, and the readout is usually hidden (`hideValue`).
 */
export const Dial: React.FC<{value: number; at: number; width?: number; hideValue?: boolean}> = ({value, at, width = 340, hideValue = false}) => {
  const f = useDesignFrame();
  const big = width >= 480;
  const lo = 70, hi = 130;
  const ang = (v: number) => Math.PI - ((v - lo) / (hi - lo)) * Math.PI;
  const p = tween(f, at, 44, settleSoft);
  const cur = 100 + (value - 100) * p;
  const R = width / 2 - 20, cx = width / 2, cy = width / 2 + 30;
  const pt = (v: number, r: number): [number, number] => [cx + r * Math.cos(ang(v)), cy - r * Math.sin(ang(v))];
  const col = value > 100 ? ROLE.rent : ROLE.buying;
  const light = mix(col, '#ffffff', 0.38);
  const dark = mix(col, C.navy3, 0.35);
  const tw = big ? 20 : 18; // track thickness
  const id = `dial${width}`;
  const arc = (a: number, b: number, r = R) => {
    const [x0, y0] = pt(a, r), [x1, y1] = pt(b, r);
    return `M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`;
  };
  const draw = tween(f, at - 6, 28, glide);
  const land = Math.max(0, 1 - (f - (at + 28)) / 24) * (f > at + 28 ? 1 : 0); // one glow pulse as the needle lands
  const lowV = Math.min(100, cur), highV = Math.max(100, cur);
  const [nx, ny] = pt(cur, R - 12);
  const a = ang(cur);
  const dx = Math.cos(a), dy = -Math.sin(a), px = Math.sin(a), py = Math.cos(a);
  const bw = big ? 5 : 4, tail = big ? 30 : 22;
  const needle = `${nx},${ny} ${cx + px * bw},${cy + py * bw} ${cx - dx * tail},${cy - dy * tail} ${cx - px * bw},${cy - py * bw}`;
  const fs = Math.round(width * 0.105);
  const hubR = big ? 22 : 15;
  const ticks: React.ReactNode[] = [];
  for (let v = lo; v <= hi; v += 5) {
    if (v === 100) continue;
    const major = v % 10 === 0;
    const [x0, y0] = pt(v, R - tw / 2 - 8), [x1, y1] = pt(v, R - tw / 2 - 8 - (major ? (big ? 24 : 16) : big ? 12 : 8));
    ticks.push(<line key={v} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#fff" strokeOpacity={(major ? 0.55 : 0.28) * tween(f, at - 6 + ((v - lo) / 5) * 1.2, 8)} strokeWidth={major ? 3 : 2} strokeLinecap="round" />);
    if (major) {
      // big dial: numbers inside the ticks. Compact dial: the same numbers just outside the arc, so the needle never crosses them.
      const [lx, ly] = pt(v, big ? R - tw / 2 - 66 : R + tw / 2 + 24);
      ticks.push(<text key={`l${v}`} x={lx} y={ly + 9} textAnchor="middle" fill={C.muted} fillOpacity={tween(f, at - 4 + ((v - lo) / 10) * 2, 10)} fontSize={TYPE.footnote} fontWeight={600} fontFamily={FONT.num} style={{fontVariantNumeric: 'tabular-nums'}}>{v}</text>);
    }
  }
  const [t0x, t0y] = pt(100, R + tw / 2 + 3), [t1x, t1y] = pt(100, R - tw / 2 - (big ? 34 : 22));
  return (
    <svg width={width} height={cy + (hideValue ? 56 : fs + 78)} style={{position: 'absolute', opacity: tween(f, at - 6, 10), overflow: 'visible'}}>
      <defs>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={cx - R} y1={cy} x2={cx + R} y2={cy}>
          <stop offset="0" stopColor={value > 100 ? dark : light} />
          <stop offset="1" stopColor={value > 100 ? light : dark} />
        </linearGradient>
        <linearGradient id={`${id}n`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={dark} />
          <stop offset="1" stopColor={light} />
        </linearGradient>
        {/* flat cut exactly at the 100 line: the round stroke caps must never poke past 100 onto the other side (looked like "99") */}
        <clipPath id={`${id}cl`}><rect x={-width} y={-width} width={cx + width} height={cy + width * 3} /></clipPath>
        <clipPath id={`${id}cr`}><rect x={cx} y={-width} width={cx + width * 2} height={cy + width * 3} /></clipPath>
        <filter id={`${id}b`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={big ? 10 : 7} /></filter>
        <filter id={`${id}s`} x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#02060E" floodOpacity="0.55" /></filter>
      </defs>
      {/* bezel */}
      <path d={arc(lo, hi, R + tw / 2 + 10)} stroke="rgba(255,255,255,0.10)" strokeWidth={2} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${draw} 1`} />
      {/* zones: cheaper than average (mint) and pricier (amber), dim until the reading lights part of them */}
      <path d={arc(lo, 100)} clipPath={`url(#${id}cl)`} stroke={ROLE.buying} strokeOpacity={0.2} strokeWidth={tw} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${draw} 1`} />
      <path d={arc(100, hi)} clipPath={`url(#${id}cr)`} stroke={ROLE.rent} strokeOpacity={0.2} strokeWidth={tw} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${draw} 1`} />
      {/* the reading: a bright arc from 100 out to the needle, with a soft glow under it */}
      {highV - lowV > 0.05 && (
        <>
          <path d={arc(lowV, highV)} stroke={col} strokeOpacity={0.4 + 0.35 * land} strokeWidth={tw + 8} fill="none" strokeLinecap="round" filter={`url(#${id}b)`} clipPath={`url(#${id}${value > 100 ? 'cr' : 'cl'})`} />
          <path d={arc(lowV, highV)} clipPath={`url(#${id}${value > 100 ? 'cr' : 'cl'})`} stroke={`url(#${id}g)`} strokeWidth={tw} fill="none" strokeLinecap="round" />
        </>
      )}
      {ticks}
      {/* 100 = the U.S. average */}
      <line x1={t0x} y1={t0y} x2={t1x} y2={t1y} stroke={C.text} strokeWidth={4} strokeLinecap="round" opacity={tween(f, at - 6, 10)} />
      {/* TYPE.caption (30 px); the baseline sits 6 px higher than it did at 26 px so the descenders keep ~10 px of air above the 100 tick and the bezel */}
      <text x={cx} y={cy - R - tw / 2 - 36} textAnchor="middle" fill={C.muted} fontSize={TYPE.caption} fontWeight={600} fontFamily={FONT.text} letterSpacing={big ? 1 : 0}>100 = U.S. average</text>
      {/* needle and hub */}
      <polygon points={needle} fill={`url(#${id}n)`} filter={`url(#${id}s)`} />
      <circle cx={cx} cy={cy} r={hubR} fill={C.navy2} stroke={col} strokeWidth={big ? 4 : 3} filter={`url(#${id}s)`} />
      <circle cx={cx} cy={cy} r={hubR * 0.36} fill={light} />
      {!hideValue && (
        <>
          <text x={cx} y={cy + hubR + fs * 0.95 + 14} textAnchor="middle" fill={col} fillOpacity={0.55 + 0.3 * land} fontSize={fs} fontWeight={700} fontFamily={FONT.num} filter={`url(#${id}b)`} style={{fontVariantNumeric: 'tabular-nums'}}>{cur.toFixed(1)}</text>
          <text x={cx} y={cy + hubR + fs * 0.95 + 14} textAnchor="middle" fill={col} fontSize={fs} fontWeight={700} fontFamily={FONT.num} style={{fontVariantNumeric: 'tabular-nums'}}>{cur.toFixed(1)}</text>
        </>
      )}
    </svg>
  );
};

/**
 * Index bar centred on 100 (the national average): longer to the right = pricier than average, to the left = cheaper. A recessed
 * track with faint quarter lines, a gradient fill with a lit top edge and a glowing end cap, a bar that swings out and settles
 * with a small overshoot, and a value that counts up in the bar's own colour.
 */
/** `hero` = the one bar that is this scene's story: only it gets the glow, the glowing end cap and the glowing number. The others stay flat and dimmer. */
export const IndexBar: React.FC<{label: string; value: number; color: string; at: number; width?: number; span?: number; hero?: boolean}> = ({label, value, color, at, width = 800, span = 75, hero = false}) => {
  const f = useDesignFrame();
  const p = tween(f, at, MOTION.enterFrames + 14, settleSoft);
  const half = width / 2;
  const px = Math.max(-half, Math.min(half, ((value - 100) / span) * half)) * p;
  const barW = Math.max(p > 0 ? 6 : 0, Math.abs(px));
  const light = mix(color, '#ffffff', 0.4);
  const dark = mix(color, C.navy3, 0.3);
  const dir = value >= 100 ? 1 : -1;
  const capOn = tween(f, at + 4, 10);
  return (
    <div style={{width, opacity: tween(f, at, 8)}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: FONT.text, fontWeight: 600, fontSize: TYPE.label, color: C.text, marginBottom: 8}}>
        <span>{label}</span>
        <span style={{color, fontFamily: FONT.num, fontVariantNumeric: 'tabular-nums', textShadow: hero ? `0 0 20px ${color}66` : undefined}}>{(100 + (value - 100) * tween(f, at, MOTION.enterFrames + 10, roll)).toFixed(1)}</span>
      </div>
      {/* The track has no CSS border (a border would shift the inner coordinates by 1 px): the rim is an inset shadow, so `half` is the true
          centre and the 100 marker, the bar's start edge and the gridlines all share one x in every row. */}
      <div style={{position: 'relative', height: 30, borderRadius: 15, background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.11))', boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.38), inset 0 0 0 1px rgba(255,255,255,0.06)', boxSizing: 'border-box'}}>
        {/* gridlines at true index values (75, 125, 150) so a long bar reads as a position on the scale, not a stretched bar */}
        {[75, 125, 150].map((v) => <div key={v} style={{position: 'absolute', left: half + ((v - 100) / span) * half - 0.5, top: 6, bottom: 6, width: 1, background: 'rgba(255,255,255,0.10)'}} />)}
        {/* the start edge sits flat on the 100 marker and only the far end is rounded, so a short bar (102.3) starts at the marker instead of being a blob centred on it */}
        <div style={{position: 'absolute', top: 2, height: 26, left: half + (px < 0 ? -barW : 0), width: barW, borderRadius: dir > 0 ? '0 13px 13px 0' : '13px 0 0 13px', opacity: hero ? 1 : 0.7, background: `linear-gradient(${dir > 0 ? 90 : 270}deg, ${dark}, ${light})`, boxShadow: hero ? `inset 0 2px 0 rgba(255,255,255,0.38), 0 0 22px ${color}66` : 'inset 0 2px 0 rgba(255,255,255,0.2)'}} />
        {hero && barW > 14 && <div style={{position: 'absolute', top: 7, left: half + px - 8, width: 16, height: 16, borderRadius: 8, background: '#fff', opacity: 0.9 * capOn, boxShadow: `0 0 14px 3px ${color}`}} />}
        <div style={{position: 'absolute', left: half - 1.5, top: -8, width: 3, height: 46, borderRadius: 2, background: C.text, opacity: 0.85, boxShadow: '0 0 10px rgba(232,238,247,0.45)'}} />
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
