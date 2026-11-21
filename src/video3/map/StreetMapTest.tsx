/**
 * Composition "V3-StreetMap-Test": the country-to-city zoom for all ten cities, 5 s each, in countdown order (number 10 first),
 * starting from the dock (top right) with the credit in the footer strip. Over the real Background + Grade.
 * Per 5 s slot: zoom starts at 0.3 s and runs 2.2 s (S2c timing: city fades in at 30 %, roads trace 50 to 100 %), the gap ring
 * pulses on arrival at 2.5 s (the metro boundary shows from about 25 to 75 % of the zoom, with a "<city> metro" tag built from data.ts), and from 3.2 s the `dim` variant plays (a hard cut, same camera state) with the city's shortfall as a
 * 160 px number on top, to check that numbers stay readable over the dimmed map.
 */
import React from 'react';
import {Sequence} from 'remotion';
import {toReal} from '../../clock';
import {Background} from '../../components/Background';
import {Grade} from '../../components/Grade';
import {countdown} from '../data';
import {FONT3, HERO_ZONE3, NUM3, ROLE3, TYPE3, usd} from '../system3';
import {DOCK_FROM, StreetMap, StreetMapCredit, type StreetCityId} from './StreetMap';

const CITY_FRAMES = 150; // design frames = 5 s
const ZOOM_AT = 9;
const ZOOM_DUR = 66;
const DIM_FROM = 96; // 3.2 s
export const STREETMAP_TEST_FRAMES = toReal(CITY_FRAMES * countdown.length);

const slug = (n: string) => n.toLowerCase().replace(/\s+/g, '-') as StreetCityId;

export const StreetMapTest: React.FC = () => (
  <Grade>
    <Background grid={1} brand={0}>
      {countdown.map((m, i) => {
        const id = slug(m.name);
        return (
          <Sequence key={m.name} from={toReal(i * CITY_FRAMES)} durationInFrames={toReal(CITY_FRAMES)}>
            <Sequence from={0} durationInFrames={toReal(DIM_FROM)}>
              <StreetMap cityId={id} at={ZOOM_AT} dur={ZOOM_DUR} gapPct={m.payMustRisePct} from={DOCK_FROM} metroLabel={`${m.name} metro`} />
            </Sequence>
            <Sequence from={toReal(DIM_FROM)} durationInFrames={toReal(CITY_FRAMES - DIM_FROM)}>
              {/* local frame 0 of this Sequence is DIM_FROM of the slot, so the zoom start moves back by DIM_FROM */}
              <StreetMap cityId={id} at={ZOOM_AT - DIM_FROM} dur={ZOOM_DUR} gapPct={m.payMustRisePct} from={DOCK_FROM} dim />
              <div
                style={{
                  position: 'absolute', left: HERO_ZONE3.left, top: HERO_ZONE3.top, width: HERO_ZONE3.width, height: HERO_ZONE3.height,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT3.num, fontSize: TYPE3.hero,
                  color: ROLE3.gap, ...NUM3,
                }}
              >
                {usd(m.shortBy)}
              </div>
            </Sequence>
            <StreetMapCredit at={ZOOM_AT} />
          </Sequence>
        );
      })}
    </Background>
  </Grade>
);
