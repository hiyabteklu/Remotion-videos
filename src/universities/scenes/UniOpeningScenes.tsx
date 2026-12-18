import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {CheckCircle2, Sparkles, Zap} from 'lucide-react';
import {B} from '../../textpromo/timing';
import {PALETTE} from '../../textpromo/theme';
import {
  AMHARIC_FONT,
  BrandMark,
  DISPLAY_FONT,
  Eyebrow,
  MaskedTitle,
  TypewriterLine,
  UI_FONT,
  easeOut,
  useSpringIn,
} from '../../textpromo/fx';
import {
  SPOTLIGHT_UNIVERSITIES,
  UNIVERSITIES,
  chunkInto,
} from '../data';
import {AccentTicker, UniversityCrest} from '../components';

const CLAMP = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

// ---------- Scene 1: 46 Universities Hook + Orbital Crest Burst (beats 0 -> 16) ----------
export const UniHookScene = () => {
  const f = useCurrentFrame();
  const countP = interpolate(f, [B(3.2), B(7.4)], [0, 1], {
    ...CLAMP,
    easing: Easing.bezier(0.18, 0.9, 0.28, 1),
  });
  const countVal = Math.round(46 * countP);
  const heroScale = useSpringIn(B(3.0), 14, 180, 0.85);
  const ringRotate = f * 0.42;

  // 12 flagship crests orbiting the "46" counter + 12 outer crests for kinetic depth
  const innerRing = UNIVERSITIES.slice(0, 12);
  const outerRing = UNIVERSITIES.slice(12, 24);
  const subP = useSpringIn(B(10.8), 16, 170);

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '150px 64px 120px',
        gap: 28,
      }}
    >
      <Eyebrow
        text="Wisdom Tower Academy Presents"
        at={B(0.2)}
        tone="dark"
        accentColor={PALETTE.emerald}
      />

      <TypewriterLine
        text="Every University."
        at={B(0.6)}
        framesPerChar={1.7}
        size={82}
        color={PALETTE.white}
        cursorColor={PALETTE.emerald}
        holdCursorAfter={14}
      />

      {/* Orbital 46 crest arena */}
      <div
        style={{
          position: 'relative',
          width: 820,
          height: 820,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '12px 0',
        }}
      >
        {/* Architectural rings */}
        <div
          style={{
            position: 'absolute',
            width: 560,
            height: 560,
            borderRadius: '50%',
            border: '1.5px solid rgba(203, 213, 225, 0.14)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            width: 790,
            height: 790,
            borderRadius: '50%',
            border: '1.5px dashed rgba(16, 185, 129, 0.22)',
          }}
        />

        {/* Inner ring of 12 real crests */}
        {innerRing.map((uni, i) => {
          const angleDeg = (i / innerRing.length) * 360 + ringRotate;
          const rad = (angleDeg * Math.PI) / 180;
          const appear = easeOut(f, B(3.0) + i * 2, 12);
          const radius = 278 * (0.42 + 0.58 * appear);
          const x = Math.cos(rad) * radius;
          const y = Math.sin(rad) * radius;
          return (
            <div
              key={uni.file}
              style={{
                position: 'absolute',
                transform: `translate(${x}px, ${y}px) scale(${0.55 + 0.45 * appear})`,
                opacity: appear,
              }}
            >
              <UniversityCrest uni={uni} size={86} shape="circle" tone="dark" />
            </div>
          );
        })}

        {/* Outer ring of 12 real crests counter-rotating */}
        {outerRing.map((uni, i) => {
          const angleDeg = (i / outerRing.length) * 360 - ringRotate * 0.65 + 15;
          const rad = (angleDeg * Math.PI) / 180;
          const appear = easeOut(f, B(5.0) + i * 2, 14);
          const radius = 392 * (0.65 + 0.35 * appear);
          const x = Math.cos(rad) * radius;
          const y = Math.sin(rad) * radius;
          return (
            <div
              key={uni.file}
              style={{
                position: 'absolute',
                transform: `translate(${x}px, ${y}px) scale(${0.5 + 0.5 * appear})`,
                opacity: appear * 0.9,
              }}
            >
              <UniversityCrest uni={uni} size={66} shape="circle" tone="dark" />
            </div>
          );
        })}

        {/* Giant centerpiece counter: 0 -> 46 */}
        <div
          style={{
            position: 'relative',
            width: 340,
            height: 340,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 30%, #152137 0%, #06090F 80%)',
            border: '2px solid rgba(16, 185, 129, 0.52)',
            boxShadow:
              '0 28px 80px rgba(0,0,0,0.72), 0 0 90px rgba(16, 185, 129, 0.24), inset 0 1px 0 rgba(255,255,255,0.22)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: Math.min(1, heroScale * 1.4),
            transform: `scale(${0.72 + 0.28 * heroScale})`,
          }}
        >
          <div
            style={{
              fontFamily: DISPLAY_FONT,
              fontWeight: 800,
              fontSize: 158,
              lineHeight: 0.92,
              letterSpacing: '-0.05em',
              fontVariantNumeric: 'tabular-nums',
              color: PALETTE.white,
            }}
          >
            {countVal}
          </div>
          <div
            style={{
              fontFamily: UI_FONT,
              fontWeight: 800,
              fontSize: 22,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: PALETTE.emeraldBright,
              marginTop: 8,
            }}
          >
            Universities
          </div>
        </div>
      </div>

      <MaskedTitle
        text="All Past Year Exams. One App."
        at={B(8.4)}
        size={58}
        color={PALETTE.emeraldBright}
      />

      <MaskedTitle
        text="የ46 ዩኒቨርሲቲዎች ያለፉ ፈተናዎች — በአንድ መተግበሪያ።"
        at={B(9.5)}
        size={36}
        color={PALETTE.silverBright}
        font={AMHARIC_FONT}
        weight={700}
        letterSpacing="0em"
      />

      <div
        style={{
          marginTop: 10,
          padding: '16px 36px',
          borderRadius: 999,
          background: 'rgba(16, 185, 129, 0.14)',
          border: '1.5px solid rgba(16, 185, 129, 0.42)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 14,
          opacity: Math.min(1, subP * 1.4),
          transform: `translateY(${(1 - subP) * 26}px) scale(${0.92 + 0.08 * subP})`,
        }}
      >
        <Zap size={26} color={PALETTE.emeraldBright} />
        <span style={{fontFamily: UI_FONT, fontWeight: 700, fontSize: 26, color: PALETTE.white}}>
          Free Trial Open · Heavy Promo Discount
        </span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scene 2: Brand Reveal (beats 16 -> 28) ----------
