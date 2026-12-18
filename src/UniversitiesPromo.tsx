// Wisdom Tower Academy: all-46-universities promo. 2700 frames @ 60fps = 45s.
// v3: blurred silver backdrop, NO music, tiny fast-fading UI SFX, no green / sparkles / checks / progress bars,
// per-scene morph / skew / flip / iris transitions from different directions, beat-synced camera punch.
import './universities/silverTheme'; // keep first: recolors the shared palette before scenes load
import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {UNI_CUES} from './universities/cues';
import {UNI_SCENE_BY_ID} from './universities/timeline';
import {SilverBg} from './universities/SilverBg';
import {
  UniBrandScene,
  UniHookScene,
  UniSpotlightScene,
  UniWallScene,
} from './universities/scenes/UniOpeningScenes';
import {UniVaultScene, UniWaveTwoScene} from './universities/scenes/UniRosterAndAppScenes';
import {UniCtaScene, UniFreeTrialScene} from './universities/scenes/UniClosingScenes';
import {UniDiscountScene, UniLifeSaversScene, UniWaveOneScene} from './universities/scenes/UniDarkScenes';

export interface UniversitiesPromoProps {
  music?: string; // ignored: this promo has no music
  musicVolume?: number;
  sfxVolume?: number;
}

const CLAMP = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const c01 = (v: number) => Math.max(0, Math.min(1, v));

// Scenes are drawn light-on-dark; the .wt-ink layer inverts them to dark-on-silver. Logos are inverted back.
const CSS = `
.wt-ink{filter:invert(1) hue-rotate(180deg)}
.wt-ink img{filter:invert(1) hue-rotate(180deg)}
.wt-ink div:has(> img){background:#000 !important}
[class*="lucide-sparkles"],[class*="lucide-circle-check"],[class*="lucide-check-circle"]{display:none !important}
div[style*="height: 8px"][style*="overflow: hidden"]{display:none !important}
.wt-ink [style*="16, 185, 129"],.wt-ink [style*="52, 211, 153"],.wt-ink [style*="4, 120, 87"],.wt-ink [style*="5, 150, 105"]{filter:grayscale(1)}
`;

// ---------- transitions ----------
type Fx = (p: number) => React.CSSProperties;
const st = (transform: string, opacity = 1, blur = 0, clip?: string): React.CSSProperties => ({
  transform,
  opacity: c01(opacity),
  filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
  clipPath: clip,
});

const IN: Record<string, Fx> = {
  zoomBlur: (p) => st(`scale(${1.7 - 0.7 * p})`, p * 2.5, (1 - p) * 26),
  whipL: (p) => st(`translateX(${-(1 - p) * 125}%) skewX(${(1 - p) * 18}deg)`, 1, (1 - p) * 12),
  whipR: (p) => st(`translateX(${(1 - p) * 125}%) skewX(${-(1 - p) * 18}deg)`, 1, (1 - p) * 12),
  dropBounce: (p) => st(`translateY(${-(1 - p) * 135}%) rotate(${-(1 - p) * 8}deg)`),
  riseTilt: (p) => st(`translateY(${(1 - p) * 115}%) rotate(${(1 - p) * 7}deg) scale(${0.88 + 0.12 * p})`),
  diagBR: (p) => st(`translate(${(1 - p) * 105}%, ${(1 - p) * 75}%) rotate(${(1 - p) * 15}deg)`),
  diagTL: (p) => st(`translate(${-(1 - p) * 105}%, ${-(1 - p) * 75}%) rotate(${-(1 - p) * 13}deg)`),
  flipY: (p) => st(`perspective(1500px) rotateY(${-(1 - p) * 88}deg) scale(${0.88 + 0.12 * p})`, p * 3),
  spinZoom: (p) => st(`rotate(${-(1 - p) * 30}deg) scale(${0.3 + 0.7 * p})`, p * 2.5, (1 - p) * 10),
  splitReveal: (p) => st('none', 1, 0, `inset(${(1 - p) * 50}% 0 ${(1 - p) * 50}% 0 round ${(1 - p) * 90}px)`),
  circleReveal: (p) => st('none', 1, 0, `circle(${p * 160}% at 80% 88%)`),
};

