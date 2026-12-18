// 90-second (2700 frames @ 30fps, exact 192 beats @ 128 BPM) scene schedule
// for the Wisdom Tower Academy — All 46 Universities Past Exam Promo.
import {B} from '../textpromo/timing';

export const UNI_FPS = 30;
export const UNI_WIDTH = 1080;
export const UNI_HEIGHT = 1920;
export const UNI_TOTAL_BEATS = 192;
export const UNI_DURATION_FRAMES = 2700; // Exact 90.00 seconds at 30fps (B(192) === 2700)

export type UniSceneId =
  | 'uni_hook'
  | 'uni_brand'
  | 'uni_wall'
  | 'uni_spotlight'
  | 'uni_wave1'
  | 'uni_wave2'
  | 'uni_vault'
  | 'uni_lifesavers'
  | 'uni_trial'
  | 'uni_discount'
  | 'uni_cta';

export interface UniSceneMeta {
  id: UniSceneId;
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

const makeUniScene = (
  index: number,
  id: UniSceneId,
  labelEn: string,
  labelAm: string,
  tone: 'dark' | 'light',
  accent: 'emerald' | 'blue' | 'silver',
  startBeat: number,
  endBeat: number,
  previewRatio = 0.62
): UniSceneMeta => {
  const from = B(startBeat);
  const to = endBeat === UNI_TOTAL_BEATS ? UNI_DURATION_FRAMES : B(endBeat);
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
    previewFrame: Math.round(from + (to - from) * previewRatio),
  };
};

export const UNI_SCENES: UniSceneMeta[] = [
  makeUniScene(1, 'uni_hook', '46 Univ. Hook', '46 ዩኒቨርሲቲዎች', 'dark', 'emerald', 0, 16, 0.72),
  makeUniScene(2, 'uni_brand', 'Brand Reveal', 'ዊዝደም ታወር', 'dark', 'emerald', 16, 28, 0.68),
  makeUniScene(3, 'uni_wall', 'All 46 Logo Wall', 'ሁሉም 46 ሎጎዎች', 'light', 'blue', 28, 52, 0.62),
  makeUniScene(4, 'uni_spotlight', 'Fast Spotlight', 'ፈጣን ትዕይንት', 'dark', 'emerald', 52, 74, 0.50),
  makeUniScene(5, 'uni_wave1', 'Roster 01–23', 'ክፍል 1 (1–23)', 'light', 'blue', 74, 90, 0.80),
  makeUniScene(6, 'uni_wave2', 'Roster 24–46', 'ክፍል 2 (24–46)', 'dark', 'emerald', 90, 106, 0.80),
  makeUniScene(7, 'uni_vault', 'Past Exam Vault', 'ያለፉ ፈተናዎች', 'dark', 'blue', 106, 124, 0.68),
  makeUniScene(8, 'uni_lifesavers', 'Life Savers', 'አድኝ ኖቶች', 'light', 'emerald', 124, 140, 0.72),
  makeUniScene(9, 'uni_trial', 'Free Trial', 'ነፃ ሙከራ', 'dark', 'emerald', 140, 156, 0.68),
  makeUniScene(10, 'uni_discount', 'Heavy Discount', 'ከፍተኛ ቅናሽ', 'light', 'emerald', 156, 174, 0.78),
  makeUniScene(11, 'uni_cta', 'Join Free CTA', 'በነፃ ይቀላቀሉ', 'dark', 'emerald', 174, 192, 0.74),
];

export const UNI_SCENE_BY_ID: Record<UniSceneId, UniSceneMeta> = UNI_SCENES.reduce(
  (acc, scene) => {
    acc[scene.id] = scene;
    return acc;
  },
  {} as Record<UniSceneId, UniSceneMeta>
);

export const formatUniTimecode = (frame: number, fps = UNI_FPS): string => {
  const safe = Math.max(0, Math.min(UNI_DURATION_FRAMES, Math.round(frame)));
  const totalSeconds = safe / fps;
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  const remFrames = safe % fps;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(remFrames).padStart(2, '0')}`;
};
