import React from 'react';
import {AbsoluteFill} from 'remotion';
import {
  BookOpen,
  Calculator,
  CheckCircle2,
  DownloadCloud,
  FileCheck2,
  Gamepad2,
  Layers,
  Target,
} from 'lucide-react';
import {B} from '../../textpromo/timing';
import {PALETTE} from '../../textpromo/theme';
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
} from '../../textpromo/fx';
import {WAVE_ONE_UNIVERSITIES, WAVE_TWO_UNIVERSITIES} from '../data';
import {RosterTile} from '../components';

// ---------- Scene 5: Roster Wave 1 (Universities 01–23) — Editorial White (beats 74 -> 90) ----------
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
        <Eyebrow
          text="Verified Coverage · Part 1 of 2"
          at={B(74.2)}
          tone="light"
          accentColor={PALETTE.royalBlueDeep}
        />
        <MaskedTitle text="Universities 01 – 23." at={B(74.7)} size={76} color={PALETTE.inkDark} />
        <MaskedTitle
          text="እያንዳንዱ ዩኒቨርሲቲ — በግልጽ የተዘጋጀ።"
          at={B(75.2)}
          size={34}
          color={PALETTE.royalBlueDeep}
          font={AMHARIC_FONT}
          weight={700}
          letterSpacing="0em"
        />
      </div>

      {/* 3 × 8 tight balanced grid: 23 real university cards + 1 status card */}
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
          <RosterTile key={uni.file} uni={uni} at={B(75.0) + i * 3.8} tone="light" />
        ))}

        {/* Balanced 24th slot card */}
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
          <div style={{fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: 32, lineHeight: 1}}>
            23 / 46
          </div>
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

// ---------- Scene 6: Roster Wave 2 (Universities 24–46) — Obsidian Dark (beats 90 -> 106) ----------
export const UniWaveTwoScene = () => {
  const summaryP = useSpringIn(B(102.2), 16, 185);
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
        <Eyebrow
          text="Verified Coverage · Part 2 of 2"
          at={B(90.2)}
          tone="dark"
          accentColor={PALETTE.emerald}
        />
        <MaskedTitle text="Universities 24 – 46." at={B(90.7)} size={76} color={PALETTE.white} />
        <MaskedTitle
          text="ሁሉም 46 ዩኒቨርሲቲዎች — በሙሉ ተካተዋል።"
          at={B(91.2)}
          size={34}
          color={PALETTE.emeraldBright}
          font={AMHARIC_FONT}
          weight={700}
          letterSpacing="0em"
        />
      </div>

      {/* 3 × 8 tight balanced grid: 23 real university cards + 1 completion card */}
      <div
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: 20,
          marginTop: 8,
        }}
      >
        {WAVE_TWO_UNIVERSITIES.map((uni, i) => (
          <RosterTile key={uni.file} uni={uni} at={B(91.0) + i * 3.8} tone="dark" />
        ))}

        {/* Balanced 24th completion badge */}
        <div
          style={{
            borderRadius: 22,
            padding: '12px 16px',
            background: `linear-gradient(135deg, ${PALETTE.emerald}, ${PALETTE.emeraldDeep})`,
            color: PALETTE.white,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            boxShadow: '0 14px 36px rgba(16, 185, 129, 0.34)',
            opacity: Math.min(1, summaryP * 1.4),
            transform: `scale(${0.86 + 0.14 * summaryP})`,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 6}}>
            <CheckCircle2 size={24} color={PALETTE.white} />
            <span style={{fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: 30, lineHeight: 1}}>
              46 / 46
            </span>
          </div>
          <div
            style={{
              fontFamily: UI_FONT,
              fontWeight: 700,
              fontSize: 15,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#ECFDF5',
            }}
          >
            All Included
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scene 7: Inside the Past Exam Vault (beats 106 -> 124) ----------
const VAULT_TOOLS = [
  {icon: BookOpen, en: 'Past Mid & Finals', am: 'የሚድ እና ፋይናል ፈተናዎች', accent: PALETTE.emeraldBright, at: B(109.8)},
  {icon: Layers, en: '40 Flashcards / Ch', am: '40 ፍላሽካርዶች', accent: PALETTE.silverBright, at: B(112.8)},
  {icon: Target, en: '40 Question Bank', am: '40 የጥያቄ ባንክ', accent: PALETTE.royalBlueBright, at: B(117.2)},
  {icon: Gamepad2, en: '80 Practice Games', am: '80 የጥናት ጨዋታዎች', accent: PALETTE.emeraldBright, at: B(120.0)},
];

