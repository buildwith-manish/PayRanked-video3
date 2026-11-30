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
 * public/thumbnail-video2.jpg is referenced here via staticFile: the real last-video thumbnail ("US CITIES", the crossed-out
 * $50K, the red $43,8K of the buying-power ranking) was dropped in under the same file name (map-fix branch).
 * Not rendered: card sizes, thumbnail crop, chip widths and the watermark position are unchecked by eye.
 */
import React from 'react';
import {Easing, Img, interpolate, Sequence, staticFile} from 'remotion';
import {Cue, SfxName} from '../../../audio/cues';
import {toReal, useDesignFrame} from '../../../clock';
import {C, sec} from '../../../theme';
import {CHANNEL_HANDLE} from '../../../video2/short/EndCard';
import {cueFrame, localEnd, localEndReal, localStart, localStartReal} from '../../layout3';
import {Shot3} from '../../scene3';
import {CARD, FONT, MOTION, ROLE3, SAFE, TYPE, TYPE3} from '../../system3';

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

const ramp = (f: number, at: number, dur: number) =>
  interpolate(f, [at, at + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

const Chip: React.FC<{f: number; at: number; color: string; children: React.ReactNode}> = ({f, at, color, children}) => {
  const p = ramp(f, at, MOTION.enterFrames * 0.8);
  return (
    <div style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.title, color, padding: '8px 34px', borderRadius: 999, background: `${color}1F`, border: `3px solid ${color}`, opacity: p, transform: `translateY(${(1 - p) * 20}px) scale(${0.9 + 0.1 * p})`, whiteSpace: 'nowrap'}}>
      {children}
    </div>
  );
};

const THUMB_W = 700;
const THUMB_H = Math.round((THUMB_W * 9) / 16);

const Inner: React.FC = () => {
  const f = useDesignFrame();
  const breathe = 0.5 + 0.5 * Math.sin(f / 12);
  const rowP = ramp(f, 0, MOTION.enterFrames);
  const askP = ramp(f, b.comment, MOTION.enterFrames);
  const workP = ramp(f, b.work, MOTION.enterFrames);
  const freeOn = ramp(f, b.freedom, 8) > 0.5;
  const dolP = ramp(f, b.dollar, MOTION.enterFrames);
  const cardP = ramp(f, b.full, MOTION.enterFrames + 6);
  const ping = Math.max(0, 1 - Math.abs(f - b.video - 4) / 14);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top + 14, display: 'flex', alignItems: 'center', gap: 22, opacity: rowP, transform: `translateY(${(1 - rowP) * -12}px)`}}>
        <Img src={staticFile('profile.png')} style={{width: 96, height: 96, borderRadius: 48, objectFit: 'cover', flex: 'none'}} />
        <div style={{fontFamily: FONT.text, fontWeight: 800, fontSize: TYPE.name, color: C.text}}>{CHANNEL_HANDLE}</div>
      </div>

      <div style={{position: 'absolute', left: SAFE.left, right: 1920 - SAFE.right, top: 190, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 28}}>
          <div style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.title, color: C.text, opacity: askP, transform: `translateY(${(1 - askP) * 18}px)`}}>Comment</div>
          <Chip f={f} at={b.city} color={ROLE3.earn}>your city</Chip>
          <div style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.title, color: C.muted, opacity: ramp(f, b.rent - 6, 8)}}>+</div>
          <Chip f={f} at={b.rent} color={ROLE3.need}>your rent</Chip>
        </div>
        <div style={{fontFamily: FONT.text, fontWeight: 800, fontSize: TYPE.stat, color: C.text, opacity: workP, transform: `translateY(${(1 - workP) * 18}px)`, whiteSpace: 'nowrap'}}>
          and I{'\u2019'}ll work out your <span style={{color: freeOn ? ROLE3.gap : C.text}}>rent freedom day</span>
        </div>
      </div>

      <div style={{position: 'absolute', left: SAFE.left, top: 640, width: 840, opacity: dolP, transform: `translateY(${(1 - dolP) * 18}px)`}}>
        <div style={{fontFamily: FONT.text, fontWeight: 800, fontSize: TYPE3.label, letterSpacing: '0.18em', color: C.muted, textTransform: 'uppercase'}}>Before rent</div>
        <div style={{fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.title, lineHeight: 1.12, color: C.text, marginTop: 12}}>
          How far your dollar goes in each city
        </div>
      </div>

      <div style={{position: 'absolute', left: SAFE.right - THUMB_W, top: 536, width: THUMB_W, opacity: cardP, transform: `translateX(${(1 - cardP) * 80}px)`}}>
        <div style={{borderRadius: CARD.radius, overflow: 'hidden', border: `3px solid ${ROLE3.clear}`, boxShadow: `${CARD.shadow}, 0 0 ${16 + 22 * breathe + 30 * ping}px ${ROLE3.clear}55`, background: CARD.fill, position: 'relative', width: THUMB_W, height: THUMB_H, transform: `scale(${1 + 0.03 * ping})`}}>
          <Img src={staticFile('thumbnail-video2.jpg')} style={{width: THUMB_W, height: THUMB_H, objectFit: 'cover', display: 'block'}} />
          <div style={{position: 'absolute', left: 18, top: 18, fontFamily: FONT.text, fontWeight: 800, fontSize: TYPE3.label, lineHeight: 1, letterSpacing: '0.16em', color: C.navy3, background: ROLE3.clear, borderRadius: 999, padding: '8px 22px', textTransform: 'uppercase', whiteSpace: 'nowrap'}}>Last video</div>
        </div>
        <div style={{marginTop: 18, fontFamily: FONT.num, fontWeight: 800, fontSize: TYPE.name, color: C.text, whiteSpace: 'nowrap'}}>The full ranking</div>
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