const OUT: Record<string, Fx> = {
  upTilt: (p) => st(`translateY(${-p * 120}%) rotate(${-p * 6}deg)`, 1 - p * 0.3),
  left: (p) => st(`translateX(${-p * 125}%) skewX(${-p * 16}deg)`, 1, p * 10),
  right: (p) => st(`translateX(${p * 125}%) skewX(${p * 16}deg)`, 1, p * 10),
  down: (p) => st(`translateY(${p * 120}%) rotate(${p * 7}deg)`),
  shrinkBlur: (p) => st(`scale(${1 - 0.5 * p}) rotate(${p * 12}deg)`, 1 - p * 1.2, p * 22),
  zoomThrough: (p) => st(`scale(${1 + 1.3 * p})`, 1 - p * 1.1, p * 26),
  flip: (p) => st(`perspective(1500px) rotateY(${p * 85}deg)`, 1 - p * 1.2),
  split: (p) => st('none', 1, 0, `inset(0 ${p * 50}% 0 ${p * 50}% round ${p * 90}px)`),
};

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_BACK = Easing.out(Easing.back(1.7));
const EASE_IN = Easing.bezier(0.7, 0, 0.84, 0);

const IN_LEN = 16;
const OUT_START = 4; // frames before `to`
const OUT_LEN = 14;

const Shell = ({
  from,
  to,
  tin,
  tout,
  children,
}: {
  from: number;
  to: number;
  tin: keyof typeof IN;
  tout?: keyof typeof OUT;
  children: React.ReactNode;
}) => {
  const f = useCurrentFrame();
  const endF = tout ? to - OUT_START + OUT_LEN : to;
  if (f < from || f > endF) return null;
  const pin = interpolate(f, [from, from + IN_LEN], [0, 1], {
    ...CLAMP,
    easing: tin === 'dropBounce' ? EASE_BACK : EASE_OUT,
  });
  const pout = tout
    ? interpolate(f, [to - OUT_START, to - OUT_START + OUT_LEN], [0, 1], {...CLAMP, easing: EASE_IN})
    : 0;
  const style = pout > 0 && tout ? OUT[tout](pout) : IN[tin](pin);
  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};

// Ink iris: a dark circle swallows the screen from one point, then opens up from another.
const INK = '#0E1116';
const MAXR = 2400;
const InkWipe = ({t, a, b}: {t: number; a: [number, number]; b: [number, number]}) => {
  const f = useCurrentFrame();
  if (f < t - 12 || f > t + 16) return null;
  if (f <= t + 2) {
    const r = interpolate(f, [t - 12, t], [0, 1], {...CLAMP, easing: Easing.bezier(0.65, 0, 0.35, 1)}) * MAXR;
    return (
      <AbsoluteFill style={{background: INK, clipPath: `circle(${r}px at ${a[0]}px ${a[1]}px)`}} />
    );
  }
  const r = interpolate(f, [t + 2, t + 16], [0, 1], {...CLAMP, easing: Easing.bezier(0.65, 0, 0.35, 1)}) * MAXR;
  const mask = `radial-gradient(circle at ${b[0]}px ${b[1]}px, transparent ${r}px, #000 ${r + 1}px)`;
  return <AbsoluteFill style={{background: INK, WebkitMaskImage: mask, maskImage: mask}} />;
};

// ---------- camera ----------
const PUNCH_NAMES = ['ios-pop', 'ios-card', 'ios-toggle', 'ios-thud', 'ios-bubble'];
const PUNCH = UNI_CUES.filter(([n]) => PUNCH_NAMES.includes(n)).map(([, at], i) => ({
  at: at + 2,
  dir: i % 2 ? 1 : -1,
}));

const camera = (f: number) => {
  let s = 1.012 + Math.sin(f / 90) * 0.008;
  let r = Math.sin(f / 55) * 0.35;
  let x = Math.sin(f / 70) * 8;
  let y = Math.cos(f / 83) * 8;
  for (const p of PUNCH) {
    const d = f - p.at;
    if (d >= 0 && d < 14) {
      const k = Math.pow(1 - d / 14, 2);
      s += 0.024 * k;
      r += p.dir * 0.8 * k;
      y -= 12 * k;
    }
  }
  return `translate(${x}px, ${y}px) rotate(${r}deg) scale(${s})`;
};

