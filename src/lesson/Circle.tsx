import React, { useMemo } from 'react';
import type { BBox, HighlightColor } from './types';
import { LESSON_COLORS } from './timeline';

export interface CircleProps {
  bbox: BBox;
  color?: HighlightColor;
  kind?: 'ellipse' | 'underline' | 'box';
  /** Draw progress 0..1 */
  progress: number;
  /** Fade opacity 0..1 */
  opacity: number;
  seed?: number;
}

function wobble(i: number, seed: number, amp: number): number {
  return Math.sin(i * 0.45 + seed * 1.3) * amp + Math.cos(i * 0.28 + seed * 0.7) * amp * 0.4;
}

function buildEllipsePath(cx: number, cy: number, rx: number, ry: number, seed: number): string {
  const steps = 64;
  const pts: Array<[number, number]> = [];
  // Slightly overshoot past 2*PI like a real hand-drawn marker circle
  for (let i = 0; i <= steps; i++) {
    const theta = -0.45 + (i / steps) * (Math.PI * 2 + 0.32);
    const radialWobble =
      Math.sin(theta * 2 + seed * 1.7) * 2.2 + Math.cos(theta * 3 - seed * 0.9) * 1.1;
    const x = cx + (rx + radialWobble) * Math.cos(theta);
    const y = cy + (ry + radialWobble * 0.85) * Math.sin(theta);
    pts.push([x, y]);
  }
  return pts
    .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ');
}

function buildUnderlinePath(x: number, y: number, w: number, seed: number): string {
  const segs = 20;
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const px = x + w * t;
    const py = y + Math.sin(t * Math.PI * 2 + seed) * 1.8 - Math.sin(t * Math.PI) * 2.2;
    pts.push([px, py]);
  }
  return pts
    .map(([px, py], idx) => `${idx === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`)
    .join(' ');
}

function buildBoxPath(x: number, y: number, w: number, h: number, seed: number): string {
  const pad = 12;
  const x0 = x - pad;
  const y0 = y - pad;
  const x1 = x + w + pad;
  const y1 = y + h + pad;
  return [
    `M ${(x0 + wobble(1, seed, 1.5)).toFixed(1)} ${(y0 + wobble(2, seed, 1.5)).toFixed(1)}`,
    `L ${(x1 + wobble(3, seed, 1.5)).toFixed(1)} ${(y0 + wobble(4, seed, 1.5)).toFixed(1)}`,
    `L ${(x1 + wobble(5, seed, 1.5)).toFixed(1)} ${(y1 + wobble(6, seed, 1.5)).toFixed(1)}`,
    `L ${(x0 + wobble(7, seed, 1.5)).toFixed(1)} ${(y1 + wobble(8, seed, 1.5)).toFixed(1)}`,
    `L ${(x0 + wobble(9, seed, 1.5)).toFixed(1)} ${(y0 + wobble(10, seed, 1.5)).toFixed(1)}`,
  ].join(' ');
}

/**
 * Hand-drawn deterministic SVG circle, underline, or box annotation.
 */
export const Circle: React.FC<CircleProps> = ({
  bbox,
  color = 'gold',
  kind = 'ellipse',
  progress,
  opacity,
  seed = 1,
}) => {
  const hex = LESSON_COLORS[color];
  const { d, pathLength } = useMemo(() => {
    if (kind === 'underline') {
      return {
        d: buildUnderlinePath(bbox.x - 8, bbox.y + bbox.h + 10, bbox.w + 16, seed),
        pathLength: bbox.w + 48,
      };
    }
    if (kind === 'box') {
      return {
        d: buildBoxPath(bbox.x, bbox.y, bbox.w, bbox.h, seed),
        pathLength: 2 * (bbox.w + bbox.h + 48) + 32,
      };
    }
    const isSquareMarker = Math.abs(bbox.w - bbox.h) < 20 && bbox.w <= 130;
    const rx = isSquareMarker ? Math.min(44, bbox.w * 0.4) : bbox.w * 0.56 + 18;
    const ry = isSquareMarker ? Math.min(44, bbox.h * 0.4) : bbox.h * 0.62 + 16;
    const approxPerim = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
    return {
      d: buildEllipsePath(bbox.x + bbox.w / 2, bbox.y + bbox.h / 2, rx, ry, seed),
      pathLength: approxPerim * 1.12,
    };
  }, [bbox, kind, seed]);

  if (opacity <= 0.01 || progress <= 0.01) return null;

  const dashOffset = pathLength * (1 - Math.min(1, progress));

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 30,
        opacity,
      }}
    >
      <path
        d={d}
        fill="none"
        stroke={hex}
        strokeWidth={kind === 'underline' ? 6 : 5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={pathLength}
        strokeDashoffset={dashOffset}
        style={{
          filter: `drop-shadow(0 0 10px ${hex}66)`,
        }}
      />
    </svg>
  );
};
