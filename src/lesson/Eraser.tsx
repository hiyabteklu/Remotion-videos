import React from 'react';

export interface EraserProps {
  /** Erase wipe progress 0..1 */
  progress: number;
}

/**
 * Diagonal chalkboard eraser wipe sweeping left-to-right to clear side work
 * before returning to the slide.
 */
export const Eraser: React.FC<EraserProps> = ({ progress }) => {
  if (progress <= 0.005 || progress >= 0.995) return null;

  const sweepX = -10 + progress * 116; // percentage across board width
  const tilt = Math.sin(progress * Math.PI * 3) * 10;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        borderRadius: 24,
        zIndex: 12,
      }}
    >
      {/* Subtle chalk dust trail right behind the eraser */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: `${sweepX - 18}%`,
          width: '20%',
          background:
            'linear-gradient(90deg, rgba(226,232,240,0) 0%, rgba(226,232,240,0.08) 70%, rgba(226,232,240,0.16) 100%)',
        }}
      />
      {/* Felt eraser body gliding along a gentle zigzag */}
      <div
        style={{
          position: 'absolute',
          top: `${42 + Math.sin(progress * Math.PI * 4) * 18}%`,
          left: `${sweepX}%`,
          width: 82,
          height: 184,
          marginLeft: -41,
          marginTop: -92,
          borderRadius: 14,
          background: 'linear-gradient(135deg, #F1F5F9 0%, #CBD5E1 48%, #475569 100%)',
          border: '2px solid rgba(255,255,255,0.5)',
          boxShadow: '0 14px 36px rgba(2, 6, 23, 0.7)',
          transform: `rotate(${tilt - 8}deg)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: 58,
            height: 152,
            borderRadius: 8,
            background: '#1E293B',
            opacity: 0.9,
          }}
        />
      </div>
    </div>
  );
};
