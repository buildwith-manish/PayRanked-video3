import React from 'react';
import type {ReactNode} from 'react';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {iosEase} from '../motion4';
import {sec} from '../clock4';

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

export interface SlowPushProps {
  children: ReactNode;
  /** Current render frame (Video 4's 60fps clock). */
  frame: number;
  /** Render frame the push starts. Default 0. */
  startFrame?: number;
  /** Seconds the push takes to go from 1.00x to the target scale. Default: the whole scene (durationSeconds). */
  durationSeconds: number;
  /** Target scale at the end of the push. Default 1.04 (within the 1.00-1.04 range). */
  toScale?: number;
  /**
   * Scales how much *this* layer pushes relative to the base `toScale`, via
   * `effectiveToScale = 1 + (toScale - 1) * depthMultiplier`. Default 1.0 (unchanged).
   * To build 2.5D parallax, wrap 2-3 nested or sibling `SlowPush` layers around the same content at different
   * depths with different multipliers (e.g. 1.0 for the background, 1.3 for the mid layer, 1.6 for the
   * foreground) instead of pushing every layer by the same uniform scale — the layers that push further read as
   * closer to camera.
   */
  depthMultiplier?: number;
  /**
   * Wrap the push in CameraMotionBlur. Default false: a 1.00x->1.04x push over seconds moves well under a pixel per
   * frame, so the blur is invisible while costing roughly `samples`x the render time. Only turn on for a fast move.
   */
  motionBlur?: boolean;
  /** @remotion/motion-blur CameraMotionBlur props. Defaults match the brief: samples 8, shutterAngle 180. */
  samples?: number;
  shutterAngle?: number;
}

/**
 * A slow camera push-in (1.00x -> ~1.04x) on the iOS ease curve, as a scale transform on a wrapper div — this
 * simulates a dolly/zoom on 2D layers, the same technique used for Ken-Burns-style moves. Scale is a pure function
 * of (frame, startFrame, durationSeconds), so it is safe for Remotion's parallel renderer.
 *
 * When `motionBlur` is true, the push (and only the push — not any motion inside `children`) is wrapped in
 * @remotion/motion-blur's <CameraMotionBlur>, which simulates the blur a real camera move would pick up.
 */
export const SlowPush: React.FC<SlowPushProps> = ({
  children,
  frame,
  startFrame = 0,
  durationSeconds,
  toScale = 1.04,
  depthMultiplier = 1.0,
  motionBlur = false,
  samples = 8,
  shutterAngle = 180,
}) => {
  const elapsed = frame - startFrame;
  const t = elapsed <= 0 ? 0 : clamp01(elapsed / sec(durationSeconds));
  const p = iosEase(t);
  const effectiveToScale = 1 + (toScale - 1) * depthMultiplier;
  const scale = 1 + (effectiveToScale - 1) * p;

  const pushed = (
    <div
      style={{
        width: '100%',
        height: '100%',
        transform: `scale(${scale})`,
        transformOrigin: '50% 50%',
      }}
    >
      {children}
    </div>
  );

  if (!motionBlur) return pushed;

  return (
    <CameraMotionBlur samples={samples} shutterAngle={shutterAngle}>
      {pushed}
    </CameraMotionBlur>
  );
};
