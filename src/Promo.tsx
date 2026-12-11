import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Poppins';

const {fontFamily} = loadFont('normal', {weights: ['700', '800'], subsets: ['latin']});

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const glass = (brand: any, border?: string): React.CSSProperties => ({
  background: 'rgba(17,27,46,0.82)',
  border: `2px solid ${border || 'rgba(34,224,255,0.4)'}`,
  borderRadius: 24,
  boxShadow: `0 20px 60px rgba(0,0,0,0.45), 0 0 40px ${brand.accent}22`,
});

const Background = ({brand}: {brand: any}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  return (
    <AbsoluteFill style={{background: `linear-gradient(170deg, ${brand.bg1}, ${brand.bg2} 70%, ${brand.bg1})`}}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(rgba(34,224,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(34,224,255,0.06) 1px, transparent 1px)`,
          backgroundSize: '90px 90px',
          backgroundPosition: `${frame * 0.6}px ${frame * 1.2}px`,
        }}
      />
      {[0, 1, 2].map((i) => {
        const x = 540 + Math.sin(t * 0.6 + i * 2) * 400;
        const y = 380 + i * 560 + Math.cos(t * 0.5 + i * 1.7) * 240;
        const c = i === 1 ? brand.accent2 : brand.accent;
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
              opacity: i === 1 ? 0.1 : 0.2,
              filter: 'blur(130px)',
            }}
          />
        );
      })}
      {Array.from({length: 16}).map((_, i) => {
        const x = (i * 137) % 1080;
        const y = 1920 - ((frame * (0.7 + (i % 5) * 0.35) + i * 211) % 1920);
        const sz = 4 + (i % 4) * 3;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: sz,
              height: sz,
              borderRadius: '50%',
              background: i % 3 === 0 ? brand.accent2 : brand.accent,
              opacity: 0.35,
            }}
          />
        );
      })}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55))'}} />
    </AbsoluteFill>
  );
};

const Scene = ({frames, children}: {frames: number; children: React.ReactNode}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8, frames - 8, frames], [0, 1, 1, 0], clamp);
  const sc = interpolate(f, [0, 10, frames - 8, frames], [0.94, 1, 1, 1.05], clamp);
  return <AbsoluteFill style={{opacity: o, transform: `scale(${sc})`}}>{children}</AbsoluteFill>;
};

const Words = ({text, size, color, accent, delay = 0}: any) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = text.split(' ');
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 22px', padding: '0 70px'}}>
      {words.map((w: string, i: number) => {
        const s = spring({frame: frame - delay - i * 3, fps, config: {damping: 11, stiffness: 140}});
        const last = i === words.length - 1;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily,
              fontWeight: 800,
              fontSize: size,
              letterSpacing: '-0.02em',
              lineHeight: 1.12,
              color: last ? accent : color,
              opacity: s,
              transform: `translateY(${(1 - s) * 70}px) scale(${0.6 + 0.4 * s})`,
              textShadow: last ? `0 0 40px ${accent}88` : '0 6px 30px rgba(0,0,0,0.4)',
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

// White mark on black rounded box: short bar, tall bar, stacked WISDOM / TOWER
const Logo = ({size, brand}: {size: number; brand: any}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.22,
      background: '#000',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: size * 0.07,
      boxShadow: `0 0 ${size * 0.4}px ${brand.accent}66`,
    }}
  >
    <div style={{display: 'flex', alignItems: 'flex-end', gap: size * 0.05, height: size * 0.5}}>
      <div style={{width: size * 0.07, height: size * 0.3, background: '#fff', borderRadius: 3}} />
      <div style={{width: size * 0.07, height: size * 0.5, background: '#fff', borderRadius: 3}} />
    </div>
    <div style={{fontFamily, fontWeight: 800, color: '#fff', fontSize: size * 0.15, lineHeight: 1.05, letterSpacing: '0.02em'}}>
      <div>WISDOM</div>
      <div>TOWER</div>
    </div>
  </div>
);

const HookScene = ({s, brand}: any) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const sweep = interpolate(frame, [10, durationInFrames - 15], [0, 1], clamp);
  const R = 150;
  const C = 2 * Math.PI * R;
  const shake = frame > 60 ? Math.sin(frame * 2.2) * 3 : 0;
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 100, transform: `translateX(${shake}px)`}}>
      <svg width={360} height={360} style={{marginBottom: 60}}>
        <circle cx={180} cy={180} r={R} stroke='rgba(255,255,255,0.12)' strokeWidth={18} fill='none' />
        <circle
          cx={180}
          cy={180}
          r={R}
          stroke={brand.accent2}
          strokeWidth={18}
          strokeLinecap='round'
          fill='none'
          strokeDasharray={C}
          strokeDashoffset={C * (1 - sweep)}
          transform='rotate(-90 180 180)'
          style={{filter: `drop-shadow(0 0 16px ${brand.accent2})`}}
        />
        <line x1={180} y1={180} x2={180} y2={80} stroke='#fff' strokeWidth={10} strokeLinecap='round' transform={`rotate(${sweep * 720} 180 180)`} />
        <circle cx={180} cy={180} r={14} fill={brand.accent} />
      </svg>
      <Words text={s.text} size={112} color='#ffffff' accent={brand.accent} />
    </AbsoluteFill>
  );
};

const BrandScene = ({s, brand}: any) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 12}});
  const m = interpolate(frame, [45, 70], [0, 1], clamp);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 120}}>
      {[0, 1, 2].map((i) => {
        const k = ((frame - i * 18) % 60) / 60;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              width: 420,
              height: 420,
              borderRadius: '50%',
              border: `3px solid ${brand.accent}`,
              opacity: frame > i * 18 ? (1 - k) * 0.5 : 0,
              transform: `scale(${0.7 + k * 1.8})`,
            }}
          />
        );
      })}
      <div style={{transform: `scale(${p}) rotate(${(1 - p) * -12}deg)`}}>
        <Logo size={380} brand={brand} />
      </div>
      <div style={{fontFamily, fontWeight: 800, fontSize: 70, color: '#fff', marginTop: 70, opacity: p, letterSpacing: '-0.02em'}}>
        Wisdom Tower Academy
      </div>
      <div
        style={{
          fontFamily,
          fontWeight: 700,
          fontSize: 54,
          color: brand.accent,
          marginTop: 24,
          opacity: m,
          transform: `translateY(${(1 - m) * 30}px)`,
          textShadow: `0 0 40px ${brand.accent}88`,
        }}
      >
        {s.motto}
      </div>
    </AbsoluteFill>
  );
};

const PriceScene = ({s, brand}: any) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 10}});
  const n = Math.round(interpolate(frame, [4, 40], [0, s.big], clamp));
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 170}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 20, transform: `scale(${0.5 + 0.5 * p})`, opacity: p}}>
        <span style={{fontFamily, fontWeight: 800, fontSize: 250, color: brand.accent2, lineHeight: 1, textShadow: `0 0 70px ${brand.accent2}77`}}>{n}</span>
        <span style={{fontFamily, fontWeight: 800, fontSize: 90, color: '#fff'}}>{s.unit}</span>
      </div>
      <div style={{fontFamily, fontWeight: 700, fontSize: 56, color: brand.accent, marginTop: 6, opacity: p}}>{s.sub}</div>
      <div style={{height: 50}} />
      <div style={{display: 'flex', flexDirection: 'column', gap: 22, width: 900}}>
        {s.cards.map((c: any, i: number) => {
          const q = spring({frame: frame - 24 - i * 8, fps, config: {damping: 14}});
          return (
            <div key={i} style={{...glass(brand), padding: '26px 38px', opacity: q, transform: `translateX(${(1 - q) * (i % 2 ? 400 : -400)}px)`}}>
              <div style={{fontFamily, fontWeight: 800, fontSize: 46, color: '#fff'}}>{c.t}</div>
              <div style={{fontFamily, fontWeight: 700, fontSize: 32, color: brand.muted, marginTop: 4}}>{c.d}</div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 50,
          fontFamily,
          fontWeight: 800,
          fontSize: 40,
          color: brand.bg1,
          background: brand.accent2,
          padding: '18px 44px',
          borderRadius: 60,
          opacity: interpolate(frame, [70, 90], [0, 1], clamp),
        }}
      >
        {s.footer}
      </div>
    </AbsoluteFill>
  );
};

const Phone = ({media, brand}: {media: string[]; brand: any}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 14}});
  const float = Math.sin(frame / 18) * 12;
  const slot = durationInFrames / Math.max(1, media.length);
  const idx = Math.min(media.length - 1, Math.floor(frame / slot));
  const local = frame - idx * slot;
  return (
    <div
      style={{
        width: 500,
        height: 1010,
        borderRadius: 72,
        background: '#05080f',
        padding: 14,
        boxShadow: `0 40px 120px rgba(0,0,0,0.6), 0 0 0 4px #2a2a33, 0 0 100px ${brand.accent}55`,
        transform: `translateY(${(1 - s) * 900 + float}px) rotate(${(1 - s) * 8}deg)`,
      }}
    >
      <div style={{width: '100%', height: '100%', borderRadius: 58, overflow: 'hidden', position: 'relative', background: brand.card}}>
        {media.map((m, i) => {
          const o = i === idx ? interpolate(local, [0, 10], [i === 0 ? 1 : 0, 1], clamp) : i === idx - 1 ? interpolate(local, [0, 10], [1, 0], clamp) : 0;
          return (
            <Img
              key={i}
              src={staticFile(m)}
              style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', opacity: o, transform: `scale(${1.02 + (i === idx ? local * 0.0004 : 0)})`}}
            />
          );
        })}
      </div>
    </div>
  );
};

