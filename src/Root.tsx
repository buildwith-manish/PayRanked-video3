// Load self-hosted Fontshare fonts (Clash Display, Satoshi) + Google Fonts
// (Plus Jakarta Sans, JetBrains Mono) before any composition renders.
// @font-face declarations live in src/fontshare/fonts.css; this import triggers
// them and the @remotion/google-fonts loaders in a single side-effect call.
import './fontshare/load-fonts';

import React from 'react';
import {Composition} from 'remotion';
import {Grade} from './components/Grade';
import {Video2} from './video2/Video2';
import {Video2Audio} from './video2/Video2Audio';
import {StyleFrame} from './video2/StyleFrame';
import {FPS, H, W} from './theme';
import {toReal} from './clock';
import {VIDEO2_FRAMES} from './timeline2';
import {Short1, SHORT1_FRAMES} from './video2/short/Short1';
import {Short2, SHORT2_FRAMES} from './video2/short/Short2';
import {CityShort, cityShortFrames} from './video2/short/CityShort';
import {SHORT_W, SHORT_H} from './video2/short/ColdOpenVertical';
import {AudioOnlyContext} from './video2/short/ShortShell';
import type {CtaVariant} from './video2/short/EndCard';
import {ComponentSheet3, COMPONENT_SHEET3_FRAMES} from './video3/ComponentSheet';
import {StreetMapTest, STREETMAP_TEST_FRAMES} from './video3/map/StreetMapTest';
import {Part1, PART1_FRAMES} from './video3/parts/Part1';
import {Part2, PART2_FRAMES} from './video3/parts/Part2';
import {Part3, PART3_FRAMES} from './video3/parts/Part3';
import {Part4, PART4_FRAMES} from './video3/parts/Part4';
import {Part5, PART5_FRAMES} from './video3/parts/Part5';
import {Part6, PART6_FRAMES} from './video3/parts/Part6';
import {Part7, PART7_FRAMES} from './video3/parts/Part7';
import {Part8, PART8_FRAMES} from './video3/parts/Part8';
import {Part9, PART9_FRAMES} from './video3/parts/Part9';
import {Full3, V3_FULL_FRAMES} from './video3/Full3';
import {Video3Audio} from './video3/Video3Audio';

/** The three city Shorts: Short number -> countdown rank (New York #8, Phoenix #5, Atlanta #2). */
const SHORT_CITIES = [
  {n: 3, rank: 8},
  {n: 4, rank: 5},
  {n: 5, rank: 2},
];

/** A Short with only its sound (no visuals): the "Short*-Audio*" compositions, rendered by the CI split render (render-shorts-v2-fast.yml). */
const AudioOnlyShort: React.FC<{which: 'short1' | 'short2' | 'city'; rank?: number; cta: CtaVariant}> = ({which, rank = 0, cta}) => (
  <AudioOnlyContext.Provider value>
    {which === 'short1' ? <Short1 cta={cta} /> : which === 'short2' ? <Short2 cta={cta} /> : <CityShort rank={rank} cta={cta} />}
  </AudioOnlyContext.Provider>
);

/** Every composition goes through the same filmic grade (bloom, S-curve, split tone, lens dust). */
const GradedVideo2: React.FC = () => (
  <Grade>
    <Video2 />
  </Grade>
);

/** Soundtrack of V3-Full with no visuals: what the video 3 CI workflow (render-video3.yml) renders once to a wav. Same Video3Audio that Full3 mounts. */
const V3AudioOnly: React.FC = () => <Video3Audio end={V3_FULL_FRAMES} />;

