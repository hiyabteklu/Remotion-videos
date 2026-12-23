import React from 'react';

export interface CursorProps {
  x: number;
  y: number;
  clickProgress: number;
  visible: boolean;
}

/**
 * Crisp presenter pointer cursor with subtle drop shadow and click ripple
 * when advancing a slide build or tapping a formula.
 */
export const Cursor: React.FC<CursorProps> = ({ x, y, clickProgress, visible }) => {
  if (!visible) return null;
  const pressScale = clickProgress > 0 && clickProgress < 0.5 ? 0.88 : 1;
  const ringOpacity = clickProgress > 0 ? Math.max(0, 1 - clickProgress) * 0.85 : 0;
  const ringRadius = 10 + clickProgress * 34;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        transform: `translate3d(${x}px, ${y}px, 0)`,
        pointerEvents: 'none',
        zIndex: 80,
      }}
    >
      {ringOpacity > 0.01 && (
        <svg
          width={96}
          height={96}
          viewBox="-48 -48 96 96"
          style={{
            position: 'absolute',
            left: -48,
            top: -48,
            overflow: 'visible',
          }}
        >
          <circle
            cx={0}
            cy={0}
            r={ringRadius}
            fill="none"
            stroke="#22D3EE"
            strokeWidth={3}
            opacity={ringOpacity}
          />
        </svg>
      )}
      <svg
        width={40}
        height={44}
        viewBox="0 0 32 36"
        style={{
          transform: `translate(-2px, -2px) scale(${pressScale})`,
          transformOrigin: '2px 2px',
          filter: 'drop-shadow(0 6px 12px rgba(2, 6, 23, 0.72))',
        }}
      >
        <path
          d="M2.5 2.5 L2.5 28.5 L9.8 21.8 L15.2 32.8 L19.8 30.5 L14.4 19.7 L24.5 19.5 Z"
          fill="#FFFFFF"
          stroke="#0A1020"
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
