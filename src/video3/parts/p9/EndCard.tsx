/**
 * Clip v3_35: "Comment your city and your rent, and I'll work out your rent freedom day. And if you want to see how far your dollar
 * goes in each city before rent, the full ranking is in the last video."
 * End card: channel row (profile.png avatar + handle), the comment prompt, the rent freedom day line, and the pointer to the previous
 * video (its thumbnail, public/thumbnail-video2.jpg, labelled "Last video"), with ONE logo on the card (the profile.png avatar; the corner watermark was removed in P9A-FIX so the P does not show twice). Patterns from
 * video 2: the Outro's end screen (dashed next-video slot, channel slot) and the Short end card (profile.png avatar, CHANNEL_HANDLE).
 *   1 "comment"  prompt "Comment" enters;  "city" chip "your city";  "rent" chip "your rent" (amber)
 *   2 "work"     line "and I'll work out your rent freedom day", "freedom" lights the words red
 *   3 "dollar"   caption "How far your dollar goes in each city, before rent"
 *   4 "full"     the last-video card slides in (thumbnail + label "The full ranking"); "video" pulses its rim (the last word)
 * Hold: the scene runs END_TAIL_FRAMES design frames past the clip end (exported) so the last words and a final fade have room; the
 * Part 9 composition adds the same tail and does the fade.
 * public/thumbnail-video2.jpg is referenced here via staticFile and is NOT edited by this repo's tasks: the real thumbnail is dropped in by hand (same file name). CHANNEL_HANDLE comes from video 2.
 * Not rendered: card sizes, thumbnail crop, chip widths and the watermark position are unchecked by eye.
 * iOS look (step 13): the end card settles gently. Everything enters on the calm spring (spring3 at damping 1, calmRamp: never above 1, no overshoot, no pulse scale);
 * the channel row, the chips, the "before rent" caption and the thumbnail are glass; the green breathing glow is gone and the "video" beat only brightens the
 * thumbnail's 3 px ring. Every cue, start and the tail length are unchanged.
 */
import React from 'react';
import {Img, Sequence, staticFile} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {toReal, useDesignFrame} from '../../../clock';
import {C, sec} from '../../../theme';
import {CHANNEL_HANDLE} from '../../../video2/short/EndCard';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {FONT3, MOTION, ROLE3, SAFE, TRACK3, TYPE, TYPE3, WEIGHT3, glassStyle3} from '../../system3';
import {GlassCard, PILL, Presence9, calmRamp, ramp} from './ios9';

const ID = 'v3_35';
const w = (word: string, nth = 1) => cueFrame(ID, word, nth);

/** Design frames the end card keeps running after the clip's last frame (the last words + a final fade). */
export const END_TAIL_FRAMES = sec(1.2);

export const endCardBeats = {
  comment: w('comment'),
  city: w('city'),
  rent: w('rent'),
  work: w('work'),
  freedom: w('freedom'),
  dollar: w('dollar'),
  full: w('full'),
  video: w('video'),
} as const;
const b = endCardBeats;

export const ENDCARD_CLIP_FRAMES = localEnd(ID) - localStart(ID);
export const ENDCARD_FRAMES = ENDCARD_CLIP_FRAMES + END_TAIL_FRAMES;

const cues: Cue[] = [];
const add = (sfx: SfxName, at: number, gain = 0.4, hero = false) => cues.push({sfx, at: localStart(ID) + at, gain, hero});
add('pop', 4, 0.3);
add('chip_0', b.city, 0.3);
add('chip_1', b.rent, 0.3);
add('hit_med', b.freedom, 0.45);
add('whoosh_s', b.full - 6, 0.3);
add('hit_big', b.full + 8, 0.5, true);
add('shimmer', b.video, 0.2);
export const endCardCues: Cue[] = cues.sort((x, y) => x.at - y.at);

/** A glass pill chip with the role colour as its ring and a faint tint; calm entrance. */
const Chip: React.FC<{at: number; color: string; children: React.ReactNode}> = ({at, color, children}) => (
  <GlassCard at={at} dur={MOTION.enterFrames * 0.8} calm dy={20} scaleFrom={0.94} level={1} radius="pill" round accent={color} padding="8px 38px" style={{overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 0, background: color, opacity: 0.14}} />
    <div style={{position: 'relative', fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE.title, letterSpacing: TRACK3.hero, lineHeight: 1.2, color, whiteSpace: 'nowrap'}}>{children}</div>
  </GlassCard>
);

const glassCardStyle = glassStyle3({level: 3, radius: 'card'});
const THUMB_W = 700;
const THUMB_H = Math.round((THUMB_W * 9) / 16);

