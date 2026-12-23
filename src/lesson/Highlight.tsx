import React from 'react';
import type { BBox, HighlightColor } from './types';
import { LESSON_COLORS } from './timeline';

export interface HighlightProps {
  bbox: BBox;
  color?: HighlightColor;
  padding?: number;
  /** Wipe reveal progress 0..1 */
  progress: number;
  /** Overall opacity 0..1 */
  opacity: number;
}

/**
 * Translucent marker highlight placed strictly from a PPTX shape's bounding box.
 */
export const Highlight: React.FC<HighlightProps> = ({
  bbox,
  color = 'gold',
  padding = 12,
  progress,
  opacity,
}) => {
  if (opacity <= 0.01) return null;
  const hex = LESSON_COLORS[color];
  const left = bbox.x - padding;
  const top = bbox.y - padding * 0.75;
  const width = bbox.w + padding * 2;
  const height = bbox.h + padding * 1.5;

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width,
        height,
        borderRadius: 14,
        background: `linear-gradient(90deg, ${hex}2E 0%, ${hex}20 100%)`,
        border: `2px solid ${hex}99`,
        boxShadow: `0 0 24px ${hex}28`,
        transformOrigin: 'left center',
        transform: `scaleX(${Math.max(0.01, progress)})`,
        opacity,
        pointerEvents: 'none',
        zIndex: 25,
      }}
    />
  );
};
