/**
 * Short 3 captions as word tokens, no React. The text shown is the script's (figures as digits: "$21,350"); the time of each token
 * is the recogniser's time for the word it heard there, searched forward inside the voice piece the token belongs to, mapped
 * through the cut. A number as `heard` is a clip-local time measured between two heard words (used where the recogniser dropped a
 * word: "it" in v3_20, "a" in v3_21). A token never starts before the one before it.
 * Heard differently from the script: "Rent" as "read", "Let me" as "when we", "what" as "water", "ranked" as "rank",
 * "Atlanta came" as "atlantic in", "sixth" as "six".
 */
import {clipOf} from '../video3/layout3';
import {S3_CUT as cut} from './s3Timing';
import type {CapToken} from './Captions3';

const norm = (w: string) => w.toLowerCase().replace(/[^a-z']/g, '');
type Spec = [text: string, heard: string | number, brk?: boolean];
interface PieceSpec {
  piece: number; // index in SEGS
  tokens: Spec[];
}

const PIECES: PieceSpec[] = [
  {piece: 0, tokens: [
    ['Number', 'number'], ['four.', 'four', true], ['Atlanta.', 'atlanta', true], ['Short', 'short'], ['by', 'by'], ['$21,350.', 'twenty', true],
    ['And', 'and'], ['here', 'here'], ['is', 'is'], ['the', 'the'], ['twist.', 'twist', true],
    ['In', 'in'], ['our', 'our'], ['last', 'last'], ['video,', 'video'], ['Atlanta', 'atlanta'], ['ranked', 'ranked'], ['number', 'number'], ['two', 'two'],
    ['in', 'in'], ['the', 'the'], ['whole', 'whole'], ['list', 'list'], ['for', 'for'], ['buying', 'buying'], ['power.', 'power', true],
    ['On', 'on'], ['a', 'a'], ['paycheck,', 'paycheck'], ['it', 13.4], ['is', 'is'], ['the', 'the'], ['fourth', 'fourth'], ['worst.', 'worst', true],
    ['Rent', 'read'], ['freedom', 'freedom'], ['day:', 'day'], ['June', 'june'], ['fifth.', 'fifth', true],
    ['Let', 'when'], ['me', 'we'], ['show', 'show'], ['you', 'you'], ['what', 'what'], ['happened', 'happened'], ['to', 'to'], ['the', 'the'], ['whole', 'whole'], ['list.', 'list', true],
  ]},
  {piece: 1, tokens: [
    ['In', 'in'], ['the', 'the'], ['last', 'last'], ['video', 'video'], ['we', 'we'], ['ranked', 'rank'], ['these', 'these'], ['ten', 'ten'], ['cities', 'cities'],
    ['by', 'by'], ['what', 'water'], ['a', 3.0], ['dollar', 'dollar'], ['buys.', 'buys', true],
    ['Houston', 'houston'], ['came', 'came'], ['first.', 'first', true],
    ['Atlanta', 'atlantic'], ['came', 'in'], ['second.', 'second', true],
    ['Chicago', 'chicago'], ['was', 'was'], ['only', 'only'], ['sixth.', 'six', true],
  ]},
];

export const S3_TOKENS: CapToken[] = (() => {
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
        if (k < 0) throw new Error(`s3Tokens: "${heard}" (for "${text}") not heard in piece ${piece} of ${p.clip} after word #${cursor}`);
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
