/**
 * Short 4 captions as word tokens, no React. The text shown is the script's; the time of each word is the recogniser's time for the
 * word it heard there, mapped through the voice cut. Heard differently: "rent" as "run" (v3_12), "of a" as "double", "four" as "for",
 * "whether" as "what" (v3_17). Words the recogniser dropped (here only "a") sit between their neighbours.
 */
import {S4_CUT as cut} from './s4Timing';
import type {CapToken} from './Captions3';

type TokSpec = [text: string, clip: string, heard: string, nth?: number, brk?: boolean];
const SPEC: TokSpec[] = [
  // v3_12
  ['Wait.', 'v3_12', 'wait', 1, true], ['Is', 'v3_12', 'is'], ['this', 'v3_12', 'this'], ['fair?', 'v3_12', 'fair', 1, true],
  ['One', 'v3_12', 'one'], ['wage', 'v3_12', 'wage'], ['against', 'v3_12', 'against'], ['the', 'v3_12', 'the'], ['rent', 'v3_12', 'run'], ['of', 'v3_12', 'double'], ['a', 'v3_12', 'double'], ['whole', 'v3_12', 'whole'], ['home', 'v3_12', 'home'],
  ['does', 'v3_12', 'does'], ['overstate', 'v3_12', 'overstate'], ['the', 'v3_12', 'the', 2], ['problem', 'v3_12', 'problem'], ['for', 'v3_12', 'for'], ['two-earner', 'v3_12', 'two'], ['households.', 'v3_12', 'households', 1, true],
  ['So', 'v3_12', 'so'], ["let's", 'v3_12', "let's"], ['look', 'v3_12', 'look'], ['at', 'v3_12', 'at'], ['it', 'v3_12', 'it'], ['four', 'v3_12', 'for', 2], ['other', 'v3_12', 'other'], ['ways.', 'v3_12', 'ways', 1, true],
  // v3_13
  ['In', 'v3_13', 'in'], ['nine', 'v3_13', 'nine'], ['of', 'v3_13', 'of'], ['the', 'v3_13', 'the', 2], ['ten', 'v3_13', 'ten'], ['cities,', 'v3_13', 'cities'],
  ['more', 'v3_13', 'more'], ['than', 'v3_13', 'than'], ['half', 'v3_13', 'half'], ['of', 'v3_13', 'of', 2], ['all', 'v3_13', 'all'], ['renters', 'v3_13', 'renters', 2],
  ['pay', 'v3_13', 'pay'], ['over', 'v3_13', 'over'], ['thirty', 'v3_13', 'thirty'], ['percent', 'v3_13', 'percent'], ['of', 'v3_13', 'of', 3], ['their', 'v3_13', 'their'], ['income', 'v3_13', 'income'], ['on', 'v3_13', 'on'], ['rent.', 'v3_13', 'rent', 1, true],
  ['In', 'v3_13', 'in', 2], ['Miami', 'v3_13', 'miami'], ['it', 'v3_13', 'it'], ['is', 'v3_13', 'is'], ['sixty-seven', 'v3_13', 'sixty'], ['percent,', 'v3_13', 'percent', 2], ['two', 'v3_13', 'two'], ['in', 'v3_13', 'in', 3], ['three.', 'v3_13', 'three', 1, true],
  // v3_16
  ['Split', 'v3_16', 'split'], ['the', 'v3_16', 'the'], ['rent', 'v3_16', 'rent'], ['two', 'v3_16', 'two'], ['ways.', 'v3_16', 'ways', 1, true],
  ['Now', 'v3_16', 'now'], ['the', 'v3_16', 'the', 2], ['typical', 'v3_16', 'typical'], ['worker', 'v3_16', 'worker'], ['clears', 'v3_16', 'clears'], ['the', 'v3_16', 'the', 3], ['line', 'v3_16', 'line'], ['in', 'v3_16', 'in'], ['every', 'v3_16', 'every'], ['city.', 'v3_16', 'city', 1, true],
  ['In', 'v3_16', 'in', 2], ['Chicago', 'v3_16', 'chicago'], ['by', 'v3_16', 'by'], ['twenty-two', 'v3_16', 'twenty'], ['thousand', 'v3_16', 'thousand'], ['three', 'v3_16', 'three'], ['hundred', 'v3_16', 'hundred'], ['twenty', 'v3_16', 'twenty', 2], ['dollars.', 'v3_16', 'dollars', 1, true],
  ['In', 'v3_16', 'in', 3], ['Miami', 'v3_16', 'miami'], ['by', 'v3_16', 'by', 2], ['only', 'v3_16', 'only'], ['five', 'v3_16', 'five'], ['thousand', 'v3_16', 'thousand', 2], ['six', 'v3_16', 'six'], ['hundred', 'v3_16', 'hundred', 2], ['twenty', 'v3_16', 'twenty', 3], ['dollars.', 'v3_16', 'dollars', 2, true],
  // v3_17
  ['So', 'v3_17', 'so'], ['the', 'v3_17', 'the'], ['problem', 'v3_17', 'problem'], ['is', 'v3_17', 'is'], ['real.', 'v3_17', 'real', 1, true],
  ['It', 'v3_17', 'it'], ['just', 'v3_17', 'just'], ['depends', 'v3_17', 'depends'], ['on', 'v3_17', 'on'], ['whether', 'v3_17', 'what'], ['you', 'v3_17', 'you'], ['pay', 'v3_17', 'pay'], ['rent', 'v3_17', 'rent'], ['alone.', 'v3_17', 'alone', 1, true],
];

export const S4_TOKENS: CapToken[] = (() => {
  const out: CapToken[] = [];
  let prevAt = -1;
  for (let i = 0; i < SPEC.length; i++) {
    const [text, clip, heard, nth = 1, brk] = SPEC[i];
    let at = cut.fLocal(clip, cut.heardLocal(clip, heard, nth));
    // "of a": the recogniser heard one word ("double") for both; "a" sits 3 frames after "of"
    if (text === 'a' && SPEC[i - 1][2] === heard) at = out[out.length - 1].at + 3;
    if (at < prevAt + 1) at = prevAt + 1; // a word never starts before the one before it
    prevAt = at;
    out.push({text, at, brk});
  }
  return out;
})();
