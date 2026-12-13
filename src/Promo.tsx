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
import {loadFont as loadJakarta} from '@remotion/google-fonts/PlusJakartaSans';
import {loadFont as loadEthiopic} from '@remotion/google-fonts/NotoSansEthiopic';

const jakarta = loadJakarta('normal', {weights: ['600', '700', '800'], subsets: ['latin']}).fontFamily;
const ethiopic = loadEthiopic('normal', {weights: ['600', '700'], subsets: ['ethiopic']}).fontFamily;
const fontFamily = `${jakarta}, ${ethiopic}, sans-serif`;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const glass = (border?: string): React.CSSProperties => ({
  background: 'rgba(17, 26, 43, 0.86)',
  border: `1.5px solid ${border || 'rgba(203, 213, 225, 0.20)'}`,
  borderRadius: 26,
  boxShadow: '0 22px 60px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255,255,255,0.1)',
});

const Background = ({brand}: {brand: any}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  return (
    <AbsoluteFill style={{background: `linear-gradient(170deg, ${brand.bg1}, ${brand.bg2} 65%, ${brand.bg1})`}}>
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(rgba(203,213,225,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(203,213,225,0.04) 1px, transparent 1px)',
          backgroundSize: '88px 88px',
          backgroundPosition: `${frame * 0.35}px ${frame * 0.5}px`,
        }}
      />
      {[0, 1].map((i) => {
        const x = 540 + Math.sin(t * 0.45 + i * 2.4) * 320;
        const y = 420 + i * 760 + Math.cos(t * 0.4 + i * 1.9) * 180;
        const c = i === 1 ? brand.accent2 : brand.accent;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x - 360,
              top: y - 360,
              width: 720,
              height: 720,
              borderRadius: '50%',
              background: c,
              opacity: i === 1 ? 0.13 : 0.16,
              filter: 'blur(130px)',
            }}
          />
        );
      })}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 54%, rgba(0,0,0,0.58))'}} />
    </AbsoluteFill>
  );
};

const Scene = ({frames, children}: {frames: number; children: React.ReactNode}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 10, frames - 10, frames], [0, 1, 1, 0], clamp);
  const sc = interpolate(f, [0, 12, frames - 10, frames], [0.95, 1, 1, 1.03], clamp);
  return <AbsoluteFill style={{opacity: o, transform: `scale(${sc})`}}>{children}</AbsoluteFill>;
};

