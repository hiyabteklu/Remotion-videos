// Clean galaxy backdrop: pure black with slowly drifting, twinkling stars. One persistent layer for the whole video.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

const rnd = (i: number, n: number) => {
  const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const STARS = Array.from({length: 190}, (_, i) => ({
  x: rnd(i, 1) * 1080,
  y: rnd(i, 2) * 1920,
  r: 0.6 + rnd(i, 3) * 1.8,
  o: 0.3 + rnd(i, 4) * 0.7,
  tw: 0.02 + rnd(i, 5) * 0.06,
  ph: rnd(i, 6) * 6.28,
  d: 0.1 + rnd(i, 7) * 0.45,
  c: i % 7 === 0 ? '#BFD4FF' : i % 11 === 0 ? '#FFE9C7' : '#FFFFFF',
}));

export const Galaxy = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 38%, #05070F 0%, #000000 72%)'}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {STARS.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={(s.y + f * s.d * 0.35) % 1920}
            r={s.r}
            fill={s.c}
            opacity={s.o * (0.65 + 0.35 * Math.sin(f * s.tw + s.ph))}
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};
