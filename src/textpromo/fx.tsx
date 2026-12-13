// Premium Apple-Keynote kinetic typography & iOS UI motion toolkit for Wisdom Tower Academy.
// All animations are frame-driven, clamped, and spring/bezier eased (zero linear opacity fades).
import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {loadFont as loadJakarta} from '@remotion/google-fonts/PlusJakartaSans';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadEthiopic} from '@remotion/google-fonts/NotoSansEthiopic';
import {PALETTE} from './theme';
import {fitTextSize} from './widths';

const jakartaLoaded = loadJakarta('normal', {
  weights: ['500', '600', '700', '800'],
  subsets: ['latin'],
});
const interLoaded = loadInter('normal', {
  weights: ['400', '500', '600', '700'],
  subsets: ['latin'],
});
const ethiopicLoaded = loadEthiopic('normal', {
  weights: ['500', '600', '700', '800'],
  subsets: ['ethiopic'],
});

export const DISPLAY_FONT = `${jakartaLoaded.fontFamily}, ${ethiopicLoaded.fontFamily}, sans-serif`;
export const UI_FONT = `${interLoaded.fontFamily}, ${ethiopicLoaded.fontFamily}, sans-serif`;
export const AMHARIC_FONT = `${ethiopicLoaded.fontFamily}, ${jakartaLoaded.fontFamily}, sans-serif`;

const CLAMP = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

export const easeOut = (f: number, start: number, len = 14) =>
  interpolate(f, [start, start + len], [0, 1], {
    ...CLAMP,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

export const easeInOut = (f: number, start: number, len = 14) =>
  interpolate(f, [start, start + len], [0, 1], {
    ...CLAMP,
    easing: Easing.bezier(0.65, 0, 0.35, 1),
  });

export const useSpringIn = (at: number, damping = 16, stiffness = 170, mass = 0.8) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < at) return 0;
  return spring({frame: f - at, fps, config: {damping, stiffness, mass}});
};

export const fit = fitTextSize;