const FeatureScene = ({s, brand}: any) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 14}});
  const ys = [150, 470, 790];
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 150}}>
      <div
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: 38,
          letterSpacing: 4,
          textTransform: 'uppercase',
          color: brand.bg1,
          background: brand.accent,
          padding: '12px 34px',
          borderRadius: 60,
          opacity: p,
          transform: `scale(${0.7 + 0.3 * p})`,
          boxShadow: `0 0 50px ${brand.accent}88`,
        }}
      >
        {s.title}
      </div>
      <div style={{height: 26}} />
      <Words text={s.text} size={66} color='#ffffff' accent={brand.accent2} delay={4} />
      <div style={{height: 36}} />
      <div style={{position: 'relative', width: 1080, height: 1010}}>
        <div style={{position: 'absolute', left: 290, top: 0}}>
          <Phone media={s.media} brand={brand} />
        </div>
        {s.chips.map((c: string, i: number) => {
          const q = spring({frame: frame - 22 - i * 10, fps, config: {damping: 13}});
          const left = i % 2 === 0;
          return (
            <div
              key={i}
              style={{
                ...glass(brand, i === 1 ? 'rgba(255,213,74,0.7)' : undefined),
                position: 'absolute',
                top: ys[i],
                [left ? 'left' : 'right']: 24,
                maxWidth: 360,
                padding: '22px 28px',
                fontFamily,
                fontWeight: 800,
                fontSize: 34,
                lineHeight: 1.2,
                color: i === 1 ? brand.accent2 : '#fff',
                opacity: q,
                transform: `translateX(${(1 - q) * (left ? -420 : 420)}px) translateY(${Math.sin(frame / 16 + i) * 8}px)`,
              }}
            >
              {c}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Stat = ({st, i, brand}: any) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const q = spring({frame: frame - 14 - i * 8, fps, config: {damping: 12}});
  const n = Math.round(interpolate(frame, [16 + i * 8, 55 + i * 8], [0, st.n], clamp));
  return (
    <div style={{...glass(brand, i % 3 === 0 ? 'rgba(255,213,74,0.6)' : undefined), width: 430, height: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: q, transform: `scale(${0.6 + 0.4 * q})`}}>
      <div style={{fontFamily, fontWeight: 800, fontSize: 92, color: i % 3 === 0 ? brand.accent2 : brand.accent, textShadow: `0 0 40px ${brand.accent}66`, whiteSpace: 'nowrap'}}>
        {st.prefix || ''}{n}{st.suffix || ''}
      </div>
      <div style={{fontFamily, fontWeight: 700, fontSize: 34, color: brand.muted, textAlign: 'center', padding: '0 24px', marginTop: 10}}>{st.label}</div>
    </div>
  );
};

const ProofScene = ({s, brand}: any) => {
  const frame = useCurrentFrame();
  const rb = interpolate(frame, [90, 115], [0, 1], clamp);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 220}}>
      <Words text={s.headline} size={80} color='#fff' accent={brand.accent} />
      <div style={{height: 70}} />
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 28, width: 920, justifyContent: 'center'}}>
        {s.stats.map((st: any, i: number) => (
          <Stat key={i} st={st} i={i} brand={brand} />
        ))}
      </div>
      <div
        style={{
          marginTop: 70,
          fontFamily,
          fontWeight: 800,
          fontSize: 44,
          color: brand.bg1,
          background: `linear-gradient(90deg, ${brand.accent2}, #ffe58a)`,
          padding: '20px 60px',
          borderRadius: 70,
          opacity: rb,
          transform: `scale(${0.8 + 0.2 * rb})`,
          boxShadow: `0 0 60px ${brand.accent2}66`,
        }}
      >
        {s.ribbon}
      </div>
    </AbsoluteFill>
  );
};

