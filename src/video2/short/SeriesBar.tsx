/**
 * Says what the video is, from the first frame. A city Short starts on "#8" or "#5" with nobody having seen #10, so without this a
 * new viewer has no idea what they are looking at. The bar states the topic ("10 US cities ranked by what $50,000 buys") and shows
 * the whole countdown as ten pips: the cities already shown are filled, this one is bright, and the ones still to come are outlines,
 * so the viewer sees there is more (and a #1 to wait for). It stays until the scene's own block settles up into this space.
 */
import React from 'react';
import {useDesignFrame} from '../../clock';
import {C} from '../../theme';
import {glide, snap, tween} from '../../motion';
import {MaskLine} from '../../components/MaskText';
import {MOTION, ROLE} from '../system';
import {Meta} from '../parts';

export const SERIES_BAR_TOP = 150; // the Shorts safe area starts at y 150
export const SERIES_BAR_HEIGHT = 74;

export const SeriesBar: React.FC<{rank: number; until: number}> = ({rank, until}) => {
  const f = useDesignFrame();
  const out = tween(f, until, MOTION.recedeFrames, glide);
  if (out >= 1) return null;
  return (
    <div style={{position: 'absolute', left: 60, top: SERIES_BAR_TOP, width: 960, opacity: 1 - out, transform: `translateY(${-out * 18}px)`, pointerEvents: 'none'}}>
      <Meta size={28} color={C.text} style={{opacity: 0.92, whiteSpace: 'nowrap', textShadow: '0 2px 10px rgba(3,8,18,0.8)'}}>
        <MaskLine start={0} dur={10}>10 US cities ranked by what $50,000 buys</MaskLine>
      </Meta>
      <div style={{display: 'flex', gap: 13, marginTop: 16, alignItems: 'center'}}>
        {Array.from({length: 10}, (_, i) => {
          const r = 10 - i; // the countdown runs 10 -> 1 from left to right
          const pop = tween(f, 4 + i * 2, 10, snap);
          const now = r === rank, done = r > rank;
          const glow = now ? 0.55 + 0.45 * Math.sin(f / 7) : 0;
          return (
            <div
              key={r}
              style={{
                width: 84, height: now ? 12 : 8, borderRadius: 6, boxSizing: 'border-box', transform: `scaleX(${pop})`, transformOrigin: '0% 50%',
                background: now || done ? ROLE.buying : 'transparent', opacity: done ? 0.45 : 1,
                border: !now && !done ? `2px solid ${C.muted}99` : 'none',
                boxShadow: now ? `0 0 ${12 + 12 * glow}px ${ROLE.buying}` : 'none',
              }}
            />
          );
        })}
      </div>
    </div>
  );
};