// ---------- Five-layer atmospheric stage (Background Mesh + Subtle Grid + Grain + Vignette) ----------
export const StageBackdrop = ({
  tone,
  accent,
}: {
  tone: 'dark' | 'light';
  accent: 'emerald' | 'blue' | 'silver';
}) => {
  const f = useCurrentFrame();
  const driftX = Math.sin(f / 46) * 48;
  const driftY = Math.cos(f / 54) * 40;
  const isDark = tone === 'dark';

  const heroColor =
    accent === 'emerald'
      ? PALETTE.emerald
      : accent === 'blue'
      ? PALETTE.royalBlue
      : PALETTE.silver;

  const secondaryColor =
    accent === 'emerald' ? PALETTE.royalBlue : PALETTE.emerald;

  return (
    <AbsoluteFill
      style={{
        background: isDark
          ? `linear-gradient(168deg, ${PALETTE.obsidian} 0%, ${PALETTE.charcoal} 55%, #05070C 100%)`
          : `linear-gradient(168deg, ${PALETTE.white} 0%, ${PALETTE.alabaster} 55%, #EBF0F6 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* Subtle architectural hairline grid */}
      <AbsoluteFill
        style={{
          backgroundImage: isDark
            ? 'linear-gradient(rgba(203,213,225,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(203,213,225,0.035) 1px, transparent 1px)'
            : 'linear-gradient(rgba(15,23,42,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.04) 1px, transparent 1px)',
          backgroundSize: '84px 84px',
          backgroundPosition: `${f * 0.22}px ${f * 0.32}px`,
        }}
      />

      {/* Primary ambient studio rim light (single restrained hero glow) */}
      <div
        style={{
          position: 'absolute',
          left: 140 + driftX,
          top: 180 + driftY,
          width: 820,
          height: 820,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${heroColor} 0%, transparent 70%)`,
          opacity: isDark ? 0.16 : 0.085,
          filter: 'blur(90px)',
        }}
      />

      {/* Deep secondary counterbalance wash */}
      <div
        style={{
          position: 'absolute',
          right: -180 - driftX * 0.6,
          bottom: 120 - driftY * 0.6,
          width: 740,
          height: 740,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${secondaryColor} 0%, transparent 70%)`,
          opacity: isDark ? 0.1 : 0.06,
          filter: 'blur(110px)',
        }}
      />

      {/* Top brushed-silver light sheen */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: isDark
            ? 'radial-gradient(ellipse 90% 45% at 50% 0%, rgba(226,232,240,0.07), transparent 72%)'
            : 'radial-gradient(ellipse 90% 45% at 50% 0%, rgba(255,255,255,0.9), transparent 70%)',
        }}
      />
    </AbsoluteFill>
  );
};

// Subtle cinematic finish overlay (vignette + ultra-fine luminance sheen)
export const StudioFinish = ({tone}: {tone: 'dark' | 'light'}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background:
        tone === 'dark'
          ? 'radial-gradient(ellipse at 50% 48%, transparent 56%, rgba(3,5,10,0.58) 100%)'
          : 'radial-gradient(ellipse at 50% 48%, transparent 62%, rgba(15,23,42,0.08) 100%)',
    }}
  />
);

// ---------- Scene Wrapper with Smooth Editorial Transition & Faster Exit ----------
export type TransitionKind = 'fade' | 'rise' | 'slide' | 'iris';

export const SceneShell = ({
  from,
  to,
  tone,
  accent,
  transition = 'rise',
  children,
}: {
  from: number;
  to: number;
  tone: 'dark' | 'light';
  accent: 'emerald' | 'blue' | 'silver';
  transition?: TransitionKind;
  children: React.ReactNode;
}) => {
  const f = useCurrentFrame();
  const lead = from === 0 ? 0 : 10;
  if (f < from - lead || f > to + 8) return null;

  const enterP = from === 0 ? 1 : easeInOut(f, from - lead, 14);
  const exitP = easeInOut(f, to - 8, 9);
  const drift = interpolate(f, [from, to], [0, 1], {
    ...CLAMP,
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });

  const containerStyle: React.CSSProperties = {
    overflow: 'hidden',
  };

  if (transition === 'rise') {
    containerStyle.transform = `translateY(${(1 - enterP) * 120}px) scale(${0.96 + 0.04 * enterP})`;
    containerStyle.opacity = enterP * (1 - exitP * 0.92);
  } else if (transition === 'slide') {
    containerStyle.transform = `translateX(${(1 - enterP) * 140}px) scale(${0.97 + 0.03 * enterP})`;
    containerStyle.opacity = enterP * (1 - exitP * 0.92);
  } else if (transition === 'iris') {
    containerStyle.clipPath = `inset(${(1 - enterP) * 8}% ${(1 - enterP) * 6}% ${(1 - enterP) * 8}% ${(1 - enterP) * 6}% round ${(1 - enterP) * 64}px)`;
    containerStyle.opacity = Math.min(1, enterP * 1.4) * (1 - exitP * 0.92);
  } else {
    containerStyle.opacity = enterP * (1 - exitP * 0.92);
  }

  return (
    <AbsoluteFill style={containerStyle}>
      <StageBackdrop tone={tone} accent={accent} />
      <AbsoluteFill
        style={{
          transform: `scale(${1 + 0.018 * drift}) translateY(${-exitP * 24}px)`,
        }}
      >
        {children}
      </AbsoluteFill>
      <StudioFinish tone={tone} />
    </AbsoluteFill>
  );
};

// ---------- Typography Components ----------
export const Eyebrow = ({
  text,
  at,
  tone = 'dark',
  accentColor,
}: {
  text: string;
  at: number;
  tone?: 'dark' | 'light';
  accentColor?: string;
}) => {
  const f = useCurrentFrame();
  const p = easeOut(f, at, 12);
  const color = accentColor ?? (tone === 'dark' ? PALETTE.silver : PALETTE.inkMuted);
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 14,
        opacity: p,
        transform: `translateY(${(1 - p) * 20}px)`,
        padding: '10px 24px',
        borderRadius: 999,
        background:
          tone === 'dark' ? 'rgba(203,213,225,0.08)' : 'rgba(15,23,42,0.05)',
        border: `1px solid ${
          tone === 'dark' ? 'rgba(203,213,225,0.18)' : 'rgba(15,23,42,0.10)'
        }`,
      }}
    >
      <span
        style={{
          width: 9,
          height: 9,
          borderRadius: '50%',
          background: accentColor ?? PALETTE.emerald,
        }}
      />
      <span
        style={{
          fontFamily: UI_FONT,
          fontWeight: 700,
          fontSize: 25,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color,
        }}
      >
        {text}
      </span>
    </div>
  );
};

// Smooth masked headline reveal (opacity + translateY + subtle scale settle)
export const MaskedTitle = ({
  text,
  at,
  size = 92,
  color,
  align = 'center',
  font = DISPLAY_FONT,
  weight = 800,
  letterSpacing = '-0.03em',
  lineHeight = 1.08,
}: {
  text: string;
  at: number;
  size?: number;
  color: string;
  align?: 'left' | 'center';
  font?: string;
  weight?: number;
  letterSpacing?: string;
  lineHeight?: number;
}) => {
  const f = useCurrentFrame();
  const p = easeOut(f, at, 14);
  return (
    <div style={{overflow: 'hidden', padding: '4px 0'}}>
      <div
        style={{
          fontFamily: font,
          fontWeight: weight,
          fontSize: size,
          lineHeight,
          letterSpacing,
          color,
          textAlign: align,
          opacity: p,
          transform: `translateY(${(1 - p) * 56}px) scale(${0.96 + 0.04 * p})`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

// Crisp Apple-style typewriter line with blinking emerald/blue hairline cursor
export const TypewriterLine = ({
  text,
  at,
  framesPerChar = 2.2,
  size = 96,
  color,
  cursorColor = PALETTE.emerald,
  font = DISPLAY_FONT,
  holdCursorAfter = 22,
}: {
  text: string;
  at: number;
  framesPerChar?: number;
  size?: number;
  color: string;
  cursorColor?: string;
  font?: string;
  holdCursorAfter?: number;
}) => {
  const f = useCurrentFrame();
  const chars = Array.from(text);
  const elapsed = Math.max(0, f - at);
  const visibleCount = Math.min(chars.length, Math.floor(elapsed / framesPerChar));
  const doneFrame = at + Math.ceil(chars.length * framesPerChar);
  const showCursor = f >= at && f < doneFrame + holdCursorAfter;
  const cursorOpacity = showCursor ? (Math.floor((f - at) / 8) % 2 === 0 ? 1 : 0.25) : 0;
  const enterP = easeOut(f, at, 8);

  return (
    <div
      style={{
        fontFamily: font,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.08,
        letterSpacing: '-0.03em',
        color,
        textAlign: 'center',
        opacity: enterP,
        transform: `translateY(${(1 - enterP) * 18}px)`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <span>{chars.slice(0, visibleCount).join('')}</span>
      {showCursor ? (
        <span
          style={{
            display: 'inline-block',
            width: 5,
            height: size * 0.88,
            marginLeft: 8,
            borderRadius: 4,
            background: cursorColor,
            opacity: cursorOpacity,
          }}
        />
      ) : null}
    </div>
  );
};

// Official Wisdom Tower Logo in obsidian + brushed-silver squircle.
// Desaturates the tiny cyan artifact in logo.png so it renders pure platinum-white on obsidian.
export const BrandMark = ({
  size = 180,
  at = 0,
  glowColor = PALETTE.emerald,
}: {
  size?: number;
  at?: number;
  glowColor?: string;
}) => {
  const f = useCurrentFrame();
  const s = useSpringIn(at, 15, 160);
  const breathe = Math.sin((f - at) / 22) * 4;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.25),
        background: 'linear-gradient(145deg, #131B2A 0%, #05070B 100%)',
        border: '1.5px solid rgba(226, 232, 240, 0.24)',
        boxShadow: `0 24px 64px rgba(0,0,0,0.6), 0 0 70px ${glowColor}33, inset 0 1px 0 rgba(255,255,255,0.22)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: Math.round(size * 0.14),
        boxSizing: 'border-box',
        opacity: Math.min(1, s * 1.4),
        transform: `scale(${0.75 + 0.25 * s}) translateY(${breathe}px)`,
      }}
    >
      <Img
        src={staticFile('logo.png')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          filter: 'grayscale(1) brightness(1.2) contrast(1.08)',
        }}
      />
    </div>
  );
};