export const UniBrandScene = () => {
  const f = useCurrentFrame();
  const ringP = easeOut(f, B(16.4), 28);
  const badgeP = useSpringIn(B(24.6), 16, 175);
  const orbitUnis = SPOTLIGHT_UNIVERSITIES.slice(0, 8);

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '180px 72px',
        gap: 26,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: 480,
          height: 480,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: 460,
            height: 460,
            borderRadius: '50%',
            border: '1.5px solid rgba(16, 185, 129, 0.25)',
            opacity: ringP,
            transform: `scale(${0.7 + 0.3 * ringP})`,
          }}
        />
        {orbitUnis.map((u, i) => {
          const ang = ((i / orbitUnis.length) * 360 + f * 0.55) * (Math.PI / 180);
          const p = easeOut(f, B(17.2) + i * 2, 14);
          const r = 230 * (0.55 + 0.45 * p);
          return (
            <div
              key={u.file}
              style={{
                position: 'absolute',
                transform: `translate(${Math.cos(ang) * r}px, ${Math.sin(ang) * r}px) scale(${0.6 + 0.4 * p})`,
                opacity: p * 0.92,
              }}
            >
              <UniversityCrest uni={u} size={68} shape="circle" tone="dark" />
            </div>
          );
        })}

        <BrandMark size={228} at={B(16.4)} glowColor={PALETTE.emerald} />
      </div>

      <MaskedTitle text="Wisdom Tower Academy" at={B(18.6)} size={78} color={PALETTE.white} />
      <MaskedTitle
        text="ዊዝደም ታወር አካዳሚ"
        at={B(19.6)}
        size={48}
        color={PALETTE.emeraldBright}
        font={AMHARIC_FONT}
        weight={700}
        letterSpacing="0em"
      />

      <div style={{marginTop: 8}}>
        <TypewriterLine
          text="Your Exam Command Center."
          at={B(21.2)}
          framesPerChar={1.7}
          size={44}
          color={PALETTE.silverBright}
          cursorColor={PALETTE.royalBlueBright}
          holdCursorAfter={16}
        />
      </div>

      <MaskedTitle
        text="ሁሉም ያለፉ የዩኒቨርሲቲ ፈተናዎች በእጅዎ።"
        at={B(23.0)}
        size={34}
        color={PALETTE.silver}
        font={AMHARIC_FONT}
        weight={600}
        letterSpacing="0em"
      />

      <div
        style={{
          marginTop: 22,
          padding: '18px 34px',
          borderRadius: 999,
          background: 'rgba(37, 99, 235, 0.16)',
          border: '1.5px solid rgba(96, 165, 250, 0.36)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 14,
          opacity: Math.min(1, badgeP * 1.4),
          transform: `translateY(${(1 - badgeP) * 28}px) scale(${0.93 + 0.07 * badgeP})`,
        }}
      >
        <Sparkles size={26} color={PALETTE.royalBlueBright} />
        <span style={{fontFamily: UI_FONT, fontWeight: 700, fontSize: 27, color: PALETTE.white}}>
          46 Ethiopian Universities · Connected
        </span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scene 3: ALL 46 Universities Panoramic Parallax Wall — Editorial White (beats 28 -> 52) ----------