const CtaScene = ({s, brand}: any) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 12}});
  const pulse = 1 + 0.04 * Math.sin(frame / 5);
  const r = interpolate(frame, [40, 60], [0, 1], clamp);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 60}}>
      <div style={{transform: `scale(${p})`}}>
        <Logo size={260} brand={brand} />
      </div>
      <div style={{height: 50}} />
      <Words text={s.text} size={92} color='#fff' accent={brand.accent} delay={8} />
      <div style={{fontFamily, fontWeight: 700, fontSize: 44, color: brand.accent, marginTop: 20, opacity: r}}>There's a better way to learn!</div>
      <div
        style={{
          marginTop: 60,
          fontFamily,
          fontWeight: 800,
          fontSize: 66,
          color: brand.bg1,
          background: `linear-gradient(90deg, ${brand.accent}, #7df0ff)`,
          padding: '32px 100px',
          borderRadius: 100,
          transform: `scale(${pulse * p})`,
          boxShadow: `0 20px 90px ${brand.accent}88`,
        }}
      >
        {s.button}
      </div>
      <div style={{marginTop: 60, textAlign: 'center', opacity: r, fontFamily, fontWeight: 700}}>
        <div style={{fontSize: 46, color: '#fff'}}>{s.url}</div>
        <div style={{fontSize: 42, color: brand.accent2, marginTop: 10}}>{s.handle}</div>
        <div style={{fontSize: 30, color: brand.muted, marginTop: 28, whiteSpace: 'pre'}}>{s.pay}</div>
      </div>
    </AbsoluteFill>
  );
};