const Words = ({text, size, color, accent, delay = 0}: any) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = text.split(' ');
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 20px', padding: '0 72px'}}>
      {words.map((w: string, i: number) => {
        const s = spring({frame: frame - delay - i * 3, fps, config: {damping: 14, stiffness: 150}});
        const last = i === words.length - 1;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily,
              fontWeight: 800,
              fontSize: size,
              letterSpacing: '-0.025em',
              lineHeight: 1.12,
              color: last ? accent : color,
              opacity: s,
              transform: `translateY(${(1 - s) * 56}px) scale(${0.86 + 0.14 * s})`,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Logo = ({size, brand}: {size: number; brand: any}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.24,
      background: 'linear-gradient(145deg, #131B2A 0%, #05070B 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: size * 0.14,
      boxSizing: 'border-box',
      border: '1.5px solid rgba(226, 232, 240, 0.26)',
      boxShadow: `0 24px 60px rgba(0,0,0,0.6), 0 0 ${size * 0.35}px ${brand.accent}33`,
    }}
  >
    <Img
      src={staticFile('logo.png')}
      style={{width: '100%', height: '100%', objectFit: 'contain', filter: 'grayscale(1) brightness(1.2)'}}
    />
  </div>
);

const HookScene = ({s, brand}: any) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const sweep = interpolate(frame, [10, durationInFrames - 15], [0, 1], clamp);
  const R = 140;
  const C = 2 * Math.PI * R;
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 80}}>
      <svg width={340} height={340} style={{marginBottom: 48}}>
        <circle cx={170} cy={170} r={R} stroke="rgba(203,213,225,0.14)" strokeWidth={14} fill="none" />
        <circle
          cx={170}
          cy={170}
          r={R}
          stroke={brand.accent}
          strokeWidth={14}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - sweep)}
          transform="rotate(-90 170 170)"
        />
        <line
          x1={170}
          y1={170}
          x2={170}
          y2={82}
          stroke="#FFFFFF"
          strokeWidth={8}
          strokeLinecap="round"
          transform={`rotate(${sweep * 540} 170 170)`}
        />
        <circle cx={170} cy={170} r={11} fill={brand.accent2} />
      </svg>
      <Words text={s.text} size={96} color="#FFFFFF" accent={brand.accent} />
      {s.am ? (
        <div
          style={{
            fontFamily: ethiopic,
            fontWeight: 600,
            fontSize: 38,
            color: brand.silver || '#CBD5E1',
            marginTop: 28,
            textAlign: 'center',
            padding: '0 72px',
          }}
        >
          {s.am}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const BrandScene = ({s, brand}: any) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 14}});
  const m = interpolate(frame, [30, 56], [0, 1], clamp);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 100}}>
      <div style={{transform: `scale(${p})`}}>
        <Logo size={310} brand={brand} />
      </div>
      <div style={{fontFamily, fontWeight: 800, fontSize: 68, color: '#FFFFFF', marginTop: 56, opacity: p}}>
        Wisdom Tower Academy
      </div>
      <div
        style={{
          fontFamily,
          fontWeight: 700,
          fontSize: 46,
          color: brand.accent,
          marginTop: 20,
          opacity: m,
          transform: `translateY(${(1 - m) * 26}px)`,
        }}
      >
        {s.motto}
      </div>
      {s.am ? (
        <div style={{fontFamily: ethiopic, fontWeight: 600, fontSize: 36, color: '#CBD5E1', marginTop: 18, opacity: m}}>
          {s.am}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const PriceScene = ({s, brand}: any) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 14}});
  const n = Math.round(interpolate(frame, [4, 38], [0, s.big], clamp));
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 185}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 18, transform: `scale(${0.7 + 0.3 * p})`, opacity: p}}>
        <span style={{fontFamily, fontWeight: 800, fontSize: 220, color: '#FFFFFF', lineHeight: 1}}>{n}</span>
        <span style={{fontFamily, fontWeight: 800, fontSize: 82, color: brand.accent}}>{s.unit}</span>
      </div>
      <div style={{fontFamily, fontWeight: 700, fontSize: 42, color: '#CBD5E1', marginTop: 10, opacity: p}}>
        {s.sub}
      </div>
      <div style={{height: 44}} />
      <div style={{display: 'flex', flexDirection: 'column', gap: 22, width: 900}}>
        {s.cards.map((c: any, i: number) => {
          const q = spring({frame: frame - 20 - i * 8, fps, config: {damping: 15}});
          return (
            <div
              key={i}
              style={{
                ...glass(),
                padding: '28px 36px',
                opacity: q,
                transform: `translateY(${(1 - q) * 48}px)`,
              }}
            >
              <div style={{fontFamily, fontWeight: 800, fontSize: 38, color: '#FFFFFF'}}>{c.t}</div>
              <div style={{fontFamily, fontWeight: 600, fontSize: 28, color: brand.muted, marginTop: 6}}>{c.d}</div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 46,
          fontFamily,
          fontWeight: 700,
          fontSize: 34,
          color: '#FFFFFF',
          background: brand.accent,
          padding: '18px 42px',
          borderRadius: 999,
          opacity: interpolate(frame, [62, 82], [0, 1], clamp),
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
  const s = spring({frame, fps, config: {damping: 16}});
  const float = Math.sin(frame / 20) * 10;
  const slot = durationInFrames / Math.max(1, media.length);
  const idx = Math.min(media.length - 1, Math.floor(frame / slot));
  const local = frame - idx * slot;
  return (
    <div
      style={{
        width: 486,
        height: 980,
        borderRadius: 68,
        background: 'linear-gradient(145deg, #CBD5E1 0%, #64748B 45%, #1E293B 100%)',
        padding: 13,
        boxShadow: '0 40px 100px rgba(0,0,0,0.6)',
        transform: `translateY(${(1 - s) * 260 + float}px)`,
        opacity: s,
      }}
    >
      <div style={{width: '100%', height: '100%', borderRadius: 56, overflow: 'hidden', position: 'relative', background: brand.card}}>
        {media.map((m, i) => {
          const o =
            i === idx
              ? interpolate(local, [0, 10], [i === 0 ? 1 : 0, 1], clamp)
              : i === idx - 1
              ? interpolate(local, [0, 10], [1, 0], clamp)
              : 0;
          return (
            <Img
              key={i}
              src={staticFile(m)}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'top',
                opacity: o,
                transform: `scale(${1.02 + (i === idx ? local * 0.00035 : 0)})`,
              }}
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
  const p = spring({frame, fps, config: {damping: 15}});
  const ys = [140, 440, 740];
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 145}}>
      <div
        style={{
          fontFamily,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: 3,
          textTransform: 'uppercase',
          color: '#FFFFFF',
          background: brand.accent2,
          padding: '12px 32px',
          borderRadius: 999,
          opacity: p,
        }}
      >
        {s.title}
      </div>
      <div style={{height: 20}} />
      <Words text={s.text} size={62} color="#FFFFFF" accent={brand.accent} delay={4} />
      {s.am ? (
        <div style={{fontFamily: ethiopic, fontWeight: 600, fontSize: 32, color: '#CBD5E1', marginTop: 12}}>
          {s.am}
        </div>
      ) : null}
      <div style={{height: 30}} />
      <div style={{position: 'relative', width: 1080, height: 980}}>
        <div style={{position: 'absolute', left: 297, top: 0}}>
          <Phone media={s.media} brand={brand} />
        </div>
        {s.chips.map((c: string, i: number) => {
          const q = spring({frame: frame - 20 - i * 10, fps, config: {damping: 15}});
          const left = i % 2 === 0;
          return (
            <div
              key={i}
              style={{
                ...glass(i === 1 ? 'rgba(16,185,129,0.45)' : undefined),
                position: 'absolute',
                top: ys[i],
                [left ? 'left' : 'right']: 28,
                maxWidth: 330,
                padding: '20px 26px',
                fontFamily,
                fontWeight: 700,
                fontSize: 30,
                lineHeight: 1.2,
                color: '#FFFFFF',
                opacity: q,
                transform: `translateX(${(1 - q) * (left ? -180 : 180)}px)`,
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
  const q = spring({frame: frame - 14 - i * 8, fps, config: {damping: 14}});
  const n = Math.round(interpolate(frame, [16 + i * 8, 52 + i * 8], [0, st.n], clamp));
  return (
    <div
      style={{
        ...glass(i % 2 === 0 ? 'rgba(16,185,129,0.36)' : 'rgba(37,99,235,0.36)'),
        width: 430,
        height: 310,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: q,
        transform: `scale(${0.85 + 0.15 * q})`,
      }}
    >
      <div
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: 88,
          color: i % 2 === 0 ? brand.accent : '#FFFFFF',
          whiteSpace: 'nowrap',
        }}
      >
        {st.prefix || ''}
        {n}
        {st.suffix || ''}
      </div>
      <div style={{fontFamily, fontWeight: 600, fontSize: 32, color: '#CBD5E1', textAlign: 'center', padding: '0 24px', marginTop: 10}}>
        {st.label}
      </div>
    </div>
  );
};

const ProofScene = ({s, brand}: any) => {
  const frame = useCurrentFrame();
  const rb = interpolate(frame, [78, 100], [0, 1], clamp);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 200}}>
      <Words text={s.headline} size={74} color="#FFFFFF" accent={brand.accent} />
      {s.am ? (
        <div style={{fontFamily: ethiopic, fontWeight: 600, fontSize: 36, color: '#CBD5E1', marginTop: 14}}>
          {s.am}
        </div>
      ) : null}
      <div style={{height: 54}} />
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 28, width: 920, justifyContent: 'center'}}>
        {s.stats.map((st: any, i: number) => (
          <Stat key={i} st={st} i={i} brand={brand} />
        ))}
      </div>
      <div
        style={{
          marginTop: 56,
          fontFamily,
          fontWeight: 700,
          fontSize: 34,
          color: '#FFFFFF',
          background: `linear-gradient(90deg, ${brand.accent}, ${brand.accent2})`,
          padding: '20px 48px',
          borderRadius: 999,
          opacity: rb,
          transform: `scale(${0.9 + 0.1 * rb})`,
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
  const p = spring({frame, fps, config: {damping: 14}});
  const r = interpolate(frame, [34, 54], [0, 1], clamp);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 60}}>
      <div style={{transform: `scale(${p})`}}>
        <Logo size={240} brand={brand} />
      </div>
      <div style={{height: 44}} />
      <Words text={s.text} size={82} color="#FFFFFF" accent={brand.accent} delay={8} />
      {s.am ? (
        <div style={{fontFamily: ethiopic, fontWeight: 700, fontSize: 38, color: '#CBD5E1', marginTop: 18, opacity: r}}>
          {s.am}
        </div>
      ) : null}
      <div
        style={{
          marginTop: 52,
          fontFamily,
          fontWeight: 800,
          fontSize: 54,
          color: '#FFFFFF',
          background: `linear-gradient(135deg, ${brand.accent}, #047857)`,
          padding: '28px 86px',
          borderRadius: 999,
          transform: `scale(${p})`,
          boxShadow: `0 20px 64px ${brand.accent}44`,
        }}
      >
        {s.button}
      </div>
      <div style={{marginTop: 52, textAlign: 'center', opacity: r, fontFamily, fontWeight: 700}}>
        <div style={{fontSize: 44, color: '#FFFFFF'}}>{s.url}</div>
        <div style={{fontSize: 36, color: '#CBD5E1', marginTop: 10}}>{s.handle}</div>
        <div style={{fontSize: 28, color: brand.muted, marginTop: 24, whiteSpace: 'pre'}}>{s.pay}</div>
      </div>
    </AbsoluteFill>
  );
};

const Progress = ({brand}: any) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <div style={{position: 'absolute', top: 64, left: 64, right: 64, height: 6, borderRadius: 4, background: 'rgba(203,213,225,0.14)'}}>
      <div
        style={{
          width: `${(f / durationInFrames) * 100}%`,
          height: '100%',
          borderRadius: 4,
          background: `linear-gradient(90deg, ${brand.accent2}, ${brand.accent})`,
        }}
      />
    </div>
  );
};

export const Promo = (props: any) => {
  const {brand, scenes, music, musicVolume = 0.36, voiceover} = props;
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
