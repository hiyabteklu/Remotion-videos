import React from 'react';
import {Composition} from 'remotion';
import {Promo} from './Promo';
import {Reel} from './Reel';
import {TextPromo} from './TextPromo';
import {UniversitiesPromo} from './UniversitiesPromo';
import {RlcFrequencyResponse} from './RlcFrequencyResponse';
import {LessonVideo} from './lesson/LessonVideo';
import {LESSON_FPS, LESSON_HEIGHT, LESSON_WIDTH} from './lesson/timeline';
import type {LessonSlideScript, SlideMeta, SlideTimingManifest} from './lesson/types';
import slide07Script from '../lessons/signals2/slide07.json';
import slide07Meta from '../public/lessons/signals2/slide07/meta.json';
import slide07Timing from '../public/lessons/signals2/slide07/timing.json';
import props from '../props.json';

const uniProps = {music: 'avicci.mp3', musicVolume: 0.12, sfxVolume: 1.0} as any;

const lesson07Props = {
  script: slide07Script as LessonSlideScript,
  meta: slide07Meta as SlideMeta,
  manifest: slide07Timing as SlideTimingManifest,
};

export const Root = () => (
  <>
    <Composition
      id="LessonSlide07"
      component={LessonVideo as any}
      durationInFrames={Math.max(30, Math.ceil((slide07Timing as SlideTimingManifest).totalDurationSec * LESSON_FPS))}
      fps={LESSON_FPS}
      width={LESSON_WIDTH}
      height={LESSON_HEIGHT}
      defaultProps={lesson07Props as any}
      calculateMetadata={({props: p}: any) => {
        const sec = p?.manifest?.totalDurationSec ?? (slide07Timing as SlideTimingManifest).totalDurationSec;
        return {
          durationInFrames: Math.max(30, Math.ceil(sec * LESSON_FPS)),
        };
      }}
    />
    {/* 2700 frames @ 60fps = 45s (same animation frames as before, played 2x faster) */}
    <Composition
      id="RlcFrequencyResponse"
      component={RlcFrequencyResponse as any}
      durationInFrames={2400}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="UniversitiesPromo"
      component={UniversitiesPromo as any}
      durationInFrames={2700}
      fps={60}
      width={1080}
      height={1920}
      defaultProps={uniProps}
    />
    {/* Alias: the GitHub workflow defaults to "Reel", so "Reel" now renders the 46-universities promo. */}
    <Composition
      id="Reel"
      component={UniversitiesPromo as any}
      durationInFrames={2700}
      fps={60}
      width={1080}
      height={1920}
      defaultProps={uniProps}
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
    {/* The previous 12s reel, kept under a new name. */}
    <Composition
      id="OldReel"
      component={Reel as any}
      durationInFrames={360}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{music: 'avicci.mp3', musicVolume: 0.3} as any}
    />
  </>
);
