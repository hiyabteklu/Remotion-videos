import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  Clock,
  Landmark,
  Percent,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Unlock,
  Wallet,
} from 'lucide-react';
import {B} from '../../textpromo/timing';
import {PALETTE} from '../../textpromo/theme';
import {
  AMHARIC_FONT,
  BrandMark,
  DISPLAY_FONT,
  Eyebrow,
  GlassCard,
  MaskedTitle,
  OdometerDigits,
  TypewriterLine,
  UI_FONT,
  easeOut,
  useSpringIn,
} from '../../textpromo/fx';
import {UNIVERSITIES} from '../data';
import {UniversityCrest} from '../components';

// ---------- Scene 9: Free Trial Invitation (beats 140 -> 156) ----------
const TRIAL_CARDS = [
  {
    icon: Unlock,
    en: 'Active Free Trial',
    am: 'ነፃ የሙከራ ጊዜ ክፍት ነው',
    desc: 'Join today and explore the platform before paying a single birr.',
    accent: PALETTE.emeraldBright,
    border: 'rgba(16, 185, 129, 0.38)',
    bg: 'rgba(16, 185, 129, 0.14)',
    at: B(144.2),
  },
  {
    icon: BookOpenCheck,
    en: 'Chapters 1 & 2 Free',
    am: 'ምዕራፍ 1 እና 2 በሁሉም ኮርስ በነፃ',
    desc: 'Full short notes, flashcards, question banks & real exam samples.',
    accent: PALETTE.royalBlueBright,
    border: 'rgba(59, 130, 246, 0.38)',
    bg: 'rgba(37, 99, 235, 0.15)',
    at: B(147.2),
  },
  {
    icon: Award,
    en: 'Top Scorers Win Free Access',
    am: 'ከፍተኛ ውጤት ያመጡ በነፃ ያሸንፋሉ',
    desc: 'Lead your campus leaderboard and unlock full-year premium free.',
    accent: PALETTE.emeraldBright,
    border: 'rgba(203, 213, 225, 0.28)',
    bg: 'rgba(203, 213, 225, 0.10)',
    at: B(150.2),
  },
];

