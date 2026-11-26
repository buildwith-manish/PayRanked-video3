/**
 * Short 5 captions as word tokens, no React. The text shown is the script's; the time of each word is the recogniser's time for the
 * word it heard there, found by scanning forward through the clip's heard words (so a script word the recogniser merged or dropped,
 * like the "four" of "forty-four", is simply skipped), mapped through the voice cut. A word that cannot be found is placed 4 frames
 * after the word before it and listed by s5Check.ts.
 */
import {clipOf} from '../video3/layout3';
import {S5_CUT as cut} from './s5Timing';
import type {CapToken} from './Captions3';

const norm = (w: string) => w.toLowerCase().replace(/[^a-z']/g, '');

// [shown text, heard word if it differs from the text]
type Tok = [text: string, heard?: string];
const A: Tok[] = [
  ['Here'], ['is'], ['the'], ['rule.'],
  ['Housing'], ['is'], ['called'], ['affordable'], ['when', 'one'], ['rent'], ['stays'], ['under'], ['thirty'], ['percent'], ['of'], ['your'], ['income.'],
  ['That'], ['means'], ['your'], ['yearly'], ['pay'], ['should'], ['be'], ['at'], ['least'], ['yearly'], ['rent'], ['divided'], ['by'], ['point'], ['three.'],
  ['Or,'], ['easier:', "he's"], ['monthly'], ['rent'], ['times'], ['forty.'],
];
const B: Tok[] = [
  ['Dallas.'], ['Rent'], ['is'], ['one'], ['thousand'], ['seven'], ['hundred'], ['forty-four', 'forty'], ['dollars.'],
  ['Times'], ['forty'], ['is', 'to'], ['sixty-nine', 'sixty'], ['thousand'], ['seven'], ['hundred'], ['sixty'], ['dollars.'],
  ['The'], ['typical'], ['worker'], ['earns'], ['fifty-one', 'fifty'], ['thousand'], ['four'], ['hundred'], ['forty'], ['dollars.'],
  ['Yearly'], ['rent'], ['is'], ['twenty'], ['thousand'], ['nine'], ['hundred'], ['twenty-eight', 'twenty'], ['dollars,'],
  ['which'], ['is'], ['forty'], ['point'], ['seven'], ['percent'], ['of'], ['that'], ['pay.'],
  ['Times'], ['three'], ['hundred'], ['sixty-five', 'sixty'], ['and'], ['you'], ['get'], ['the'], ['twenty-ninth', 'twenty'], ['of'], ['May.', 'me'],
  ['That'], ['is'], ['the'], ['day'], ['a', 'at'], ['Dallas'], ['worker'], ['has'], ['earned'], ['a'], ['full'], ['year'], ['of'], ['rent.'],
  ['Now'], ['do'], ['yours.'],
];
const E: Tok[] = [
  ['Comment'], ['your'], ['city'], ['and', 'in'], ['your'], ['rent,'], ['and'], ["I'll", 'all'], ['work'], ['out'], ['your'], ['rent'], ['freedom'], ['day.'],
];

export interface PlacedToken extends CapToken {
  estimated: boolean;
  clip: string;
}
const place = (clip: string, piece: number, toks: Tok[]): PlacedToken[] => {
  const seg = cut.placed[piece];
  const words = clipOf(clip).words;
  let idx = words.findIndex(([, t]) => t >= seg.from - 0.05);
  const out: PlacedToken[] = [];
  toks.forEach(([text, heard], i) => {
    const want = norm(heard ?? text);
    let j = idx;
    while (j < words.length && words[j][1] <= seg.to + 0.05 && norm(words[j][0]) !== want) j++;
    const found = j < words.length && words[j][1] <= seg.to + 0.05 && norm(words[j][0]) === want;
    let at: number;
    if (found) {
      at = cut.fLocal(clip, words[j][1]);
      idx = j + 1;
    } else {
      at = (out.length ? out[out.length - 1].at : seg.start * 30) + 4;
    }
    if (out.length && at < out[out.length - 1].at + 1) at = out[out.length - 1].at + 1;
    out.push({text, at, estimated: !found, clip, brk: i === toks.length - 1});
  });
  return out;
};
export const S5_PLACED: PlacedToken[] = [...place('v3_04', 0, A), ...place('v3_33', 1, B), ...place('v3_35', 2, E)];
export const S5_TOKENS: CapToken[] = S5_PLACED.map(({text, at, brk}) => ({text, at, brk}));