export const UniWallScene = () => {
  const f = useCurrentFrame();
  const local = Math.max(0, f - B(28));
  const cols = chunkInto(UNIVERSITIES, 4); // 12, 12, 11, 11 -> all 46 present!
  const headerP = useSpringIn(B(29.0), 16, 175);

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {/* 4-column animated wall containing ALL 46 real university crests */}
      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'center',
          gap: 28,
          padding: '0 44px',
          transform: 'rotate(-5deg) scale(1.06)',
        }}
      >
        {cols.map((col, ci) => {
          const dir = ci % 2 === 0 ? -1 : 1;
          const speed = ci % 2 === 0 ? 1.15 : 1.05;
          const shift = dir * (local * speed - 180) * 0.65;
          const repeated = [...col, ...col];
          return (
            <div
              key={ci}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 24,
                transform: `translateY(${shift}px)`,
              }}
            >
              {repeated.map((uni, idx) => {
                const pop = easeOut(f, B(28.2) + ((ci * 3 + idx) % 10) * 2, 12);
                return (
                  <div
                    key={`${uni.file}-${idx}`}
                    style={{
                      width: 214,
                      padding: '18px 14px 16px',
                      borderRadius: 28,
                      background: '#FFFFFF',
                      border: '1.5px solid rgba(15, 23, 42, 0.10)',
                      boxShadow: '0 14px 36px rgba(15, 23, 42, 0.09)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 10,
                      opacity: Math.min(1, pop * 1.2),
                      transform: `scale(${0.92 + 0.08 * pop})`,
                    }}
                  >
                    <UniversityCrest uni={uni} size={118} shape="squircle" tone="light" shadow={false} />
                    <div
                      style={{
                        fontFamily: DISPLAY_FONT,
                        fontWeight: 800,
                        fontSize: 19,
                        color: PALETTE.inkDark,
                        textAlign: 'center',
                        lineHeight: 1.15,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        maxWidth: 186,
                      }}
                    >
                      {uni.shortName}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </AbsoluteFill>

      {/* Soft editorial vignette band behind crisp foreground statement */}
      <AbsoluteFill
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 56px',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 920,
            padding: '54px 52px',
            borderRadius: 44,
            background: 'rgba(6, 9, 15, 0.92)',
            border: '2px solid rgba(255, 255, 255, 0.18)',
            boxShadow: '0 36px 96px rgba(6, 9, 15, 0.45)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 18,
            opacity: Math.min(1, headerP * 1.4),
            transform: `scale(${0.86 + 0.14 * headerP})`,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 26px',
              borderRadius: 999,
              background: 'rgba(16, 185, 129, 0.16)',
              border: '1.5px solid rgba(16, 185, 129, 0.42)',
            }}
          >
            <CheckCircle2 size={24} color={PALETTE.emeraldBright} />
            <span
              style={{
                fontFamily: UI_FONT,
                fontWeight: 800,
                fontSize: 22,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: PALETTE.emeraldBright,
              }}
            >
              Complete National Archive
            </span>
          </div>

          <div
            style={{
              fontFamily: DISPLAY_FONT,
              fontWeight: 800,
              fontSize: 82,
              lineHeight: 1.02,
              letterSpacing: '-0.035em',
              color: PALETTE.white,
              textAlign: 'center',
            }}
          >
            All <span style={{color: PALETTE.emeraldBright}}>46</span> Universities.
          </div>

          <div
            style={{
              fontFamily: DISPLAY_FONT,
              fontWeight: 700,
              fontSize: 40,
              color: PALETTE.silverBright,
              textAlign: 'center',
            }}
          >
            Past Year Exams Collected & Organized
          </div>

          <div
            style={{
              fontFamily: AMHARIC_FONT,
              fontWeight: 700,
              fontSize: 34,
              color: PALETTE.silver,
              textAlign: 'center',
              marginTop: 4,
            }}
          >
            የሁሉም 46 ዩኒቨርሲቲዎች ያለፉ ፈተናዎች ተዘጋጅተዋል።
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Scene 4: Fast-Paced Spotlight Sprint — 16 Flagships (beats 52 -> 74) ----------
export const UniSpotlightScene = () => {
  const f = useCurrentFrame();
  const startF = B(54.0);
  const stepF = (B(72.0) - B(54.0)) / SPOTLIGHT_UNIVERSITIES.length; // rapid beat-synced cadence!
  const rawIdx = Math.floor((f - startF) / stepF);
  const activeIdx = Math.max(0, Math.min(SPOTLIGHT_UNIVERSITIES.length - 1, rawIdx));
  const uni = SPOTLIGHT_UNIVERSITIES[activeIdx];
  const slotStart = startF + activeIdx * stepF;
  const punch = easeOut(f, slotStart, 5);
  const ringFill = (activeIdx + 1) / SPOTLIGHT_UNIVERSITIES.length;

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '150px 0 110px',
      }}
    >
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, padding: '0 64px'}}>
        <Eyebrow
          text="Rapid Spotlight · Past Exams Inside"
          at={B(52.2)}
          tone="dark"
          accentColor={PALETTE.emerald}
        />
        <MaskedTitle text="From AAU to Wollo." at={B(52.6)} size={74} color={PALETTE.white} />
        <MaskedTitle
          text="ከአዲስ አበባ እስከ ወሎ — ሁሉም አሉ።"
          at={B(53.2)}
          size={34}
          color={PALETTE.silver}
          font={AMHARIC_FONT}
          weight={600}
          letterSpacing="0em"
        />
      </div>

      {/* Center hero crest stage */}
      <div
        style={{
          position: 'relative',
          width: 900,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 30,
          padding: '44px 48px 50px',
          borderRadius: 48,
          background: 'linear-gradient(155deg, rgba(19, 28, 46, 0.94), rgba(8, 12, 22, 0.96))',
          border: '1.5px solid rgba(203, 213, 225, 0.22)',
          boxShadow: '0 36px 90px rgba(0, 0, 0, 0.65), 0 0 80px rgba(16, 185, 129, 0.14)',
        }}
      >
        {/* Top bar: region & spotlight counter */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span
            style={{
              fontFamily: UI_FONT,
              fontWeight: 700,
              fontSize: 24,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: PALETTE.royalBlueBright,
              padding: '10px 22px',
              borderRadius: 999,
              background: 'rgba(37, 99, 235, 0.16)',
              border: '1px solid rgba(96, 165, 250, 0.34)',
            }}
          >
            {uni.region} Region
          </span>

          <span
            style={{
              fontFamily: UI_FONT,
              fontWeight: 800,
              fontSize: 28,
              fontVariantNumeric: 'tabular-nums',
              color: PALETTE.emeraldBright,
            }}
          >
            {String(activeIdx + 1).padStart(2, '0')} / {SPOTLIGHT_UNIVERSITIES.length}
          </span>
        </div>

        {/* Crisp punch-in hero medallion */}
        <div
          style={{
            transform: `scale(${0.86 + 0.14 * punch}) translateY(${(1 - punch) * 18}px)`,
            opacity: 1,
          }}
        >
          <UniversityCrest
            uni={uni}
            size={360}
            shape="squircle"
            tone="dark"
            borderColor="rgba(16, 185, 129, 0.5)"
          />
        </div>

        <div style={{textAlign: 'center', minHeight: 150}}>
          <div
            style={{
              fontFamily: DISPLAY_FONT,
              fontWeight: 800,
              fontSize: uni.name.length > 30 ? 44 : 54,
              lineHeight: 1.12,
              letterSpacing: '-0.025em',
              color: PALETTE.white,
              transform: `translateY(${(1 - punch) * 16}px)`,
              opacity: Math.max(0.3, punch),
            }}
          >
            {uni.name}
          </div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              marginTop: 18,
              padding: '12px 28px',
              borderRadius: 999,
              background: 'rgba(16, 185, 129, 0.14)',
              border: '1px solid rgba(16, 185, 129, 0.38)',
            }}
          >
            <CheckCircle2 size={24} color={PALETTE.emeraldBright} />
            <span style={{fontFamily: UI_FONT, fontWeight: 700, fontSize: 24, color: PALETTE.emeraldBright}}>
              Past Exams & Solutions Ready · {uni.abbr}
            </span>
          </div>
        </div>

        {/* Sleek horizontal progress hairline */}
        <div
          style={{
            width: '100%',
            height: 8,
            borderRadius: 999,
            background: 'rgba(203, 213, 225, 0.12)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${ringFill * 100}%`,
              height: '100%',
              borderRadius: 999,
              background: `linear-gradient(90deg, ${PALETTE.royalBlue}, ${PALETTE.emerald})`,
            }}
          />
        </div>
      </div>

      {/* Bottom rapid mini-preview strip */}
      <div style={{width: '100%', display: 'flex', flexDirection: 'column', gap: 18}}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 16,
            padding: '0 40px',
            overflow: 'hidden',
          }}
        >
          {SPOTLIGHT_UNIVERSITIES.slice(
            Math.max(0, Math.min(SPOTLIGHT_UNIVERSITIES.length - 8, activeIdx - 3)),
            Math.max(8, Math.min(SPOTLIGHT_UNIVERSITIES.length, activeIdx + 5))
          ).map((item) => {
            const isActive = item.file === uni.file;
            return (
              <div
                key={item.file}
                style={{
                  transform: `scale(${isActive ? 1.12 : 0.88})`,
                  opacity: isActive ? 1 : 0.5,
                  transition: 'none',
                }}
              >
                <UniversityCrest
                  uni={item}
                  size={92}
                  shape="circle"
                  tone="dark"
                  borderColor={isActive ? PALETTE.emerald : undefined}
                />
              </div>
            );
          })}
        </div>

        <AccentTicker
          tone="dark"
          speed={2.8}
          items={['46 Universities', 'Mid Exams', 'Final Exams', 'Solved Step-by-Step', 'Free Trial']}
        />
      </div>
    </AbsoluteFill>
  );
};
