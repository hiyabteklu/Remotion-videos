---
name: motion-sfx-icons
description: Use for EVERY Remotion video in this repo. Rules for adding sound effects (the generated 52-sound pack) and icons (lucide) so videos feel fast, punchy and alive. Read before writing or editing any composition.
---

# Motion SFX and icons

A video with motion but no sound feels like a slideshow. Every visible motion gets a sound, and icons carry meaning so screens are never just text on a color.

## Sound pack (52 sounds)

Files are generated into `public/sfx/*.wav` (stereo, with room reverb) by `scripts/make-sfx.js` on `npm install`. If they are missing, run `node scripts/make-sfx.js`. Play one with the helper:

```tsx
import {Sfx} from './Sfx';
<Sfx name='hit' at={16} volume={0.9} />   // `at` = absolute frame of the composition
```

To use a real recording, put `<name>.wav` in `public/sfx-custom/`. It replaces the generated sound with the same name.

### Pick by what is moving

| Motion on screen | Sound |
| --- | --- |
| Text or shape slams in, logo lands | `hit` (add camera shake). Biggest moment only: `boom` or `impact-cinematic` (max 1 to 2 per video) |
| Wipe, circle reveal, fast pan | `whoosh` (left to right), `whoosh-down` (right to left), `whoosh-short` for small swaps, `whoosh-fast` or `swipe` for quick UI swipes |
| Soft ambient move, long drift | `swoosh-air` |
| Icon, chip or sticker appears | `pop` (stagger, volume 0.5). Bubbly or playful: `bubble` |
| Small text line, caption, UI tap | `click`, `tap`, `toggle`, `mouse-click` |
| Typing | `key` for one letter, `keyboard` for a burst |
| Number counting up | `tick` every 4 to 6 frames, or `clock-tick` for a timer |
| Number or price lands, success | `ding`, then `success` or `coin`. Money: `cash-register` |
| Final call to action, end of video | `chime`, with `sparkle` or `magic` |
| Notification, message, new item | `notification`, `message-send` |
| Error, warning, wrong answer | `error` |
| Photo, screenshot, capture moment | `camera-shutter` |
| Page, document, paper moves | `paper` |
| Tension before a reveal | `riser` (2s, ends ON the reveal frame) or `reverse` (0.8s, ends on the impact frame) |
| Release after a reveal | `downlifter` |
| Tech, scanning, sci-fi | `scan`, `laser`, `power-up`, `power-down`, `beep` |
| Glitch cut, digital error | `glitch` |
| Countdown | `countdown-beep` each second, `drum-roll` into the reveal |
| Heartbeat, suspense | `heartbeat` |
| Crowd reaction, win | `applause` |
| Something breaks | `glass-break` |
| Beat building | `drum-kick`, `drum-snare`, `drum-clap`, `hihat`, `hihat-open` on a steady grid |
| Dramatic chord or title sting | `stinger`, `sub-drop` for a low drop |

### Rules
1. Every slam, wipe, pop, count and cut has a sound on the same frame as the motion starts (or the impact frame).
2. Build then hit: `reverse` or `riser` first, then `hit` or `boom` exactly where it ends.
3. Never stack more than 3 sounds on the same frame. Never put `boom` on every cut.
4. Mix: music volume 0.25 to 0.35, SFX 0.5 to 1.0. Impacts loud (0.9 to 1), pops, clicks and keys quiet (0.5 to 0.6).
5. Add a camera shake (translate the whole scene for 8 to 10 frames) on every `hit`, `boom` and `impact-cinematic`.
6. Match the sound to the object: money gets `coin` or `cash-register`, typing gets `key`, photos get `camera-shutter`. Do not use a generic whoosh for everything.
7. Reverb tails are long on big impacts (up to 3s). Leave room before the next big sound.
8. If a sound does not match a visible motion, delete it.

## Icons

Icons come from `lucide-react` through `src/Icons.tsx`:

```tsx
import {IconChip} from './Icons';
<IconChip name='Globe' x={540} y={900} at={30} size={190} bg='#FFD54A' fg='#0B1220' />
```

`IconChip` pops in with overshoot, floats, and can exit with `exitAt`. Pair every chip with a `pop` sound on frame `at`.

Names that work well: web and app dev (Globe, Smartphone, Monitor, Laptop, Code, Braces, Terminal, Database, Server, Cloud, Cpu, GitBranch, Bug, Layers, Palette, Rocket, Shield, Lock, Wifi), learning (BookOpen, GraduationCap, Brain, Atom, FlaskConical, Calculator, Languages, Lightbulb, Trophy, Target, Clock), general (Zap, Sparkles, Star, Check, Play, Heart, Flame, Search, Users, Mail, Camera, Music).

### Rules
1. Choose icons that match the words on screen (Globe for web, Smartphone for app, Brain for learning).
2. Pop icons in a fast stagger (4 to 6 frames apart), then clear them before the next beat.
3. Flat solid chips with a hard shadow. No glow. Use the same 2 to 3 colors as the rest of the video.

## Pacing

Something must change every 10 to 20 frames at 30fps: a word, an icon, a zoom punch, a cut. A screen that holds still for more than 1 second is a slideshow. Scroll or zoom screenshots instead of holding them, and punch-zoom plus flash on every screenshot swap.