export const UniFreeTrialScene = () => {
  const f = useCurrentFrame();
  const scroll = (f * 1.4) % 900;
  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '180px 68px 130px',
        gap: 26,
      }}
    >
      <Eyebrow text="Open Now · Zero Risk" at={B(140.2)} tone="dark" accentColor={PALETTE.emerald} />

      <TypewriterLine
        text="Try It Free Today."
        at={B(140.8)}
        framesPerChar={1.7}
        size={80}
        color={PALETTE.white}
        cursorColor={PALETTE.emerald}
        holdCursorAfter={14}
      />

      <MaskedTitle
        text="ሳይከፍሉ ዛሬውኑ በነፃ ይሞክሩ።"
        at={B(142.6)}
        size={40}
        color={PALETTE.emeraldBright}
        font={AMHARIC_FONT}
        weight={700}
        letterSpacing="0em"
      />

      <div style={{display: 'flex', flexDirection: 'column', gap: 24, width: '100%', marginTop: 12}}>
        {TRIAL_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <GlassCard
              key={card.en}
              at={card.at}
              tone="dark"
              accentBorder={card.border}
              style={{padding: '32px 36px', display: 'flex', alignItems: 'center', gap: 26}}
            >
              <div
                style={{
                  width: 86,
                  height: 86,
                  borderRadius: 24,
                  background: card.bg,
                  border: `1.5px solid ${card.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={42} color={card.accent} strokeWidth={2.2} />
              </div>
              <div>
                <div style={{fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: 38, color: PALETTE.white, letterSpacing: '-0.02em'}}>
                  {card.en}
                </div>
                <div style={{fontFamily: AMHARIC_FONT, fontWeight: 700, fontSize: 27, color: card.accent, marginTop: 4}}>
                  {card.am}
                </div>
                <div style={{fontFamily: UI_FONT, fontWeight: 500, fontSize: 24, color: PALETTE.silverMuted, marginTop: 6}}>
                  {card.desc}
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Subtle scrolling crest ribbon reinforcing campus-wide free trial */}
      <div style={{width: '100vw', overflow: 'hidden', marginTop: 22}}>
        <div style={{display: 'flex', gap: 22, transform: `translateX(${-scroll}px)`}}>
          {[...UNIVERSITIES.slice(0, 14), ...UNIVERSITIES.slice(0, 14)].map((uni, i) => (
            <UniversityCrest key={`${uni.file}-${i}`} uni={uni} size={74} shape="circle" tone="dark" />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scene 10: Heavy Promotional Discount — Editorial White (beats 156 -> 174) ----------
const PAY_CHIPS = [
  {icon: Smartphone, name: 'Telebirr', at: B(164.2)},
  {icon: Landmark, name: 'CBE', at: B(165.4)},
  {icon: Wallet, name: 'Bank of Abyssinia', at: B(166.6)},
];

export const UniDiscountScene = () => {
  const f = useCurrentFrame();
  const cardP = useSpringIn(B(156.6), 14, 175, 0.8);
  const badgeP = useSpringIn(B(157.8), 15, 190);
  const supportP = easeOut(f, B(163.2), 14);

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '175px 68px 130px',
        gap: 24,
      }}
    >
      <Eyebrow
        text="Limited-Time Launch Offer"
        at={B(156.2)}
        tone="light"
        accentColor={PALETTE.emeraldDeep}
      />

      <MaskedTitle
        text="Heavy Promo Discount."
        at={B(156.6)}
        size={72}
        color={PALETTE.inkDark}
      />

      <MaskedTitle
        text="ለተማሪዎች የተዘጋጀ ከፍተኛ የማስተዋወቂያ ቅናሽ!"
        at={B(157.2)}
        size={36}
        color={PALETTE.emeraldDeep}
        font={AMHARIC_FONT}
        weight={700}
        letterSpacing="0em"
      />

      {/* Obsidian & Emerald Metallic Promotional Pass */}
      <div
        style={{
          width: '100%',
          borderRadius: 44,
          padding: '50px 44px 46px',
          boxSizing: 'border-box',
          background: `linear-gradient(155deg, #131D31 0%, ${PALETTE.obsidian} 65%, #07101A 100%)`,
          border: '2px solid rgba(16, 185, 129, 0.45)',
          boxShadow: '0 36px 90px rgba(15, 23, 42, 0.28), 0 0 70px rgba(16, 185, 129, 0.14)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
          marginTop: 12,
          opacity: Math.min(1, cardP * 1.4),
          transform: `translateY(${(1 - cardP) * 56}px) scale(${0.92 + 0.08 * cardP})`,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 28px',
            borderRadius: 999,
            background: `linear-gradient(90deg, ${PALETTE.emerald}, ${PALETTE.royalBlue})`,
            transform: `scale(${0.86 + 0.14 * badgeP})`,
          }}
        >
          <Percent size={24} color={PALETTE.white} strokeWidth={2.5} />
          <span
            style={{
              fontFamily: UI_FONT,
              fontWeight: 800,
              fontSize: 22,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: PALETTE.white,
            }}
          >
            Heavy Promo Discount · Limited Time
          </span>
        </div>

        <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 22, marginTop: 8}}>
          <OdometerDigits value="300" at={B(158.0)} hold={42} size={220} color={PALETTE.white} />
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
            <span style={{fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: 72, color: PALETTE.emeraldBright, lineHeight: 1}}>
              ETB
            </span>
            <span style={{fontFamily: AMHARIC_FONT, fontWeight: 700, fontSize: 40, color: PALETTE.silver, marginTop: 6}}>
              ለሙሉ ዓመት
            </span>
          </div>
        </div>

        <div
          style={{
            fontFamily: UI_FONT,
            fontWeight: 600,
            fontSize: 28,
            color: PALETTE.silverBright,
            textAlign: 'center',
          }}
        >
          All 46 Universities · Past Exams · Notes · Offline Access
        </div>

        <div
          style={{
            width: '82%',
            height: 1.5,
            background: 'linear-gradient(90deg, transparent, rgba(203,213,225,0.28), transparent)',
            margin: '8px 0',
          }}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 26,
            opacity: supportP,
            transform: `translateY(${(1 - supportP) * 16}px)`,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
            <Clock size={26} color={PALETTE.emeraldBright} />
            <span style={{fontFamily: UI_FONT, fontWeight: 600, fontSize: 24, color: PALETTE.silverBright}}>
              Under 4-Hr Support
            </span>
          </div>
          <span style={{color: PALETTE.silverMuted}}>•</span>
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
            <ShieldCheck size={26} color={PALETTE.royalBlueBright} />
            <span style={{fontFamily: UI_FONT, fontWeight: 600, fontSize: 24, color: PALETTE.silverBright}}>
              Try Free First
            </span>
          </div>
        </div>
      </div>

      {/* Ethiopian payment chips */}
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18, marginTop: 12}}>
        {PAY_CHIPS.map((pm) => {
          const Icon = pm.icon;
          return (
            <GlassCard
              key={pm.name}
              at={pm.at}
              tone="light"
              style={{
                padding: '18px 30px',
                borderRadius: 999,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <Icon size={28} color={PALETTE.inkDark} strokeWidth={2.2} />
              <span style={{fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 27, color: PALETTE.inkDark}}>
                {pm.name}
              </span>
            </GlassCard>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scene 11: 46-Logo Convergence Finale & CTA (beats 174 -> 192) ----------
export const UniCtaScene = () => {
  const f = useCurrentFrame();
  const btnP = useSpringIn(B(181.0), 15, 175);
  const footerP = easeOut(f, B(182.6), 16);

  const tapStart = B(184.4);
  const tapDip =
    f >= tapStart && f < tapStart + 10
      ? Math.sin(((f - tapStart) / 10) * Math.PI) * 0.055
      : 0;
  const breathe = f > tapStart + 12 ? Math.sin((f - tapStart - 12) / 16) * 0.015 : 0;

  // ALL 46 crests orbiting in 2 quiet concentric halo rings around the closing brand lockup!
  const innerRing = UNIVERSITIES.slice(0, 18);
  const outerRing = UNIVERSITIES.slice(18, 46);

  return (
    <AbsoluteFill style={{overflow: 'hidden', alignItems: 'center', justifyContent: 'center'}}>
      {/* Ambient dual orbital halo carrying ALL 46 crests cleanly framed behind the CTA */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          opacity: 0.68,
        }}
      >
        {innerRing.map((uni, i) => {
          const ang = ((i / innerRing.length) * 360 + f * 0.25) * (Math.PI / 180);
          return (
            <div
              key={uni.file}
              style={{
                position: 'absolute',
                transform: `translate(${Math.cos(ang) * 410}px, ${Math.sin(ang) * 600}px)`,
              }}
            >
              <UniversityCrest uni={uni} size={62} shape="circle" tone="dark" shadow={false} />
            </div>
          );
        })}
        {outerRing.map((uni, i) => {
          const ang = ((i / outerRing.length) * 360 - f * 0.16) * (Math.PI / 180);
          return (
            <div
              key={uni.file}
              style={{
                position: 'absolute',
                transform: `translate(${Math.cos(ang) * 475}px, ${Math.sin(ang) * 810}px)`,
              }}
            >
              <UniversityCrest uni={uni} size={54} shape="circle" tone="dark" shadow={false} />
            </div>
          );
        })}
      </div>

      {/* Crisp foreground closing card for rock-solid legibility over the 46-crest halo */}
      <div
        style={{
          position: 'relative',
          width: 900,
          padding: '62px 54px',
          borderRadius: 52,
          background: 'rgba(6, 9, 15, 0.88)',
          border: '1.5px solid rgba(203, 213, 225, 0.22)',
          boxShadow: '0 36px 96px rgba(0, 0, 0, 0.72)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
        }}
      >
        <BrandMark size={186} at={B(174.4)} glowColor={PALETTE.emerald} />

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 24px',
            borderRadius: 999,
            background: 'rgba(16, 185, 129, 0.14)',
            border: '1px solid rgba(16, 185, 129, 0.36)',
          }}
        >
          <Sparkles size={22} color={PALETTE.emeraldBright} />
          <span
            style={{
              fontFamily: UI_FONT,
              fontWeight: 700,
              fontSize: 22,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: PALETTE.emeraldBright,
            }}
          >
            46 Universities · Free Trial Open
          </span>
        </div>

        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
          <MaskedTitle text="Try Past Exams Free." at={B(176.2)} size={66} color={PALETTE.white} />
          <MaskedTitle text="Join Before Discount Ends." at={B(177.8)} size={54} color={PALETTE.emeraldBright} />
        </div>

        <MaskedTitle
          text="ዛሬውኑ በነፃ ይቀላቀሉ — ቅናሹ ሳያልቅ!"
          at={B(179.4)}
          size={36}
          color={PALETTE.silverBright}
          font={AMHARIC_FONT}
          weight={700}
          letterSpacing="0em"
        />

        <div
          style={{
            marginTop: 14,
            padding: '30px 60px',
            borderRadius: 999,
            background: `linear-gradient(135deg, ${PALETTE.emerald} 0%, ${PALETTE.emeraldDeep} 100%)`,
            border: '1.5px solid rgba(255,255,255,0.28)',
            boxShadow: '0 24px 64px rgba(16, 185, 129, 0.38), inset 0 1px 0 rgba(255,255,255,0.34)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 20,
            opacity: Math.min(1, btnP * 1.4),
            transform: `scale(${(0.88 + 0.12 * btnP) * (1 - tapDip + breathe)})`,
          }}
        >
          <span style={{fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: 38, color: PALETTE.white}}>
            Start Free Trial · በነፃ ይጀምሩ
          </span>
          <ArrowRight size={34} color={PALETTE.white} strokeWidth={2.5} />
        </div>

        <div
          style={{
            marginTop: 18,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            opacity: footerP,
            transform: `translateY(${(1 - footerP) * 18}px)`,
          }}
        >
          <div style={{fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 40, color: PALETTE.white}}>
            wisdom-tower-academy.live
          </div>
          <div style={{fontFamily: UI_FONT, fontWeight: 600, fontSize: 30, color: PALETTE.silver}}>
            @wisdom_tower_academy
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
