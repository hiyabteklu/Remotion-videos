import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadPoppins} from '@remotion/google-fonts/Poppins';
import {Sfx} from './Sfx';
import {IconChip, getIcon} from './Icons';

const anton = loadAnton().fontFamily;
const poppins = loadPoppins('normal', {weights: ['700', '800'], subsets: ['latin']}).fontFamily;

const PAPER = '#F4F7FA';
const INK = '#06090F';
const GOLD = '#10B981';

const out = Easing.bezier(0.16, 1, 0.3, 1);
const prog = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: out});
const lin = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const fit = (t: string, maxW: number, cap: number) => Math.min(cap, maxW / (t.length * 0.5));

// Camera shake on every impact: [frame, strength]
const HITS: [number, number][] = [[0, 18], [8, 8], [16, 24], [46, 28], [118, 14], [250, 12], [284, 26], [292, 14], [300, 24]];
const shake = (f: number) => {
  let x = 0;
  let y = 0;
  for (const [h, a] of HITS) {
    const d = f - h;
    if (d >= 0 && d < 10) {
      const k = 1 - d / 10;
      x += Math.sin(d * 5.1) * a * k;
      y += Math.cos(d * 6.3) * a * k;
    }
  }
  return {x, y};
};

const MaskLine = ({text, top, height, size, color, inAt, outAt}: {text: string; top: number; height: number; size: number; color: string; inAt: number; outAt?: number}) => {
  const f = useCurrentFrame();
  const pin = prog(f, inAt, inAt + 10);
  const pout = outAt === undefined ? 0 : prog(f, outAt, outAt + 8);
  const y = (1 - pin) * height - pout * height;
  return (
    <div style={{position: 'absolute', left: 0, width: 1080, top, height, overflow: 'hidden'}}>
      <div style={{height, lineHeight: `${height}px`, textAlign: 'center', transform: `translateY(${y}px)`, fontFamily: anton, fontSize: size, color, whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};

const Pill = ({icon, label, x, y, at}: {icon: string; label: string; x: number; y: number; at: number}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = Math.max(0, spring({frame: f - at, fps, config: {damping: 10, stiffness: 160, mass: 0.7}}));
  const Icon = getIcon(icon);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: 380,
        height: 120,
        borderRadius: 60,
        background: PAPER,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 22,
        boxShadow: '0 8px 0 rgba(0,0,0,0.3)',
        transform: `scale(${s})`,
      }}
    >
      <Icon size={62} color={INK} strokeWidth={2.4} />
      <span style={{fontFamily: poppins, fontWeight: 800, fontSize: 56, color: INK}}>{label}</span>
    </div>
  );
};

const SHOTS = [
  {src: 'Screenshot_20261211-202929.jpg', at: 100},
  {src: 'Screenshot_20261211-202934.jpg', at: 148},
  {src: 'Screenshot_20261211-202941.jpg', at: 188},
];

const COURSE_ICONS = ['BookOpen', 'Brain', 'Atom', 'FlaskConical', 'Calculator', 'Globe', 'Languages', 'Trophy'];

