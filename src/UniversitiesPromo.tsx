// 90-second fast-paced promotional video featuring ALL 46 Ethiopian university logos
// for Wisdom Tower Academy — Past Year Exams, Free Trial, and Heavy Promotional Discount.
// Audio: Avicii background music bed + calm, band-limited iOS tactile UI SFX (zero trumpets).
import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Sfx} from './Sfx';
import {PALETTE} from './textpromo/theme';
import {SceneShell} from './textpromo/fx';
import {UNI_CUES, UNI_HITS} from './universities/cues';
import {UNI_DURATION_FRAMES, UNI_SCENE_BY_ID} from './universities/timeline';
import {
  UniBrandScene,
  UniHookScene,
  UniSpotlightScene,
  UniWallScene,
} from './universities/scenes/UniOpeningScenes';
import {
  UniLifeSaversScene,
  UniVaultScene,
  UniWaveOneScene,
  UniWaveTwoScene,
} from './universities/scenes/UniRosterAndAppScenes';
import {
  UniCtaScene,
  UniDiscountScene,
  UniFreeTrialScene,
} from './universities/scenes/UniClosingScenes';

export interface UniversitiesPromoProps {
  music?: string;
  musicVolume?: number;
  sfxVolume?: number;
}

const microImpulse = (f: number) => {
  let y = 0;
  let scale = 0;
  for (const [hitFrame, amp] of UNI_HITS) {
    const d = f - hitFrame;
    if (d >= 0 && d < 8) {
      const k = 1 - d / 8;
      y += Math.sin(d * 1.35) * amp * k * 0.4;
      scale = Math.max(scale, 0.0035 * k);
    }
  }
  return {y, scale};
};

export const UniversitiesPromo: React.FC<UniversitiesPromoProps> = ({
  music = 'avicci.mp3',
  musicVolume = 0.38,
  sfxVolume = 0.9,
}) => {
  const f = useCurrentFrame();
  const imp = microImpulse(f);

  const s1 = UNI_SCENE_BY_ID.uni_hook;
  const s2 = UNI_SCENE_BY_ID.uni_brand;
  const s3 = UNI_SCENE_BY_ID.uni_wall;
  const s4 = UNI_SCENE_BY_ID.uni_spotlight;
  const s5 = UNI_SCENE_BY_ID.uni_wave1;
  const s6 = UNI_SCENE_BY_ID.uni_wave2;
  const s7 = UNI_SCENE_BY_ID.uni_vault;
  const s8 = UNI_SCENE_BY_ID.uni_lifesavers;
  const s9 = UNI_SCENE_BY_ID.uni_trial;
  const s10 = UNI_SCENE_BY_ID.uni_discount;
  const s11 = UNI_SCENE_BY_ID.uni_cta;

  const isLightFrame =
    (f >= s3.from && f < s3.to) ||
    (f >= s5.from && f < s5.to) ||
    (f >= s8.from && f < s8.to) ||
    (f >= s10.from && f < s10.to);

  return (
    <AbsoluteFill style={{background: PALETTE.obsidian, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          transform: `translateY(${imp.y}px) scale(${1 + imp.scale})`,
        }}
      >
        <SceneShell from={s1.from} to={s1.to} tone={s1.tone} accent={s1.accent} transition="fade">
          <UniHookScene />
        </SceneShell>
        <SceneShell from={s2.from} to={s2.to} tone={s2.tone} accent={s2.accent} transition="iris">
          <UniBrandScene />
        </SceneShell>
        <SceneShell from={s3.from} to={s3.to} tone={s3.tone} accent={s3.accent} transition="rise">
          <UniWallScene />
        </SceneShell>
        <SceneShell from={s4.from} to={s4.to} tone={s4.tone} accent={s4.accent} transition="slide">
          <UniSpotlightScene />
        </SceneShell>
        <SceneShell from={s5.from} to={s5.to} tone={s5.tone} accent={s5.accent} transition="rise">
          <UniWaveOneScene />
        </SceneShell>
        <SceneShell from={s6.from} to={s6.to} tone={s6.tone} accent={s6.accent} transition="slide">
          <UniWaveTwoScene />
        </SceneShell>
        <SceneShell from={s7.from} to={s7.to} tone={s7.tone} accent={s7.accent} transition="iris">
          <UniVaultScene />
        </SceneShell>
        <SceneShell from={s8.from} to={s8.to} tone={s8.tone} accent={s8.accent} transition="rise">
          <UniLifeSaversScene />
        </SceneShell>
        <SceneShell from={s9.from} to={s9.to} tone={s9.tone} accent={s9.accent} transition="iris">
          <UniFreeTrialScene />
        </SceneShell>
        <SceneShell from={s10.from} to={s10.to} tone={s10.tone} accent={s10.accent} transition="rise">
          <UniDiscountScene />
        </SceneShell>
        <SceneShell from={s11.from} to={s11.to} tone={s11.tone} accent={s11.accent} transition="iris">
          <UniCtaScene />
        </SceneShell>
      </AbsoluteFill>

      {/* Top hairline progress indicator */}
      <div
        style={{
          position: 'absolute',
          top: 56,
          left: 56,
          right: 56,
          height: 5,
          borderRadius: 999,
          background: isLightFrame ? 'rgba(15, 23, 42, 0.12)' : 'rgba(203, 213, 225, 0.16)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${(f / UNI_DURATION_FRAMES) * 100}%`,
            borderRadius: 999,
            background: `linear-gradient(90deg, ${PALETTE.royalBlue}, ${PALETTE.emerald})`,
          }}
        />
      </div>

      {/* Smooth non-disturbing iOS tactile UI SFX layer (strictly zero trumpets) */}
      {sfxVolume > 0
        ? UNI_CUES.map(([name, at, volume], i) => (
            <Sfx key={`${name}-${at}-${i}`} name={name} at={at} volume={volume * sfxVolume} />
          ))
        : null}

      {/* Continuous 90s Avicii background music bed (public/avicci.mp3 is 151.2s, zero loop) */}
      {music && musicVolume > 0 ? (
        <Audio
          src={staticFile(music)}
          startFrom={45}
          volume={(fr) =>
            interpolate(
              fr,
              [0, 24, UNI_DURATION_FRAMES - 84, UNI_DURATION_FRAMES],
              [0, musicVolume, musicVolume, 0],
              {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
            )
          }
        />
      ) : null}
    </AbsoluteFill>
  );
};
