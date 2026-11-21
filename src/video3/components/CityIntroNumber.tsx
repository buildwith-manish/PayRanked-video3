/**
 * The ONE number of a city scene's first beat (replaces the empty bar): hero size, tabular, counts up from `at` over
 * MOTION3.countFrames (EASE3.count), then fades and shrinks out over MOTION3.exitFrames starting at `outAt` (the map zoom start,
 * cueFrame of the spoken city name), so it is gone well before the zoom (MAP_ZOOM_DUR) finishes.
 * Sits centred in the hero slot (inside HERO_ZONE3: clear of the rail strip, the header and the footer strip). Figures come from the caller (data.ts).
 */
import React from 'react';
import {useDesignFrame} from '../../clock';
import {tween} from '../../motion';
import {EASE3, FONT3, MOTION3, NUM3, ROLE3, TYPE3, usd} from '../system3';

export const CityIntroNumber: React.FC<{value: number; label: string; at: number; outAt: number; color?: string}> = ({value, label, at, outAt, color = ROLE3.need}) => {
  const f = useDesignFrame();
  const inP = tween(f, at, MOTION3.enterFrames, EASE3.enter);
  const count = tween(f, at, MOTION3.countFrames, EASE3.count);
  const out = tween(f, outAt, MOTION3.exitFrames, EASE3.exit);
  const opacity = inP * (1 - out);
  if (opacity <= 0.001) return null;
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, opacity, transform: `scale(${(0.9 + 0.1 * inP) * (1 - 0.18 * out)})`, transformOrigin: '50% 50%', pointerEvents: 'none'}}>
      <div style={{fontFamily: FONT3.num, fontWeight: 800, fontSize: TYPE3.heroMax, lineHeight: 1, color, whiteSpace: 'nowrap', textShadow: `0 0 50px ${color}55`, ...NUM3}}>{usd(value * count)}</div>
      <div style={{fontFamily: FONT3.label, fontWeight: 700, fontSize: TYPE3.label, letterSpacing: 3, color: ROLE3.ghost, textTransform: 'uppercase'}}>{label}</div>
    </div>
  );
};
