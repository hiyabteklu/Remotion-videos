// Dark-galaxy versions of the three formerly light scenes (Roster 1, Life Savers, Discount).
// Same timing/content as before; only colours changed so text reads on black. No check/sparkle icons.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Calculator, Clock, DownloadCloud, FileText, Landmark, Percent, Smartphone, Unlock, Wallet} from 'lucide-react';
import {B} from '../../textpromo/timing';
import {PALETTE} from '../../textpromo/theme';
import {
  AMHARIC_FONT,
  DISPLAY_FONT,
  Eyebrow,
  GlassCard,
  IosSwitch,
  MaskedTitle,
  OdometerDigits,
  TitaniumPhone,
  UI_FONT,
  easeOut,
  useSpringIn,
} from '../../textpromo/fx';
import {WAVE_ONE_UNIVERSITIES} from '../data';
import {RosterTile} from '../components';

// ---------- Scene 5: Roster 01-23 ----------
export const UniWaveOneScene = () => {
  const summaryP = useSpringIn(B(86.2), 16, 185);
  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '112px 40px 84px',
        gap: 32,
      }}
    >
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
        <Eyebrow text="Verified Coverage · Part 1 of 2" at={B(74.2)} tone="dark" accentColor={PALETTE.royalBlueBright} />
        <MaskedTitle text="Universities 01 – 23." at={B(74.7)} size={76} color={PALETTE.white} />
        <MaskedTitle
          text="እያንዳንዱ ዩኒቨርሲቲ — በግልጽ የተዘጋጀ።"
          at={B(75.2)}
          size={34}
          color={PALETTE.royalBlueBright}
          font={AMHARIC_FONT}
          weight={700}
          letterSpacing="0em"
        />
      </div>

      <div
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: 20,
          marginTop: 8,
        }}
      >
        {WAVE_ONE_UNIVERSITIES.map((uni, i) => (
          <RosterTile key={uni.file} uni={uni} at={B(75.0) + i * 3.8} tone="dark" />
        ))}
        <div
          style={{
            borderRadius: 22,
            padding: '12px 16px',
            background: `linear-gradient(135deg, ${PALETTE.royalBlueDeep}, ${PALETTE.inkDark})`,
            color: PALETTE.white,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            opacity: Math.min(1, summaryP * 1.4),
            transform: `scale(${0.86 + 0.14 * summaryP})`,
          }}
        >
          <div style={{fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: 32, lineHeight: 1}}>23 / 46</div>
          <div
            style={{
              fontFamily: UI_FONT,
              fontWeight: 700,
              fontSize: 15,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: PALETTE.royalBlueBright,
            }}
          >
            Next Wave →
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scene 8: Life Savers & Offline ----------
const SAVER_CARDS = [
  {
    icon: FileText,
    en: 'Real Campus Papers',
    am: 'እውነተኛ የዩኒቨርሲቲ ፈተናዎች',
    detail: 'Including Haramaya, AAU, ASTU, Jimma & 42 more.',
    color: PALETTE.emeraldBright,
    at: B(130.8),
  },
  {
    icon: Calculator,
    en: 'Life Saver Summaries',
    am: 'የፈተና ሳምንት አድኝ ኖቶች',
    detail: 'Clean formula sheets built for fast last-night review.',
    color: PALETTE.royalBlueBright,
    at: B(133.2),
  },
  {
    icon: DownloadCloud,
    en: 'Study 100% Offline',
    am: 'ያለ ኢንተርኔት ይጠቀሙ',
    detail: 'Download once and revise anywhere with zero data.',
    color: PALETTE.silverBright,
    at: B(137.0),
  },
];

