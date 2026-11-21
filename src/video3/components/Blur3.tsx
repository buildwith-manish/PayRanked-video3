/**
 * Motion blur for fast moves only (one switch: MOTION_BLUR in system3.ts). Wraps @remotion/motion-blur's CameraMotionBlur and renders it only while
 * `active` (a short window); the rest of the time it renders its children as they are, so nothing is multiplied outside a fast move.
 * IMPORTANT: CameraMotionBlur blurs by rendering the subtree at slightly earlier times, so the motion to blur (the transform, scale, shake) must be
 * computed INSIDE the children with their own useDesignFrame; a transform computed by the caller and passed down is not blurred.
 * CameraMotionBlur fills its nearest positioned parent (AbsoluteFill): put it in a box with an explicit size and position the children absolutely.
 */
import React from 'react';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {useDesignFrame} from '../../clock';
import {MOTION_BLUR} from '../system3';

export const BlurWhile: React.FC<{active: boolean; children: React.ReactNode}> = ({active, children}) =>
  MOTION_BLUR.enabled && active ? (
    <CameraMotionBlur samples={MOTION_BLUR.samples} shutterAngle={MOTION_BLUR.shutterAngle}>{children}</CameraMotionBlur>
  ) : (
    <>{children}</>
  );

/** Blur while the design frame is in [at, at + dur] (the caller's timeline). */
export const Blur3: React.FC<{at: number; dur: number; children: React.ReactNode}> = ({at, dur, children}) => {
  const f = useDesignFrame();
  return <BlurWhile active={f >= at && f <= at + dur}>{children}</BlurWhile>;
};
