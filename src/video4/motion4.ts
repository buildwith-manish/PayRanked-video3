/**
 * Video 4 motion — now a thin adapter over the reusable kit (src/kit/motion).
 *
 * The maths lives in src/kit/motion/ios.ts and is seconds-based and fps-parametric. This file keeps video 4's
 * original frame-based signatures (frame / startFrame on the 60 fps clock) so nothing in src/video4 changes.
 * Everything is still a pure function of its arguments.
 */
import {
  SPRING as KIT_SPRING,
  iosSpring as kitIosSpring,
  iosEase as kitIosEase,
  enter as kitEnter,
  leave as kitLeave,
  idleDrift as kitIdleDrift,
  heartbeat as kitHeartbeat,
  microEvent as kitMicroEvent,
  travelBlur as kitTravelBlur,
  enterStyle as kitEnterStyle,
  type EnterState as KitEnterState,
} from '../kit/motion';
import {sec, FPS4} from './clock4';

export type EnterState = KitEnterState;

/** iOS critically-damped spring; t in seconds. See kit/motion/ios.ts. */
export const iosSpring = kitIosSpring;
/** Named spring response times (seconds). */
export const SPRING = KIT_SPRING;
/** iOS system ease curve. */
export const iosEase = kitIosEase;
/** Pixels per render frame -> directional-blur length (60 fps). */
export const travelBlur = (pxPerRenderFrame: number): number => kitTravelBlur(pxPerRenderFrame, FPS4);
/** EnterState -> style patch. */
export const enterStyle = kitEnterStyle;

/** Standard enter; frames on Video 4's 60 fps clock. */
export const enter = (frame: number, startFrame: number, response: number = SPRING.SMOOTH): EnterState =>
  kitEnter(frame / FPS4, startFrame / FPS4, response, FPS4);

/** Standard leave; frames on Video 4's 60 fps clock. */
export const leave = (frame: number, exitFrame: number, response: number = SPRING.SMOOTH): EnterState =>
  kitLeave(frame / FPS4, exitFrame / FPS4, response, FPS4);

/** Ambient drift in [-1, 1]; frame-based. */
export const idleDrift = (frame: number, periodSeconds: number = 24): number => kitIdleDrift(frame / FPS4, periodSeconds);

/** Breathing scale; frame-based. */
export const heartbeat = (frame: number, periodSeconds: number = 2, amplitude: number = 0.015): number =>
  kitHeartbeat(frame / FPS4, periodSeconds, amplitude);

/** Periodic pulse; frame-based. Cadence/pulse are quantised to whole frames as before. */
export const microEvent = (frame: number, cadenceSeconds: number = 2.5, pulseSeconds: number = 0.3): number =>
  kitMicroEvent(frame / FPS4, sec(cadenceSeconds) / FPS4, sec(pulseSeconds) / FPS4);

/** Frame offset for the index-th staggered item (default 5 frames). */
export const stagger = (index: number, gapFrames: number = 5): number => index * gapFrames;

/** Same as `stagger` but the gap is in seconds, result in frames. */
export const staggerSec = (index: number, gapSeconds: number = 0.15): number => index * sec(gapSeconds);

