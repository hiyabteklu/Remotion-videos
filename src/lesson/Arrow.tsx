import React from 'react';
import type { HighlightColor } from './types';
import { LESSON_COLORS } from './timeline';

export interface ArrowProps {
  from: [number, number];
  to: [number, number];
  color?: HighlightColor;
  curve?: number;
  label?: string;
  /** Draw progress 0..1 */
  progress: number;
  opacity: number;
}

/**
 * Animated hand-drawn curved pointer arrow with optional floating label.
 */
export const Arrow: React.FC<ArrowProps> = ({
  from,
  to,
  color = 'cyan',
  curve = -48,
  label,
  progress,
  opacity,
}) => {
  if (opacity <= 0.01 || progress <= 0.01) return null;
  const hex = LESSON_COLORS[color];
  const [x1, y1] = from;
  const [x2, y2] = to;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  const cx = (x1 + x2) / 2 + nx * curve;
  const cy = (y1 + y2) / 2 + ny * curve;

  // Approximate quadratic Bezier length
  const chordLen = len;
  const ctrlLen = Math.hypot(cx - x1, cy - y1) + Math.hypot(x2 - cx, y2 - cy);
  const pathLength = (chordLen + ctrlLen) / 2 + 16;
  const dashOffset = pathLength * (1 - Math.min(1, progress));

  // Arrowhead tangent at t = 1
  const tx = x2 - cx;
  const ty = y2 - cy;
  const angle = Math.atan2(ty, tx);
  const headLen = 22;
  const headLeftX = x2 - headLen * Math.cos(angle - 0.45);
  const headLeftY = y2 - headLen * Math.sin(angle - 0.45);
  const headRightX = x2 - headLen * Math.cos(angle + 0.45);
  const headRightY = y2 - headLen * Math.sin(angle + 0.45);
  const headOpacity = progress > 0.72 ? Math.min(1, (progress - 0.72) / 0.28) : 0;

  // Label position cleanly above the shaft midpoint
  const labelX = 0.25 * x1 + 0.5 * cx + 0.25 * x2;
  const labelY = 0.25 * y1 + 0.5 * cy + 0.25 * y2 - 34;

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 32,
        opacity,
      }}
    >
      <path
        d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
        fill="none"
        stroke={hex}
        strokeWidth={5}
        strokeLinecap="round"
        strokeDasharray={pathLength}
        strokeDashoffset={dashOffset}
        style={{ filter: `drop-shadow(0 0 10px ${hex}55)` }}
      />
      <path
        d={`M ${headLeftX} ${headLeftY} L ${x2} ${y2} L ${headRightX} ${headRightY}`}
        fill="none"
        stroke={hex}
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={headOpacity}
        style={{ filter: `drop-shadow(0 0 10px ${hex}55)` }}
      />
      {label && headOpacity > 0.2 && (
        <g opacity={headOpacity}>
          <rect
            x={labelX - Math.max(88, label.length * 7.6)}
            y={labelY - 28}
            width={Math.max(176, label.length * 15.2)}
            height={40}
            rx={10}
            fill="#0B1328F2"
            stroke={`${hex}AA`}
            strokeWidth={1.6}
          />
          <text
            x={labelX}
            y={labelY - 1}
            textAnchor="middle"
            fill="#F8FAFC"
            fontSize={22}
            fontWeight={600}
            fontFamily="Calibri, Carlito, system-ui, sans-serif"
          >
            {label}
          </text>
        </g>
      )}
    </svg>
  );
};