export const Reel = ({music = 'avicci.mp3', musicVolume = 0.3}: any) => {
  const f = useCurrentFrame();

  // ground layers, each wipes over the last
  const pA = prog(f, 16, 28);
  const pB = prog(f, 34, 50);
  const goldClip = `inset(${1105 * (1 - pB)}px ${(1040 * (1 - pA) + 40 * pA) * (1 - pB)}px ${505 * (1 - pB)}px ${40 * (1 - pB)}px round ${28 * (1 - pB)}px)`;
  const inkClip = `circle(${2400 * prog(f, 100, 118)}px at 540px 1100px)`;
  const paperClip = `circle(${2400 * prog(f, 214, 232)}px at 540px 900px)`;
  const ink2Clip = `circle(${2400 * prog(f, 278, 296)}px at 540px 960px)`;

  const b1Size = Math.min(fit('EXAMS', 940, 340), fit('CLOSE.', 940, 340));
  const sh = shake(f);

  // phone
  const pIn = prog(f, 100, 124);
  const pOut = prog(f, 208, 226);

  // price
  const price = Math.round(300 * prog(f, 226, 250));

  // cta
  const logoS = prog(f, 284, 296);

  return (
    <AbsoluteFill style={{background: INK}}>
      <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px) scale(1.03)`}}>
        <AbsoluteFill style={{background: PAPER}} />
        <AbsoluteFill style={{background: GOLD, clipPath: goldClip}} />
        <AbsoluteFill style={{background: INK, clipPath: inkClip}} />
        <AbsoluteFill style={{background: PAPER, clipPath: paperClip}} />
        <AbsoluteFill style={{background: INK, clipPath: ink2Clip}} />

        {/* Beat A: hook */}
        {f < 60 ? (
          <AbsoluteFill style={{opacity: 1 - lin(f, 40, 52)}}>
            <MaskLine text='EXAMS' top={510} height={300} size={b1Size} color={INK} inAt={0} />
            <MaskLine text='ARE' top={810} height={300} size={b1Size} color={INK} inAt={8} />
            <MaskLine text='CLOSE.' top={1110} height={300} size={b1Size} color={INK} inAt={16} />
          </AbsoluteFill>
        ) : null}

        {/* Beat B: one app, every course (icons pop in fast) */}
        {f >= 44 && f < 112 ? (
          <AbsoluteFill>
            <MaskLine text='ONE APP.' top={150} height={280} size={fit('ONE APP.', 940, 270)} color={INK} inAt={50} outAt={98} />
            <MaskLine text='EVERY COURSE.' top={420} height={200} size={fit('EVERY COURSE.', 940, 200)} color={INK} inAt={64} outAt={98} />
            {COURSE_ICONS.map((n, i) => (
              <IconChip
                key={n}
                name={n}
                x={190 + (i % 4) * 233}
                y={i < 4 ? 860 : 1120}
                at={56 + i * 5}
                exitAt={94}
                size={190}
                bg={i % 2 ? PAPER : INK}
                fg={i % 2 ? INK : GOLD}
                rot={i % 2 ? 8 : -8}
              />
            ))}
          </AbsoluteFill>
        ) : null}

        {/* Beat C: phone flies in, real screens scroll and punch */}
        {f >= 96 && f < 232 ? (
          <AbsoluteFill>
            <MaskLine text='STUDY SMARTER.' top={170} height={280} size={fit('STUDY SMARTER.', 940, 270)} color={PAPER} inAt={108} outAt={154} />
            <MaskLine text='LIFE SAVERS.' top={170} height={280} size={fit('LIFE SAVERS.', 940, 270)} color={PAPER} inAt={158} outAt={206} />
            <div
              style={{
                position: 'absolute',
                left: 160,
                top: 520,
                width: 760,
                height: 1500,
                borderRadius: 96,
                background: '#05080f',
                padding: 14,
                boxSizing: 'border-box',
                boxShadow: '0 40px 100px rgba(0,0,0,0.5), 0 0 0 4px rgba(255,255,255,0.18)',
                transform: `translate(${(1 - pIn) * 900}px, ${pOut * 1500 + Math.sin(f / 20) * 10}px) perspective(2200px) rotateY(${(1 - pIn) * -40 + Math.sin(f / 30) * 3}deg) rotate(${(1 - pIn) * 14}deg)`,
              }}
            >
              <div style={{width: '100%', height: '100%', borderRadius: 82, overflow: 'hidden', position: 'relative', background: INK}}>
                {SHOTS.map((s, i) => {
                  if (f < s.at) return null;
                  const local = f - s.at;
                  const punch = i === 0 ? 1 : 1 + 0.16 * (1 - prog(f, s.at, s.at + 8));
                  const scroll = lin(local, 4, 48) * 9;
                  const flash = i > 0 && local < 6 ? 0.55 * (1 - local / 6) : 0;
                  return (
                    <div key={s.src} style={{position: 'absolute', inset: 0, overflow: 'hidden', transform: `scale(${punch})`}}>
                      <Img src={staticFile(s.src)} style={{width: '100%', height: 'auto', display: 'block', transform: `translateY(-${scroll}%)`}} />
                      <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: flash}} />
                    </div>
                  );
                })}
              </div>
            </div>
            <IconChip name='Zap' x={105} y={780} at={126} exitAt={208} size={150} bg={GOLD} fg={INK} rot={-10} />
            <IconChip name='Sparkles' x={975} y={900} at={138} exitAt={208} size={150} bg={PAPER} fg={INK} rot={10} />
            <IconChip name='Check' x={105} y={1190} at={164} exitAt={208} size={150} bg={PAPER} fg={INK} rot={-8} />
            <IconChip name='Trophy' x={975} y={1310} at={178} exitAt={208} size={150} bg={GOLD} fg={INK} rot={8} />
          </AbsoluteFill>
        ) : null}

        {/* Beat D: price */}
        {f >= 210 && f < 292 ? (
          <AbsoluteFill style={{opacity: 1 - lin(f, 276, 290)}}>
            <div style={{position: 'absolute', left: 40, top: 380, width: 1000, height: 520, background: GOLD, borderRadius: 28, transformOrigin: 'left center', transform: `scaleX(${prog(f, 222, 236)})`}} />
            <MaskLine text={String(price)} top={380} height={520} size={520} color={INK} inAt={220} />
            <MaskLine text='ETB' top={920} height={240} size={220} color={INK} inAt={234} />
            <div style={{position: 'absolute', left: 0, width: 1080, top: 1230, textAlign: 'center', fontFamily: poppins, fontWeight: 800, fontSize: 60, color: INK, opacity: prog(f, 244, 256), transform: `translateY(${(1 - prog(f, 244, 256)) * 40}px)`}}>FULL YEAR PACKAGE</div>
            <div style={{position: 'absolute', left: 0, width: 1080, top: 1320, textAlign: 'center', fontFamily: poppins, fontWeight: 800, fontSize: 48, color: INK, opacity: prog(f, 252, 264), transform: `translateY(${(1 - prog(f, 252, 264)) * 40}px)`}}>CHAPTERS 1 AND 2 FREE</div>
            <IconChip name='GraduationCap' x={150} y={230} at={232} size={150} bg={INK} fg={GOLD} rot={-10} />
            <IconChip name='Star' x={930} y={240} at={240} size={150} bg={GOLD} fg={INK} rot={10} />
          </AbsoluteFill>
        ) : null}

        {/* Beat E: call to action */}
        {f >= 280 ? (
          <AbsoluteFill style={{transform: `scale(${1 + 0.03 * lin(f, 296, 360)})`}}>
            <div style={{position: 'absolute', left: 410, top: 190, width: 260, height: 260, opacity: lin(f, 284, 288), transform: `scale(${2.2 - 1.2 * logoS})`}}>
              <Img src={staticFile('logo.png')} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
            </div>
            <div style={{position: 'absolute', left: 40, top: 855, width: 1000, height: 310, background: GOLD, borderRadius: 28, transformOrigin: 'left center', transform: `scaleX(${prog(f, 298, 312)})`}} />
            <MaskLine text='START' top={560} height={300} size={b1Size} color={PAPER} inAt={292} />
            <MaskLine text='TODAY.' top={860} height={300} size={b1Size} color={INK} inAt={300} />
            <Pill icon='Globe' label='WEB' x={90} y={1230} at={316} />
            <Pill icon='Smartphone' label='APP' x={610} y={1230} at={322} />
            <div style={{position: 'absolute', left: 0, width: 1080, top: 1380, textAlign: 'center', fontFamily: poppins, fontWeight: 800, fontSize: 54, color: GOLD, opacity: prog(f, 326, 338)}}>JOIN FREE NOW</div>
            <div style={{position: 'absolute', left: 0, width: 1080, top: 1450, textAlign: 'center', fontFamily: poppins, fontWeight: 800, fontSize: 54, color: PAPER, opacity: prog(f, 330, 342)}}>wisdom-tower-academy.live</div>
          </AbsoluteFill>
        ) : null}
      </AbsoluteFill>

      {/* ---- Sound design: every motion gets a sound ---- */}
      {/* A: hook slams */}
      <Sfx name='hit' at={0} volume={0.9} />
      <Sfx name='click' at={8} volume={0.7} />
      <Sfx name='hit' at={16} volume={1} />
      <Sfx name='reverse' at={20} volume={0.7} />
      <Sfx name='glitch' at={34} volume={0.5} />
      <Sfx name='whoosh' at={40} volume={0.8} />
      <Sfx name='boom' at={46} volume={0.9} />
      {/* B: icons pop */}
      <Sfx name='click' at={50} volume={0.6} />
      <Sfx name='click' at={64} volume={0.6} />
      {COURSE_ICONS.map((n, i) => (
        <Sfx key={n} name='pop' at={56 + i * 5} volume={0.5} />
      ))}
      <Sfx name='whoosh-short' at={94} volume={0.6} />
      {/* C: phone */}
      <Sfx name='whoosh' at={98} volume={0.8} />
      <Sfx name='hit' at={118} volume={0.7} />
      <Sfx name='click' at={108} volume={0.6} />
      <Sfx name='pop' at={126} volume={0.5} />
      <Sfx name='pop' at={138} volume={0.5} />
      <Sfx name='whoosh-short' at={146} volume={0.6} />
      <Sfx name='click' at={158} volume={0.6} />
      <Sfx name='pop' at={164} volume={0.5} />
      <Sfx name='pop' at={178} volume={0.5} />
      <Sfx name='whoosh-short' at={186} volume={0.6} />
      <Sfx name='whoosh' at={206} volume={0.6} />
      {/* D: price counts up with ticks, lands with a ding */}
      <Sfx name='reverse' at={204} volume={0.6} />
      <Sfx name='whoosh' at={212} volume={0.7} />
      {[228, 232, 236, 240, 244, 248].map((t) => (
        <Sfx key={t} name='tick' at={t} volume={0.55} />
      ))}
      <Sfx name='pop' at={232} volume={0.5} />
      <Sfx name='pop' at={240} volume={0.5} />
      <Sfx name='ding' at={250} volume={0.8} />
      <Sfx name='sparkle' at={250} volume={0.5} />
      <Sfx name='click' at={244} volume={0.5} />
      {/* E: logo slam and call to action */}
      <Sfx name='whoosh' at={278} volume={0.8} />
      <Sfx name='hit' at={284} volume={1} />
      <Sfx name='hit' at={292} volume={0.8} />
      <Sfx name='whoosh-short' at={298} volume={0.6} />
      <Sfx name='hit' at={300} volume={0.9} />
      <Sfx name='pop' at={316} volume={0.6} />
      <Sfx name='pop' at={322} volume={0.6} />
      <Sfx name='chime' at={326} volume={0.9} />
      <Sfx name='sparkle' at={326} volume={0.5} />

      {music ? (
        <Audio
          src={staticFile(music)}
          volume={(fr) => interpolate(fr, [0, 10, 330, 360], [0, musicVolume, musicVolume, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
        />
      ) : null}
    </AbsoluteFill>
  );
};
