import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  Clock,
  Landmark,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import {B} from '../timing';
import {PALETTE} from '../theme';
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
} from '../fx';

// ---------- Scene 7: Free Start & Top Scorer Rewards (beats 88 -> 100) ----------
export const RewardsScene = () => (
  <AbsoluteFill
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '220px 76px',
      gap: 28,
    }}
  >
    <Eyebrow
      text="Zero Risk · Real Rewards"
      at={B(88.2)}
      tone="dark"
      accentColor={PALETTE.emerald}
    />

    <TypewriterLine
      text="Try before you commit."
      at={B(88.8)}
      framesPerChar={1.7}
      size={78}
      color={PALETTE.white}
      cursorColor={PALETTE.emerald}
    />

    <MaskedTitle
      text="ሳይከፍሉ ዛሬውኑ ይሞክሩ።"
      at={B(90.6)}
      size={42}
      color={PALETTE.silver}
      font={AMHARIC_FONT}
      weight={700}
      letterSpacing="0em"
    />

    <div style={{display: 'flex', flexDirection: 'column', gap: 28, width: '100%', marginTop: 20}}>
      <GlassCard
        at={B(92.2)}
        tone="dark"
        accentBorder="rgba(16, 185, 129, 0.36)"
        style={{padding: '40px 42px', display: 'flex', alignItems: 'center', gap: 30}}
      >
        <div
          style={{
            width: 94,
            height: 94,
            borderRadius: 26,
            background: 'rgba(16, 185, 129, 0.14)',
            border: '1.5px solid rgba(16, 185, 129, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <BookOpenCheck size={46} color={PALETTE.emeraldBright} strokeWidth={2.1} />
        </div>
        <div>
          <div
            style={{
              fontFamily: DISPLAY_FONT,
              fontWeight: 800,
              fontSize: 44,
              color: PALETTE.white,
              letterSpacing: '-0.02em',
            }}
          >
            Chapters 1 & 2 Free
          </div>
          <div
            style={{
              fontFamily: AMHARIC_FONT,
              fontWeight: 700,
              fontSize: 30,
              color: PALETTE.emeraldBright,
              marginTop: 6,
            }}
          >
            ምዕራፍ 1 እና 2 በሁሉም ኮርስ በነፃ
          </div>
          <div
            style={{
              fontFamily: UI_FONT,
              fontWeight: 500,
              fontSize: 25,
              color: PALETTE.silverMuted,
              marginTop: 8,
            }}
          >
            Experience every note, flashcard deck, and quiz first.
          </div>
        </div>
      </GlassCard>

      <GlassCard
        at={B(94.8)}
        tone="dark"
        accentBorder="rgba(59, 130, 246, 0.36)"
        style={{padding: '40px 42px', display: 'flex', alignItems: 'center', gap: 30}}
      >
        <div
          style={{
            width: 94,
            height: 94,
            borderRadius: 26,
            background: 'rgba(37, 99, 235, 0.16)',
            border: '1.5px solid rgba(96, 165, 250, 0.34)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Award size={46} color={PALETTE.royalBlueBright} strokeWidth={2.1} />
        </div>
        <div>
          <div
            style={{
              fontFamily: DISPLAY_FONT,
              fontWeight: 800,
              fontSize: 44,
              color: PALETTE.white,
              letterSpacing: '-0.02em',
            }}
          >
            Top Scorers Win Free Premium
          </div>
          <div
            style={{
              fontFamily: AMHARIC_FONT,
              fontWeight: 700,
              fontSize: 28,
              color: PALETTE.royalBlueBright,
              marginTop: 6,
            }}
          >
            ከፍተኛ ውጤት ያመጡ በነፃ ፕሪሚየም ያሸንፋሉ
          </div>
          <div
            style={{
              fontFamily: UI_FONT,
              fontWeight: 500,
              fontSize: 25,
              color: PALETTE.silverMuted,
              marginTop: 8,
            }}
          >
            Study consistently, lead the rankings, unlock everything.
          </div>
        </div>
      </GlassCard>
    </div>
  </AbsoluteFill>
);

// ---------- Scene 8: Transparent Pricing — 300 ETB (beats 100 -> 114) ----------
const PAY_METHODS = [
  {icon: Smartphone, name: 'Telebirr', at: B(107.6)},
  {icon: Landmark, name: 'CBE', at: B(109.0)},
  {icon: Wallet, name: 'Bank of Abyssinia', at: B(110.4)},
];

export const PricingScene = () => {
  const cardP = useSpringIn(B(100.8), 15, 165);
  const supportP = easeOut(useCurrentFrame(), B(105.5), 14);

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '200px 76px',
        gap: 28,
      }}
    >
      <Eyebrow
        text="Simple Transparent Pricing"
        at={B(100.2)}
        tone="light"
        accentColor={PALETTE.emeraldDeep}
      />

      <MaskedTitle
        text="One Full Academic Year."
        at={B(100.6)}
        size={72}
        color={PALETTE.inkDark}
      />

      <MaskedTitle
        text="ለሙሉ አንድ የትምህርት ዓመት።"
        at={B(101.2)}
        size={38}
        color={PALETTE.inkMuted}
        font={AMHARIC_FONT}
        weight={700}
        letterSpacing="0em"
      />

      {/* Obsidian & Brushed-Silver Metallic Price Card */}
      <div
        style={{
          width: '100%',
          borderRadius: 40,
          padding: '54px 48px',
          boxSizing: 'border-box',
          background: `linear-gradient(155deg, #131C2E 0%, ${PALETTE.obsidian} 68%, #070B14 100%)`,
          border: '1.5px solid rgba(203, 213, 225, 0.22)',
          boxShadow: '0 34px 80px rgba(15, 23, 42, 0.24), inset 0 1px 0 rgba(255,255,255,0.14)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
          marginTop: 12,
          opacity: Math.min(1, cardP * 1.4),
          transform: `translateY(${(1 - cardP) * 52}px) scale(${0.92 + 0.08 * cardP})`,
        }}
      >
        <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 22}}>
          <OdometerDigits value="300" at={B(101.2)} hold={42} size={230} color={PALETTE.white} />
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
            <span
              style={{
                fontFamily: DISPLAY_FONT,
                fontWeight: 800,
                fontSize: 78,
                color: PALETTE.emeraldBright,
                lineHeight: 1,
              }}
            >
              ETB
            </span>
            <span
              style={{
                fontFamily: AMHARIC_FONT,
                fontWeight: 700,
                fontSize: 44,
                color: PALETTE.silver,
                marginTop: 6,
              }}
            >
              ብር ብቻ
            </span>
          </div>
        </div>

        <div
          style={{
            width: '78%',
            height: 1.5,
            background: 'linear-gradient(90deg, transparent, rgba(203,213,225,0.28), transparent)',
            margin: '12px 0',
          }}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 28,
            opacity: supportP,
            transform: `translateY(${(1 - supportP) * 18}px)`,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
            <Clock size={26} color={PALETTE.emeraldBright} />
            <span style={{fontFamily: UI_FONT, fontWeight: 600, fontSize: 25, color: PALETTE.silverBright}}>
              Under 4-Hr Support
            </span>
          </div>
          <span style={{color: PALETTE.silverMuted}}>•</span>
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
            <ShieldCheck size={26} color={PALETTE.royalBlueBright} />
            <span style={{fontFamily: AMHARIC_FONT, fontWeight: 600, fontSize: 24, color: PALETTE.silverBright}}>
              ሙሉ የዓመት መዳረሻ
            </span>
          </div>
        </div>
      </div>

      {/* Local Ethiopian payment chips */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 18,
          marginTop: 14,
        }}
      >
        {PAY_METHODS.map((pm) => {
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
              <span
                style={{
                  fontFamily: DISPLAY_FONT,
                  fontWeight: 700,
                  fontSize: 28,
                  color: PALETTE.inkDark,
                }}
              >
                {pm.name}
              </span>
            </GlassCard>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scene 9: Premium Closing CTA (beats 114 -> 128) ----------
export const CtaScene = () => {
  const f = useCurrentFrame();
  const btnP = useSpringIn(B(119.6), 15, 175);
  const footerP = easeOut(f, B(121.0), 16);

  // Tactile finger press dip at beat 122.4 synced to ios-tap + ios-resolve
  const tapStart = B(122.4);
  const tapDip =
    f >= tapStart && f < tapStart + 10
      ? Math.sin(((f - tapStart) / 10) * Math.PI) * 0.055
      : 0;
  const calmPulse = f > tapStart + 12 ? Math.sin((f - tapStart - 12) / 16) * 0.014 : 0;

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '210px 80px',
        gap: 28,
      }}
    >
      <BrandMark size={208} at={B(114.3)} glowColor={PALETTE.emerald} />

      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, marginTop: 12}}>
        <MaskedTitle text="Study with clarity." at={B(115.6)} size={82} color={PALETTE.white} />
        <MaskedTitle text="Start free today." at={B(117.2)} size={82} color={PALETTE.emeraldBright} />
      </div>

      <MaskedTitle
        text="በብልሃት ያጥኑ። ዛሬውኑ በነፃ ይጀምሩ።"
        at={B(118.4)}
        size={40}
        color={PALETTE.silverBright}
        font={AMHARIC_FONT}
        weight={700}
        letterSpacing="0em"
      />

      {/* Tactile Emerald CTA Pill */}
      <div
        style={{
          marginTop: 26,
          padding: '32px 68px',
          borderRadius: 999,
          background: `linear-gradient(135deg, ${PALETTE.emerald} 0%, ${PALETTE.emeraldDeep} 100%)`,
          border: '1.5px solid rgba(255,255,255,0.28)',
          boxShadow: `0 24px 64px rgba(16, 185, 129, 0.36), inset 0 1px 0 rgba(255,255,255,0.35)`,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 22,
          opacity: Math.min(1, btnP * 1.4),
          transform: `scale(${(0.88 + 0.12 * btnP) * (1 - tapDip + calmPulse)})`,
        }}
      >
        <span
          style={{
            fontFamily: DISPLAY_FONT,
            fontWeight: 800,
            fontSize: 42,
            color: PALETTE.white,
            letterSpacing: '-0.01em',
          }}
        >
          Join Free Now · በነፃ ይቀላቀሉ
        </span>
        <ArrowRight size={38} color={PALETTE.white} strokeWidth={2.5} />
      </div>

      {/* Brushed silver footer details */}
      <div
        style={{
          marginTop: 34,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          opacity: footerP,
          transform: `translateY(${(1 - footerP) * 24}px)`,
        }}
      >
        <div
          style={{
            fontFamily: DISPLAY_FONT,
            fontWeight: 700,
            fontSize: 42,
            color: PALETTE.white,
            letterSpacing: '-0.01em',
          }}
        >
          wisdom-tower-academy.live
        </div>
        <div
          style={{
            fontFamily: UI_FONT,
            fontWeight: 600,
            fontSize: 32,
            color: PALETTE.silver,
          }}
        >
          @wisdom_tower_academy
        </div>
      </div>
    </AbsoluteFill>
  );
};
