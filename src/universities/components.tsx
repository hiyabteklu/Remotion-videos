// Shared university logo crest components with crisp ceramic white plates
// so every Ethiopian university emblem renders vividly on both dark and light stages.
import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {PALETTE} from '../textpromo/theme';
import {DISPLAY_FONT, UI_FONT, useSpringIn} from '../textpromo/fx';
import type {UniversityItem} from './data';

// Sleek ceramic medallion framing a university crest jpg cleanly with zero cropping
export const UniversityCrest = ({
  uni,
  size = 112,
  shape = 'squircle',
  tone = 'dark',
  shadow = true,
  borderColor,
  style,
}: {
  uni: UniversityItem;
  size?: number;
  shape?: 'circle' | 'squircle';
  tone?: 'dark' | 'light';
  shadow?: boolean;
  borderColor?: string;
  style?: React.CSSProperties;
}) => {
  const radius = shape === 'circle' ? '50%' : Math.round(size * 0.24);
  const pad = Math.max(5, Math.round(size * 0.085));
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: '#FFFFFF',
        padding: pad,
        boxSizing: 'border-box',
        border: `1.5px solid ${
          borderColor ?? (tone === 'dark' ? 'rgba(255,255,255,0.28)' : 'rgba(15,23,42,0.12)')
        }`,
        boxShadow: shadow
          ? tone === 'dark'
            ? '0 14px 32px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255,255,255,0.9)'
            : '0 10px 24px rgba(15, 23, 42, 0.09), inset 0 1px 0 rgba(255,255,255,1)'
          : undefined,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        overflow: 'hidden',
        ...style,
      }}
    >
      <Img
        src={staticFile(uni.file)}
        alt={`${uni.name} logo`}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
        }}
      />
    </div>
  );
};

// Compact named tile used in the 23-per-scene rapid wave grids (guaranteeing 46/46 legible)
export const RosterTile = ({
  uni,
  at,
  tone,
}: {
  uni: UniversityItem;
  at: number;
  tone: 'dark' | 'light';
}) => {
  const s = useSpringIn(at, 15, 200, 0.72);
  const isDark = tone === 'dark';
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '22px 18px',
        borderRadius: 26,
        background: isDark
          ? 'linear-gradient(145deg, rgba(19, 28, 46, 0.94), rgba(10, 15, 26, 0.96))'
          : 'linear-gradient(145deg, rgba(255, 255, 255, 0.99), rgba(244, 247, 250, 0.96))',
        border: `1.5px solid ${
          isDark ? 'rgba(203, 213, 225, 0.18)' : 'rgba(15, 23, 42, 0.10)'
        }`,
        boxShadow: isDark
          ? '0 14px 30px rgba(0,0,0,0.38)'
          : '0 12px 28px rgba(15,23,42,0.07)',
        opacity: Math.min(1, s * 1.6),
        transform: `translateY(${(1 - s) * 28}px) scale(${0.88 + 0.12 * s})`,
        overflow: 'hidden',
        minWidth: 0,
      }}
    >
      <UniversityCrest uni={uni} size={96} shape="squircle" tone={tone} shadow={false} />
      <div style={{minWidth: 0, flex: 1}}>
        <div
          style={{
            fontFamily: DISPLAY_FONT,
            fontWeight: 800,
            fontSize: 25,
            lineHeight: 1.16,
            color: isDark ? PALETTE.white : PALETTE.inkDark,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {uni.shortName}
        </div>
        <div
          style={{
            fontFamily: UI_FONT,
            fontWeight: 700,
            fontSize: 18,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: isDark ? PALETTE.emeraldBright : PALETTE.royalBlueDeep,
            marginTop: 6,
          }}
        >
          {String(uni.id).padStart(2, '0')} · {uni.abbr}
        </div>
      </div>
    </div>
  );
};

// Floating subtle ticker bar used for energy without clutter
export const AccentTicker = ({
  items,
  tone = 'dark',
  speed = 2.2,
}: {
  items: string[];
  tone?: 'dark' | 'light';
  speed?: number;
}) => {
  const f = useCurrentFrame();
  const isDark = tone === 'dark';
  const offset = -((f * speed) % 900);
  const doubled = [...items, ...items, ...items];
  return (
    <div
      style={{
        width: '100%',
        overflow: 'hidden',
        borderTop: `1px solid ${isDark ? 'rgba(203,213,225,0.12)' : 'rgba(15,23,42,0.08)'}`,
        borderBottom: `1px solid ${isDark ? 'rgba(203,213,225,0.12)' : 'rgba(15,23,42,0.08)'}`,
        background: isDark ? 'rgba(12,18,29,0.55)' : 'rgba(255,255,255,0.7)',
        padding: '14px 0',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 36,
          whiteSpace: 'nowrap',
          transform: `translateX(${offset}px)`,
        }}
      >
        {doubled.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 18,
              fontFamily: UI_FONT,
              fontWeight: 700,
              fontSize: 22,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: isDark ? PALETTE.silverBright : PALETTE.inkMuted,
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: idx % 2 === 0 ? PALETTE.emerald : PALETTE.royalBlue,
              }}
            />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
};
