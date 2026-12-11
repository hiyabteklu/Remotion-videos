import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Poppins';

const {fontFamily} = loadFont('normal', {weights: ['700', '900'], subsets: ['latin']});

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Background = ({brand}: {brand: any}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  return (
    <AbsoluteFill style={{background: `linear-gradient(160deg, ${brand.bg1}, ${brand.bg2})`}}>
      {[0, 1, 2].map((i) => {
        const x = 540 + Math.sin(t * 0.6 + i * 2) * 380;
        const y = 450 + i * 500 + Math.cos(t * 0.5 + i * 1.7) * 220;
        const c = i % 2 === 0 ? brand.accent : brand.accent2;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x - 350,
              top: y - 350,
              width: 700,
              height: 700,
              borderRadius: '50%',
              background: c,
              opacity: 0.22,
              filter: 'blur(120px)',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Fade = ({frames, children}: {frames: number; children: React.ReactNode}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 6, frames - 6, frames], [0, 1, 1, 0], clamp);
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

const Words = ({text, size, color, accent, delay = 0}: any) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = text.split(' ');
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 26px', padding: '0 70px'}}>
      {words.map((w: string, i: number) => {
        const s = spring({frame: frame - delay - i * 4, fps, config: {damping: 11, stiffness: 140}});
        const last = i === words.length - 1;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily,
              fontWeight: 900,
              fontSize: size,
              lineHeight: 1.15,
              color: last ? accent : color,
              opacity: s,
              transform: `translateY(${(1 - s) * 80}px) scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * -6}deg)`,
              textShadow: '0 6px 30px rgba(0,0,0,0.35)',
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Phone = ({media, brand}: {media?: string; brand: any}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 14}});
  const float = Math.sin(frame / 18) * 14;
  const isVideo = /\.(mp4|mov|webm)$/i.test(media || '');
  return (
    <div
      style={{
        width: 520,
        height: 1060,
        borderRadius: 76,
        background: '#0b0b0f',
        padding: 16,
        boxShadow: `0 40px 120px rgba(0,0,0,0.55), 0 0 0 4px #2a2a33, 0 0 90px ${brand.accent}55`,
        transform: `translateY(${(1 - s) * 800 + float}px) rotate(${(1 - s) * 8}deg) scale(${0.9 + 0.1 * s})`,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 60,
          overflow: 'hidden',
          position: 'relative',
          background: `linear-gradient(160deg, ${brand.accent}, ${brand.accent2})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {media ? (
          isVideo ? (
            <OffthreadVideo src={staticFile(media)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          ) : (
            <Img src={staticFile(media)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          )
        ) : (
          <div style={{fontFamily, fontWeight: 700, fontSize: 44, color: brand.bg1}}>Your app screen</div>
        )}
        <div
          style={{
            position: 'absolute',
            top: 14,
            left: '50%',
            marginLeft: -60,
            width: 120,
            height: 34,
            borderRadius: 20,
            background: '#0b0b0f',
          }}
        />
      </div>
    </div>
  );
};

const HookScene = ({s, brand}: any) => {
  const frame = useCurrentFrame();
  const w = interpolate(frame, [20, 45], [0, 360], clamp);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 150}}>
      <Words text={s.text} size={128} color='#ffffff' accent={brand.accent} />
      <div
        style={{
          marginTop: 50,
          height: 12,
          width: w,
          borderRadius: 6,
          background: `linear-gradient(90deg, ${brand.accent}, ${brand.accent2})`,
        }}
      />
    </AbsoluteFill>
  );
};

const FeatureScene = ({s, brand}: any) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 14}});
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 150}}>
      <div
        style={{
          fontFamily,
          fontWeight: 700,
          fontSize: 40,
          letterSpacing: 4,
          textTransform: 'uppercase',
          color: brand.bg1,
          background: brand.accent,
          padding: '14px 36px',
          borderRadius: 60,
          opacity: p,
          transform: `scale(${0.7 + 0.3 * p})`,
        }}
      >
        {s.title}
      </div>
      <div style={{height: 36}} />
      <Words text={s.text} size={78} color='#ffffff' accent={brand.accent} delay={6} />
      <div style={{height: 60}} />
      <Phone media={s.media} brand={brand} />
    </AbsoluteFill>
  );
};

const CtaScene = ({s, brand, appName, logo}: any) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 12}});
  const pulse = 1 + 0.045 * Math.sin(frame / 5);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 250}}>
      {logo ? (
        <Img
          src={staticFile(logo)}
          style={{width: 260, height: 260, borderRadius: 60, objectFit: 'cover', transform: `scale(${p})`, marginBottom: 40}}
        />
      ) : null}
      <div style={{fontFamily, fontWeight: 900, fontSize: 84, color: '#ffffff', opacity: p, marginBottom: 20}}>
        {appName}
      </div>
      <Words text={s.text} size={92} color='#ffffff' accent={brand.accent} delay={8} />
      <div
        style={{
          marginTop: 70,
          fontFamily,
          fontWeight: 900,
          fontSize: 60,
          color: brand.bg1,
          background: `linear-gradient(90deg, ${brand.accent}, ${brand.accent2})`,
          padding: '34px 90px',
          borderRadius: 100,
          transform: `scale(${pulse * p})`,
          boxShadow: `0 20px 80px ${brand.accent}66`,
        }}
      >
        {s.button || 'Download now'}
      </div>
    </AbsoluteFill>
  );
};

const Progress = ({brand}: any) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <div style={{position: 'absolute', top: 96, left: 60, right: 60, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.18)'}}>
      <div style={{width: `${(f / durationInFrames) * 100}%`, height: '100%', borderRadius: 4, background: brand.accent}} />
    </div>
  );
};

export const Promo = (props: any) => {
  const {brand, scenes, music, musicVolume = 0.35, voiceover, appName, logo} = props;
  const {durationInFrames} = useVideoConfig();
  let start = 0;
  const items = scenes.map((s: any) => {
    const frames = Math.round(s.seconds * 30);
    const item = {s, from: start, frames};
    start += frames;
    return item;
  });
  const vol = voiceover ? Math.min(musicVolume, 0.15) : musicVolume;
  return (
    <AbsoluteFill style={{fontFamily}}>
      <Background brand={brand} />
      {items.map((it: any, i: number) => (
        <Sequence key={i} from={it.from} durationInFrames={it.frames}>
          <Fade frames={it.frames}>
            {it.s.type === 'hook' ? <HookScene s={it.s} brand={brand} /> : null}
            {it.s.type === 'feature' ? <FeatureScene s={it.s} brand={brand} /> : null}
            {it.s.type === 'cta' ? <CtaScene s={it.s} brand={brand} appName={appName} logo={logo} /> : null}
          </Fade>
        </Sequence>
      ))}
      <Progress brand={brand} />
      {music ? (
        <Audio
          src={staticFile(music)}
          volume={(f) =>
            interpolate(f, [0, 20, durationInFrames - 45, durationInFrames], [0, vol, vol, 0], clamp)
          }
        />
      ) : null}
      {voiceover ? <Audio src={staticFile(voiceover)} volume={1} /> : null}
    </AbsoluteFill>
  );
};
