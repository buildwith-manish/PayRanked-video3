/** The end card of a Video 3 Short for one platform: YouTube (thumbnail + title in the Related-video card, 2.5 s) or Facebook (thumbnail, title, link, pinned-comment note, 3.5 s). */
import React from 'react';
import {Img, staticFile} from 'remotion';
import {END3_FRAMES, EndCard3, endCardCues} from './EndCard3';
import {EndCardFb3, FB3_FRAMES, fbCardCues} from './EndCardFb3';
import {LONG_TITLE3, THUMB_FILE3} from './video3Meta';
import type {Cue} from '../audio/cues';

export type Cta3 = 'youtube' | 'facebook';
export const endFrames = (cta: Cta3): number => (cta === 'facebook' ? FB3_FRAMES : END3_FRAMES);
export const endCues = (cta: Cta3, at: number): Cue[] => (cta === 'facebook' ? fbCardCues(at) : endCardCues(at));
/** total design frames of a Short whose YouTube version has `base` frames */
export const totalFor = (base: number, cta: Cta3): number => base - END3_FRAMES + endFrames(cta);

export const EndCardFor: React.FC<{
  cta: Cta3;
  stamp: string;
  from?: string;
  lines?: readonly string[];
  pillText?: string;
  badge?: string;
}> = ({cta, stamp, from, lines, pillText, badge}) =>
  cta === 'facebook' ? (
    <EndCardFb3 badge={badge ?? from ?? stamp} />
  ) : (
    <EndCard3
      stamp={stamp}
      from={from}
      lines={lines}
      pillText={pillText}
      badge={badge}
      title={LONG_TITLE3}
      poster={<Img src={staticFile(THUMB_FILE3)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />}
    />
  );
