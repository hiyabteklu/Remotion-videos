// Tight iOS-style UI SFX for the 45s (2700 frames @ 60fps) Universities promo.
// Every cue lands on the FIRST frame of the motion it belongs to (LEAD frames early), never after it.
// No swells, chimes, chords or long whooshes: only short pop / tick / tap / card / bubble / toggle / swipe / soft thud.
import {B} from '../textpromo/timing';
import {UNI_DURATION_FRAMES} from './timeline';
import type {IosSfxName} from '../Sfx';

export type UniCue = [IosSfxName, number, number];

const cues: UniCue[] = [];
const LEAD = 2;

const add = (name: IosSfxName, frame: number, vol = 0.22) => {
  const f = Math.max(0, Math.min(UNI_DURATION_FRAMES - 12, Math.round(frame - LEAD)));
  cues.push([name, f, Number(vol.toFixed(3))]);
};

const typeBurst = (startFrame: number, count: number, step = 4, vol = 0.12) => {
  const v: IosSfxName[] = ['ios-type', 'ios-type-2', 'ios-type-3'];
  for (let i = 0; i < count; i++) add(v[i % 3], startFrame + i * step, vol);
};

const sceneSwipe = (startBeat: number) => add('ios-swipe', B(startBeat) - 8, 0.16);

// 1 Hook
add('ios-tap', B(0.2), 0.2);
typeBurst(B(0.6), 6);
add('ios-card', B(3.0), 0.2);
for (let i = 0; i < 6; i++) add('ios-tick', B(3.2) + i * 11, 0.1);
add('ios-pop', B(8.4), 0.22);
add('ios-bubble', B(10.8), 0.2);

// 2 Brand
add('ios-thud', B(16.4), 0.2);
add('ios-pop', B(18.6), 0.22);
typeBurst(B(21.2), 5);
add('ios-pop', B(24.6), 0.2);

// 3 Wall
sceneSwipe(28);
add('ios-card', B(28.2), 0.2);
add('ios-pop', B(29.0), 0.22);

// 4 Spotlight: one tick per flip, on the flip frame
sceneSwipe(52);
for (let i = 0; i < 16; i++) {
  const fr = B(54) + Math.round((i * (B(72) - B(54))) / 16);
  add(i % 4 === 0 ? 'ios-card' : 'ios-tick', fr, i % 4 === 0 ? 0.18 : 0.1);
}

// 5 Roster 1 (every 4th tile)
sceneSwipe(74);
for (let i = 0; i < 23; i += 4) add('ios-tick', B(75.0) + i * 3.8, 0.11);
add('ios-pop', B(86.2), 0.2);

// 6 Roster 2
sceneSwipe(90);
for (let i = 0; i < 23; i += 4) add('ios-tick', B(91.0) + i * 3.8, 0.11);
add('ios-pop', B(102.2), 0.2);

// 7 Vault
sceneSwipe(106);
add('ios-card', B(107.2), 0.2);
add('ios-pop', B(109.8), 0.2);
add('ios-pop', B(112.8), 0.2);
add('ios-swipe', B(115.6), 0.16);
add('ios-pop', B(117.2), 0.2);
add('ios-pop', B(120.0), 0.2);

// 8 Life savers
sceneSwipe(124);
add('ios-card', B(125.4), 0.2);
add('ios-toggle', B(128.0), 0.24);
add('ios-pop', B(130.8), 0.2);
add('ios-pop', B(133.2), 0.2);
add('ios-swipe', B(135.2), 0.16);
add('ios-pop', B(137.0), 0.2);

// 9 Free trial
sceneSwipe(140);
add('ios-tap', B(140.2), 0.2);
typeBurst(B(140.8), 6);
add('ios-card', B(144.2), 0.2);
add('ios-card', B(147.2), 0.2);
add('ios-card', B(150.2), 0.2);

// 10 Discount
sceneSwipe(156);
add('ios-thud', B(156.6), 0.2);
add('ios-pop', B(157.8), 0.2);
for (let i = 0; i < 6; i++) add('ios-tick', B(158.0) + i * 7, 0.11);
add('ios-pop', B(163.2), 0.2);
add('ios-bubble', B(164.2), 0.18);
add('ios-bubble', B(165.4), 0.18);
add('ios-bubble', B(166.6), 0.18);

// 11 CTA
sceneSwipe(174);
add('ios-pop', B(174.4), 0.2);
add('ios-pop', B(176.2), 0.22);
add('ios-pop', B(177.8), 0.22);
add('ios-card', B(181.0), 0.2);
add('ios-tap', B(184.4), 0.24);

export const UNI_CUES: UniCue[] = cues;

// Micro camera impulse on soft thuds only
export const UNI_HITS: [number, number][] = cues
  .filter(([name]) => name === 'ios-thud')
  .map(([, frame]) => [frame, 4.5]);
