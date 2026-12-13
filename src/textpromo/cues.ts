// Calm, tasteful iOS tactile sound cue map for the 60-second Wisdom Tower Academy promotion.
// Rules:
//   - ONLY soft iOS tactile foley (bubble pops, muted keystrokes, crown ticks, velvet air swipes,
//     felt sub thuds, warm Rhodes/marimba confirmation chimes).
//   - Zero screaming high frequencies, zero sawtooth "AI trumpets", zero full-voice cues.
//   - All cue volumes stay softly balanced in [0.12 .. 0.30] so they blend smoothly inside the music.
import {B} from './timing';
import {DURATION_FRAMES} from './theme';
import type {IosSfxName} from '../Sfx';

export type Cue = [IosSfxName, number, number];

const cues: Cue[] = [];

const add = (name: IosSfxName, beat: number, vol = 0.22, frameOffset = 0) => {
  const frame = Math.max(0, Math.min(DURATION_FRAMES - 10, B(beat) + frameOffset));
  cues.push([name, frame, Number(vol.toFixed(3))]);
};

const addTypeBurst = (startBeat: number, count: number, stepFrames = 3, vol = 0.16) => {
  const variants: IosSfxName[] = ['ios-type', 'ios-type-2', 'ios-type-3'];
  const base = B(startBeat);
  for (let i = 0; i < count; i++) {
    const frame = Math.max(0, Math.min(DURATION_FRAMES - 10, base + i * stepFrames));
    cues.push([variants[i % variants.length], frame, vol]);
  }
};

// ---------- Scene 1: Hook (beats 0 -> 12) ----------
add('ios-tap', 0.2, 0.18);
addTypeBurst(0.6, 8, 3, 0.15); // "Stop guessing." gentle typewriter reveal
add('ios-pop', 4.0, 0.22, -2); // "Master every exam." lands
add('ios-bubble', 6.5, 0.2, -2); // Amharic line settles softly
add('ios-card', 9.0, 0.19, -2); // Subtle trust pill enters

// ---------- Scene 2: The Old Way / iOS Alerts (beats 12 -> 24) ----------
add('ios-whoosh', 12, 0.22, -4);
add('ios-bubble', 13.0, 0.22, -2); // Notification card 1 pops
add('ios-bubble', 15.2, 0.22, -2); // Notification card 2 pops
add('ios-bubble', 17.4, 0.22, -2); // Notification card 3 pops
add('ios-swipe', 20.4, 0.22, -3); // Clean swipe clears clutter
add('ios-pop', 21.4, 0.23, -2); // "There is a smarter way."

// ---------- Scene 3: Brand Reveal (beats 24 -> 36) ----------
add('ios-swell', 24, 0.2, -6);
add('ios-thud', 24.4, 0.26, -1); // Warm felt bass arrival for logo
add('ios-chime', 26.8, 0.24, -2); // Warm 2-note Rhodes brand resolution
addTypeBurst(29.0, 6, 3, 0.14); // Amharic + English tagline types gently
add('ios-pop', 32.8, 0.2, -2); // Pill badge lands

// ---------- Scene 4: Every Stage — Editorial White (beats 36 -> 52) ----------
add('ios-whoosh', 36, 0.23, -4);
add('ios-thud', 36.2, 0.24, -1); // Music drop lands cleanly
add('ios-card', 38.5, 0.22, -2); // Grade 9-12 card
add('ios-tap', 40.5, 0.18);
add('ios-card', 42.0, 0.22, -2); // Remedial & Freshman card
add('ios-tap', 44.0, 0.18);
add('ios-card', 45.5, 0.22, -2); // ECE Year 1-5 card
add('ios-bubble', 48.5, 0.21, -2); // Free CoC / EUEE pill highlight

// ---------- Scene 5: Inside The App — Study Smarter (beats 52 -> 72) ----------
add('ios-whoosh-down', 52, 0.22, -4);
add('ios-card', 53.2, 0.23, -2); // Titanium phone glides in
add('ios-pop', 56.0, 0.21, -2); // Short Notes badge
add('ios-bubble', 59.0, 0.21, -2); // 40 Flashcards badge
// Gentle Watch crown ticks while progress rings fill
for (let k = 0; k < 5; k++) add('ios-tick', 60.2 + k * 0.55, 0.15);
add('ios-swipe', 62.5, 0.2, -3); // Screenshot cross-dissolve inside phone
add('ios-pop', 64.0, 0.21, -2); // 40 Question Bank badge
add('ios-bubble', 67.5, 0.22, -2); // 80 Practice Game Questions badge
add('ios-chime', 70.0, 0.21, -2);

// ---------- Scene 6: Life Savers & Offline Mode (beats 72 -> 88) ----------
add('ios-whoosh', 72, 0.22, -4);
add('ios-card', 73.4, 0.22, -2); // Life Savers phone glides in
add('ios-toggle', 76.2, 0.25, -2); // iOS Offline Mode switch clicks ON!
add('ios-pop', 79.0, 0.21, -2); // Formula Sheets chip
add('ios-bubble', 81.2, 0.21, -2); // Solved EUEE 2014-2018 chip
add('ios-swipe', 83.4, 0.2, -3); // Switch to formula sheet preview
add('ios-pop', 85.2, 0.21, -2); // Saved Offline chip

// ---------- Scene 7: Free Start & Top Scorer Rewards (beats 88 -> 100) ----------
add('ios-whoosh-down', 88, 0.22, -4);
addTypeBurst(89.0, 7, 3, 0.15); // "Try before you commit."
add('ios-card', 92.2, 0.23, -2); // Chapters 1 & 2 Free card
add('ios-pop', 94.8, 0.22, -2); // Top Scorers Free Premium card
add('ios-chime', 97.2, 0.23, -2); // Warm confirmation

// ---------- Scene 8: Transparent Pricing — 300 ETB (beats 100 -> 114) ----------
add('ios-whoosh', 100, 0.22, -4);
add('ios-card', 100.8, 0.23, -2); // Dark obsidian price card settles on white
// Smooth iOS picker wheel ticks while odometer rolls to 300
for (let k = 0; k < 7; k++) add('ios-tick', 101.6 + k * 0.42, 0.15);
add('ios-chime', 105.0, 0.24, -2); // 300 ETB locks cleanly
add('ios-bubble', 107.6, 0.19, -2); // Telebirr chip
add('ios-bubble', 109.0, 0.19, -2); // CBE chip
add('ios-bubble', 110.4, 0.19, -2); // Bank of Abyssinia chip

// ---------- Scene 9: Premium Closing CTA (beats 114 -> 128) ----------
add('ios-swell', 114, 0.2, -5);
add('ios-thud', 114.4, 0.24, -1); // Calm finale arrival
add('ios-pop', 117.4, 0.22, -2); // "Start free today."
add('ios-card', 119.8, 0.22, -2); // Emerald CTA pill enters
add('ios-tap', 122.4, 0.24, -1); // Tactile finger tap press on Join Free button
add('ios-resolve', 122.8, 0.26, 0); // Warm Rhodes 3-note resolution chord

export const CUES: Cue[] = cues;

// Subtle micro-impulse amplitudes (only on felt-mallet arrivals, never violent jitter)
export const HITS: [number, number][] = cues
  .filter(([name]) => name === 'ios-thud')
  .map(([, frame]) => [frame, 5]);
