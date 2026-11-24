/**
 * The open loop at the end of a Short: one or two big lines over the background, no voice, shown just before the end card. It asks the
 * question the long video answers. Lines are sized to fit the safe zone (x 60 to 940) and centred in it (y 220 to 1500).
 */
import React from 'react';
import {useDesignFrame} from '../../clock';
import {C} from '../../theme';
import {tween} from '../../motion';
import {MaskLine} from '../../components/MaskText';
import {FONT} from '../system';

const SAFE_W = 860; // a little inside x 60..940

export const OpenLoop: React.FC<{lines: string[]; frames: number}> = ({lines, frames}) => {
  const f = useDesignFrame();
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.min(112, Math.floor(SAFE_W / (longest * 0.56))); // Clash Display bold is about 0.56 em per character
  const out = tween(f, frames - 4, 4);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - out}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, background: 'radial-gradient(ellipse 70% 30% at 50% 50%, rgba(5,14,29,0.7) 0%, rgba(5,14,29,0) 100%)'}} />
      <div style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, marginTop: -60}}>
        {lines.map((l, i) => (
          <div key={i} style={{fontFamily: FONT.num, fontWeight: 700, fontSize: size, lineHeight: 1.1, color: i === lines.length - 1 ? C.mint : C.text, whiteSpace: 'nowrap', textShadow: '0 6px 26px rgba(2,6,14,0.6)', padding: '0 0.04em'}}>
            <MaskLine start={i * 4} dur={10}>{l}</MaskLine>
          </div>
        ))}
      </div>
    </div>
  );
};
