import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';

// The sound pack is generated into public/sfx by scripts/make-sfx.js (runs on npm install).
export type SfxName =
  | 'whoosh'
  | 'whoosh-short'
  | 'hit'
  | 'boom'
  | 'pop'
  | 'click'
  | 'tick'
  | 'ding'
  | 'chime'
  | 'riser'
  | 'reverse'
  | 'glitch'
  | 'sparkle';

// Play one sound effect starting at frame `at` (absolute frame of the composition).
export const Sfx = ({name, at, volume = 0.8}: {name: SfxName; at: number; volume?: number}) => (
  <Sequence from={at} layout='none'>
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);
