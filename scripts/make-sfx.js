// Generates the calm, tactile iOS-grade UI & motion sound pack into public/sfx/*.wav (stereo, 44.1kHz).
// Design principles:
//   - Zero harsh sawtooth/square waves, zero brassy "AI trumpet" synths, zero piercing >2.2kHz screeches.
//   - Warm, band-limited organic transients: soft water-drop bubble pops, muted Magic Keyboard keystrokes,
//     Apple Watch crown ticks, velvety low-passed air whooshes, felt-mallet sub thuds, and warm Rhodes chimes.
//   - Controlled headroom (peak 0.36..0.52) so SFX sit tastefully inside the music mix, never screaming.
// Pure Node, zero dependencies, deterministic. Real recordings in public/sfx-custom/*.wav override generated files.
const fs = require('fs');
const path = require('path');

try {
  const SR = 44100;
  const root = path.join(__dirname, '..');
  const outDir = path.join(root, 'public', 'sfx');
  fs.mkdirSync(outDir, {recursive: true});

  let seed = 4207;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const noise = () => rnd() * 2 - 1;
  const N = (s) => Math.max(1, Math.floor(s * SR));
  const TAU = Math.PI * 2;
  const exp = Math.exp;

  const svf = () => {
    let lp = 0;
    let bp = 0;
    return (x, fc, damp) => {
      const f = 2 * Math.sin((Math.PI * Math.min(fc, SR * 0.4)) / SR);
      const hp = x - lp - damp * bp;
      bp += f * hp;
      lp += f * bp;
      return {lp, bp, hp};
    };
  };

  const onePole = (fc) => {
    let y = 0;
    const a = 1 - exp((-TAU * fc) / SR);
    return (x) => (y += a * (x - y));
  };

  const twoPoleLP = (fc) => {
    const a = onePole(fc);
    const b = onePole(fc);
    return (x) => b(a(x));
  };

  const mk = (sec) => new Float32Array(N(sec));

  // Soft Schroeder room reverb (warmly damped at 0.55 so tails never ring harshly)
  const comb = (x, delay, fb, damp) => {
    const buf = new Float32Array(delay);
    const y = new Float32Array(x.length);
    let idx = 0;
    let lp = 0;
    for (let i = 0; i < x.length; i++) {
      const d = buf[idx];
      lp = d * (1 - damp) + lp * damp;
      buf[idx] = x[i] + lp * fb;
      idx = (idx + 1) % delay;
      y[i] = d;
    }
    return y;
  };
  const allpass = (x, delay, g) => {
    const buf = new Float32Array(delay);
    const y = new Float32Array(x.length);
    let idx = 0;
    for (let i = 0; i < x.length; i++) {
      const wd = buf[idx];
      const w = x[i] + g * wd;
      buf[idx] = w;
      idx = (idx + 1) % delay;
      y[i] = -g * w + wd;
    }
    return y;
  };
  const reverbCh = (x, t60, delaysMs) => {
    const acc = new Float32Array(x.length);
    for (const ms of delaysMs) {
      const dl = Math.max(8, Math.floor((ms / 1000) * SR));
      const fb = Math.pow(10, (-3 * (dl / SR)) / t60);
      const c = comb(x, dl, Math.min(fb, 0.9), 0.55);
      for (let i = 0; i < acc.length; i++) acc[i] += c[i] * 0.25;
    }
    let y = allpass(acc, Math.floor(0.005 * SR), 0.6);
    y = allpass(y, Math.floor(0.0019 * SR), 0.6);
    return y;
  };

  const writeStereo = (name, L, R, peak) => {
    let m = 0;
    for (let i = 0; i < L.length; i++) m = Math.max(m, Math.abs(L[i]), Math.abs(R[i]));
    const g = m > 0 ? peak / m : 1;
    const n = L.length;
    const fadeIn = Math.min(N(0.003), n >> 2);
    const fadeOut = Math.min(N(0.012), n >> 1);
    const buf = Buffer.alloc(44 + n * 4);
    buf.write('RIFF', 0);
    buf.writeUInt32LE(36 + n * 4, 4);
    buf.write('WAVE', 8);
    buf.write('fmt ', 12);
    buf.writeUInt32LE(16, 16);
    buf.writeUInt16LE(1, 20);
    buf.writeUInt16LE(2, 22);
    buf.writeUInt32LE(SR, 24);
    buf.writeUInt32LE(SR * 4, 28);
    buf.writeUInt16LE(4, 32);
    buf.writeUInt16LE(16, 34);
    buf.write('data', 36);
    buf.writeUInt32LE(n * 4, 40);
    for (let i = 0; i < n; i++) {
      let e = 1;
      if (i < fadeIn) e = i / fadeIn;
      else if (n - 1 - i < fadeOut) e = (n - 1 - i) / fadeOut;
      const l = Math.max(-1, Math.min(1, Math.tanh(L[i] * g * e * 1.05)));
      const r = Math.max(-1, Math.min(1, Math.tanh(R[i] * g * e * 1.05)));
      buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
      buf.writeInt16LE(Math.round(r * 32767), 46 + i * 4);
    }
    fs.writeFileSync(path.join(outDir, name + '.wav'), buf);
  };

  const finish = (name, mono, o = {}) => {
    const tail = o.tail || 0;
    const lpCut = o.maxHz || 2200;
    const smooth = twoPoleLP(lpCut);
    const filtered = new Float32Array(mono.length);
    for (let i = 0; i < mono.length; i++) filtered[i] = smooth(mono[i]);

    const fo = Math.min(N(0.018), filtered.length >> 1);
    for (let i = 0; i < fo; i++) filtered[filtered.length - 1 - i] *= i / fo;

    const n = filtered.length + N(tail);
    const x = new Float32Array(n);
    x.set(filtered);
    const L = new Float32Array(n);
    const R = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = o.pan ? o.pan(Math.min(1, i / filtered.length)) : 0;
      const a = ((p + 1) * Math.PI) / 4;
      L[i] = x[i] * Math.cos(a) * 1.414;
      R[i] = x[i] * Math.sin(a) * 1.414;
    }
    if (o.wet && o.t60) {
      const wl = reverbCh(x, o.t60, [24.3, 31.7, 37.9, 41.3]);
      const wr = reverbCh(x, o.t60, [26.1, 33.4, 39.2, 43.1]);
      for (let i = 0; i < n; i++) {
        L[i] += wl[i] * o.wet * 1.5;
        R[i] += wr[i] * o.wet * 1.5;
      }
    }
    writeStereo(name, L, R, o.peak || 0.44);
  };

  // ---------- Organic iOS Synthesis Primitives ----------

  // 1. Liquid bubble pop (pure rounded sine pitch glide up — iMessage / droplet feel)
  const makeBubblePop = (f0, f1, dur, decay) => {
    const d = mk(dur);
    let ph = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      const k = Math.min(1, t / dur);
      const freq = f0 + (f1 - f0) * (1 - exp(-k * 5.2));
      ph += (TAU * freq) / SR;
      const env = (1 - exp(-t * 360)) * exp(-t * decay);
      d[i] = (Math.sin(ph) + 0.08 * Math.sin(ph * 2)) * env;
    }
    return d;
  };

  // 2. Soft Taptic / woody micro-tap (damped low-mid knock, no harsh high snap)
  const makeTapticTap = (fStart, fEnd, clickHz, dur) => {
    const d = mk(dur);
    const f = svf();
    let ph = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      const freq = fEnd + (fStart - fEnd) * exp(-t * 140);
      ph += (TAU * freq) / SR;
      const body = Math.sin(ph) * exp(-t * 85) * 0.9;
      const wood = f(noise(), clickHz, 0.75).bp * exp(-t * 210) * 0.55;
      d[i] = (body + wood) * (1 - exp(-t * 700));
    }
    return d;
  };

  // 3. Muted Apple Magic Keyboard / gentle typewriter keystroke
  const addKeystroke = (d, start, vol, pitch = 1) => {
    const f = svf();
    const len = N(0.055);
    for (let i = 0; i < len && start + i < d.length; i++) {
      const t = i / SR;
      const click = f(noise(), 1050 * pitch, 0.8).bp * exp(-t * 190) * 0.65;
      const thock = Math.sin(TAU * (155 * pitch) * t) * exp(-t * 105) * 0.7;
      const subt = Math.sin(TAU * (420 * pitch) * t) * exp(-t * 170) * 0.22;
      d[start + i] += (click + thock + subt) * (1 - exp(-t * 900)) * vol;
    }
  };

  // 4. Apple Watch crown / iOS Picker Wheel detent tick
  const makeCrownTick = (pitch = 1) => {
    const d = mk(0.032);
    const f = svf();
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      const ping = Math.sin(TAU * 760 * pitch * t) * exp(-t * 230) * 0.6;
      const body = Math.sin(TAU * 220 * pitch * t) * exp(-t * 160) * 0.55;
      const air = f(noise(), 1200 * pitch, 0.85).bp * exp(-t * 320) * 0.3;
      d[i] = (ping + body + air) * (1 - exp(-t * 1200));
    }
    return d;
  };

  // 5. Silky low-pass air whoosh / swipe (velvet motion, strictly below 1.2kHz)
  const makeVelvetWhoosh = (dur, f0, f1, down = false) => {
    const d = mk(dur);
    const f = svf();
    for (let i = 0; i < d.length; i++) {
      const t = i / d.length;
      const env = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.85)), 2.2);
      const fc = down ? f1 * Math.pow(f0 / f1, t) : f0 * Math.pow(f1 / f0, Math.pow(t, 1.1));
      d[i] = f(noise(), fc, 0.65).bp * env;
    }
    return d;
  };

  // 6. Warm Rhodes / soft wooden marimba tone (low-mid octave only, zero high pierce)
  const addWarmNote = (d, start, freq, amp, decay = 5.5) => {
    for (let i = start; i < d.length; i++) {
      const t = (i - start) / SR;
      const attack = 1 - exp(-t * 140);
      const tone =
        Math.sin(TAU * freq * t) * exp(-t * decay) +
        0.14 * Math.sin(TAU * freq * 2 * t) * exp(-t * (decay * 2.2)) +
        0.04 * Math.sin(TAU * freq * 3 * t) * exp(-t * (decay * 3.5));
      d[i] += tone * attack * amp;
    }
  };

  // 7. Editorial felt-mallet bass thud (Keynote title arrival, warm & round)
  const makeSoftThud = (dur = 0.42, baseHz = 56, dropHz = 95) => {
    const d = mk(dur);
    let ph = 0;
    const lp = onePole(420);
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      ph += (TAU * (baseHz + dropHz * exp(-t * 28))) / SR;
      const sub = Math.sin(ph) * exp(-t * 8.5) * (1 - exp(-t * 320));
      const felt = lp(noise()) * exp(-t * 55) * 0.35;
      d[i] = sub + felt;
    }
    return d;
  };

  // ============ PRIMARY iOS TACTILE UI SOUND KIT ============
  const iosPop = makeBubblePop(275, 590, 0.085, 42);
  finish('ios-pop', iosPop, {peak: 0.46, maxHz: 1600});

  const iosBubble = makeBubblePop(340, 690, 0.075, 46);
  finish('ios-bubble', iosBubble, {peak: 0.44, maxHz: 1700});

  const iosTap = makeTapticTap(230, 110, 960, 0.065);
  finish('ios-tap', iosTap, {peak: 0.44, maxHz: 1500});

  const iosCard = (() => {
    const d = mk(0.14);
    const tap = makeTapticTap(200, 125, 780, 0.07);
    const air = makeVelvetWhoosh(0.12, 240, 620);
    for (let i = 0; i < d.length; i++) {
      d[i] = (i < tap.length ? tap[i] * 0.72 : 0) + (i < air.length ? air[i] * 0.42 : 0);
    }
    return d;
  })();
  finish('ios-card', iosCard, {peak: 0.42, maxHz: 1400, pan: (t) => -0.15 + 0.3 * t});

  const iosType1 = mk(0.065);
  addKeystroke(iosType1, 0, 1, 1.0);
  finish('ios-type', iosType1, {peak: 0.4, maxHz: 1650});

  const iosType2 = mk(0.065);
  addKeystroke(iosType2, 0, 1, 0.92);
  finish('ios-type-2', iosType2, {peak: 0.38, maxHz: 1600});

  const iosType3 = mk(0.065);
  addKeystroke(iosType3, 0, 1, 1.08);
  finish('ios-type-3', iosType3, {peak: 0.38, maxHz: 1700});

  const iosTick = makeCrownTick(1.0);
  finish('ios-tick', iosTick, {peak: 0.36, maxHz: 1500});

  const iosToggle = (() => {
    const d = mk(0.14);
    const a = makeTapticTap(210, 130, 820, 0.05);
    const b = makeBubblePop(310, 520, 0.065, 50);
    for (let i = 0; i < a.length; i++) d[i] += a[i] * 0.65;
    const off = N(0.052);
    for (let i = 0; i < b.length && off + i < d.length; i++) d[off + i] += b[i] * 0.85;
    return d;
  })();
  finish('ios-toggle', iosToggle, {peak: 0.42, maxHz: 1500});

  const iosSwipe = makeVelvetWhoosh(0.22, 260, 760, false);
  finish('ios-swipe', iosSwipe, {peak: 0.38, maxHz: 1300, pan: (t) => -0.45 + 0.9 * t});

  const iosWhoosh = makeVelvetWhoosh(0.46, 170, 620, false);
  finish('ios-whoosh', iosWhoosh, {peak: 0.42, maxHz: 1200, pan: (t) => -0.5 + 1.0 * t, wet: 0.08, t60: 0.35, tail: 0.12});

  const iosWhooshDown = makeVelvetWhoosh(0.42, 160, 580, true);
  finish('ios-whoosh-down', iosWhooshDown, {peak: 0.4, maxHz: 1150, pan: (t) => 0.45 - 0.9 * t, wet: 0.08, t60: 0.35, tail: 0.12});

  const iosThud = makeSoftThud(0.42, 56, 95);
  finish('ios-thud', iosThud, {peak: 0.5, maxHz: 900, wet: 0.08, t60: 0.4, tail: 0.15});

  // Soft two-note Apple-Pay / Face-ID style warm confirmation (G4 -> C5, low-passed!)
  const iosChime = mk(0.68);
  addWarmNote(iosChime, 0, 392.0, 0.72, 6.2);
  addWarmNote(iosChime, N(0.115), 523.25, 0.92, 4.8);
  finish('ios-chime', iosChime, {peak: 0.44, maxHz: 1250, wet: 0.16, t60: 0.65, tail: 0.28});

  // Gentle 3-note warm brand/CTA bloom (C4 -> E4 -> G4, super mellow Rhodes)
  const iosResolve = mk(0.95);
  addWarmNote(iosResolve, 0, 261.63, 0.58, 4.2);
  addWarmNote(iosResolve, N(0.09), 329.63, 0.68, 4.0);
  addWarmNote(iosResolve, N(0.19), 392.0, 0.85, 3.4);
  finish('ios-resolve', iosResolve, {peak: 0.44, maxHz: 1150, wet: 0.2, t60: 0.8, tail: 0.35});

  // Whisper-soft warm swell for logo / CTA entrance
  const iosSwell = (() => {
    const d = mk(0.9);
    for (let i = 0; i < d.length; i++) {
      const t = i / d.length;
      const env = Math.pow(Math.sin(Math.PI * t), 2.1);
      const sec = i / SR;
      d[i] = (Math.sin(TAU * 261.63 * sec) * 0.6 + Math.sin(TAU * 392.0 * sec) * 0.4) * env;
    }
    return d;
  })();
  finish('ios-swell', iosSwell, {peak: 0.34, maxHz: 1000, wet: 0.18, t60: 0.7, tail: 0.25});

  // ============ LEGACY NAMES (ALL REMAPPED TO WARM NON-HARSH iOS PALETTE) ============
  // Ensures zero screeching/trumpet sounds remain anywhere in public/sfx/ even for legacy compositions.
  const copySfx = (target, source) => {
    fs.copyFileSync(path.join(outDir, source + '.wav'), path.join(outDir, target + '.wav'));
  };

  // Soft burst of 6 muted keyboard strokes for `keyboard`
  const softKb = mk(0.55);
  let kt = 0;
  for (let k = 0; k < 6; k++) {
    addKeystroke(softKb, N(kt), 0.7 + rnd() * 0.3, 0.92 + rnd() * 0.18);
    kt += 0.055 + rnd() * 0.03;
  }
  finish('keyboard', softKb, {peak: 0.38, maxHz: 1650});

  const softMap = {
    'pop': 'ios-pop',
    'bubble': 'ios-bubble',
    'tap': 'ios-tap',
    'click': 'ios-tap',
    'mouse-click': 'ios-tap',
    'tick': 'ios-tick',
    'clock-tick': 'ios-tick',
    'toggle': 'ios-toggle',
    'key': 'ios-type',
    'paper': 'ios-swipe',
    'swipe': 'ios-swipe',
    'whoosh': 'ios-whoosh',
    'whoosh-short': 'ios-swipe',
    'whoosh-fast': 'ios-swipe',
    'whoosh-down': 'ios-whoosh-down',
    'swoosh-air': 'ios-whoosh',
    'reverse': 'ios-swell',
    'riser': 'ios-swell',
    'downlifter': 'ios-whoosh-down',
    'hit': 'ios-thud',
    'boom': 'ios-thud',
    'impact-cinematic': 'ios-thud',
    'sub-drop': 'ios-thud',
    'stinger': 'ios-resolve',
    'drum-kick': 'ios-thud',
    'drum-snare': 'ios-tap',
    'drum-clap': 'ios-tap',
    'drum-roll': 'ios-swipe',
    'hihat': 'ios-tick',
    'hihat-open': 'ios-swipe',
    'notification': 'ios-chime',
    'message-send': 'ios-pop',
    'success': 'ios-chime',
    'chime': 'ios-resolve',
    'ding': 'ios-chime',
    'coin': 'ios-bubble',
    'cash-register': 'ios-chime',
    'sparkle': 'ios-swell',
    'magic': 'ios-resolve',
    'power-up': 'ios-swell',
    'power-down': 'ios-whoosh-down',
    'error': 'ios-tap',
    'glitch': 'ios-card',
    'camera-shutter': 'ios-toggle',
    'laser': 'ios-swipe',
    'scan': 'ios-swipe',
    'beep': 'ios-tick',
    'countdown-beep': 'ios-tick',
    'heartbeat': 'ios-thud',
    'applause': 'ios-swell',
    'glass-break': 'ios-card',
  };

  for (const [legacy, modern] of Object.entries(softMap)) {
    copySfx(legacy, modern);
  }

  // ---- real recordings override ----
  const custom = path.join(root, 'public', 'sfx-custom');
  let overrides = 0;
  if (fs.existsSync(custom)) {
    for (const f of fs.readdirSync(custom)) {
      if (f.toLowerCase().endsWith('.wav')) {
        fs.copyFileSync(path.join(custom, f), path.join(outDir, f));
        overrides++;
      }
    }
  }
  console.log(
    '[sfx] generated ' +
      fs.readdirSync(outDir).length +
      ' calm iOS tactile sounds in public/sfx' +
      (overrides ? ' (' + overrides + ' custom overrides)' : '')
  );
} catch (e) {
  console.warn('[sfx] skipped:', e && e.stack ? e.stack : e);
}
