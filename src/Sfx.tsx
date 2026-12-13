import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';

// The sound pack is generated into public/sfx by scripts/make-sfx.js (runs on npm install).
// Drop real recordings into public/sfx-custom/<name>.wav to override any generated sound.
export type SfxName =
  // whooshes
  | 'whoosh'
  | 'whoosh-short'
  | 'whoosh-down'
  | 'whoosh-fast'
  | 'swipe'
  | 'swoosh-air'
  // impacts
  | 'hit'
  | 'boom'
  | 'impact-cinematic'
  | 'sub-drop'
  | 'stinger'
  // builds
  | 'riser'
  | 'reverse'
  | 'downlifter'
  // ui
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
  // mechanical
  | 'key'
  | 'keyboard'
  | 'mouse-click'
  | 'camera-shutter'
  | 'paper'
  // bells and money
  | 'ding'
  | 'chime'
  | 'coin'
  | 'cash-register'
  // textures and sci-fi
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
  // crowd and glass
  | 'applause'
  | 'glass-break'
  // drums
  | 'drum-kick'
  | 'drum-snare'
  | 'drum-clap'
  | 'hihat'
  | 'hihat-open'
  | 'drum-roll';

// Play one sound effect starting at frame `at` (absolute frame of the composition).
export const Sfx = ({name, at, volume = 0.8}: {name: SfxName; at: number; volume?: number}) => (
  <Sequence from={at} layout='none'>
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);
