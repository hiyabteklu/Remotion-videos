// Single source of truth for the Wisdom Tower Academy 60s luxury palette & 128-BPM scene map.
// Strict color discipline: Obsidian Black, Pure White, Brushed Silver, Emerald Green, Sapphire Royal Blue.
// ZERO yellow, ZERO cyan, ZERO neon clutter.
import {B} from './timing';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_FRAMES = 1800; // Exact 60.0 seconds (128 beats at 128 BPM)

export const PALETTE = {
  // Obsidian & dark surfaces
  obsidian: '#06090F',
  charcoal: '#0C121D',
  slateCard: '#121B2B',
  slateBorder: 'rgba(203, 213, 225, 0.16)',

  // Editorial white & light surfaces
  white: '#FFFFFF',
  alabaster: '#F4F7FA',
  lightBorder: 'rgba(15, 23, 42, 0.10)',

  // Brushed silver & platinum hierarchy
  silverBright: '#E2E8F0',
  silver: '#CBD5E1',
  silverMuted: '#8B98AD',
  inkDark: '#0A101D',
  inkMuted: '#475569',

  // Hero accents (Emerald Green & Royal Sapphire Blue — strictly no yellow, no cyan)
  emerald: '#10B981',
  emeraldBright: '#34D399',
  emeraldDeep: '#047857',
  royalBlue: '#2563EB',
  royalBlueBright: '#60A5FA',
  royalBlueDeep: '#1D4ED8',
} as const;

export type SceneId =
  | 'hook'
  | 'problem'
  | 'brand'
  | 'levels'
  | 'smarter'
  | 'savers'
  | 'rewards'
  | 'pricing'
  | 'cta';

export interface SceneMeta {
  id: SceneId;
  index: number;
  labelEn: string;
  labelAm: string;
  tone: 'dark' | 'light';
  accent: 'emerald' | 'blue' | 'silver';
  startBeat: number;
  endBeat: number;
  from: number;
  to: number;
  previewFrame: number;
}

const makeScene = (
  index: number,
  id: SceneId,
  labelEn: string,
  labelAm: string,
  tone: 'dark' | 'light',
  accent: 'emerald' | 'blue' | 'silver',
  startBeat: number,
  endBeat: number,
  previewOffsetRatio = 0.62
): SceneMeta => {
  const from = B(startBeat);
  const to = endBeat === 128 ? DURATION_FRAMES : B(endBeat);
  return {
    id,
    index,
    labelEn,
    labelAm,
    tone,
    accent,
    startBeat,
    endBeat,
    from,
    to,
    previewFrame: Math.round(from + (to - from) * previewOffsetRatio),
  };
};

export const SCENES: SceneMeta[] = [
  makeScene(1, 'hook', 'Hook', 'መግቢያ', 'dark', 'emerald', 0, 12, 0.68),
  makeScene(2, 'problem', 'The Old Way', 'የድሮው መንገድ', 'dark', 'blue', 12, 24, 0.56),
  makeScene(3, 'brand', 'Brand Reveal', 'ዊዝደም ታወር', 'dark', 'emerald', 24, 36, 0.65),
  makeScene(4, 'levels', 'Every Stage', 'ሁሉም ደረጃዎች', 'light', 'blue', 36, 52, 0.72),
  makeScene(5, 'smarter', 'Inside The App', 'በመተግበሪያው ውስጥ', 'dark', 'blue', 52, 72, 0.66),
  makeScene(6, 'savers', 'Life Savers', 'አድኝ ኖቶች', 'light', 'emerald', 72, 88, 0.68),
  makeScene(7, 'rewards', 'Free & Rewards', 'ነፃ እና ሽልማት', 'dark', 'emerald', 88, 100, 0.68),
  makeScene(8, 'pricing', '300 ETB / Year', '300 ብር በዓመት', 'light', 'emerald', 100, 114, 0.68),
  makeScene(9, 'cta', 'Start Free', 'በነፃ ይጀምሩ', 'dark', 'emerald', 114, 128, 0.72),
];

export const SCENE_BY_ID: Record<SceneId, SceneMeta> = SCENES.reduce(
  (acc, s) => {
    acc[s.id] = s;
    return acc;
  },
  {} as Record<SceneId, SceneMeta>
);

export const formatTimecode = (frame: number, fps = FPS): string => {
  const safe = Math.max(0, Math.min(DURATION_FRAMES, Math.round(frame)));
  const totalSeconds = safe / fps;
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  const remFrames = safe % fps;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(remFrames).padStart(2, '0')}`;
};