export const UniVaultScene = () => (
  <AbsoluteFill
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '165px 56px 130px',
      gap: 24,
    }}
  >
    <Eyebrow text="Real App Preview" at={B(106.3)} tone="dark" accentColor={PALETTE.royalBlueBright} />
    <MaskedTitle text="Inside The Exam Vault." at={B(106.8)} size={72} color={PALETTE.white} />
    <MaskedTitle
      text="ሁሉም የኮርስ ኖቶች እና ያለፉ ፈተናዎች በስርዓት።"
      at={B(107.4)}
      size={34}
      color={PALETTE.silver}
      font={AMHARIC_FONT}
      weight={600}
      letterSpacing="0em"
    />

    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        gap: 30,
        marginTop: 14,
      }}
    >
      <div style={{flexShrink: 0}}>
        <TitaniumPhone
          images={['Screenshot_20261211-202914.jpg', 'Screenshot_20261211-202929.jpg']}
          switchAt={B(115.6)}
          at={B(107.2)}
          width={420}
          height={820}
          tone="dark"
        />
      </div>

      <div style={{display: 'flex', flexDirection: 'column', gap: 22, flex: 1}}>
        {VAULT_TOOLS.map((tool) => {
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
                <div style={{fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 32, color: PALETTE.white, lineHeight: 1.15}}>
                  {tool.en}
                </div>
                <div style={{fontFamily: AMHARIC_FONT, fontWeight: 600, fontSize: 23, color: PALETTE.silverMuted, marginTop: 5}}>
                  {tool.am}
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>

    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        width: '100%',
        marginTop: 20,
        padding: '22px 24px',
        borderRadius: 30,
        background: 'rgba(12, 18, 29, 0.78)',
        border: `1px solid ${PALETTE.slateBorder}`,
      }}
    >
      <MetricRing value={46} max={50} labelEn="Universities" labelAm="ዩኒቨርሲቲዎች" color={PALETTE.emerald} at={B(111.5)} size={154} />
      <MetricRing value={40} max={50} labelEn="Q-Bank / Ch" labelAm="ጥያቄ ባንክ" color={PALETTE.royalBlueBright} at={B(117.4)} size={154} />
      <MetricRing value={80} max={100} labelEn="Practice Qs" labelAm="የጨዋታ ጥያቄ" color={PALETTE.silverBright} at={B(120.2)} size={154} />
    </div>
  </AbsoluteFill>
);

// ---------- Scene 8: Life Savers & Offline Mode — Editorial White (beats 124 -> 140) ----------
const SAVER_CARDS = [
  {
    icon: FileCheck2,
    en: 'Real Campus Papers',
    am: 'እውነተኛ የዩኒቨርሲቲ ፈተናዎች',
    detail: 'Including Haramaya, AAU, ASTU, Jimma & 42 more.',
    color: PALETTE.emeraldDeep,
    at: B(130.8),
  },
  {
    icon: Calculator,
    en: 'Life Saver Summaries',
    am: 'የፈተና ሳምንት አድኝ ኖቶች',
    detail: 'Clean formula sheets built for fast last-night review.',
    color: PALETTE.royalBlueDeep,
    at: B(133.2),
  },
  {
    icon: DownloadCloud,
    en: 'Study 100% Offline',
    am: 'ያለ ኢንተርኔት ይጠቀሙ',
    detail: 'Download once and revise anywhere with zero data.',
    color: PALETTE.inkDark,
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
    <Eyebrow text="Exam-Week Rescue" at={B(124.3)} tone="light" accentColor={PALETTE.emeraldDeep} />
    <MaskedTitle text="Past Exams. Offline." at={B(124.8)} size={72} color={PALETTE.inkDark} />
    <MaskedTitle
      text="የፈተና ሳምንት አድኝ ኖቶች — ያለ ኢንተርኔት።"
      at={B(125.4)}
      size={34}
      color={PALETTE.emeraldDeep}
      font={AMHARIC_FONT}
      weight={700}
      letterSpacing="0em"
    />

    <div style={{marginTop: 6}}>
      <IosSwitch
        toggleAt={B(128.0)}
        labelEn="Offline Exam Vault"
        labelAm="ያለ ኢንተርኔት ማጥናት — ዝግጁ"
        tone="light"
      />
    </div>

    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        gap: 30,
        marginTop: 18,
      }}
    >
      <div style={{flexShrink: 0}}>
        <TitaniumPhone
          images={['Screenshot_20261211-202934.jpg', 'Screenshot_20261211-202941.jpg']}
          switchAt={B(135.2)}
          at={B(125.4)}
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
                  <div style={{fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: 31, color: PALETTE.inkDark, lineHeight: 1.12}}>
                    {card.en}
                  </div>
                  <div style={{fontFamily: AMHARIC_FONT, fontWeight: 700, fontSize: 22, color: card.color, marginTop: 4}}>
                    {card.am}
                  </div>
                </div>
              </div>
              <div style={{fontFamily: UI_FONT, fontWeight: 500, fontSize: 23, color: PALETTE.inkMuted, lineHeight: 1.35}}>
                {card.detail}
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  </AbsoluteFill>
);