const Progress = ({brand}: any) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <div style={{position: 'absolute', top: 96, left: 60, right: 60, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.15)'}}>
      <div style={{width: `${(f / durationInFrames) * 100}%`, height: '100%', borderRadius: 4, background: `linear-gradient(90deg, ${brand.accent}, ${brand.accent2})`}} />
    </div>
  );
};

export const Promo = (props: any) => {
  const {brand, scenes, music, musicVolume = 0.5, voiceover} = props;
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
          <Scene frames={it.frames}>
            {it.s.type === 'hook' ? <HookScene s={it.s} brand={brand} /> : null}
            {it.s.type === 'brand' ? <BrandScene s={it.s} brand={brand} /> : null}
            {it.s.type === 'price' ? <PriceScene s={it.s} brand={brand} /> : null}
            {it.s.type === 'feature' ? <FeatureScene s={it.s} brand={brand} /> : null}
            {it.s.type === 'proof' ? <ProofScene s={it.s} brand={brand} /> : null}
            {it.s.type === 'cta' ? <CtaScene s={it.s} brand={brand} /> : null}
          </Scene>
        </Sequence>
      ))}
      <Progress brand={brand} />
      {music ? (
        <Audio
          src={staticFile(music)}
          volume={(f) => interpolate(f, [0, 20, durationInFrames - 60, durationInFrames], [0, vol, vol, 0], clamp)}
        />
      ) : null}
      {voiceover ? <Audio src={staticFile(voiceover)} volume={1} /> : null}
    </AbsoluteFill>
  );
};
