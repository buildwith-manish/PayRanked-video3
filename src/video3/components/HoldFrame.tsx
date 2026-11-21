/**
 * HoldFrame: a Freeze that also works when the part sits inside another Sequence (V3-Full).
 * Remotion's <Freeze frame> only adds the NEAREST Sequence's relativeFrom, so inside V3-Full (outer Sequence from > 0) the frozen
 * scene saw (frame - cumulatedFrom), a large negative frame, and rendered blank. Here the frame is shifted by cumulatedFrom so
 * the scene sees exactly `frame` (counted from the start of the enclosing scene Sequence) in every composition.
 * Mount it directly under the Sequence whose start the frame is counted from.
 */
import React from 'react';
import {Freeze, Internals} from 'remotion';

export const HoldFrame: React.FC<{
  frame: number;
  active?: boolean | ((frame: number) => boolean);
  children: React.ReactNode;
}> = ({frame, active = true, children}) => {
  const seq = React.useContext(Internals.SequenceContext);
  const offset = seq ? seq.cumulatedFrom : 0;
  return (
    <Freeze frame={frame + offset} active={active}>
      {children}
    </Freeze>
  );
};
