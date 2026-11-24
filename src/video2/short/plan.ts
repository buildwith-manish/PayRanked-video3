/**
 * What each of the five Shorts plays, read from plan.json (the same file scripts/shorts-secret-check.mjs checks), turned into frames.
 * Scene lengths are in design frames (30 fps) on the long video's timeline: a Short ends at the END of its last clip, or, where the clip
 * carries `cutSeconds`, that many seconds into the clip's audio file (a cut in the pause after a word).
 */
import plan from './plan.json';
import {SHOTS, d} from '../layout';
import voManifestRaw from '../../audio/voiceover-manifest.json';
import {DESIGN_FPS} from '../../clock';

type Clip = {id: string; cutSeconds?: number};
export type ShortPlan = {n: number; what: string; rank?: number; clips: Clip[]; loop: {text: string; lines: string[]; seconds: number}};
export const SHORTS = plan.shorts as unknown as ShortPlan[];

export const planFor = (n: number): ShortPlan => SHORTS.find((s) => s.n === n)!;
export const planForRank = (rank: number): ShortPlan => SHORTS.find((s) => s.rank === rank)!;

/** Design frame (long video timeline) where the Short's scene stops. */
export const sceneEndFrame = (s: ShortPlan): number => {
  const last = s.clips[s.clips.length - 1];
  if (last.cutSeconds !== undefined) {
    const clip = (voManifestRaw as {id: string; startFrame: number}[]).find((c) => c.id === last.id)!;
    return Math.round(clip.startFrame + last.cutSeconds * DESIGN_FPS);
  }
  const shot = SHOTS.find((x) => x.id === last.id)!;
  return d(shot.start + shot.seconds);
};

/** Design frame where the Short's first clip's shot starts (the scene's frame 0). */
export const sceneStartFrame = (s: ShortPlan): number => d(SHOTS.find((x) => x.id === s.clips[0].id)!.start);

export const sceneFrames = (s: ShortPlan): number => sceneEndFrame(s) - sceneStartFrame(s);

/** The open-loop text for a Short, in the form ShortShell takes. */
export const loopOf = (s: ShortPlan) => ({lines: s.loop.lines, frames: Math.round(s.loop.seconds * DESIGN_FPS)});