const Inner: React.FC = () => {
  const f = useDesignFrame();
  const askP = ramp(f, b.comment, MOTION.enterFrames);
  const askS = calmRamp(f, b.comment, MOTION.enterFrames);
  const freeOn = ramp(f, b.freedom, 8) > 0.5;
  const ping = Math.max(0, 1 - Math.abs(f - b.video - 4) / 14);
  const plusP = ramp(f, b.rent - 6, 8);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <GlassCard at={0} calm dy={-12} scaleFrom={1} level={1} radius="pill" round padding="10px 36px 10px 10px" style={{position: 'absolute', left: SAFE.left, top: SAFE.top + 14, display: 'flex', alignItems: 'center', gap: 22}}>
        <Img src={staticFile('profile.png')} style={{width: 96, height: 96, borderRadius: 48, objectFit: 'cover', flex: 'none'}} />
        <div style={{fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: TYPE.name, letterSpacing: TRACK3.label, color: C.text}}>{CHANNEL_HANDLE}</div>
      </GlassCard>

      <div style={{position: 'absolute', left: SAFE.left, right: 1920 - SAFE.right, top: 206, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 28}}>
          <div style={{fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE.title, letterSpacing: TRACK3.hero, color: C.text, opacity: askP, transform: `translateY(${(1 - askS) * 18}px)`}}>Comment</div>
          <Chip at={b.city} color={ROLE3.earn}>your city</Chip>
          <div style={{fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE.title, color: C.muted, opacity: plusP}}>+</div>
          <Chip at={b.rent} color={ROLE3.need}>your rent</Chip>
        </div>
        <Presence9 at={b.work} calm dy={18} style={{fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: TYPE.stat, letterSpacing: TRACK3.support, color: C.text, whiteSpace: 'nowrap'}}>
          and I{'\u2019'}ll work out your <span style={{color: freeOn ? ROLE3.gap : C.text}}>rent freedom day</span>
        </Presence9>
      </div>

      <GlassCard at={b.dollar} calm dy={18} scaleFrom={0.98} level={2} radius="lg" padding="30px 40px 34px" style={{position: 'absolute', left: SAFE.left, top: 620, width: 840}}>
        <div style={{fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: TYPE3.label, letterSpacing: TRACK3.caps, color: C.muted, textTransform: 'uppercase'}}>Before rent</div>
        <div style={{fontFamily: FONT3.num, fontWeight: WEIGHT3.hero, fontSize: TYPE.stat, letterSpacing: TRACK3.support, lineHeight: 1.2, color: C.text, marginTop: 10}}>
          How far your dollar goes in each city
        </div>
      </GlassCard>

      <Presence9 at={b.full} dur={MOTION.enterFrames + 6} calm dy={0} style={{position: 'absolute', left: SAFE.right - THUMB_W, top: 536, width: THUMB_W}}>
        <ThumbSlide at={b.full} ping={ping} />
        <div style={{marginTop: 18, fontFamily: FONT3.num, fontWeight: WEIGHT3.support, fontSize: TYPE.name, letterSpacing: TRACK3.label, color: C.text, whiteSpace: 'nowrap'}}>The full ranking</div>
      </Presence9>
    </div>
  );
};

/** The last-video thumbnail on a glass frame: slides in 80 px on the calm spring (no overshoot); the "video" beat brightens its 3 px ring. */
const ThumbSlide: React.FC<{at: number; ping: number}> = ({at, ping}) => {
  const f = useDesignFrame();
  const slide = calmRamp(f, at, MOTION.enterFrames + 6);
  return (
    <div style={{transform: `translateX(${(1 - slide) * 80}px)`}}>
      <div style={{position: 'relative', width: THUMB_W, height: THUMB_H, overflow: 'hidden', boxSizing: 'border-box', ...glassCardStyle}}>
        <Img src={staticFile('thumbnail-video2.jpg')} style={{width: THUMB_W, height: THUMB_H, objectFit: 'cover', display: 'block'}} />
        <div style={{position: 'absolute', left: 18, top: 18, ...PILL, fontFamily: FONT3.label, fontWeight: WEIGHT3.support, fontSize: TYPE3.label, lineHeight: 1, letterSpacing: TRACK3.caps, color: C.navy3, background: ROLE3.clear, padding: '10px 24px', textTransform: 'uppercase', whiteSpace: 'nowrap'}}>Last video</div>
        <div style={{position: 'absolute', inset: 0, borderRadius: 'inherit', boxShadow: `inset 0 0 0 3px ${ROLE3.clear}`, opacity: 0.55 + 0.45 * ping, pointerEvents: 'none'}} />
      </div>
    </div>
  );
};

export const EndCard: React.FC = () => (
  <Sequence from={localStartReal(ID)} durationInFrames={localEndReal(ID) - localStartReal(ID) + toReal(END_TAIL_FRAMES)}>
    <Shot3 frames={ENDCARD_FRAMES} enter="none" exit="none" punchAts={[b.freedom, b.full + 8]}>
      <Inner />
    </Shot3>
  </Sequence>
);
