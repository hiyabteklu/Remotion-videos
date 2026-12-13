import React from 'react';
import {Composition} from 'remotion';
import {Promo} from './Promo';
import {Reel} from './Reel';
import props from '../props.json';

export const Root = () => (
  <>
    <Composition
      id='Promo'
      component={Promo as any}
      durationInFrames={750}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={props as any}
      calculateMetadata={({props}: any) => ({
        durationInFrames: Math.max(
          30,
          Math.round(props.scenes.reduce((a: number, s: any) => a + s.seconds, 0) * 30)
        ),
      })}
    />
    <Composition
      id='Reel'
      component={Reel as any}
      durationInFrames={360}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{music: 'avicci.mp3', musicVolume: 0.3} as any}
    />
  </>
);
