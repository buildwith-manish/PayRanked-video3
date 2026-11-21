/**
 * Shared finale look for Part 8 (Miami, number one): a slow push-in and richer, slowly moving light.
 * All frames are DESIGN frames in the scene's timeline. Not rendered; the light strengths are estimates.
 */
import React from 'react';
import {interpolate} from 'remotion';
import {useDesignFrame} from '../../../clock';
import {ROLE3} from '../../system3';
import {DEEP_RED} from '../p7/Phoenix';

export const PUSH_TO = 1.05; // total push over a scene (the other countdown cities use Shot3 drift only)

/** Linear scale 1 -> PUSH_TO over `frames`. Wrap a Shot3 in it. */
export const SlowPush: React.FC<{frames: number; children: React.ReactNode}> = ({frames, children}) => {
  const f = useDesignFrame();
  const s = interpolate(f, [0, frames], [1, PUSH_TO], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <div style={{position: 'absolute', inset: 0, transform: `scale(${s})`, transformOrigin: '50% 50%'}}>{children}</div>;
};

/** Three soft lights (amber top-left, deep red low right, a cool one behind) that drift slowly; screen-blended, behind the content. */
export const FinaleLight: React.FC<{strength?: number}> = ({strength = 1}) => {
  const f = useDesignFrame();
  const t = f / 30;
  const a = (x: number) => Math.sin(t * x);
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'screen', opacity: strength}}>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 900px 700px at ${22 + 6 * a(0.21)}% ${24 + 5 * a(0.17)}%, ${ROLE3.need}30 0%, transparent 70%)`}} />
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 1000px 760px at ${78 + 6 * a(0.19)}% ${76 + 5 * a(0.23)}%, ${DEEP_RED}40 0%, transparent 70%)`}} />
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 700px 500px at ${50 + 10 * a(0.13)}% ${50 + 8 * a(0.11)}%, #7DD3FC18 0%, transparent 70%)`}} />
    </div>
  );
};
