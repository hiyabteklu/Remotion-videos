// Wisdom Tower Academy: all-46-universities promo. 2700 frames @ 60fps = 45s.
// Galaxy background, quiet Avicii bed, tight UI SFX, no sparkles / check marks / progress bars.
import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Sfx} from './Sfx';
import {UNI_CUES, UNI_HITS} from './universities/cues';
import {UNI_DURATION_FRAMES, UNI_SCENE_BY_ID} from './universities/timeline';
import {Galaxy} from './universities/Galaxy';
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
  music?: string;
  musicVolume?: number;
  sfxVolume?: number;
}

const CLAMP = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

// Hides leftover sparkle + green check icons and the spotlight progress hairline.
const CLEAN_CSS = `
[class*="lucide-sparkles"],[class*="lucide-circle-check"],[class*="lucide-check-circle"]{display:none !important}
div[style*="height: 8px"][style*="overflow: hidden"]{display:none !important}
`;

const microImpulse = (f: number) => {
  let y = 0;
  let scale = 0;
  for (const [hitFrame, amp] of UNI_HITS) {
    const d = f - hitFrame;
    if (d >= 0 && d < 12) {
      const k = 1 - d / 12;
      y += Math.sin(d * 0.9) * amp * k * 0.4;
      scale = Math.max(scale, 0.0035 * k);
    }
  }
  return {y, scale};
};

// Transparent scene shell: quick enter, quick exit, no backdrop (the galaxy stays put underneath).
const Shell = ({
  from,
  to,
  kind,
  children,
}: {
  from: number;
  to: number;
  kind: 'rise' | 'slide' | 'zoom';
  children: React.ReactNode;
}) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  const inP =
    from === 0
      ? 1
      : interpolate(f, [from, from + 10], [0, 1], {...CLAMP, easing: Easing.bezier(0.16, 1, 0.3, 1)});
  const outP = interpolate(f, [to - 6, to], [0, 1], CLAMP);
  const transform =
    kind === 'rise'
      ? `translateY(${(1 - inP) * 60}px)`
      : kind === 'slide'
      ? `translateX(${(1 - inP) * 70}px)`
      : `scale(${0.94 + 0.06 * inP})`;
  return (
    <AbsoluteFill style={{opacity: Math.min(1, inP * 1.5) * (1 - outP), transform}}>{children}</AbsoluteFill>
  );
};

export const UniversitiesPromo: React.FC<UniversitiesPromoProps> = ({
  music = 'avicci.mp3',
  musicVolume = 0.12,
  sfxVolume = 1.0,
}) => {
  const f = useCurrentFrame();
  const imp = microImpulse(f);
  const S = UNI_SCENE_BY_ID;

  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <style>{CLEAN_CSS}</style>
      <Galaxy />

      <AbsoluteFill style={{transform: `translateY(${imp.y}px) scale(${1 + imp.scale})`}}>
        <Shell from={S.uni_hook.from} to={S.uni_hook.to} kind="zoom">
          <UniHookScene />
        </Shell>
        <Shell from={S.uni_brand.from} to={S.uni_brand.to} kind="zoom">
          <UniBrandScene />
        </Shell>
        <Shell from={S.uni_wall.from} to={S.uni_wall.to} kind="rise">
          <UniWallScene />
        </Shell>
        <Shell from={S.uni_spotlight.from} to={S.uni_spotlight.to} kind="slide">
          <UniSpotlightScene />
        </Shell>
        <Shell from={S.uni_wave1.from} to={S.uni_wave1.to} kind="rise">
          <UniWaveOneScene />
        </Shell>
        <Shell from={S.uni_wave2.from} to={S.uni_wave2.to} kind="slide">
          <UniWaveTwoScene />
        </Shell>
        <Shell from={S.uni_vault.from} to={S.uni_vault.to} kind="zoom">
          <UniVaultScene />
        </Shell>
        <Shell from={S.uni_lifesavers.from} to={S.uni_lifesavers.to} kind="rise">
          <UniLifeSaversScene />
        </Shell>
        <Shell from={S.uni_trial.from} to={S.uni_trial.to} kind="zoom">
          <UniFreeTrialScene />
        </Shell>
        <Shell from={S.uni_discount.from} to={S.uni_discount.to} kind="rise">
          <UniDiscountScene />
        </Shell>
        <Shell from={S.uni_cta.from} to={S.uni_cta.to} kind="zoom">
          <UniCtaScene />
        </Shell>
      </AbsoluteFill>

      {sfxVolume > 0
        ? UNI_CUES.map(([name, at, volume], i) => (
            <Sfx key={`${name}-${at}-${i}`} name={name} at={at} volume={volume * sfxVolume} durationInFrames={90} />
          ))
        : null}

      {music && musicVolume > 0 ? (
        <Audio
          src={staticFile(music)}
          startFrom={90}
          volume={(fr) =>
            interpolate(fr, [0, 30, UNI_DURATION_FRAMES - 150, UNI_DURATION_FRAMES], [0, musicVolume, musicVolume, 0], CLAMP)
          }
        />
      ) : null}
    </AbsoluteFill>
  );
};
