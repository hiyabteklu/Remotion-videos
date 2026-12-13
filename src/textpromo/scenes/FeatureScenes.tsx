import React from 'react';
import {AbsoluteFill} from 'remotion';
import {
  BookOpen,
  Calculator,
  CheckCircle2,
  Cpu,
  DownloadCloud,
  FileCheck2,
  Gamepad2,
  GraduationCap,
  Layers,
  Target,
} from 'lucide-react';
import {B} from '../timing';
import {PALETTE} from '../theme';
import {
  AMHARIC_FONT,
  DISPLAY_FONT,
  Eyebrow,
  GlassCard,
  IosSwitch,
  MaskedTitle,
  MetricRing,
  TitaniumPhone,
  UI_FONT,
  useSpringIn,
} from '../fx';

// ---------- Scene 4: Every Academic Stage — Editorial White (beats 36 -> 52) ----------
const STAGES = [
  {
    icon: GraduationCap,
    en: 'Grade 9 – 12',
    am: '9ኛ – 12ኛ ክፍል',
    detail: 'Full curriculum & solved EUEE (2014–2018)',
    badge: '9 Subjects',
    accent: PALETTE.royalBlueDeep,
    tint: 'rgba(37, 99, 235, 0.10)',
    at: B(38.5),
  },
  {
    icon: BookOpen,
    en: 'Remedial & Freshman',
    am: 'ሪሜዲያል እና ፍሬሽማን',
    detail: '20+ university courses + free CoC preparation',
    badge: 'Free CoC',
    accent: PALETTE.emeraldDeep,
    tint: 'rgba(16, 185, 129, 0.11)',
    at: B(42.0),
  },
  {
    icon: Cpu,
    en: 'ECE Year 1 – 5',
    am: 'ECE ከ1ኛ – 5ኛ ዓመት',
    detail: 'Semester 1 & 2 tailored to Ethiopian universities',
    badge: 'University',
    accent: PALETTE.inkDark,
    tint: 'rgba(15, 23, 42, 0.08)',
    at: B(45.5),
  },
];

