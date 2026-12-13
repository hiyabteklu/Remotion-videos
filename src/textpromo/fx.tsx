// Reusable kinetic-typography toolkit. Everything is frame driven and deterministic.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadArchivo} from '@remotion/google-fonts/ArchivoBlack';
import {loadFont as loadPoppins} from '@remotion/google-fonts/Poppins';
import {charW} from './widths';
import {B} from './timing';

export const anton = loadAnton().fontFamily;
export const archivo = loadArchivo().fontFamily;
export const poppins = loadPoppins('normal', {weights: ['700', '800'], subsets: ['latin']}).fontFamily;

export const INK = '#0B1220';
export const PAPER = '#F3EEE3';
export const GOLD = '#FFD54A';
export const CORAL = '#FF4F5E';
export const CYAN = '#22E0FF';

// 128 BPM timing lives in timing.ts so sound and picture share it.
export {B};

const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
export const prog = (f: number, a: number, len = 10) => interpolate(f, [a, a + len], [0, 1], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)});
export const lin = (f: number, a: number, len = 10) => interpolate(f, [a, a + len], [0, 1], clamp);
export const whip = (f: number, a: number, len = 12) => interpolate(f, [a, a + len], [0, 1], {...clamp, easing: Easing.bezier(0.8, 0, 0.2, 1)});

export const usePop = (at: number, damping = 11, stiffness = 180) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return f < at ? 0 : spring({frame: f - at, fps, config: {damping, stiffness, mass: 0.7}});
};

// Largest font size (up to cap) at which `text` fits in maxW.
export const fit = (text: string, maxW = 920, cap = 400) => {
  const em = text.split('').reduce((a, c) => a + charW(c), 0);
  return Math.min(cap, Math.floor(maxW / Math.max(em, 0.1)));
};

export const Center = ({y, children, style}: {y: number; children: React.ReactNode; style?: React.CSSProperties}) => (
  <div style={{position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'pre', ...style}}>{children}</div>
);

const type = (size: number, color: string, family = anton): React.CSSProperties => ({fontFamily: family, fontSize: size, lineHeight: 1.08, color});

// 1. Slam: flies at the camera, squashes on landing.
export const Slam = ({text, y, at, color, size}: {text: string; y: number; at: number; color: string; size?: number}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = size ?? fit(text);
  const k = lin(f, at, 6);
  const squash = f - at >= 6 && f - at < 12 ? Math.sin(((f - at - 6) / 6) * Math.PI) * 0.08 : 0;
  return (
    <Center y={y}>
      <span style={{...type(s, color), display: 'inline-block', opacity: Math.min(1, k * 3), transform: `scale(${1 + (1 - k * k) * 2.4 + squash}, ${1 + (1 - k * k) * 2.4 - squash})`}}>{text}</span>
    </Center>
  );
};

// 2. Masked line that rides up into a clipping window.
export const Rise = ({text, y, at, color, size, family = anton}: {text: string; y: number; at: number; color: string; size: number; family?: string}) => {
  const f = useCurrentFrame();
  const h = Math.round(size * 1.2);
  return (
    <div style={{position: 'absolute', left: 0, width: 1080, top: y, height: h, overflow: 'hidden'}}>
      <div style={{...type(size, color, family), height: h, textAlign: 'center', whiteSpace: 'pre', transform: `translateY(${(1 - prog(f, at, 11)) * h}px)`}}>{text}</div>
    </div>
  );
};

// 3. Decode: scrambled glyphs lock in left to right.
const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&@';
export const Decode = ({text, y, at, color, size, step = 2}: {text: string; y: number; at: number; color: string; size: number; step?: number}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <Center y={y}>
      {text.split('').map((c, i) => {
        const lock = at + 6 + i * step;
        const done = f >= lock || c === ' ';
        const t = charW(c);
        return (
          <span key={i} style={{...type(size, done ? color : CYAN), display: 'inline-block', width: t * size, textAlign: 'center', transform: `translateY(${done ? -12 * Math.max(0, 1 - (f - lock) / 5) : 0}px)`}}>
            {done ? c : GLYPHS[Math.floor(random(`g${i}-${Math.floor(f / 2)}`) * GLYPHS.length)]}
          </span>
        );
      })}
    </Center>
  );
};

// 4. Glitch: horizontal slices with split colour copies.
export const Glitch = ({text, y, at, color, size, power = 1}: {text: string; y: number; at: number; color: string; size: number; power?: number}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const burst = f - at < 9 || random(`b${Math.floor(f / 3)}${text}`) > 0.8 ? 1 : 0.12;
  const slices = 9;
  const h = size * 1.15;
  return (
    <div style={{position: 'absolute', left: 0, top: y, width: 1080, height: h}}>
      {Array.from({length: slices}).map((_, i) => {
        const dx = (random(`s${i}-${f}`) - 0.5) * 150 * burst * power;
        const clip = `inset(${(i / slices) * 100}% 0 ${100 - ((i + 1) / slices) * 100}% 0)`;
        return (
          <div key={i} style={{position: 'absolute', inset: 0, clipPath: clip, textAlign: 'center', whiteSpace: 'pre', transform: `translateX(${dx}px)`, ...type(size, color), textShadow: `${9 * burst}px 0 ${CORAL}, ${-9 * burst}px 0 ${CYAN}`}}>{text}</div>
        );
      })}
    </div>
  );
};

