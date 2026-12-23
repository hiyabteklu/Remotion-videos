import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import type { ActiveBoardState } from './timeline';
import { LESSON_COLORS } from './timeline';
import { Eraser } from './Eraser';

export interface BoardProps {
  state: ActiveBoardState;
}

const EquationRow: React.FC<{
  tex: string;
  caption?: string;
  accent?: 'cyan' | 'pink' | 'gold' | 'green';
  revealProgress: number;
  isActive: boolean;
}> = ({ tex, caption, accent = 'cyan', revealProgress, isActive }) => {
  const html = useMemo(
    () =>
      katex.renderToString(tex, {
        displayMode: true,
        throwOnError: false,
        strict: 'ignore',
        trust: false,
      }),
    [tex],
  );

  if (revealProgress <= 0.005) return null;
  const pct = Math.min(100, revealProgress * 100);
  const hex = LESSON_COLORS[accent];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
        position: 'relative',
        width: '100%',
      }}
    >
      {caption && (
        <div
          style={{
            fontSize: 22,
            fontWeight: 600,
            letterSpacing: '0.02em',
            color: `${hex}`,
            opacity: Math.min(1, revealProgress * 2.2),
            fontFamily: 'Calibri, Carlito, system-ui, sans-serif',
          }}
        >
          {caption}
        </div>
      )}
      <div
        style={{
          position: 'relative',
          display: 'inline-block',
          padding: '6px 22px',
          maxWidth: '100%',
        }}
      >
        <div
          className="lesson-katex-row"
          style={{
            fontSize: 44,
            lineHeight: 1.35,
            color: '#F8FAFC',
            clipPath: `inset(-20px ${(100 - pct).toFixed(2)}% -20px 0)`,
          }}
          dangerouslySetInnerHTML={{ __html: html }}
        />
        {isActive && revealProgress < 0.99 && (
          <div
            style={{
              position: 'absolute',
              top: '18%',
              bottom: '18%',
              left: `${pct}%`,
              width: 3,
              background: hex,
              boxShadow: `0 0 18px ${hex}, 0 0 6px #FFFFFF`,
              borderRadius: 4,
              pointerEvents: 'none',
            }}
          />
        )}
      </div>
    </div>
  );
};

/**
 * Side-work board overlay: blurs & dims the slide behind it, opens a dark slate
 * glass board, writes KaTeX equations stroke-by-stroke left-to-right, and erases
 * cleanly before returning to the slide.
 */
export const Board: React.FC<BoardProps> = ({ state }) => {
  if (!state.open) return null;

  const contentClipPct = Math.min(100, state.eraseProgress * 108);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 55,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      {/* Dim + blur backdrop over the slide */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: `rgba(5, 9, 22, ${(state.backdropOpacity * 0.68).toFixed(3)})`,
          backdropFilter: `blur(${(state.backdropOpacity * 14).toFixed(1)}px)`,
          WebkitBackdropFilter: `blur(${(state.backdropOpacity * 14).toFixed(1)}px)`,
        }}
      />

      {/* Side-work chalkboard card */}
      <div
        style={{
          position: 'relative',
          width: 1460,
          minHeight: 650,
          maxHeight: 820,
          borderRadius: 28,
          background:
            'radial-gradient(circle at 20% 0%, rgba(34,211,238,0.09) 0%, rgba(11,19,40,0.96) 52%, rgba(8,13,28,0.98) 100%)',
          border: '1.5px solid rgba(148, 163, 184, 0.28)',
          boxShadow: '0 32px 90px rgba(0, 0, 0, 0.65)',
          padding: '44px 68px 52px',
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
          opacity: state.cardOpacity,
          transform: `translateY(${((1 - state.cardOpacity) * 24).toFixed(1)}px) scale(${(
            0.965 +
            state.cardOpacity * 0.035
          ).toFixed(4)})`,
          overflow: 'hidden',
        }}
      >
        {/* Subtle grid lines like engineering pad paper */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(rgba(148,163,184,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.05) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            pointerEvents: 'none',
          }}
        />

        {/* Board Header */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            borderBottom: '1px solid rgba(148, 163, 184, 0.2)',
            paddingBottom: 18,
          }}
        >
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: '50%',
              background: '#22D3EE',
              boxShadow: '0 0 12px rgba(34,211,238,0.75)',
            }}
          />
          <div
            style={{
              fontSize: 30,
              fontWeight: 700,
              color: '#E2E8F0',
              letterSpacing: '0.01em',
              fontFamily: 'Cambria, Caladea, Georgia, serif',
            }}
          >
            {state.title}
          </div>
        </div>

        {/* Equations area clipped away as eraser sweeps */}
        <div
          style={{
            position: 'relative',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 22,
            clipPath:
              state.eraseProgress > 0.005
                ? `inset(0 0 0 ${contentClipPct.toFixed(2)}%)`
                : undefined,
          }}
        >
          {state.entries.map((entry, idx) => (
            <EquationRow
              key={`${idx}-${entry.action.tex}`}
              tex={entry.action.tex}
              caption={entry.action.caption}
              accent={entry.action.accent}
              revealProgress={entry.revealProgress}
              isActive={entry.isActive}
            />
          ))}
        </div>

        <Eraser progress={state.eraseProgress} />
      </div>
    </div>
  );
};
