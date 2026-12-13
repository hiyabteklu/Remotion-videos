import React from 'react';
import * as Lucide from 'lucide-react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

// Any lucide icon name works. Handy ones for videos:
//  web / app dev: Globe, Smartphone, Monitor, Laptop, Code, Braces, Terminal, Database, Server,
//    Cloud, Cpu, GitBranch, Bug, Layers, Palette, Rocket, Shield, Lock, Wifi
//  learning: BookOpen, GraduationCap, Brain, Atom, FlaskConical, Calculator, Languages,
//    Lightbulb, Trophy, Target, Clock
//  general: Zap, Sparkles, Star, Check, Play, Heart, Flame, Search, Users, Mail, Camera, Music
export const getIcon = (name: string): React.ComponentType<any> =>
  ((Lucide as any)[name] || (Lucide as any).Sparkles) as React.ComponentType<any>;

// A solid, flat "sticker" chip with an icon that pops in with overshoot and floats.
export const IconChip = ({
  name,
  x,
  y,
  at,
  exitAt,
  size = 190,
  bg = '#FFD54A',
  fg = '#0B1220',
  rot = -10,
}: {
  name: string;
  x: number;
  y: number;
  at: number;
  exitAt?: number;
  size?: number;
  bg?: string;
  fg?: string;
  rot?: number;
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - at, fps, config: {damping: 9, stiffness: 170, mass: 0.7}});
  const ex = exitAt === undefined ? 0 : interpolate(f, [exitAt, exitAt + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const scale = Math.max(0, s) * (1 - ex);
  const Icon = getIcon(name);
  const float = Math.sin((f + at * 3) / 12) * 8;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2 + float,
        width: size,
        height: size,
        borderRadius: size * 0.28,
        background: bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: `0 ${size * 0.07}px 0 rgba(0,0,0,0.22)`,
        transform: `scale(${scale}) rotate(${(1 - Math.min(1, s)) * rot * 3 + rot * 0.3}deg)`,
      }}
    >
      <Icon size={size * 0.54} color={fg} strokeWidth={2.4} />
    </div>
  );
};
