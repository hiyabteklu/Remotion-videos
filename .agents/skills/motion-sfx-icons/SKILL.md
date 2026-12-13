---
name: motion-sfx-icons
description: Use for EVERY Remotion video in this repo. Rules for adding sound effects (the generated SFX pack) and icons (lucide) so videos feel fast, punchy and alive. Read before writing or editing any composition.
---

# Motion SFX and icons

A video with motion but no sound feels like a slideshow. Every visible motion gets a sound, and icons carry meaning so screens are never just text on a color.

## Sound pack

Files are generated into `public/sfx/*.wav` by `scripts/make-sfx.js` on `npm install`. If they are missing, run `node scripts/make-sfx.js`. Play one with the helper:

```tsx
import {Sfx} from './Sfx';
<Sfx name='hit' at={16} volume={0.9} />   // `at` = absolute frame of the composition
```

| Name | Use it for |
| --- | --- |
| `hit` | text slamming in, logo landing, any hard impact (pair with camera shake) |
| `boom` | the biggest moment only: hook payoff, big section change (max 1 to 2 per video) |
| `whoosh` | wipes, circle reveals, things flying across the screen (about 0.7s) |
| `whoosh-short` | quick swaps: screenshot change, small slides, exits |
| `pop` | icons, chips, pills, stickers appearing (stagger them, volume 0.5) |
| `click` | small text lines appearing, UI taps, secondary words |
| `tick` | counters counting up: one per 4 to 6 frames |
| `ding` | a number or price landing, a check mark, a success |
| `chime` | final call to action or end of the video |
| `riser` | 2s build before a big reveal, ends ON the reveal frame |
| `reverse` | 0.8s swell right before an impact or wipe, ends on the impact frame |
| `glitch` | cuts, errors, tech or hacker moments |
| `sparkle` | shine on a payoff, with `ding` or `chime` |

### Rules
1. Every slam, wipe, pop, count and cut has a sound on the same frame as the motion starts (or the impact frame).
2. Build then hit: `reverse` or `riser` first, then `hit` or `boom` exactly where it ends.
3. Never stack more than 3 sounds on the same frame. Never put `boom` on every cut.
4. Mix: music volume 0.25 to 0.35, SFX 0.5 to 1.0. Impacts loud (0.9 to 1), pops and clicks quiet (0.5 to 0.6).
5. Add a camera shake (translate the whole scene for 8 to 10 frames) on every `hit` and `boom`.
6. If a sound does not match a visible motion, delete it.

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