export const UniLifeSaversScene = () => (
  <AbsoluteFill
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '165px 56px 130px',
      gap: 24,
    }}
  >
    <Eyebrow text="Exam-Week Rescue" at={B(124.3)} tone="dark" accentColor={PALETTE.emerald} />
    <MaskedTitle text="Past Exams. Offline." at={B(124.8)} size={72} color={PALETTE.white} />
    <MaskedTitle
      text="የፈተና ሳምንት አድኝ ኖቶች — ያለ ኢንተርኔት።"
      at={B(125.4)}
      size={34}
      color={PALETTE.emeraldBright}
      font={AMHARIC_FONT}
      weight={700}
      letterSpacing="0em"
    />

    <div style={{marginTop: 6}}>
      <IosSwitch toggleAt={B(128.0)} labelEn="Offline Exam Vault" labelAm="ያለ ኢንተርኔት ማጥናት — ዝግጁ" tone="dark" />
    </div>

    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 30, marginTop: 18}}>
      <div style={{flexShrink: 0}}>
        <TitaniumPhone
          images={['Screenshot_20261211-202934.jpg', 'Screenshot_20261211-202941.jpg']}
          switchAt={B(135.2)}
          at={B(125.4)}
          width={410}
          height={790}
          tone="dark"
        />
      </div>

      <div style={{display: 'flex', flexDirection: 'column', gap: 22, flex: 1}}>
        {SAVER_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <GlassCard
              key={card.en}
              at={card.at}
              tone="dark"
              style={{padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: 10}}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 16,
                    background: 'rgba(203,213,225,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={28} color={card.color} strokeWidth={2.2} />
                </div>
                <div>
                  <div style={{fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: 31, color: PALETTE.white, lineHeight: 1.12}}>
                    {card.en}
                  </div>
                  <div style={{fontFamily: AMHARIC_FONT, fontWeight: 700, fontSize: 22, color: card.color, marginTop: 4}}>
                    {card.am}
                  </div>
                </div>
              </div>
              <div style={{fontFamily: UI_FONT, fontWeight: 500, fontSize: 23, color: PALETTE.silverMuted, lineHeight: 1.35}}>
                {card.detail}
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  </AbsoluteFill>
);

// ---------- Scene 10: Heavy Promo Discount ----------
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
      <Eyebrow text="Limited-Time Launch Offer" at={B(156.2)} tone="dark" accentColor={PALETTE.emerald} />
      <MaskedTitle text="Heavy Promo Discount." at={B(156.6)} size={72} color={PALETTE.white} />
      <MaskedTitle
        text="ለተማሪዎች የተዘጋጀ ከፍተኛ የማስተዋወቂያ ቅናሽ!"
        at={B(157.2)}
        size={36}
        color={PALETTE.emeraldBright}
        font={AMHARIC_FONT}
        weight={700}
        letterSpacing="0em"
      />

      <div
        style={{
          width: '100%',
          borderRadius: 44,
          padding: '50px 44px 46px',
          boxSizing: 'border-box',
          background: `linear-gradient(155deg, #131D31 0%, ${PALETTE.obsidian} 65%, #07101A 100%)`,
          border: '2px solid rgba(16, 185, 129, 0.45)',
          boxShadow: '0 36px 90px rgba(0, 0, 0, 0.5), 0 0 70px rgba(16, 185, 129, 0.14)',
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

        <div style={{fontFamily: UI_FONT, fontWeight: 600, fontSize: 28, color: PALETTE.silverBright, textAlign: 'center'}}>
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
            <Unlock size={26} color={PALETTE.royalBlueBright} />
            <span style={{fontFamily: UI_FONT, fontWeight: 600, fontSize: 24, color: PALETTE.silverBright}}>
              Try Free First
            </span>
          </div>
        </div>
      </div>

      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18, marginTop: 12}}>
        {PAY_CHIPS.map((pm) => {
          const Icon = pm.icon;
          return (
            <GlassCard
              key={pm.name}
              at={pm.at}
              tone="dark"
              style={{padding: '18px 30px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 14}}
            >
              <Icon size={28} color={PALETTE.white} strokeWidth={2.2} />
              <span style={{fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 27, color: PALETTE.white}}>{pm.name}</span>
            </GlassCard>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