export const Root: React.FC = () => (
  <>
    <Composition id="Video2" component={GradedVideo2} durationInFrames={toReal(VIDEO2_FRAMES)} width={W} height={H} fps={FPS} />
    {/* Soundtrack only (no visuals): what the CI audio job renders, see Video2Audio.tsx. Small frame size, it is never drawn. */}
    <Composition id="Video2Audio" component={Video2Audio} durationInFrames={toReal(VIDEO2_FRAMES)} width={320} height={180} fps={FPS} />
    {/* Short 1: native 1080x1920, three end-card variants (YouTube Related-video button, Facebook pinned comment, Instagram bio link) */}
    <Composition id="Short1-Vertical" component={Short1} durationInFrames={toReal(SHORT1_FRAMES)} width={SHORT_W} height={SHORT_H} fps={FPS} defaultProps={{cta: 'youtube' as CtaVariant}} />
    <Composition id="Short1-Vertical-Social" component={Short1} durationInFrames={toReal(SHORT1_FRAMES)} width={SHORT_W} height={SHORT_H} fps={FPS} defaultProps={{cta: 'social' as CtaVariant}} />
    <Composition id="Short1-Vertical-Instagram" component={Short1} durationInFrames={toReal(SHORT1_FRAMES)} width={SHORT_W} height={SHORT_H} fps={FPS} defaultProps={{cta: 'instagram' as CtaVariant}} />
    {/* Short 2: the method, native 1080x1920, same three end-card variants */}
    <Composition id="Short2-Vertical" component={Short2} durationInFrames={toReal(SHORT2_FRAMES)} width={SHORT_W} height={SHORT_H} fps={FPS} defaultProps={{cta: 'youtube' as CtaVariant}} />
    <Composition id="Short2-Vertical-Social" component={Short2} durationInFrames={toReal(SHORT2_FRAMES)} width={SHORT_W} height={SHORT_H} fps={FPS} defaultProps={{cta: 'social' as CtaVariant}} />
    <Composition id="Short2-Vertical-Instagram" component={Short2} durationInFrames={toReal(SHORT2_FRAMES)} width={SHORT_W} height={SHORT_H} fps={FPS} defaultProps={{cta: 'instagram' as CtaVariant}} />
    {/* Shorts 3 to 5: one countdown city each, Short 3 = New York (#8), Short 4 = Phoenix (#5), Short 5 = Atlanta (#2).
        Same three end-card variants as Shorts 1 and 2 (-Social = Facebook). The other countdown ranks have no Short. */}
    {SHORT_CITIES.flatMap(({n, rank}) =>
      (['youtube', 'social', 'instagram'] as CtaVariant[]).map((cta) => (
        <Composition key={`s${n}-${cta}`} id={`Short${n}-Vertical${cta === 'youtube' ? '' : cta === 'social' ? '-Social' : '-Instagram'}`} component={CityShort} durationInFrames={toReal(cityShortFrames(rank))} width={SHORT_W} height={SHORT_H} fps={FPS} defaultProps={{rank, cta}} />
      )),
    )}
    {/* Sound-only twins of every Short (same length, tiny frame, no visuals): Short{n}-Audio, -Audio-Social (Facebook), -Audio-Instagram */}
    {(['youtube', 'social', 'instagram'] as CtaVariant[]).flatMap((cta) => {
      const suf = cta === 'youtube' ? '' : cta === 'social' ? '-Social' : '-Instagram';
      return [
        <Composition key={`a1-${cta}`} id={`Short1-Audio${suf}`} component={AudioOnlyShort} durationInFrames={toReal(SHORT1_FRAMES)} width={320} height={180} fps={FPS} defaultProps={{which: 'short1' as const, cta}} />,
        <Composition key={`a2-${cta}`} id={`Short2-Audio${suf}`} component={AudioOnlyShort} durationInFrames={toReal(SHORT2_FRAMES)} width={320} height={180} fps={FPS} defaultProps={{which: 'short2' as const, cta}} />,
        ...SHORT_CITIES.map(({n, rank}) => (
          <Composition key={`a${n}-${cta}`} id={`Short${n}-Audio${suf}`} component={AudioOnlyShort} durationInFrames={toReal(cityShortFrames(rank))} width={320} height={180} fps={FPS} defaultProps={{which: 'city' as const, rank, cta}} />
        )),
      ];
    })}
    <Composition id="StyleFrame" component={StyleFrame} durationInFrames={240} width={W} height={H} fps={FPS} />
    {/* Video 3 component review sheet: CityFrame (page 1) and every other component (page 2), over Background + Grade */}
    {/* Video 3 part 1: cold open, rule, three things (clips v3_01 to v3_05) */}
    <Composition id="V3-P1" component={Part1} durationInFrames={PART1_FRAMES} width={W} height={H} fps={FPS} />
    {/* Video 3 part 2: Chicago, Philadelphia, Houston (clips v3_06 to v3_09) */}
    <Composition id="V3-P2" component={Part2} durationInFrames={PART2_FRAMES} width={W} height={H} fps={FPS} />
    <Composition id="V3-P3" component={Part3} durationInFrames={PART3_FRAMES} width={W} height={H} fps={FPS} />
    <Composition id="V3-P4" component={Part4} durationInFrames={PART4_FRAMES} width={W} height={H} fps={FPS} />
    <Composition id="V3-P5" component={Part5} durationInFrames={PART5_FRAMES} width={W} height={H} fps={FPS} />
    <Composition id="V3-P6" component={Part6} durationInFrames={PART6_FRAMES} width={W} height={H} fps={FPS} />
    <Composition id="V3-P7" component={Part7} durationInFrames={PART7_FRAMES} width={W} height={H} fps={FPS} />
    <Composition id="V3-P8" component={Part8} durationInFrames={PART8_FRAMES} width={W} height={H} fps={FPS} />
    <Composition id="V3-P9" component={Part9} durationInFrames={PART9_FRAMES} width={W} height={H} fps={FPS} />
    {/* Video 3 master: all nine parts at their layout3 offsets (no intro, no audio yet) */}
    <Composition id="V3-Full" component={Full3} durationInFrames={V3_FULL_FRAMES} width={W} height={H} fps={FPS} />
    {/* Video 3 soundtrack only (320x180, never drawn): voice + music + SFX exactly as inside V3-Full, rendered once by CI as one wav */}
    <Composition id="V3-Audio" component={V3AudioOnly} durationInFrames={V3_FULL_FRAMES} width={320} height={180} fps={FPS} />
    <Composition id="V3-Components" component={ComponentSheet3} durationInFrames={COMPONENT_SHEET3_FRAMES} width={W} height={H} fps={FPS} />
    {/* Video 3 street map: country-to-city zoom for all ten cities, 4 s each (StreetMap) */}
    <Composition id="V3-StreetMap-Test" component={StreetMapTest} durationInFrames={STREETMAP_TEST_FRAMES} width={W} height={H} fps={FPS} />
  </>
);
