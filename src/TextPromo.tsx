// 60-second premium bilingual (English + Amharic) promotional video for Wisdom Tower Academy.
// Aesthetic: Obsidian Black, Pure White, Brushed Silver, Emerald Green, Sapphire Royal Blue (zero yellow/cyan).
// Sound design: Soft iOS tactile UI foley (bubble pops, muted keystrokes, crown ticks, velvet swipes) blended calmly with music.
import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Sfx} from './Sfx';
import {CUES, HITS} from './textpromo/cues';
import {DURATION_FRAMES, PALETTE, SCENE_BY_ID} from './textpromo/theme';
import {SceneShell} from './textpromo/fx';
import {BrandRevealScene, HookScene, ProblemScene} from './textpromo/scenes/OpeningScenes';
import {LevelsScene, LifeSaversScene, SmarterScene} from './textpromo/scenes/FeatureScenes';
import {CtaScene, PricingScene, RewardsScene} from './textpromo/scenes/ClosingScenes';

export interface TextPromoProps {
  music?: string;
  musicVolume?: number;
  sfxVolume?: number;
}

const microImpulse = (f: number) => {
  let y = 0;
  let scale = 0;
  for (const [hitFrame, amp] of HITS) {
    const d = f - hitFrame;
    if (d >= 0 && d < 8) {
      const k = 1 - d / 8;
      y += Math.sin(d * 1.4) * amp * k * 0.45;
      scale = Math.max(scale, 0.004 * k);
    }
  }
  return {y, scale};
};

export const TextPromo: React.FC<TextPromoProps> = ({
  music = 'avicci.mp3',
  musicVolume = 0.36,
  sfxVolume = 1.0,
}) => {
  const f = useCurrentFrame();
  const imp = microImpulse(f);

  const s1 = SCENE_BY_ID.hook;
  const s2 = SCENE_BY_ID.problem;
  const s3 = SCENE_BY_ID.brand;
  const s4 = SCENE_BY_ID.levels;
  const s5 = SCENE_BY_ID.smarter;
  const s6 = SCENE_BY_ID.savers;
  const s7 = SCENE_BY_ID.rewards;
  const s8 = SCENE_BY_ID.pricing;
  const s9 = SCENE_BY_ID.cta;

  const isLightFrame =
    (f >= s4.from && f < s4.to) ||
    (f >= s6.from && f < s6.to) ||
    (f >= s8.from && f < s8.to);

  return (
    <AbsoluteFill style={{background: PALETTE.obsidian, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          transform: `translateY(${imp.y}px) scale(${1 + imp.scale})`,
        }}
      >
        <SceneShell from={s1.from} to={s1.to} tone={s1.tone} accent={s1.accent} transition="fade">
          <HookScene />
        </SceneShell>
        <SceneShell from={s2.from} to={s2.to} tone={s2.tone} accent={s2.accent} transition="slide">
          <ProblemScene />
        </SceneShell>
        <SceneShell from={s3.from} to={s3.to} tone={s3.tone} accent={s3.accent} transition="iris">
          <BrandRevealScene />
        </SceneShell>
        <SceneShell from={s4.from} to={s4.to} tone={s4.tone} accent={s4.accent} transition="rise">
          <LevelsScene />
        </SceneShell>
        <SceneShell from={s5.from} to={s5.to} tone={s5.tone} accent={s5.accent} transition="slide">
          <SmarterScene />
        </SceneShell>
        <SceneShell from={s6.from} to={s6.to} tone={s6.tone} accent={s6.accent} transition="rise">
          <LifeSaversScene />
        </SceneShell>
        <SceneShell from={s7.from} to={s7.to} tone={s7.tone} accent={s7.accent} transition="iris">
          <RewardsScene />
        </SceneShell>
        <SceneShell from={s8.from} to={s8.to} tone={s8.tone} accent={s8.accent} transition="rise">
          <PricingScene />
        </SceneShell>
        <SceneShell from={s9.from} to={s9.to} tone={s9.tone} accent={s9.accent} transition="iris">
          <CtaScene />
        </SceneShell>
      </AbsoluteFill>

      {/* Subtle top hairline progress indicator (brushed silver -> emerald) */}
      <div
        style={{
          position: 'absolute',
          top: 64,
          left: 64,
          right: 64,
          height: 5,
          borderRadius: 999,
          background: isLightFrame ? 'rgba(15, 23, 42, 0.10)' : 'rgba(203, 213, 225, 0.14)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${(f / DURATION_FRAMES) * 100}%`,
            borderRadius: 999,
            background: `linear-gradient(90deg, ${PALETTE.royalBlue}, ${PALETTE.emerald})`,
          }}
        />
      </div>

      {/* Calm iOS tactile UI SFX layer */}
      {sfxVolume > 0
        ? CUES.map(([name, at, volume], i) => (
            <Sfx key={`${name}-${at}-${i}`} name={name} at={at} volume={volume * sfxVolume} />
          ))
        : null}

      {/* Background music bed aligned to 128 BPM (smooth fade in/out) */}
      {music && musicVolume > 0 ? (
        <Audio
          src={staticFile(music)}
          startFrom={520}
          volume={(fr) =>
            interpolate(
              fr,
              [0, 18, DURATION_FRAMES - 75, DURATION_FRAMES],
              [0, musicVolume, musicVolume, 0],
              {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
            )
          }
        />
      ) : null}
    </AbsoluteFill>
  );
};
