import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadPoppins} from '@remotion/google-fonts/Poppins';

const anton = loadAnton().fontFamily;
const poppins = loadPoppins('normal', {weights: ['700', '800'], subsets: ['latin']}).fontFamily;

// Look: paper / ink / one gold. Taken from the brand gold, no glow, no progress bar.
const PAPER = '#F3EEE3';
const INK = '#0B1220';
const GOLD = '#FFD54A';

const out = Easing.bezier(0.16, 1, 0.3, 1);
const prog = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: out});
const lin = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const fit = (t: string, maxW: number, cap: number) => Math.min(cap, maxW / (t.length * 0.5));

// One line of big type that slams up from behind a mask and can leave upward.
const MaskLine = ({
  text,
  top,
  height,
  size,
  color,
  inAt,
  outAt,
}: {
  text: string;
  top: number;
  height: number;
  size: number;
  color: string;
  inAt: number;
  outAt?: number;
}) => {
  const f = useCurrentFrame();
  const pin = prog(f, inAt, inAt + 14);
  const pout = outAt === undefined ? 0 : prog(f, outAt, outAt + 10);
  const y = (1 - pin) * height - pout * height;
  return (
    <div style={{position: 'absolute', left: 0, width: 1080, top, height, overflow: 'hidden'}}>
      <div
        style={{
          height,
          lineHeight: `${height}px`,
          textAlign: 'center',
          transform: `translateY(${y}px)`,
          fontFamily: anton,
          fontSize: size,
          color,
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
    </div>
  );
};

const SHOTS = [
  {src: 'Screenshot_20261211-202914.jpg', at: 0},
  {src: 'Screenshot_20261211-202918.jpg', at: 140},
  {src: 'Screenshot_20261211-202921.jpg', at: 172},
  {src: 'Screenshot_20261211-202929.jpg', at: 214},
  {src: 'Screenshot_20261211-202934.jpg', at: 262},
  {src: 'Screenshot_20261211-202941.jpg', at: 290},
];

const TITLES = [
  {text: 'ONE APP.', inAt: 94, outAt: 146, color: INK},
  {text: 'EVERY COURSE.', inAt: 150, outAt: 202, color: INK},
  {text: 'STUDY SMARTER.', inAt: 216, outAt: 262, color: PAPER},
  {text: 'LIFE SAVERS.', inAt: 266, outAt: 316, color: PAPER},
];

export const Reel = ({music = 'avicci.mp3', musicVolume = 0.6}: any) => {
  const f = useCurrentFrame();

  // ---- ground layers (each one wipes in over the last) ----
  const pA = prog(f, 30, 46);
  const pB = prog(f, 62, 88);
  const gTop = 1105 * (1 - pB);
  const gBottom = 505 * (1 - pB);
  const gLeft = 40 * (1 - pB);
  const gRight = (1040 * (1 - pA) + 40 * pA) * (1 - pB);
  const goldClip = `inset(${gTop}px ${gRight}px ${gBottom}px ${gLeft}px round ${28 * (1 - pB)}px)`;
  const inkClip = `circle(${2400 * prog(f, 204, 226)}px at 540px 1100px)`;
  const paperClip = `circle(${2400 * prog(f, 308, 330)}px at 540px 900px)`;
  const ink2Clip = `circle(${2400 * prog(f, 384, 404)}px at 540px 960px)`;

  // ---- beat 1 ----
  const b1Size = Math.min(fit('EXAMS', 940, 340), fit('CLOSE.', 940, 340));
  const b1Opacity = 1 - lin(f, 70, 84);

  // ---- phone (carries across beats 2 and 3) ----
  const phoneIn = prog(f, 92, 122);
  const phoneOut = prog(f, 318, 342);
  const phoneY = (1 - phoneIn) * 1500 + phoneOut * 1500 + Math.sin(f / 22) * 10;
  const phoneRot = Math.sin(f / 40) * 1.2;

  // ---- beat 4 ----
  const price = Math.round(300 * prog(f, 334, 362));
  const b4Opacity = 1 - lin(f, 380, 392);
  const b4Wipe = prog(f, 336, 352);

  // ---- beat 5 ----
  const b5Wipe = prog(f, 404, 420);
  const b5Zoom = 1 + 0.04 * lin(f, 388, 450);
  const logoIn = prog(f, 392, 412);

  return (
    <AbsoluteFill style={{background: PAPER}}>
      <AbsoluteFill style={{background: GOLD, clipPath: goldClip}} />
      <AbsoluteFill style={{background: INK, clipPath: inkClip}} />
      <AbsoluteFill style={{background: PAPER, clipPath: paperClip}} />
      <AbsoluteFill style={{background: INK, clipPath: ink2Clip}} />

      {/* Beat 1: EXAMS. ARE. CLOSE. */}
      {f < 100 ? (
        <AbsoluteFill style={{opacity: b1Opacity}}>
          <MaskLine text='EXAMS' top={510} height={300} size={b1Size} color={INK} inAt={0} />
          <MaskLine text='ARE' top={810} height={300} size={b1Size} color={INK} inAt={12} />
          <MaskLine text='CLOSE.' top={1110} height={300} size={b1Size} color={INK} inAt={24} />
        </AbsoluteFill>
      ) : null}

      {/* Beats 2 and 3: one phone, titles change on top */}
      {f >= 92 && f < 350 ? (
        <>
          {TITLES.map((t) => (
            <MaskLine
              key={t.text}
              text={t.text}
              top={170}
              height={280}
              size={fit(t.text, 940, 270)}
              color={t.color}
              inAt={t.inAt}
              outAt={t.outAt}
            />
          ))}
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
              boxShadow: '0 40px 100px rgba(0,0,0,0.35), 0 0 0 4px rgba(255,255,255,0.16)',
              transform: `translateY(${phoneY}px) rotate(${phoneRot}deg)`,
            }}
          >
            <div style={{width: '100%', height: '100%', borderRadius: 82, overflow: 'hidden', position: 'relative', background: INK}}>
              {SHOTS.map((s, i) => {
                if (f < s.at) return null;
                const y = i === 0 ? 0 : (1 - prog(f, s.at, s.at + 12)) * 100;
                return (
                  <Img
                    key={s.src}
                    src={staticFile(s.src)}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'top',
                      transform: `translateY(${y}%)`,
                    }}
                  />
                );
              })}
            </div>
          </div>
        </>
      ) : null}

      {/* Beat 4: price */}
      {f >= 326 && f < 400 ? (
        <AbsoluteFill style={{opacity: b4Opacity}}>
          <div
            style={{
              position: 'absolute',
              left: 40,
              top: 400,
              width: 1000,
              height: 560,
              background: GOLD,
              borderRadius: 28,
              transformOrigin: 'left center',
              transform: `scaleX(${b4Wipe})`,
            }}
          />
          <MaskLine text={String(price)} top={400} height={560} size={560} color={INK} inAt={330} />
          <MaskLine text='ETB' top={990} height={260} size={240} color={INK} inAt={342} />
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: 1080,
              top: 1290,
              textAlign: 'center',
              fontFamily: poppins,
              fontWeight: 800,
              fontSize: 60,
              color: INK,
              opacity: prog(f, 356, 370),
              transform: `translateY(${(1 - prog(f, 356, 370)) * 40}px)`,
            }}
          >
            FULL YEAR PACKAGE
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: 1080,
              top: 1380,
              textAlign: 'center',
              fontFamily: poppins,
              fontWeight: 800,
              fontSize: 48,
              color: INK,
              opacity: prog(f, 362, 376),
              transform: `translateY(${(1 - prog(f, 362, 376)) * 40}px)`,
            }}
          >
            CHAPTERS 1 AND 2 FREE
          </div>
        </AbsoluteFill>
      ) : null}

      {/* Beat 5: call to action */}
      {f >= 388 ? (
        <AbsoluteFill style={{transform: `scale(${b5Zoom})`}}>
          <div
            style={{
              position: 'absolute',
              left: 400,
              top: 250,
              width: 280,
              height: 280,
              opacity: logoIn,
              transform: `scale(${0.6 + 0.4 * logoIn})`,
            }}
          >
            <Img src={staticFile('logo.png')} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
          </div>
          <div
            style={{
              position: 'absolute',
              left: 40,
              top: 935,
              width: 1000,
              height: 310,
              background: GOLD,
              borderRadius: 28,
              transformOrigin: 'left center',
              transform: `scaleX(${b5Wipe})`,
            }}
          />
          <MaskLine text='START' top={640} height={300} size={b1Size} color={PAPER} inAt={394} />
          <MaskLine text='TODAY.' top={940} height={300} size={b1Size} color={INK} inAt={402} />
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: 1080,
              top: 1320,
              textAlign: 'center',
              fontFamily: poppins,
              fontWeight: 800,
              fontSize: 54,
              color: GOLD,
              opacity: prog(f, 414, 428),
            }}
          >
            JOIN FREE NOW
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: 1080,
              top: 1400,
              textAlign: 'center',
              fontFamily: poppins,
              fontWeight: 800,
              fontSize: 54,
              color: PAPER,
              opacity: prog(f, 420, 434),
            }}
          >
            wisdom-tower-academy.live
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: 1080,
              top: 1480,
              textAlign: 'center',
              fontFamily: poppins,
              fontWeight: 700,
              fontSize: 40,
              color: 'rgba(243,238,227,0.7)',
              opacity: prog(f, 426, 440),
            }}
          >
            @wisdom_tower_academy
          </div>
        </AbsoluteFill>
      ) : null}

      {music ? (
        <Audio
          src={staticFile(music)}
          volume={(fr) => interpolate(fr, [0, 15, 420, 450], [0, musicVolume, musicVolume, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
        />
      ) : null}
    </AbsoluteFill>
  );
};
