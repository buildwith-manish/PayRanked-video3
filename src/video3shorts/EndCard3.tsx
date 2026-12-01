/**
 * End card of a Video 3 Short: the last 2.5 s (END3_FRAMES design frames). Same idea as the existing YouTube end card in
 * src/video2/short/EndCard.tsx (headline, a black panel like the bottom of a Short with the channel row and the dark "Related
 * video" pill, a touch point taps the pill, the pill stretches into the video), shortened so the tap and the open fit in 2.5 s,
 * and with the chapter text of the long video: "Full video, from <stamp>". The poster that opens is drawn here (no Video 3
 * thumbnail exists in public/ yet); pass `poster` to replace it. The last frames fade to the navy the Short starts on.
 */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, F, tabular} from '../theme';
import {END3_FRAMES} from './endCardTiming';
import {useDesignFrame} from '../clock';
import {glide, ramp, slam, tween} from '../motion';
import type {Cue} from '../audio/cues';

export {END3_SECONDS, END3_FRAMES} from './endCardTiming';
export const CHANNEL_HANDLE3 = '@PayRanked';

/** local frames of the card (design, 30 fps) */
export const E3 = {head: 0, panel: 3, ui: 8, pill: 9, finger: 16, tap: 38, open: 41, openEnd: 57, loop: 66, end: END3_FRAMES} as const;

/** sound of the card, frames local to the card; add the card's start frame */
export const endCardCues = (at: number): Cue[] => [
  {sfx: 'hit_med', at: at + 2, gain: 0.3, hero: true},
  {sfx: 'whoosh_s', at: at + E3.panel, gain: 0.22, hero: true},
  {sfx: 'pop', at: at + E3.pill + 2, gain: 0.28, hero: true},
  {sfx: 'tap_0', at: at + E3.tap, gain: 0.4, hero: true},
  {sfx: 'click', at: at + E3.tap, gain: 0.25, hero: true},
  {sfx: 'whoosh_m', at: at + E3.open, gain: 0.3, hero: true},
  {sfx: 'shimmer', at: at + E3.openEnd + 2, gain: 0.22, hero: true},
];

const settle = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  const c1 = 1.4;
  return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

const PANEL_W = 880;
const PANEL_H0 = 330;
const PANEL_H1 = 560;
const PANEL_H1_TITLE = 640; // taller when the long video's title is shown under the opened thumbnail
const PANEL_TOP = 640;