export const LevelsScene = () => {
  const pillP = useSpringIn(B(48.5), 16, 170);

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '200px 76px',
        gap: 24,
      }}
    >
      <Eyebrow
        text="One Academy · Every Stage"
        at={B(36.3)}
        tone="light"
        accentColor={PALETTE.royalBlueDeep}
      />

      <MaskedTitle
        text="Built for your exact level."
        at={B(36.8)}
        size={76}
        color={PALETTE.inkDark}
      />

      <MaskedTitle
        text="ከ9ኛ ክፍል እስከ ዩኒቨርሲቲ — በአንድ መተግበሪያ።"
        at={B(37.5)}
        size={36}
        color={PALETTE.royalBlueDeep}
        font={AMHARIC_FONT}
        weight={700}
        letterSpacing="0em"
      />

      <div style={{display: 'flex', flexDirection: 'column', gap: 24, width: '100%', marginTop: 22}}>
        {STAGES.map((stage) => {
          const Icon = stage.icon;
          return (
            <GlassCard
              key={stage.en}
              at={stage.at}
              tone="light"
              style={{
                padding: '32px 36px',
                display: 'flex',
                alignItems: 'center',
                gap: 26,
              }}
            >
              <div
                style={{
                  width: 82,
                  height: 82,
                  borderRadius: 22,
                  background: stage.tint,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={40} color={stage.accent} strokeWidth={2.2} />
              </div>

              <div style={{flex: 1}}>
                <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12}}>
                  <span
                    style={{
                      fontFamily: DISPLAY_FONT,
                      fontWeight: 800,
                      fontSize: 40,
                      color: PALETTE.inkDark,
                      letterSpacing: '-0.02em',
                    }}
                  >
                    {stage.en}
                  </span>
                  <span
                    style={{
                      fontFamily: UI_FONT,
                      fontWeight: 700,
                      fontSize: 22,
                      color: stage.accent,
                      background: stage.tint,
                      padding: '8px 18px',
                      borderRadius: 999,
                      flexShrink: 0,
                    }}
                  >
                    {stage.badge}
                  </span>
                </div>
                <div
                  style={{
                    fontFamily: AMHARIC_FONT,
                    fontWeight: 700,
                    fontSize: 28,
                    color: stage.accent,
                    marginTop: 6,
                  }}
                >
                  {stage.am}
                </div>
                <div
                  style={{
                    fontFamily: UI_FONT,
                    fontWeight: 500,
                    fontSize: 25,
                    color: PALETTE.inkMuted,
                    marginTop: 6,
                  }}
                >
                  {stage.detail}
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 20,
          padding: '18px 36px',
          borderRadius: 999,
          background: PALETTE.inkDark,
          color: PALETTE.white,
          fontFamily: UI_FONT,
          fontWeight: 700,
          fontSize: 27,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 14,
          opacity: Math.min(1, pillP * 1.4),
          transform: `translateY(${(1 - pillP) * 28}px) scale(${0.94 + 0.06 * pillP})`,
        }}
      >
        <CheckCircle2 size={26} color={PALETTE.emeraldBright} />
        <span>Custom University Adaptation · ለዩኒቨርሲቲዎ የተመቻቸ</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scene 5: Inside The App — Titanium Phone + Progress Rings (beats 52 -> 72) ----------
const STUDY_TOOLS = [
  {
    icon: BookOpen,
    en: 'Short Notes',
    am: 'ግልጽ አጭር ኖቶች',
    accent: PALETTE.silverBright,
    at: B(56.0),
  },
  {
    icon: Layers,
    en: '40 Flashcards',
    am: '40 ፍላሽካርዶች / ምዕራፍ',
    accent: PALETTE.emeraldBright,
    at: B(59.0),
  },
  {
    icon: Target,
    en: '40 Question Bank',
    am: '40 የጥያቄ ባንክ',
    accent: PALETTE.royalBlueBright,
    at: B(64.0),
  },
  {
    icon: Gamepad2,
    en: '80 Practice Games',
    am: '80 የጥናት ጨዋታዎች',
    accent: PALETTE.emeraldBright,
    at: B(67.5),
  },
];

export const SmarterScene = () => (
  <AbsoluteFill
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '175px 60px 150px',
      gap: 24,
    }}
  >
    <Eyebrow
      text="Inside Wisdom Tower"
      at={B(52.4)}
      tone="dark"
      accentColor={PALETTE.royalBlueBright}
    />

    <MaskedTitle
      text="Study with structure."
      at={B(52.9)}
      size={74}
      color={PALETTE.white}
    />

    <MaskedTitle
      text="ሁሉም በስርዓት። ምንም ግርግር የለም።"
      at={B(53.6)}
      size={35}
      color={PALETTE.silver}
      font={AMHARIC_FONT}
      weight={600}
      letterSpacing="0em"
    />

    {/* Middle split: Titanium Phone left + 4 sleek feature cards right */}
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        gap: 32,
        marginTop: 14,
      }}
    >
      <div style={{flexShrink: 0}}>
        <TitaniumPhone
          images={['Screenshot_20261211-202914.jpg', 'Screenshot_20261211-202929.jpg']}
          switchAt={B(62.5)}
          at={B(53.2)}
          width={420}
          height={820}
          tone="dark"
        />
      </div>

      <div style={{display: 'flex', flexDirection: 'column', gap: 22, flex: 1}}>
        {STUDY_TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <GlassCard
              key={tool.en}
              at={tool.at}
              tone="dark"
              style={{
                padding: '24px 26px',
                display: 'flex',
                alignItems: 'center',
                gap: 20,
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 18,
                  background: 'rgba(203,213,225,0.08)',
                  border: `1px solid ${PALETTE.slateBorder}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={32} color={tool.accent} strokeWidth={2.2} />
              </div>
              <div>
                <div
                  style={{
                    fontFamily: DISPLAY_FONT,
                    fontWeight: 700,
                    fontSize: 33,
                    color: PALETTE.white,
                    lineHeight: 1.15,
                  }}
                >
                  {tool.en}
                </div>
                <div
                  style={{
                    fontFamily: AMHARIC_FONT,
                    fontWeight: 600,
                    fontSize: 24,
                    color: PALETTE.silverMuted,
                    marginTop: 5,
                  }}
                >
                  {tool.am}
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>

    {/* Bottom animated iOS metric rings */}
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        width: '100%',
        marginTop: 22,
        padding: '22px 24px',
        borderRadius: 30,
        background: 'rgba(12, 18, 29, 0.72)',
        border: `1px solid ${PALETTE.slateBorder}`,
      }}
    >
      <MetricRing
        value={40}
        max={50}
        labelEn="Flashcards / Ch"
        labelAm="ፍላሽካርዶች"
        color={PALETTE.emerald}
        at={B(59.6)}
        size={156}
      />
      <MetricRing
        value={40}
        max={50}
        labelEn="Q-Bank / Ch"
        labelAm="ጥያቄ ባንክ"
        color={PALETTE.royalBlueBright}
        at={B(64.2)}
        size={156}
      />
      <MetricRing
        value={80}
        max={100}
        labelEn="Game Qs / Ch"
        labelAm="የጨዋታ ጥያቄ"
        color={PALETTE.silverBright}
        at={B(67.6)}
        size={156}
      />
    </div>
  </AbsoluteFill>
);

// ---------- Scene 6: Life Savers & Offline Toggle — Editorial White (beats 72 -> 88) ----------
const SAVER_CARDS = [
  {
    icon: Calculator,
    en: 'Formula Sheets',
    am: 'የፎርሙላ ሉሆች',
    detail: 'Clean revision pages ready in seconds.',
    color: PALETTE.royalBlueDeep,
    at: B(79.0),
  },
  {
    icon: FileCheck2,
    en: 'Solved EUEE',
    am: 'የተሰሩ ያለፉ ፈተናዎች',
    detail: '2014 – 2018 step-by-step explanations.',
    color: PALETTE.emeraldDeep,
    at: B(81.2),
  },
  {
    icon: DownloadCloud,
    en: 'Saved Offline',
    am: 'ያለ ኢንተርኔት ዝግጁ',
    detail: 'Study anywhere — zero mobile data needed.',
    color: PALETTE.inkDark,
    at: B(85.2),
  },
];

export const LifeSaversScene = () => (
  <AbsoluteFill
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '175px 60px 150px',
      gap: 24,
    }}
  >
    <Eyebrow
      text="Last-Minute Exam Rescue"
      at={B(72.3)}
      tone="light"
      accentColor={PALETTE.emeraldDeep}
    />

    <MaskedTitle
      text="Exam-week Life Savers."
      at={B(72.8)}
      size={72}
      color={PALETTE.inkDark}
    />

    <MaskedTitle
      text="የፈተና ሳምንት አድኝ ኖቶች — ያለ ኢንተርኔት።"
      at={B(73.4)}
      size={34}
      color={PALETTE.emeraldDeep}
      font={AMHARIC_FONT}
      weight={700}
      letterSpacing="0em"
    />

    {/* Tactile iOS Offline Switch */}
    <div style={{marginTop: 8}}>
      <IosSwitch
        toggleAt={B(76.2)}
        labelEn="Offline Study Mode"
        labelAm="ያለ ኢንተርኔት ማጥናት — ዝግጁ"
        tone="light"
      />
    </div>

    {/* Phone + 3 clean benefit cards */}
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        gap: 32,
        marginTop: 18,
      }}
    >
      <div style={{flexShrink: 0}}>
        <TitaniumPhone
          images={['Screenshot_20261211-202934.jpg', 'Screenshot_20261211-202941.jpg']}
          switchAt={B(83.4)}
          at={B(73.4)}
          width={410}
          height={790}
          tone="light"
        />
      </div>

      <div style={{display: 'flex', flexDirection: 'column', gap: 22, flex: 1}}>
        {SAVER_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <GlassCard
              key={card.en}
              at={card.at}
              tone="light"
              style={{
                padding: '26px 28px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 16,
                    background: 'rgba(15, 23, 42, 0.06)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={28} color={card.color} strokeWidth={2.2} />
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: DISPLAY_FONT,
                      fontWeight: 800,
                      fontSize: 33,
                      color: PALETTE.inkDark,
                      lineHeight: 1.12,
                    }}
                  >
                    {card.en}
                  </div>
                  <div
                    style={{
                      fontFamily: AMHARIC_FONT,
                      fontWeight: 700,
                      fontSize: 23,
                      color: card.color,
                      marginTop: 4,
                    }}
                  >
                    {card.am}
                  </div>
                </div>
              </div>
              <div
                style={{
                  fontFamily: UI_FONT,
                  fontWeight: 500,
                  fontSize: 23,
                  color: PALETTE.inkMuted,
                  lineHeight: 1.35,
                }}
              >
                {card.detail}
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  </AbsoluteFill>
);
