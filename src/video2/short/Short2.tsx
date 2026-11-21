/**
 * Short 2 of Video 2: native 1080x1920. The method (vertical redesign of Video 2's second shot, with the long video's voice-over,
 * music and sound cues) -> 4 s end card. 23.4 s + 4 s = 27.4 s.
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
import {methodBeats} from '../beats';
import {MethodVertical, SHORT2_COLD_FRAMES} from './MethodVertical';
import {ShortHook, hookCues} from './ShortHook';
import {ROLE} from '../system';
import {CtaVariant, SHORT_CTA_FRAMES, ShortEndCard} from './EndCard';

export const SHORT2_FRAMES = SHORT2_COLD_FRAMES + SHORT_CTA_FRAMES; // design frames

export const Short2: React.FC<{cta?: CtaVariant}> = ({cta = 'youtube'}) => {
  const from = methodBeats().g.from; // where the method starts in the long video (design frames)
  // the long video's sound cues that fall inside the cut, moved to the Short's own clock
  const cues = [...VIDEO2_CUES.filter((c) => c.at >= from && c.at < from + SHORT2_COLD_FRAMES).map((c) => ({...c, at: c.at - from})), ...hookCues()];
  const endFrom = from + SHORT2_COLD_FRAMES;
  return (
    <AbsoluteFill style={{backgroundColor: C.navy3}}>
      <Grade>
        <Sequence from={0} durationInFrames={toReal(SHORT2_COLD_FRAMES)} name="Short 2 method">
          <MasterAudio offset={from} />
          <SfxTrack cues={cues} offset={from} />
          <Background mood={0.02} grid={1} glowX={540} glowY={1100} brand={0} />
          <MethodVertical />
          {/* over the dial while it is still blank (it enters at 0.8 s and starts to sweep at about 2 s), so it leaves a little sooner */}
          <ShortHook top={330} hold={56} lines={[{text: 'A $50,000 salary', size: 52, color: C.text}, {text: 'isn\'t worth $50,000', size: 78, color: ROLE.rent, hot: true}]} />
        </Sequence>
        <Sequence from={toReal(SHORT2_COLD_FRAMES)} durationInFrames={toReal(SHORT_CTA_FRAMES)} name="Short 2 end card">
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
