/**
 * Short 2 captions as word tokens, no React. The text shown is the script's (figures as digits: "53.1%", "$37,400", "57%", "Jul 13");
 * the time of each token is the recogniser's time for the word it heard there, searched forward inside the voice piece the token
 * belongs to (so repeated words like "the" / "rent" / "of" never pick a word from a piece that was cut away), mapped through the cut.
 * A number as `heard` is a clip-local time measured on the audio. A token never starts before the one before it.
 */
import {clipOf} from '../video3/layout3';
import {cut, MIAMI_LOCAL} from './s2Timing';
import type {CapToken} from './Captions3';

const norm = (w: string) => w.toLowerCase().replace(/[^a-z']/g, '');
type Spec = [text: string, heard: string | number, brk?: boolean];
interface PieceSpec {
  piece: number; // index in SEGS
  tokens: Spec[];
}

const PIECES: PieceSpec[] = [
  {piece: 0, tokens: [
    ['Rent', 'rent'], ['takes', 'takes'], ['53.1%', 'fifty'], ['of', 'of'], ['their', 'their'], ['pay.', 'pay', true],
    ['That', 'that'], ['is', 'is'], ['the', 'the'], ['Monday', 'monday'], ['to', 'to'], ['Wednesday', 'wednesday'], ['week.', 'week', true],
  ]},
  {piece: 1, tokens: [['Miami.', MIAMI_LOCAL], ['Short', 'short'], ['by', 'by'], ['$37,400.', 'thirty', true]]},
  {piece: 2, tokens: [
    ['A', 'a'], ['typical', 'typical'], ['Miami', 'miami'], ['worker', 'worker'], ['covers', 'covers'], ['only', 'only'], ['57%', 'fifty'], ['of', 'of'], ['the', 'the'], ['salary', 'salary'], ['needed.', 'needed', true],
  ]},
  {piece: 3, tokens: [
    ['Rent', 'rent'], ['freedom', 'freedom'], ['day:', 'day'], ['July', 'july'], ['13.', 'thirteenth', true],
    ['More', 'more'], ['than', 'than'], ['half', 'half'], ['the', 'the'], ['year', 'year'], ['is', 'is'], ['gone', 'gone'], ['before', 'before'], ['the', 'the'], ['rent', 'rent'], ['is', 'is'], ['paid.', 'paid', true],
  ]},
  {piece: 4, tokens: [
    ['And', 'and'], ['here', 'here'], ['is', 'is'], ['the', 'the'], ['part', 'part'], ['people', 'people'], ['miss.', 'minutes', true],
    ['Miami\u2019s', "miami's"], ['rent', 'rent'], ['is', 'is'], ['not', 'not'], ['the', 'the'], ['highest.', 'highest', true],
    ['Los', 'los'], ['Angeles', 'angeles'], ['and', 'and'], ['Washington', 'washington'], ['both', 'both'], ['pay', 'pay'], ['more.', 'more', true],
  ]},
  {piece: 5, tokens: [['Third-highest', 'third'], ['rent,', 'rent'], ['lowest', 'lowest'], ['pay.', 'pay', true]]},
];

export const S2_TOKENS: CapToken[] = (() => {
  const out: CapToken[] = [];
  let prevAt = -1;
  for (const {piece, tokens} of PIECES) {
    const p = cut.placed[piece];
    const words = clipOf(p.clip).words.filter(([, t]) => t >= p.from - 1e-6 && t <= p.to + 1e-6);
    let cursor = 0;
    for (const [text, heard, brk] of tokens) {
      let local: number;
      if (typeof heard === 'number') local = heard;
      else {
        const k = words.findIndex(([w], i) => i >= cursor && norm(w) === norm(heard));
        if (k < 0) throw new Error(`s2Tokens: "${heard}" (for "${text}") not heard in piece ${piece} of ${p.clip} after word #${cursor}`);
        local = words[k][1];
        cursor = k + 1;
      }
      let at = cut.fLocal(p.clip, local);
      if (at < prevAt + 1) at = prevAt + 1; // a word never starts before the one before it
      prevAt = at;
      out.push({text, at, brk});
    }
  }
  return out;
})();
