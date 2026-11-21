/**
 * CityMapLayer (task C2a): the street-map zoom as the LOWEST layer of a city scene, plus the OSM credit for the footer row.
 * Same props and timing as the V3-StreetMap-Test composition (StreetMapTest.tsx): the country map sits in the dock from the first
 * frame of the scene, the zoom starts at `zoomAt` (the spoken city name, from cue()) and runs MAP_ZOOM_DUR; MAP_DIM_AFTER design
 * frames after the zoom starts it hard-cuts to the `dim` variant (same camera state) and stays dim to the end of the scene.
 * Mount it as the first child inside the scene's Shot3 (frame 0 = scene start, design frames). It adds nothing else to the scene.
 *
 * The "<city> metro" tag is lifted from the bottom of the hero zone to the bottom of the CityFrame hero slot, because the CityFrame
 * stats strip (y statsTop to statsTop + statsH) lies inside the hero zone's bottom-left corner where the tag normally sits.
 */
import React from 'react';
import {CITY_FRAME} from '../components/CityFrame';
import type {Metro} from '../data';
import {secondLookText} from '../components/SecondLookPin';
import {FOOTER_STRIP3, HERO_ZONE3, TYPE3} from '../system3';
import {DOCK_FROM, StreetMap, StreetMapCredit, type StreetCityId} from './StreetMap';

/** Zoom length in design frames (the test composition's ZOOM_DUR = the component default). */
export const MAP_ZOOM_DUR = 66;
/**
 * Design frames the zoom needs to be 95 % settled (EASE3.camera reaches 0.95 at t = 0.66 of the 66-frame move: frame 44). The gap bar of
 * every city from #9 on starts on the spoken city name, so the camera has to be done by then: the zoom leads the name by this much.
 */
export const MAP_SETTLE_FRAMES = 44;
/**
 * Where the map zoom starts for a city whose spoken name (the bar start, every voice-synced beat) is at `cityCue`: MAP_SETTLE_FRAMES
 * earlier, so the camera has settled when the bar starts at 0 width. Never before the scene's first frame. Chicago (#10) keeps its own
 * long lead-in (its bar waits for "earns") and still starts on the name. Only the map moves: no cue, SFX or beat is changed.
 */
export const cityZoomAt = (cityCue: number): number => Math.max(0, cityCue - MAP_SETTLE_FRAMES);

/** Design frames from the zoom start to the dim cut (test composition: zoom at 9, dim from 96, i.e. 3.2 s - 0.3 s = 2.9 s). */
export const MAP_DIM_AFTER = 87;
/** Design frame (scene timeline) where the map goes dim, for a zoom that starts at `zoomAt`. */
export const mapDimAt = (zoomAt: number): number => zoomAt + MAP_DIM_AFTER;

/** Move the metro tag up by the gap between the hero zone's bottom and the hero slot's bottom (clears the stats strip). */
const LABEL_LIFT = HERO_ZONE3.bottom - (CITY_FRAME.heroTop + CITY_FRAME.heroH);

const slug = (name: string) => name.toLowerCase().replace(/\s+/g, '-') as StreetCityId;

export const CityMapLayer: React.FC<{metro: Metro; zoomAt: number; dimAt?: number}> = ({metro, zoomAt, dimAt}) => {
  const id = slug(metro.name);
  const fadeAt = dimAt ?? mapDimAt(zoomAt);
  return (
    <StreetMap
      cityId={id}
      at={zoomAt}
      dur={MAP_ZOOM_DUR}
      gapPct={metro.payMustRisePct}
      from={DOCK_FROM}
      metroLabel={`${metro.name} metro`}
      labelStyle={{marginBottom: LABEL_LIFT}}
      dimAt={fadeAt}
      dimFrames={18}
    />
  );
};

/** The OSM credit on the footer row, right-aligned so it stays clear of the left-aligned "Sources: ..." line. Fades in at `zoomAt`. */
export const CityMapCredit: React.FC<{zoomAt: number; rightInset?: number}> = ({zoomAt, rightInset = 0}) => (
  <StreetMapCredit at={zoomAt} style={{justifyContent: 'flex-end', paddingRight: rightInset}} />
);

/**
 * Estimated width of the SecondLookPin for `name` (28 px label text at about 0.52 em per character, plus dot, gap, padding and border),
 * plus a 40 px gap: pass it as `rightInset` in scenes that show the pin in the footer row (Washington, New York).
 */
export const secondLookInset = (name: string): number => Math.round(secondLookText(name).length * TYPE3.footer * 0.54 + 14 + 10 + 40 + 4 + 36);

/** Width of "Map data © OpenStreetMap contributors" at 28 px, weight 400, Satoshi, measured from the font file (505 px) + 1 px. */
export const OSM_CREDIT_W = 506;
/** Smallest clear gap between the end of the sources line and the start of the OSM credit. */
export const FOOTER_SLOT_GAP = 32;
/**
 * Footer row, left to right: sources text | OSM credit | SecondLookPin. The credit is right-aligned and shifted left by
 * `rightInset` (secondLookInset), so it spans [FOOTER_STRIP3.right - rightInset - OSM_CREDIT_W, FOOTER_STRIP3.right - rightInset].
 * This is the widest the sources line may be (CityFrame `sourceMaxWidth`) so it ends FOOTER_SLOT_GAP before the credit starts.
 * Without a pin (rightInset 0) the row is unchanged: returns the CityFrame default, 940.
 */
export const footerSourceMaxWidth = (rightInset: number): number =>
  rightInset > 0 ? FOOTER_STRIP3.right - rightInset - OSM_CREDIT_W - FOOTER_SLOT_GAP - FOOTER_STRIP3.left : 940;
