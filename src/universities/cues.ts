// Calm, band-limited iOS tactile UI SFX cue sheet for the 90-second (192-beat)
// Wisdom Tower Academy — All 46 Universities promotional video.
// Strictly ZERO loud trumpets, ZERO harsh brass synths, ZERO piercing high notes.
// Every cue stays soft [0.09 .. 0.24] to sit harmoniously beneath Avicii background music.
import {B} from '../textpromo/timing';
import {UNI_DURATION_FRAMES} from './timeline';
import type {IosSfxName} from '../Sfx';

export type UniCue = [IosSfxName, number, number];

const cues: UniCue[] = [];

const add = (name: IosSfxName, beat: number, vol = 0.18, frameOffset = 0) => {
  const frame = Math.max(0, Math.min(UNI_DURATION_FRAMES - 12, B(beat) + frameOffset));
  cues.push([name, frame, Number(vol.toFixed(3))]);
};

const addTypeBurst = (startBeat: number, count: number, stepFrames = 3, vol = 0.13) => {
  const variants: IosSfxName[] = ['ios-type', 'ios-type-2', 'ios-type-3'];
  const base = B(startBeat);
  for (let i = 0; i < count; i++) {
    const frame = Math.max(0, Math.min(UNI_DURATION_FRAMES - 12, base + i * stepFrames));
    cues.push([variants[i % variants.length], frame, vol]);
  }
};

// Scene 1: 46 Univ. Hook (beats 0 -> 16)
add('ios-tap', 0.2, 0.15);
addTypeBurst(0.6, 8, 3, 0.13);
// Watch crown ticks as counter rolls 0 -> 46
for (let i = 0; i < 9; i++) {
  add('ios-tick', 3.4 + i * 0.42, 0.11);
}
add('ios-thud', 7.4, 0.22, -1); // 46 locks in smoothly
add('ios-bubble', 9.0, 0.16);
add('ios-pop', 11.4, 0.17);
add('ios-card', 13.5, 0.16);

// Scene 2: Brand Reveal (beats 16 -> 28)
add('ios-swell', 16, 0.18, -6);
add('ios-thud', 16.5, 0.23, -1);
add('ios-chime', 19.2, 0.22, -2);
addTypeBurst(21.4, 7, 3, 0.12);
add('ios-pop', 25.0, 0.18);

// Scene 3: All 46 Logo Wall (beats 28 -> 52)
add('ios-whoosh', 28, 0.2, -4);
add('ios-card', 29.0, 0.17);
for (let i = 0; i < 8; i++) {
  add(i % 2 === 0 ? 'ios-bubble' : 'ios-pop', 31.0 + i * 2.2, 0.12);
}
add('ios-swipe', 40.5, 0.18, -3);
add('ios-chime', 46.8, 0.2, -2);

// Scene 4: Fast Spotlight Sprint — 16 Flagship Universities (beats 52 -> 74)
add('ios-whoosh-down', 52, 0.2, -4);
// 16 rapid gentle tactile flips aligned to spotlight beats
for (let i = 0; i < 16; i++) {
  const beat = 54.0 + i * 1.12;
  const sfx: IosSfxName =
    i % 4 === 0 ? 'ios-card' : i % 2 === 0 ? 'ios-bubble' : 'ios-tick';
  add(sfx, beat, i % 4 === 0 ? 0.16 : 0.11);
}
add('ios-pop', 72.2, 0.18);

// Scene 5: Roster 01–23 Wave (beats 74 -> 90)
add('ios-whoosh', 74, 0.2, -4);
for (let i = 0; i < 10; i++) {
  add(i % 3 === 0 ? 'ios-pop' : 'ios-tick', 75.2 + i * 1.15, 0.11);
}
add('ios-chime', 87.2, 0.18);

// Scene 6: Roster 24–46 Wave (beats 90 -> 106)
add('ios-swipe', 90, 0.2, -4);
for (let i = 0; i < 10; i++) {
  add(i % 3 === 0 ? 'ios-bubble' : 'ios-tick', 91.2 + i * 1.15, 0.11);
}
add('ios-chime', 103.2, 0.2);

// Scene 7: Inside Past Exam Vault (beats 106 -> 124)
add('ios-whoosh-down', 106, 0.2, -4);
add('ios-card', 107.2, 0.19, -2); // Titanium phone glides in
add('ios-pop', 110.0, 0.17);
add('ios-bubble', 113.0, 0.17);
add('ios-swipe', 115.6, 0.18, -3); // Screenshot cross-dissolve
add('ios-pop', 117.5, 0.17);
add('ios-bubble', 120.2, 0.17);
for (let k = 0; k < 4; k++) add('ios-tick', 118.4 + k * 0.55, 0.11);

// Scene 8: Life Savers & Offline Mode (beats 124 -> 140)
add('ios-whoosh', 124, 0.2, -4);
add('ios-card', 125.4, 0.18);
add('ios-toggle', 128.0, 0.22, -2); // Authentic soft iOS switch click ON
add('ios-pop', 131.0, 0.17);
add('ios-bubble', 133.4, 0.17);
add('ios-swipe', 135.2, 0.17, -3);
add('ios-pop', 137.4, 0.17);

// Scene 9: Free Trial Invitation (beats 140 -> 156)
add('ios-whoosh-down', 140, 0.2, -4);
addTypeBurst(141.0, 8, 3, 0.12);
add('ios-card', 144.4, 0.19);
add('ios-card', 147.4, 0.19);
add('ios-card', 150.4, 0.19);
add('ios-chime', 153.2, 0.21);

// Scene 10: Heavy Promotional Discount (beats 156 -> 174)
add('ios-whoosh', 156, 0.21, -4);
add('ios-thud', 156.8, 0.22, -1); // Metallic discount pass lands
for (let k = 0; k < 8; k++) add('ios-tick', 158.6 + k * 0.42, 0.12);
add('ios-chime', 162.8, 0.22, -2); // 300 ETB locks cleanly
add('ios-bubble', 164.2, 0.16);
add('ios-bubble', 165.4, 0.16);
add('ios-bubble', 166.6, 0.16);

// Scene 11: 46-Logo Convergence Finale & CTA (beats 174 -> 192)
add('ios-swell', 174, 0.19, -5);
add('ios-thud', 174.6, 0.22, -1);
add('ios-pop', 178.4, 0.18);
add('ios-card', 181.2, 0.19);
add('ios-tap', 184.4, 0.22, -1); // Soft tactile press on Join Free Trial button
add('ios-resolve', 184.9, 0.24, 0); // Warm Rhodes 3-note closing chord

export const UNI_CUES: UniCue[] = cues;

// Restrained micro-impulse on felt-mallet arrivals only
export const UNI_HITS: [number, number][] = cues
  .filter(([name]) => name === 'ios-thud')
  .map(([, frame]) => [frame, 4.5]);
