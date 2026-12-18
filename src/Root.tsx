import React from 'react';
import {Composition} from 'remotion';
import {Promo} from './Promo';
import {Reel} from './Reel';
import {TextPromo} from './TextPromo';
import {UniversitiesPromo} from './UniversitiesPromo';
import props from '../props.json';

export const Root = () => (
  <>
    {/* 2700 frames @ 60fps = 45s (same animation frames as before, played 2x faster) */}
    <Composition
      id="UniversitiesPromo"
      component={UniversitiesPromo as any}
      durationInFrames={2700}
      fps={60}
      width={1080}
      height={1920}
      defaultProps={{music: 'avicci.mp3', musicVolume: 0.12, sfxVolume: 1.0} as any}
    />
    <Composition
      id="TextPromo"
      component={TextPromo as any}
      durationInFrames={1800}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{music: 'avicci.mp3', musicVolume: 0.36, sfxVolume: 1.0} as any}
    />
    <Composition
      id="Promo"
      component={Promo as any}
      durationInFrames={1800}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={props as any}
      calculateMetadata={({props: p}: any) => ({
        durationInFrames: Math.max(
          30,
          Math.round(p.scenes.reduce((a: number, s: any) => a + s.seconds, 0) * 30)
        ),
      })}
    />
    <Composition
      id="Reel"
      component={Reel as any}
      durationInFrames={360}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{music: 'avicci.mp3', musicVolume: 0.3} as any}
    />
  </>
);
