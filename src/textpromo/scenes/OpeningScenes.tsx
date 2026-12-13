import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {AlertCircle, CheckCircle2, FileWarning, FolderSearch, Sparkles} from 'lucide-react';
import {B} from '../timing';
import {PALETTE} from '../theme';
import {
  AMHARIC_FONT,
  BrandMark,
  DISPLAY_FONT,
  Eyebrow,
  GlassCard,
  MaskedTitle,
  TypewriterLine,
  UI_FONT,
  easeInOut,
  easeOut,
  useSpringIn,
} from '../fx';

// ---------- Scene 1: Hook (beats 0 -> 12) ----------
export const HookScene = () => {
  const f = useCurrentFrame();
  const lineP = easeOut(f, B(5.6), 14);
  const pillP = useSpringIn(B(9.0), 16, 170);

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '220px 84px',
        gap: 34,
      }}
    >
      <Eyebrow
        text="Ethiopia's Smart Study Platform"
        at={B(0.2)}
        tone="dark"
        accentColor={PALETTE.emerald}
      />

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          marginTop: 12,
        }}
      >
        <TypewriterLine
          text="Stop guessing."
          at={B(0.6)}
          framesPerChar={2.1}
          size={94}
          color={PALETTE.white}
          cursorColor={PALETTE.emerald}
        />

        <div style={{display: 'flex', gap: 22, alignItems: 'baseline', flexWrap: 'wrap', justifyContent: 'center'}}>
          <MaskedTitle
            text="Master"
            at={B(3.8)}
            size={96}
            color={PALETTE.silverBright}
          />
          <MaskedTitle
            text="every exam."
            at={B(4.3)}
            size={96}
            color={PALETTE.emerald}
          />
        </div>
      </div>

      {/* Brushed silver hairline divider */}
      <div
        style={{
          width: 180,
          height: 2,
          borderRadius: 2,
          background: `linear-gradient(90deg, transparent, ${PALETTE.silver}, transparent)`,
          opacity: lineP * 0.7,
          transform: `scaleX(${lineP})`,
          margin: '10px 0',
        }}
      />

      {/* Bilingual Amharic lockup */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <MaskedTitle
          text="በግምት ማጥናት ይብቃ።"
          at={B(6.2)}
          size={50}
          color={PALETTE.white}
          font={AMHARIC_FONT}
          weight={700}
          letterSpacing="0em"
          lineHeight={1.25}
        />
        <MaskedTitle
          text="ለእያንዳንዱ ፈተና በብልሃት ይዘጋጁ።"
          at={B(7.0)}
          size={40}
          color={PALETTE.silver}
          font={AMHARIC_FONT}
          weight={600}
          letterSpacing="0em"
          lineHeight={1.3}
        />
      </div>

      {/* Subtle architectural credentials strip */}
      <div
        style={{
          marginTop: 42,
          padding: '20px 38px',
          borderRadius: 999,
          background: 'rgba(18, 27, 43, 0.85)',
          border: `1.5px solid ${PALETTE.slateBorder}`,
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          opacity: Math.min(1, pillP * 1.4),
          transform: `translateY(${(1 - pillP) * 32}px) scale(${0.94 + 0.06 * pillP})`,
        }}
      >
        <span style={{fontFamily: UI_FONT, fontWeight: 700, fontSize: 27, color: PALETTE.white}}>
          Grade 9–12
        </span>
        <span style={{color: PALETTE.emerald, fontSize: 24}}>•</span>
        <span style={{fontFamily: UI_FONT, fontWeight: 700, fontSize: 27, color: PALETTE.white}}>
          Freshman
        </span>
        <span style={{color: PALETTE.royalBlueBright, fontSize: 24}}>•</span>
        <span style={{fontFamily: UI_FONT, fontWeight: 700, fontSize: 27, color: PALETTE.white}}>
          ECE Year 1–5
        </span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scene 2: The Old Way — iOS Alert Cards -> Clean Swipe (beats 12 -> 24) ----------
const PAIN_CARDS = [
  {
    icon: FolderSearch,
    en: 'Scattered PDFs & endless folders',
    am: 'የተበታተኑ ኖቶች እና ፋይሎች',
    tag: 'Clutter',
    at: B(13.0),
  },
  {
    icon: FileWarning,
    en: 'Past exams with zero solutions',
    am: 'መልስ የሌላቸው ያለፉ ፈተናዎች',
    tag: 'Stress',
    at: B(15.2),
  },
  {
    icon: AlertCircle,
    en: 'No way to track real progress',
    am: 'የጥናት ሂደትዎን አለማወቅ',
    tag: 'Blind Spot',
    at: B(17.4),
  },
];

export const ProblemScene = () => {
  const f = useCurrentFrame();
  const clearP = easeInOut(f, B(20.2), 14);
  const answerP = useSpringIn(B(21.2), 15, 165);

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '220px 76px',
      }}
    >
      {/* Phase A: iOS alert stack that glides cleanly off-left */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 28,
          opacity: 1 - clearP,
          transform: `translateX(${-clearP * 180}px) scale(${1 - clearP * 0.05})`,
        }}
      >
        <Eyebrow text="Sound Familiar?" at={B(12.2)} tone="dark" accentColor={PALETTE.royalBlueBright} />
        <MaskedTitle
          text="Why studying feels harder than it should."
          at={B(12.5)}
          size={64}
          color={PALETTE.white}
          lineHeight={1.12}
        />
        <MaskedTitle
          text="ጥናት ለምን ከባድ ይሆናል?"
          at={B(12.9)}
          size={38}
          color={PALETTE.silverMuted}
          font={AMHARIC_FONT}
          weight={600}
          letterSpacing="0em"
        />

        <div style={{display: 'flex', flexDirection: 'column', gap: 22, width: '100%', marginTop: 18}}>
          {PAIN_CARDS.map((card, i) => {
            const Icon = card.icon;
            return (
              <GlassCard
                key={card.en}
                at={card.at}
                tone="dark"
                style={{
                  padding: '28px 34px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 26,
                }}
              >
                <div
                  style={{
                    width: 74,
                    height: 74,
                    borderRadius: 20,
                    background: 'rgba(37, 99, 235, 0.14)',
                    border: '1px solid rgba(96, 165, 250, 0.28)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={36} color={PALETTE.royalBlueBright} strokeWidth={2.1} />
                </div>
                <div style={{flex: 1}}>
                  <div
                    style={{
                      fontFamily: DISPLAY_FONT,
                      fontWeight: 700,
                      fontSize: 34,
                      color: PALETTE.white,
                      lineHeight: 1.2,
                    }}
                  >
                    {card.en}
                  </div>
                  <div
                    style={{
                      fontFamily: AMHARIC_FONT,
                      fontWeight: 500,
                      fontSize: 27,
                      color: PALETTE.silver,
                      marginTop: 6,
                    }}
                  >
                    {card.am}
                  </div>
                </div>
                <div
                  style={{
                    fontFamily: UI_FONT,
                    fontWeight: 700,
                    fontSize: 20,
                    color: PALETTE.silverMuted,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    padding: '8px 16px',
                    borderRadius: 999,
                    background: 'rgba(203,213,225,0.08)',
                    flexShrink: 0,
                  }}
                >
                  0{i + 1}
                </div>
              </GlassCard>
            );
          })}
        </div>
      </div>

      {/* Phase B: Calm resolution reveal */}
      {f >= B(20.6) ? (
        <AbsoluteFill
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '220px 84px',
            gap: 24,
            opacity: Math.min(1, answerP * 1.4),
            transform: `translateY(${(1 - answerP) * 56}px) scale(${0.94 + 0.06 * answerP})`,
          }}
        >
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 28,
              background: 'rgba(16, 185, 129, 0.14)',
              border: '1.5px solid rgba(16, 185, 129, 0.36)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CheckCircle2 size={48} color={PALETTE.emerald} strokeWidth={2.2} />
          </div>
          <div
            style={{
              fontFamily: DISPLAY_FONT,
              fontWeight: 800,
              fontSize: 82,
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
              color: PALETTE.white,
              textAlign: 'center',
            }}
          >
            There is a <span style={{color: PALETTE.emerald}}>smarter</span> way.
          </div>
          <div
            style={{
              fontFamily: AMHARIC_FONT,
              fontWeight: 700,
              fontSize: 44,
              color: PALETTE.silverBright,
              textAlign: 'center',
              lineHeight: 1.3,
            }}
          >
            የተሻለ እና ዘመናዊ የጥናት መንገድ አለ።
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- Scene 3: Brand Reveal (beats 24 -> 36) ----------
export const BrandRevealScene = () => {
  const f = useCurrentFrame();
  const ring1 = easeOut(f, B(24.4), 34);
  const ring2 = easeOut(f, B(25.2), 38);
  const badgeP = useSpringIn(B(32.5), 16, 165);

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '220px 80px',
        gap: 28,
      }}
    >
      {/* Subtle architectural silver orbital rings */}
      <div
        style={{
          position: 'relative',
          width: 320,
          height: 320,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 18,
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: 360,
            height: 360,
            borderRadius: '50%',
            border: '1px solid rgba(203, 213, 225, 0.16)',
            opacity: ring1 * 0.85,
            transform: `scale(${0.7 + 0.35 * ring1})`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            width: 490,
            height: 490,
            borderRadius: '50%',
            border: '1px solid rgba(16, 185, 129, 0.18)',
            opacity: ring2 * 0.7,
            transform: `scale(${0.72 + 0.32 * ring2})`,
          }}
        />
        <BrandMark size={248} at={B(24.3)} glowColor={PALETTE.emerald} />
      </div>

      <MaskedTitle
        text="Wisdom Tower Academy"
        at={B(26.4)}
        size={76}
        color={PALETTE.white}
      />

      <MaskedTitle
        text="ዊዝደም ታወር አካዳሚ"
        at={B(27.4)}
        size={48}
        color={PALETTE.emeraldBright}
        font={AMHARIC_FONT}
        weight={700}
        letterSpacing="0em"
      />

      <div style={{marginTop: 14}}>
        <TypewriterLine
          text="Built for clarity. Designed to win."
          at={B(28.8)}
          framesPerChar={1.7}
          size={40}
          color={PALETTE.silverBright}
          cursorColor={PALETTE.royalBlueBright}
          holdCursorAfter={18}
        />
      </div>

      <MaskedTitle
        text="ለግልጽነት የተሰራ። ለስኬት የተዘጋጀ።"
        at={B(31.0)}
        size={34}
        color={PALETTE.silverMuted}
        font={AMHARIC_FONT}
        weight={600}
        letterSpacing="0em"
      />

      <div
        style={{
          marginTop: 28,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 14,
          padding: '16px 32px',
          borderRadius: 999,
          background: 'rgba(16, 185, 129, 0.12)',
          border: '1.5px solid rgba(16, 185, 129, 0.34)',
          opacity: Math.min(1, badgeP * 1.4),
          transform: `translateY(${(1 - badgeP) * 28}px) scale(${0.92 + 0.08 * badgeP})`,
        }}
      >
        <Sparkles size={26} color={PALETTE.emeraldBright} />
        <span style={{fontFamily: UI_FONT, fontWeight: 700, fontSize: 27, color: PALETTE.white}}>
          Crafted for Ethiopian Students · ለኢትዮጵያ ተማሪዎች
        </span>
      </div>
    </AbsoluteFill>
  );
};