// 5. Letters drop from above, flipping in 3D and bouncing.
export const Drop = ({text, y, at, color, size, gap = 1.5}: {text: string; y: number; at: number; color: string; size: number; gap?: number}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Center y={y} style={{perspective: 900}}>
      {text.split('').map((c, i) => {
        const d = f - at - i * gap;
        const s = d < 0 ? 0 : spring({frame: d, fps, config: {damping: 9, stiffness: 140, mass: 0.6}});
        return (
          <span key={i} style={{...type(size, color), display: 'inline-block', opacity: d < 0 ? 0 : 1, transform: `translateY(${(1 - s) * -700}px) rotateX(${(1 - s) * 220}deg) rotate(${(1 - s) * (i % 2 ? 40 : -40)}deg)`}}>{c}</span>
        );
      })}
    </Center>
  );
};

// 6. Endless scrolling row.
export const Marquee = ({items, y, speed, size, color, outline, bg}: {items: string[]; y: number; speed: number; size: number; color: string; outline?: boolean; bg?: string}) => {
  const f = useCurrentFrame();
  const line = items.join('  •  ') + '  •  ';
  const w = line.split('').reduce((a, c) => a + charW(c), 0) * size;
  const x = -((((f * speed) % w) + w) % w);
  return (
    <div style={{position: 'absolute', top: y, left: -200, width: 1480, height: size * 1.2, overflow: 'hidden', background: bg}}>
      <div style={{position: 'absolute', left: x, whiteSpace: 'pre', ...type(size, outline ? 'transparent' : color), WebkitTextStroke: outline ? `3px ${color}` : undefined}}>{line.repeat(4)}</div>
    </div>
  );
};

// 7. Slot machine digits.
export const Slot = ({value, y, at, size, color, hold = 30}: {value: string; y: number; at: number; size: number; color: string; hold?: number}) => {
  const f = useCurrentFrame();
  const h = size * 1.1;
  return (
    <Center y={y}>
      {value.split('').map((c, i) => {
        const spins = 20 + i * 10;
        const p = interpolate(f, [at, at + hold + i * 7], [0, 1], {...clamp, easing: Easing.bezier(0.2, 0.7, 0.2, 1.08)});
        const pos = p * (spins + Number(c));
        return (
          <span key={i} style={{display: 'inline-block', height: h, width: size * 0.56, overflow: 'hidden', position: 'relative'}}>
            {[-1, 0, 1].map((o) => {
              const n = Math.floor(pos) + o;
              return (
                <span key={o} style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', top: (n - pos) * h, ...type(size, color), lineHeight: `${h}px`}}>{((n % 10) + 10) % 10}</span>
              );
            })}
          </span>
        );
      })}
    </Center>
  );
};

// 8. Scene wrapper: each scene enters with its own transition and keeps drifting.
export type Enter = 'cut' | 'circle' | 'bars' | 'up' | 'left' | 'split' | 'zoom' | 'diag';
export const Scene = ({from, to, bg, enter, children}: {from: number; to: number; bg: string; enter: Enter; children: React.ReactNode}) => {
  const f = useCurrentFrame();
  const lead = enter === 'cut' ? 0 : 8;
  if (f < from - lead || f >= to + 8) return null;
  const p = whip(f, from - lead, 14);
  const style: React.CSSProperties = {background: bg};
  if (enter === 'circle') style.clipPath = `circle(${p * 1500}px at 540px 960px)`;
  if (enter === 'up') style.transform = `translateY(${(1 - p) * 1920}px)`;
  if (enter === 'left') style.transform = `translateX(${(1 - p) * 1080}px) skewX(${(1 - p) * -8}deg)`;
  if (enter === 'split') style.clipPath = `inset(${(1 - p) * 50}% 0 ${(1 - p) * 50}% 0)`;
  if (enter === 'diag') style.clipPath = `polygon(0 0, ${p * 230}% 0, ${p * 230 - 100}% 100%, 0 100%)`;
  if (enter === 'zoom') {
    style.transform = `scale(${0.2 + 0.8 * p}) rotate(${(1 - p) * -12}deg)`;
    style.opacity = Math.min(1, p * 2);
  }
  if (enter === 'bars') {
    const pts: string[] = [];
    for (let i = 0; i < 6; i++) {
      const w = Math.max(0, Math.min(1, p * 1.6 - i * 0.12)) * 100;
      const a = (i / 6) * 100;
      const b = ((i + 1) / 6) * 100 + 0.1;
      pts.push(`0% ${a}%`, `${w}% ${a}%`, `${w}% ${b}%`, `0% ${b}%`);
    }
    style.clipPath = `polygon(${pts.join(',')})`;
  }
  return (
    <AbsoluteFill style={style}>
      <AbsoluteFill style={{transform: `scale(${1 + 0.05 * lin(f, from, to - from)})`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
