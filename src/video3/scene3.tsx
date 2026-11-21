/**
 * Video 3 scene transition: no new transition. Every city scene is a video 2 SceneCamera (whip in, slow push, whip out, optional
 * punch-ins and flash) with two defaults for this video: `drift` held a little steadier because the numbers carry the scene, and
 * `punchAts` (design frames in the scene) usable for the gap landing. Wrap a CityFrame (or any scene) in <Shot3>.
 *
 *   <Shot3 frames={localEnd(id) - localStart(id)} punchAts={[cueFrame(id, 'short')]}>...</Shot3>
 *
 * `frames` is the scene length in design frames; the whip-out starts HOLD frames before it ends (camera.tsx). Put the Shot3
 * inside a Sequence so its local frame 0 is the scene start.
 */
import React from 'react';
import {SceneCamera, type SceneCameraProps} from '../video2/camera';
import {PUSH3} from './system3';

export const SHOT3_DRIFT = PUSH3.drift; // 0.56 (was 0.7, gentler camera)

export const Shot3: React.FC<SceneCameraProps> = ({drift = SHOT3_DRIFT, ...rest}) => <SceneCamera drift={drift} {...rest} />;