// ---------- tiny SFX ----------
const MAXLEN: Record<string, number> = {
  'ios-tick': 5,
  'ios-tap': 6,
  'ios-type': 5,
  'ios-type-2': 5,
  'ios-type-3': 5,
  'ios-pop': 8,
  'ios-toggle': 8,
  'ios-card': 9,
  'ios-bubble': 9,
  'ios-swipe': 10,
  'ios-thud': 9,
};

const ShortSfx = ({name, at, volume}: {name: string; at: number; volume: number}) => {
  const len = MAXLEN[name] ?? 8;
  return (
    <Sequence from={Math.max(0, Math.round(at))} durationInFrames={len} layout="none">
      <Audio
        src={staticFile(`sfx/${name}.wav`)}
        volume={(fr) => volume * Math.min(1, (len - fr) / (len * 0.6))}
      />
    </Sequence>
  );
};

export const UniversitiesPromo: React.FC<UniversitiesPromoProps> = ({sfxVolume = 1.0}) => {
  const f = useCurrentFrame();
  const S = UNI_SCENE_BY_ID;

  return (
    <AbsoluteFill style={{background: '#C4CAD3', overflow: 'hidden'}}>
      <style>{CSS}</style>
      <SilverBg />

      <AbsoluteFill className="wt-ink" style={{transform: camera(f)}}>
        <Shell from={S.uni_hook.from} to={S.uni_hook.to} tin="zoomBlur" tout="left">
          <UniHookScene />
        </Shell>
        <Shell from={S.uni_brand.from} to={S.uni_brand.to} tin="whipR" tout="upTilt">
          <UniBrandScene />
        </Shell>
        <Shell from={S.uni_wall.from} to={S.uni_wall.to} tin="circleReveal" tout="shrinkBlur">
          <UniWallScene />
        </Shell>
        <Shell from={S.uni_spotlight.from} to={S.uni_spotlight.to} tin="diagTL" tout="right">
          <UniSpotlightScene />
        </Shell>
        <Shell from={S.uni_wave1.from} to={S.uni_wave1.to} tin="flipY" tout="down">
          <UniWaveOneScene />
        </Shell>
        <Shell from={S.uni_wave2.from} to={S.uni_wave2.to} tin="dropBounce" tout="zoomThrough">
          <UniWaveTwoScene />
        </Shell>
        <Shell from={S.uni_vault.from} to={S.uni_vault.to} tin="spinZoom" tout="split">
          <UniVaultScene />
        </Shell>
        <Shell from={S.uni_lifesavers.from} to={S.uni_lifesavers.to} tin="riseTilt" tout="left">
          <UniLifeSaversScene />
        </Shell>
        <Shell from={S.uni_trial.from} to={S.uni_trial.to} tin="diagBR" tout="flip">
          <UniFreeTrialScene />
        </Shell>
        <Shell from={S.uni_discount.from} to={S.uni_discount.to} tin="splitReveal" tout="upTilt">
          <UniDiscountScene />
        </Shell>
        <Shell from={S.uni_cta.from} to={S.uni_cta.to} tin="zoomBlur">
          <UniCtaScene />
        </Shell>
      </AbsoluteFill>

      {/* Ink iris wipes at three scene changes (circle morphs from different corners) */}
      <InkWipe t={S.uni_spotlight.from} a={[1080, 0]} b={[0, 1920]} />
      <InkWipe t={S.uni_vault.from} a={[0, 1500]} b={[1080, 300]} />
      <InkWipe t={S.uni_discount.from} a={[540, 1920]} b={[900, 0]} />

      {sfxVolume > 0
        ? UNI_CUES.map(([name, at, volume], i) => (
            <ShortSfx
              key={`${name}-${at}-${i}`}
              name={name}
              at={at + (name === 'ios-swipe' ? 5 : 0)}
              volume={volume * sfxVolume}
            />
          ))
        : null}
    </AbsoluteFill>
  );
};
