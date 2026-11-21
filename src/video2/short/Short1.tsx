/**
 * Short 1 of Video 2: a native 1080x1920 composition (nothing here is the landscape video cropped or zoomed).
 *   cold open (vertical redesign of Video 2's first shot, with the long video's voice-over, music and sound cues)  ->  4 s end card.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {Background} from '../../components/Background';
import {Grade} from '../../components/Grade';
import {C} from '../../theme';
import {K, toReal} from '../../clock';
import {MasterAudio, SfxTrack} from '../../audio/Sfx';
import {musicGain} from '../../audio/duck';
import {VIDEO2_CUES} from '../sfx2';
import {coldBeats} from '../beats';
import {ColdOpenVertical} from './ColdOpenVertical';
import {ShortHook, hookCues} from './ShortHook';
import {ROLE} from '../system';
import {byRank} from '../layout';
import {Captions} from './Captions';
import {CtaVariant, SHORT_CTA_FRAMES, ShortEndCard} from './EndCard';

const cold = () => coldBeats().g; // the first group of the long video: from 0, 862 design frames (28.7 s)
export const SHORT1_COLD_FRAMES = cold().frames;
export const SHORT1_FRAMES = SHORT1_COLD_FRAMES + SHORT_CTA_FRAMES; // design frames

export const Short1: React.FC<{cta?: CtaVariant}> = ({cta = 'youtube'}) => {
  const g = cold();
  // the sound cues of the long video that fall inside this scene, moved to the Short's own clock
  const cues = [...VIDEO2_CUES.filter((c) => c.at >= g.from && c.at < g.from + g.frames).map((c) => ({...c, at: c.at - g.from})), ...hookCues()];
  const gap = byRank(1).buyingPower50k - byRank(10).buyingPower50k;
  const endFrom = g.from + g.frames; // where the long video's music is when the end card starts
  return (
    <AbsoluteFill style={{backgroundColor: C.navy3}}>
      <Grade>
        <Sequence from={0} durationInFrames={toReal(g.frames)} name="Short 1 cold open">
          <MasterAudio offset={g.from} />
          <SfxTrack cues={cues} offset={g.from} />
          <Background mood={0} grid={0.35} glowX={540} glowY={900} brand={0} />
          <ColdOpenVertical />
          {/* above the two cards (they start at y 310): the claim, then the gap counting up */}
          <Captions shots={g.shots} from={g.from} y={1490} />
          <ShortHook top={158} lines={[{text: 'Same $50,000 salary. Two cities.', size: 34, color: C.muted, caps: true}, {text: '{n} apart', size: 100, color: ROLE.loss, count: {from: 0, to: gap}, hot: true}]} />
        </Sequence>
        <Sequence from={toReal(g.frames)} durationInFrames={toReal(SHORT_CTA_FRAMES)} name="Short 1 end card">
          {/* the music carries on under the card and fades out over its last second */}
          <Audio
            src={staticFile('music.mp3')}
            startFrom={toReal(endFrom)}
            volume={(f) => musicGain(endFrom + f / K) * Math.min(1, (toReal(SHORT_CTA_FRAMES) - f) / toReal(30))}
          />
          <Background mood={1} grid={0.3} glowX={540} glowY={760} brand={0} />
          <ShortEndCard variant={cta} />
        </Sequence>
      </Grade>
    </AbsoluteFill>
  );
};
