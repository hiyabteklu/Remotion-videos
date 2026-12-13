import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';

// Calm, band-limited iOS tactile UI sound pack generated into public/sfx by scripts/make-sfx.js.
// Drop real recordings into public/sfx-custom/<name>.wav to override any generated sound.
export type IosSfxName =
  | 'ios-pop'
  | 'ios-bubble'
  | 'ios-tap'
  | 'ios-card'
  | 'ios-type'
  | 'ios-type-2'
  | 'ios-type-3'
  | 'ios-tick'
  | 'ios-toggle'
  | 'ios-swipe'
  | 'ios-whoosh'
  | 'ios-whoosh-down'
  | 'ios-thud'
  | 'ios-chime'
  | 'ios-resolve'
  | 'ios-swell';

export type LegacySfxName =
  | 'whoosh'
  | 'whoosh-short'
  | 'whoosh-down'
  | 'whoosh-fast'
  | 'swipe'
  | 'swoosh-air'
  | 'hit'
  | 'boom'
  | 'impact-cinematic'
  | 'sub-drop'
  | 'stinger'
  | 'riser'
  | 'reverse'
  | 'downlifter'
  | 'pop'
  | 'click'
  | 'tick'
  | 'tap'
  | 'toggle'
  | 'notification'
  | 'message-send'
  | 'error'
  | 'success'
  | 'power-up'
  | 'power-down'
  | 'key'
  | 'keyboard'
  | 'mouse-click'
  | 'camera-shutter'
  | 'paper'
  | 'ding'
  | 'chime'
  | 'coin'
  | 'cash-register'
  | 'glitch'
  | 'sparkle'
  | 'magic'
  | 'bubble'
  | 'laser'
  | 'scan'
  | 'beep'
  | 'countdown-beep'
  | 'heartbeat'
  | 'clock-tick'
  | 'applause'
  | 'glass-break'
  | 'drum-kick'
  | 'drum-snare'
  | 'drum-clap'
  | 'hihat'
  | 'hihat-open'
  | 'drum-roll';

export type SfxName = IosSfxName | LegacySfxName;

// Play one sound effect starting at frame `at` (absolute frame of the composition).
// Default volume is gentle (0.24) so UI foley sits smoothly inside the music mix.
// Explicit durationInFrames ensures each short UI sound unmounts cleanly after playback.
export const Sfx = ({
  name,
  at,
  volume = 0.24,
  durationInFrames = 36,
}: {
  name: SfxName;
  at: number;
  volume?: number;
  durationInFrames?: number;
}) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={durationInFrames} layout="none">
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);
