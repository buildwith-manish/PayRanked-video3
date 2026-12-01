/**
 * Facebook end card of a Video 3 Short (3.5 s, FB3_FRAMES design frames). Facebook Reels have no "Related video" button and no tappable
 * link, so the card shows the long video the way it sits on Facebook: the thumbnail, the title, the link in blue, and "Link in the pinned
 * comment" (paste the link as the first comment and pin it). The last frames fade to the navy the Short starts on, so it loops.
 */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, F} from '../theme';
import {useDesignFrame} from '../clock';
import {glide, ramp, slam, tween} from '../motion';
import type {Cue} from '../audio/cues';
import {LONG_TITLE3, LONG_URL_TEXT3, THUMB_FILE3} from './video3Meta';

export const FB3_SECONDS = 3.5;
export const FB3_FRAMES = Math.round(FB3_SECONDS * 30); // 105 design frames
const T = {head: 0, panel: 4, thumb: 8, title: 20, link: 30, pin: 44, loop: 94, end: FB3_FRAMES} as const;

export const fbCardCues = (at: number): Cue[] => [
  {sfx: 'hit_med', at: at + 2, gain: 0.3, hero: true},
  {sfx: 'whoosh_s', at: at + T.panel, gain: 0.22, hero: true},
  {sfx: 'pop', at: at + T.link, gain: 0.28, hero: true},
  {sfx: 'shimmer', at: at + T.pin, gain: 0.2, hero: true},
];

const settle = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  const c1 = 1.4;
  return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const FB = {bg: '#18191a', text: '#e4e6eb', muted: '#b0b3b8', link: '#4599ff'};
const PANEL_W = 880;
const THUMB_W = PANEL_W - 80;
const THUMB_H = (THUMB_W * 9) / 16;

export const EndCardFb3: React.FC<{badge?: string}> = ({badge}) => {
  const f = useDesignFrame();
  const h = tween(f, T.head, 8, slam);
  const panelIn = tween(f, T.panel, 16, settle);
  const thumbIn = ramp(f, T.thumb, T.thumb + 10, glide);
  const titleIn = ramp(f, T.title, T.title + 8);
  const linkIn = tween(f, T.link, 12, settle);
  const pinIn = ramp(f, T.pin, T.pin + 8);
  const pulse = 0.5 + 0.5 * Math.sin((f - T.link) / 4);
  const drift = ramp(f, T.thumb, T.end);
  return (
    <AbsoluteFill style={{background: `linear-gradient(160deg, ${C.navy1} 0%, ${C.navy2} 55%, ${C.navy3} 100%)`}}>
      <div style={{position: 'absolute', left: 60, width: 960, top: 236, textAlign: 'center', opacity: ramp(f, 0, 2)}}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 150, lineHeight: 1.05, color: C.mint, transform: `scale(${1 + (1 - h) * 0.08})`, transformOrigin: '50% 60%'}}>Full video</div>
        <div style={{fontFamily: F.display, fontWeight: 600, fontSize: 84, lineHeight: 1.1, color: C.text, marginTop: 6, opacity: ramp(f, 4, 10)}}>on YouTube</div>
      </div>

      <div style={{position: 'absolute', left: (1080 - PANEL_W) / 2, top: 640, width: PANEL_W, height: 780, borderRadius: 40, background: FB.bg, border: '2px solid rgba(232,238,247,0.14)', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', opacity: ramp(f, T.panel, T.panel + 4), transform: `translateY(${(1 - panelIn) * 120}px) scale(${0.92 + 0.08 * panelIn})`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 40, top: 40, width: THUMB_W, height: THUMB_H, borderRadius: 18, overflow: 'hidden', background: '#111', opacity: thumbIn, transform: `scale(${0.96 + 0.04 * thumbIn})`}}>
          <Img src={staticFile(THUMB_FILE3)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.02 + 0.04 * drift})`}} />
          <div style={{position: 'absolute', left: '50%', top: '50%', width: 130, height: 130, marginLeft: -65, marginTop: -65, borderRadius: 65, background: 'rgba(0,0,0,0.55)', border: '4px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{width: 0, height: 0, marginLeft: 10, borderTop: '28px solid transparent', borderBottom: '28px solid transparent', borderLeft: '46px solid #fff'}} />
          </div>
          {badge ? <div style={{position: 'absolute', right: 16, bottom: 14, padding: '4px 12px', borderRadius: 8, background: 'rgba(0,0,0,0.8)', fontFamily: F.body, fontWeight: 700, fontSize: 28, color: '#fff'}}>{badge}</div> : null}
        </div>

        <div style={{position: 'absolute', left: 40, right: 40, top: 40 + THUMB_H + 28, fontFamily: F.body, fontWeight: 700, fontSize: 38, lineHeight: 1.2, color: FB.text, opacity: titleIn}}>{LONG_TITLE3}</div>

        <div style={{position: 'absolute', left: 40, top: 40 + THUMB_H + 28 + 120, padding: '10px 22px', borderRadius: 14, background: `rgba(69,153,255,${0.14 + 0.1 * pulse * linkIn})`, fontFamily: F.body, fontWeight: 600, fontSize: 44, color: FB.link, whiteSpace: 'nowrap', opacity: linkIn, transform: `translateY(${(1 - linkIn) * 24}px)`}}>{LONG_URL_TEXT3}</div>

        <div style={{position: 'absolute', left: 40, top: 40 + THUMB_H + 28 + 120 + 84, fontFamily: F.body, fontWeight: 600, fontSize: 34, color: FB.muted, opacity: pinIn}}>Link in the pinned comment</div>
      </div>
      <AbsoluteFill style={{background: C.navy3, opacity: ramp(f, T.loop, T.end - 1), pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