export const EndCard3: React.FC<{
  /** the chapter's start in the long video, e.g. '0:00' */
  stamp: string;
  /** what the card says after "Full video, " e.g. 'from 0:00' */
  from?: string;
  poster?: React.ReactNode;
  /** several chapter lines under "Full video" (e.g. ['0:38 for the rule', '7:05 for Miami']); replaces `from` in the headline block */
  lines?: readonly string[];
  /** text of the Related-video pill after "Full video, " (default: `from`) */
  pillText?: string;
  /** duration badge on the opened poster (default: `from`) */
  badge?: string;
  /** the long video's title, shown under the thumbnail once it has opened (the panel gets taller) */
  title?: string;
}> = ({stamp, from = `from ${stamp}`, poster, lines, pillText, badge, title}) => {
  const f = useDesignFrame();
  const panelIn = tween(f, E3.panel, 14, settle);
  const uiIn = ramp(f, E3.ui, E3.ui + 6);
  const pillIn = tween(f, E3.pill, 12, settle);
  const finger = ramp(f, E3.finger, E3.tap, glide);
  const tapP = ramp(f, E3.tap, E3.tap + 6);
  const tapS = Math.sin(Math.PI * tapP);
  const open = ramp(f, E3.open, E3.openEnd, glide);
  const uiOut = 1 - ramp(f, E3.open - 2, E3.open + 6);
  const land = f - E3.openEnd;
  const bounce = land >= 0 ? 0.03 * Math.exp(-land / 5) * Math.sin(land * 1.15) : 0;
  const press = f < E3.open ? 1 - 0.06 * tapS : 1;
  const panelH = PANEL_H0 + ((title ? PANEL_H1_TITLE : PANEL_H1) - PANEL_H0) * open;
  const PILL_W = PANEL_W - 80;
  const PILL_TOP = PANEL_H0 - 40 - 84;
  const THUMB_H = (PILL_W * 9) / 16;
  const cam = 1 + 0.06 * ramp(f, 28, E3.tap, glide) - 0.06 * ramp(f, E3.open, E3.openEnd, glide); // kept small: panel stays inside x 60..1020
  const wake = ramp(f, E3.pill + 4, E3.pill + 14) * (1 - ramp(f, E3.tap, E3.tap + 4)) * (0.5 + 0.5 * Math.sin(f / 4));
  const h = tween(f, E3.head, 8, slam);
  return (
    <AbsoluteFill style={{background: `linear-gradient(160deg, ${C.navy1} 0%, ${C.navy2} 55%, ${C.navy3} 100%)`}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${cam})`, transformOrigin: `540px ${PANEL_TOP + PILL_TOP + 42}px`}}>
        {/* the chapter text: "Full video, from 0:00" */}
        <div style={{position: 'absolute', left: 60, width: 960, top: 236, textAlign: 'center', opacity: ramp(f, 0, 2)}}>
          <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 150, lineHeight: 1.05, color: C.mint, transform: `scale(${1 + (1 - h) * 0.08})`, transformOrigin: '50% 60%'}}>Full video</div>
          {(lines ?? [from]).map((ln, i) => (
            <div key={i} style={{fontFamily: F.display, fontWeight: 600, fontSize: 84, lineHeight: 1.1, color: C.text, marginTop: i === 0 ? 6 : 0, opacity: ramp(f, 4 + 3 * i, 10 + 3 * i), ...tabular}}>{ln}</div>
          ))}
        </div>

        {/* black panel, like the bottom of a Short */}
        <div style={{position: 'absolute', left: (1080 - PANEL_W) / 2, top: PANEL_TOP, width: PANEL_W, height: panelH, borderRadius: 40, background: '#000', border: '2px solid rgba(232,238,247,0.14)', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', opacity: ramp(f, E3.panel, E3.panel + 4), transform: `translateY(${(1 - panelIn) * 120}px) scale(${0.92 + 0.08 * panelIn})`, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 40, right: 40, top: 40, display: 'flex', alignItems: 'center', gap: 22, opacity: uiIn * uiOut}}>
            <Img src={staticFile('profile.png')} style={{width: 96, height: 96, borderRadius: 48, objectFit: 'cover', flex: 'none'}} />
            <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 44, color: '#fff'}}>{CHANNEL_HANDLE3}</div>
            <div style={{padding: '16px 34px', borderRadius: 999, background: '#fff', fontFamily: F.body, fontWeight: 700, fontSize: 36, color: '#000'}}>Subscribe</div>
          </div>

          {/* ONE element: the Related video pill that stretches into the video on the tap */}
          <div style={{position: 'absolute', left: 40, top: PILL_TOP + (55 - PILL_TOP) * open, width: PILL_W, height: 84 + (THUMB_H - 84) * open, borderRadius: 42 - 24 * open, background: tapS > 0.05 && f < E3.open ? '#505050' : '#2a2a2a', overflow: 'hidden', opacity: pillIn, boxShadow: `0 0 ${8 + 18 * wake}px rgba(255,255,255,${0.12 + 0.2 * wake})`, transform: `translateY(${(1 - pillIn) * 36}px) scale(${press + bounce})`, transformOrigin: '50% 50%'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 84, display: 'flex', alignItems: 'center', gap: 22, padding: '0 30px', opacity: 1 - ramp(open, 0, 0.3)}}>
              <div style={{width: 0, height: 0, flex: 'none', borderTop: '16px solid transparent', borderBottom: '16px solid transparent', borderLeft: '28px solid #fff'}} />
              <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 36, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>Full video, {pillText ?? from}</div>
            </div>
            <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: THUMB_H, opacity: ramp(open, 0.12, 0.6)}}>
              {poster ?? (
                <div style={{position: 'absolute', inset: 0, background: `linear-gradient(160deg, ${C.navy1} 0%, ${C.navy3} 100%)`}}>
                  <div style={{position: 'absolute', left: 36, top: 36, fontFamily: F.display, fontWeight: 700, fontSize: 56, color: C.text}}>PayRanked</div>
                </div>
              )}
              <div style={{position: 'absolute', left: 36, bottom: 32, width: 96, height: 96, borderRadius: 48, background: 'rgba(0,0,0,0.55)', border: '4px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <div style={{width: 0, height: 0, marginLeft: 8, borderTop: '22px solid transparent', borderBottom: '22px solid transparent', borderLeft: '36px solid #fff'}} />
              </div>
              <div style={{position: 'absolute', right: 20, bottom: 32, padding: '6px 18px', borderRadius: 10, background: 'rgba(0,0,0,0.8)', fontFamily: F.body, fontWeight: 700, fontSize: 40, color: '#fff', ...tabular, opacity: ramp(f, E3.openEnd - 4, E3.openEnd + 2)}}>{badge ?? from}</div>
            </div>
          </div>

          {title ? (
            <div style={{position: 'absolute', left: 40, right: 40, top: 55 + THUMB_H + 26, fontFamily: F.body, fontWeight: 700, fontSize: 38, lineHeight: 1.2, color: '#fff', opacity: ramp(f, E3.openEnd - 2, E3.openEnd + 6)}}>{title}</div>
          ) : null}

          {[0, 4].map((d) => {
            const r = ramp(f, E3.tap + d, E3.tap + d + 12);
            return <div key={d} style={{position: 'absolute', left: 40 - r * 30, top: PILL_TOP - r * 30, width: PILL_W + r * 60, height: 84 + r * 60, borderRadius: 999, border: `4px solid ${C.mint}`, opacity: r > 0 && r < 1 ? 0.8 * (1 - r) : 0}} />;
          })}
          <div style={{position: 'absolute', left: PANEL_W * 0.5 + (1 - finger) * 260, top: PILL_TOP + 42 + (1 - finger) * 210, width: 68, height: 68, marginLeft: -34, marginTop: -34, borderRadius: 34, background: 'rgba(255,255,255,0.5)', border: '4px solid rgba(255,255,255,0.92)', boxShadow: `0 ${16 - 10 * tapS}px ${30 - 18 * tapS}px rgba(0,0,0,${0.5 + 0.2 * tapS})`, opacity: ramp(f, E3.finger, E3.finger + 4) * (1 - ramp(f, E3.tap + 8, E3.tap + 12)), transform: `scale(${1 - 0.28 * tapS})`}} />
        </div>
      </div>
      {/* loop: the last frames fade to the navy the Short starts on */}
      <AbsoluteFill style={{background: C.navy3, opacity: ramp(f, E3.loop, E3.end - 1), pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
