/**
 * Short 1 captions as word tokens, no React. The text shown is the script's; the time of each word is the recogniser's time for the
 * word it heard there (several script words were heard differently: "None" as "non", "They are" as "they're", "rent" as "ran" / "when",
 * "Picture" as "but"), mapped through the voice cut. Words the recogniser dropped or merged are never earlier than the word before.
 */
import {NONE_LOCAL, S1_CUT as cut} from './s1Timing';
import type {CapToken} from './Captions3';

type TokSpec = [text: string, clip: string, heard: string, nth?: number, brk?: boolean];
const SPEC: TokSpec[] = [
  // v3_01, piece 1
  ['In', 'v3_01', 'in'], ['none', 'v3_01', 'none'], ['of', 'v3_01', 'of'], ['these', 'v3_01', 'these'], ['ten', 'v3_01', 'ten'], ['big', 'v3_01', 'big'], ['American', 'v3_01', 'american'], ['cities', 'v3_01', 'cities'],
  ['can', 'v3_01', 'can'], ['a', 'v3_01', 'a', 1], ['typical', 'v3_01', 'typical', 1], ['worker', 'v3_01', 'worker'], ['afford', 'v3_01', 'afford'], ['a', 'v3_01', 'a', 2], ['typical', 'v3_01', 'typical', 2], ['rent', 'v3_01', 'rent'],
  ['on', 'v3_01', 'on'], ['one', 'v3_01', 'one'], ['paycheck.', 'v3_01', 'paycheck', 1, true],
  // piece 2 and 3
  ['None.', 'v3_01', 'non', 1, true],
  ['In', 'v3_01', 'in', 2], ['Miami,', 'v3_01', 'miami'], ['they', 'v3_01', 'there'], ['are', 'v3_01', 'are'], ['thirty-seven', 'v3_01', 'thirty'], ['thousand', 'v3_01', 'thousand'], ['four', 'v3_01', 'four'], ['hundred', 'v3_01', 'hundred'], ['dollars', 'v3_01', 'dollar'], ['short.', 'v3_01', 'short', 1, true],
  // v3_02
  ['Picture', 'v3_02', 'but'], ['a', 'v3_02', 'a'], ['typical', 'v3_02', 'typical'], ['Miami', 'v3_02', 'miami'], ['worker.', 'v3_02', 'worker'],
  ['Every', 'v3_02', 'every'], ['week,', 'v3_02', 'week'], ['from', 'v3_02', 'from'], ['Monday', 'v3_02', 'monday'], ['morning', 'v3_02', 'morning'], ['until', 'v3_02', 'until'], ['Wednesday', 'v3_02', 'wednesday'], ['afternoon,', 'v3_02', 'afternoon'],
  ['they', 'v3_02', "they're"], ['are', 'v3_02', 'working'], ['working', 'v3_02', 'working'], ['only', 'v3_02', 'only'], ['for', 'v3_02', 'for'], ['the', 'v3_02', 'the'], ['rent.', 'v3_02', 'rent', 1, true],
  // v3_03
  ["I'll", 'v3_03', "i'll"], ['show', 'v3_03', 'show'], ['you', 'v3_03', 'you'], ['every', 'v3_03', 'every'], ['city,', 'v3_03', 'city'], ['from', 'v3_03', 'from'], ['the', 'v3_03', 'the'], ['smallest', 'v3_03', 'smallest'], ['gap', 'v3_03', 'gap'], ['to', 'v3_03', 'to'], ['the', 'v3_03', 'the', 2], ['biggest.', 'v3_03', 'biggest'],
  ['And', 'v3_03', 'and'], ["I'll", 'v3_03', 'all'], ['show', 'v3_03', 'show', 2], ['you', 'v3_03', 'you', 2], ['what', 'v3_03', 'what'], ['happens', 'v3_03', 'happens'], ['if', 'v3_03', 'if'], ['you', 'v3_03', 'you', 3],
  ['rent', 'v3_03', 'ran'], ['with', 'v3_03', 'with'], ['someone,', 'v3_03', 'someone'], ['rent', 'v3_03', 'when'], ['smaller,', 'v3_03', 'smaller'], ['or', 'v3_03', 'or'], ['look', 'v3_03', 'look'], ['at', 'v3_03', 'at'], ['the', 'v3_03', 'the', 3], ['household', 'v3_03', 'household'],
  ['instead', 'v3_03', 'instead'], ['of', 'v3_03', 'of'], ['one', 'v3_03', 'one'], ['paycheck.', 'v3_03', 'paycheck'],
  ['One', 'v3_03', 'one', 2], ['of', 'v3_03', 'of', 2], ['those', 'v3_03', 'those'], ['views', 'v3_03', 'views'], ['flips', 'v3_03', 'flips'], ['the', 'v3_03', 'the', 4], ['result.', 'v3_03', 'result', 1, true],
];
// "they are working": the recogniser heard "they're working", so "they" and "are" share the word "they're" (the second "are" is placed 0.12 s later)
const NONE_TOKEN = 'None.';
export const S1_TOKENS: CapToken[] = (() => {
  const out: CapToken[] = [];
  let prevAt = -1;
  for (const [text, clip, heard, nth = 1, brk] of SPEC) {
    let at: number;
    if (text === NONE_TOKEN) at = cut.fLocal(clip, NONE_LOCAL);
    else if (text === 'are' && clip === 'v3_02') at = out[out.length - 1].at + 3.6; // "they're" = they + are, 0.12 s apart
    else at = cut.fLocal(clip, cut.heardLocal(clip, heard, nth));
    // a word never starts before the one before it (the recogniser sometimes drops or merges words)
    if (at < prevAt + 1) at = prevAt + 1;
    prevAt = at;
    out.push({text, at, brk});
  }
  return out;
})();

