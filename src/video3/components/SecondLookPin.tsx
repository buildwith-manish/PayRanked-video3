import React from 'react';
import {Easing, interpolate} from 'remotion';
import {useDesignFrame} from '../../clock';
import {MOTION, ROLE3} from '../system3';

/**
 * Persistent chip that flags a city the video comes back to ("Washington: second look soon").
 * Task 4a mounts it in the Washington scene; Part 4 reuses it for the same city.
 * Wording must stay consistent with the narration of clip v3_10 ("it gets a second look in a minute").
 * All frame props are DESIGN frames in the caller's timeline.
 */
export const SECOND_LOOK_SUFFIX = 'second look soon';
export const secondLookText = (name: string): string => `${name}: ${SECOND_LOOK_SUFFIX}`;

export type SecondLookPinProps = {
  name: string; // city name, e.g. byName[...].name
  at: number; // chip enters
  exitAt?: number; // omit to stay (persistent)
  label?: string; // override the full text (default secondLookText(name))
  color?: string; // ROLE3.need
  style?: React.CSSProperties;
};

export const SecondLookPin: React.FC<SecondLookPinProps> = ({
  name,
  at,
  exitAt,
  label,
  color = ROLE3.need,
  style,
}) => {
  const frame = useDesignFrame();
  const enter = interpolate(frame, [at, at + MOTION.enterFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const exit =
    exitAt === undefined
      ? 1
      : interpolate(frame, [exitAt, exitAt + MOTION.exitFrames], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const opacity = enter * exit;
  if (opacity <= 0) return null;
  // Slow breathing dot so the chip reads as "still open", not as a one-off label.
  const pulse = 1 + 0.18 * Math.sin(Math.max(0, frame - at) / 7);
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 14,
        padding: '12px 26px 12px 20px',
        borderRadius: 999,
        border: `2px solid ${color}`,
        background: 'rgba(10, 14, 22, 0.78)',
        color,
        fontSize: 30,
        fontWeight: 600,
        letterSpacing: 0.2,
        whiteSpace: 'nowrap',
        opacity,
        transform: `translateY(${(1 - enter) * -16}px) scale(${0.92 + 0.08 * enter})`,
        ...style,
      }}
    >
      <span
        style={{
          width: 14,
          height: 14,
          borderRadius: 999,
          background: color,
          transform: `scale(${pulse})`,
        }}
      />
      {label ?? secondLookText(name)}
    </div>
  );
};
