// Soft blurred-silver backdrop: slow drifting light/shadow blobs, no stars, no noise.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

const BLOBS = [
  {x: 0.2, y: 0.14, s: 1400, c: '255,255,255', a: 0.95, sx: 0.0042, sy: 0.0031, ph: 0.0},
  {x: 0.86, y: 0.34, s: 1200, c: '140,148,163', a: 0.5, sx: 0.0035, sy: 0.0046, ph: 1.7},
  {x: 0.28, y: 0.66, s: 1300, c: '238,241,246', a: 0.9, sx: 0.0039, sy: 0.0029, ph: 3.1},
  {x: 0.82, y: 0.92, s: 1400, c: '112,121,137', a: 0.42, sx: 0.0027, sy: 0.0041, ph: 4.4},
  {x: 0.5, y: 0.46, s: 1000, c: '255,255,255', a: 0.7, sx: 0.0048, sy: 0.0036, ph: 5.6},
];

export const SilverBg = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(160deg, #DCE1E8 0%, #B9C0CB 100%)', overflow: 'hidden'}}>
      {BLOBS.map((b, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: b.s,
            height: b.s,
            left: b.x * 1080 + Math.sin(f * b.sx + b.ph) * 220 - b.s / 2,
            top: b.y * 1920 + Math.cos(f * b.sy + b.ph) * 300 - b.s / 2,
            borderRadius: '50%',
            background: `radial-gradient(circle, rgba(${b.c},${b.a}) 0%, rgba(${b.c},0) 68%)`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};