// ---------- Tactile iOS UI Components ----------
export const GlassCard = ({
  at,
  tone = 'dark',
  accentBorder,
  children,
  style,
}: {
  at: number;
  tone?: 'dark' | 'light';
  accentBorder?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) => {
  const f = useCurrentFrame();
  const s = useSpringIn(at, 16, 175, 0.78);
  const breathe = f > at + 16 ? Math.sin((f - at) / 26) * 3 : 0;
  const isDark = tone === 'dark';

  return (
    <div
      style={{
        background: isDark
          ? 'linear-gradient(145deg, rgba(22, 31, 48, 0.88), rgba(11, 16, 28, 0.92))'
          : 'linear-gradient(145deg, rgba(255, 255, 255, 0.96), rgba(244, 247, 250, 0.92))',
        border: `1.5px solid ${
          accentBorder ?? (isDark ? PALETTE.slateBorder : PALETTE.lightBorder)
        }`,
        borderRadius: 28,
        boxShadow: isDark
          ? '0 22px 54px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255,255,255,0.10)'
          : '0 20px 48px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255,255,255,0.9)',
        opacity: Math.min(1, s * 1.5),
        transform: `translateY(${(1 - s) * 44 + breathe}px) scale(${0.92 + 0.08 * s})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Animated iOS Switch (slides smoothly from brushed silver to Emerald Green)
export const IosSwitch = ({
  toggleAt,
  labelEn,
  labelAm,
  tone = 'light',
}: {
  toggleAt: number;
  labelEn: string;
  labelAm: string;
  tone?: 'dark' | 'light';
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const onP =
    f < toggleAt
      ? 0
      : spring({frame: f - toggleAt, fps, config: {damping: 15, stiffness: 210, mass: 0.7}});
  const isOn = onP > 0.5;
  const isDark = tone === 'dark';

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 24,
        padding: '20px 28px',
        borderRadius: 26,
        background: isDark ? 'rgba(18,27,43,0.92)' : '#FFFFFF',
        border: `1.5px solid ${
          isOn
            ? 'rgba(16, 185, 129, 0.45)'
            : isDark
            ? PALETTE.slateBorder
            : PALETTE.lightBorder
        }`,
        boxShadow: isOn
          ? '0 14px 36px rgba(16, 185, 129, 0.16)'
          : '0 12px 32px rgba(15, 23, 42, 0.06)',
        width: 820,
        boxSizing: 'border-box',
      }}
    >
      <div>
        <div
          style={{
            fontFamily: DISPLAY_FONT,
            fontWeight: 700,
            fontSize: 32,
            color: isDark ? PALETTE.white : PALETTE.inkDark,
          }}
        >
          {labelEn}
        </div>
        <div
          style={{
            fontFamily: AMHARIC_FONT,
            fontWeight: 600,
            fontSize: 25,
            color: isOn
              ? isDark
                ? PALETTE.emeraldBright
                : PALETTE.emeraldDeep
              : isDark
              ? PALETTE.silverMuted
              : PALETTE.inkMuted,
            marginTop: 4,
          }}
        >
          {labelAm}
        </div>
      </div>

      {/* Authentic iOS track + thumb */}
      <div
        style={{
          width: 112,
          height: 64,
          borderRadius: 999,
          background: isOn ? PALETTE.emerald : isDark ? '#273247' : '#CBD5E1',
          padding: 6,
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: '50%',
            background: '#FFFFFF',
            boxShadow: '0 4px 12px rgba(0,0,0,0.22)',
            transform: `translateX(${onP * 48}px) scale(${1 + Math.sin(onP * Math.PI) * 0.08})`,
          }}
        />
      </div>
    </div>
  );
};

// Animated circular iOS metric ring
export const MetricRing = ({
  value,
  max = 100,
  suffix = '',
  labelEn,
  labelAm,
  color,
  at,
  size = 176,
}: {
  value: number;
  max?: number;
  suffix?: string;
  labelEn: string;
  labelAm: string;
  color: string;
  at: number;
  size?: number;
}) => {
  const f = useCurrentFrame();
  const p = easeOut(f, at, 26);
  const current = Math.round(value * p);
  const r = size * 0.4;
  const c = 2 * Math.PI * r;
  const fill = (value / max) * p;

  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: 220}}>
      <div style={{position: 'relative', width: size, height: size}}>
        <svg width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="rgba(203,213,225,0.14)"
            strokeWidth={12}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={12}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - fill)}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: UI_FONT,
            fontWeight: 800,
            fontSize: 40,
            fontVariantNumeric: 'tabular-nums',
            color: PALETTE.white,
          }}
        >
          {current}
          {suffix}
        </div>
      </div>
      <div
        style={{
          fontFamily: DISPLAY_FONT,
          fontWeight: 700,
          fontSize: 24,
          color: PALETTE.silverBright,
          marginTop: 10,
          textAlign: 'center',
        }}
      >
        {labelEn}
      </div>
      <div
        style={{
          fontFamily: AMHARIC_FONT,
          fontWeight: 600,
          fontSize: 21,
          color: PALETTE.silverMuted,
          marginTop: 2,
          textAlign: 'center',
        }}
      >
        {labelAm}
      </div>
    </div>
  );
};

// Sleek Titanium / Brushed-Silver Phone Frame with Ken Burns pan on real app screenshots
export const TitaniumPhone = ({
  images,
  switchAt,
  at,
  width = 456,
  height = 920,
  tone = 'dark',
}: {
  images: string[];
  switchAt?: number;
  at: number;
  width?: number;
  height?: number;
  tone?: 'dark' | 'light';
}) => {
  const f = useCurrentFrame();
  const s = useSpringIn(at, 16, 145, 0.85);
  const float = Math.sin((f - at) / 24) * 8;
  const activeIdx = switchAt !== undefined && f >= switchAt && images.length > 1 ? 1 : 0;

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 68,
        padding: 13,
        boxSizing: 'border-box',
        background: 'linear-gradient(145deg, #CBD5E1 0%, #64748B 38%, #1E293B 68%, #94A3B8 100%)',
        boxShadow:
          tone === 'dark'
            ? '0 36px 90px rgba(0, 0, 0, 0.68), 0 0 0 1px rgba(255,255,255,0.22)'
            : '0 34px 80px rgba(15, 23, 42, 0.22), 0 0 0 1px rgba(15,23,42,0.10)',
        opacity: Math.min(1, s * 1.5),
        transform: `translateY(${(1 - s) * 140 + float}px) scale(${0.9 + 0.1 * s})`,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 56,
          background: '#05070B',
          overflow: 'hidden',
          position: 'relative',
          border: '2px solid #020408',
        }}
      >
        {images.map((src, i) => {
          const localStart = i === 0 ? at : switchAt ?? at;
          const kb = interpolate(f, [localStart, localStart + 180], [1.01, 1.07], {
            ...CLAMP,
            easing: Easing.bezier(0.25, 0.1, 0.25, 1),
          });
          const panY = interpolate(f, [localStart, localStart + 180], [0, -18], {
            ...CLAMP,
            easing: Easing.bezier(0.25, 0.1, 0.25, 1),
          });
          const op =
            images.length === 1
              ? 1
              : i === activeIdx
              ? i === 0
                ? 1
                : easeOut(f, switchAt ?? at, 12)
              : i === 0 && activeIdx === 1
              ? 1 - easeOut(f, switchAt ?? at, 12)
              : 0;
          return (
            <Img
              key={src}
              src={staticFile(src)}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'top center',
                opacity: op,
                transform: `scale(${kb}) translateY(${panY}px)`,
              }}
            />
          );
        })}

        {/* Subtle glass reflection sweep */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(125deg, rgba(255,255,255,0.11) 0%, transparent 32%, transparent 72%, rgba(255,255,255,0.05) 100%)',
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
};

// Smooth iOS Picker / Odometer digits for the 300 ETB pricing reveal
export const OdometerDigits = ({
  value,
  at,
  hold = 44,
  size = 240,
  color = PALETTE.white,
}: {
  value: string;
  at: number;
  hold?: number;
  size?: number;
  color?: string;
}) => {
  const f = useCurrentFrame();
  const rowH = Math.round(size * 1.08);
  return (
    <div style={{display: 'inline-flex', alignItems: 'center', justifyContent: 'center'}}>
      {value.split('').map((digit, i) => {
        const target = Number(digit);
        const spins = 10 + i * 10;
        const p = interpolate(f, [at, at + hold + i * 6], [0, 1], {
          ...CLAMP,
          easing: Easing.bezier(0.18, 0.88, 0.24, 1.02),
        });
        const pos = p * (spins + target);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              height: rowH,
              width: Math.round(size * 0.62),
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            {[-1, 0, 1].map((offset) => {
              const n = Math.floor(pos) + offset;
              return (
                <span
                  key={offset}
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: (n - pos) * rowH,
                    lineHeight: `${rowH}px`,
                    textAlign: 'center',
                    fontFamily: DISPLAY_FONT,
                    fontWeight: 800,
                    fontSize: size,
                    fontVariantNumeric: 'tabular-nums',
                    color,
                  }}
                >
                  {((n % 10) + 10) % 10}
                </span>
              );
            })}
          </span>
        );
      })}
    </div>
  );
};
