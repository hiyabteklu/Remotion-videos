// Generates the motion-design sound pack into public/sfx/*.wav (stereo, 44.1kHz).
// Pure Node, no dependencies, deterministic. Runs on `npm install` (postinstall)
// or by hand: node scripts/make-sfx.js
// Real recordings win: any .wav you put in public/sfx-custom/ is copied over the
// generated file with the same name. Never fails the install.
const fs = require('fs');
const path = require('path');

try {
  const SR = 44100;
  const root = path.join(__dirname, '..');
  const outDir = path.join(root, 'public', 'sfx');
  fs.mkdirSync(outDir, {recursive: true});

  let seed = 1337;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const noise = () => rnd() * 2 - 1;
  const N = (s) => Math.floor(s * SR);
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
  const mk = (sec) => new Float32Array(N(sec));

  // ---------- reverb (Schroeder: 4 combs + 2 allpass per channel) ----------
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
      const c = comb(x, dl, Math.min(fb, 0.97), 0.28);
      for (let i = 0; i < acc.length; i++) acc[i] += c[i] * 0.25;
    }
    let y = allpass(acc, Math.floor(0.005 * SR), 0.7);
    y = allpass(y, Math.floor(0.0017 * SR), 0.7);
    return y;
  };

  // ---------- output ----------
  const writeStereo = (name, L, R, peak) => {
    let m = 0;
    for (let i = 0; i < L.length; i++) m = Math.max(m, Math.abs(L[i]), Math.abs(R[i]));
    const g = m > 0 ? peak / m : 1;
    const n = L.length;
    const fade = Math.min(N(0.006), n >> 1);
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
      if (i < fade) e = i / fade;
      else if (n - 1 - i < fade) e = (n - 1 - i) / fade;
      const l = Math.max(-1, Math.min(1, L[i] * g * e));
      const r = Math.max(-1, Math.min(1, R[i] * g * e));
      buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
      buf.writeInt16LE(Math.round(r * 32767), 46 + i * 4);
    }
    fs.writeFileSync(path.join(outDir, name + '.wav'), buf);
  };

  // finish(name, mono, {t60, wet, tail, pan(t01)->-1..1, peak})
  const finish = (name, mono, o = {}) => {
    const tail = o.tail || 0;
    // fade the end of the dry signal so a ringing sound is never cut with a click
    const fo = Math.min(N(0.02), mono.length >> 1);
    for (let i = 0; i < fo; i++) mono[mono.length - 1 - i] *= i / fo;
    const n = mono.length + N(tail);
    const x = new Float32Array(n);
    x.set(mono);
    const L = new Float32Array(n);
    const R = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = o.pan ? o.pan(Math.min(1, i / mono.length)) : 0;
      const a = ((p + 1) * Math.PI) / 4;
      L[i] = x[i] * Math.cos(a) * 1.414;
      R[i] = x[i] * Math.sin(a) * 1.414;
    }
    if (o.wet && o.t60) {
      const wl = reverbCh(x, o.t60, [29.7, 37.1, 41.1, 43.7]);
      const wr = reverbCh(x, o.t60, [31.3, 38.9, 42.7, 46.1]);
      for (let i = 0; i < n; i++) {
        L[i] += wl[i] * o.wet * 2;
        R[i] += wr[i] * o.wet * 2;
      }
    }
    writeStereo(name, L, R, o.peak || 0.85);
  };

  // ---------- building blocks ----------
  const bellInto = (d, start, base, amp, parts) => {
    for (let i = start; i < d.length; i++) {
      const t = (i - start) / SR;
      let v = 0;
      for (const [m, a, dec] of parts) v += Math.sin(TAU * base * m * t) * a * exp(-t * dec);
      d[i] += v * amp;
    }
  };
  const BELL = [[1, 1, 3.2], [2.76, 0.5, 4.5], [5.4, 0.25, 7], [8.93, 0.12, 10]];
  const clickInto = (d, start, amp, fc) => {
    const f = svf();
    for (let i = 0; i < N(0.05) && start + i < d.length; i++) {
      const t = i / SR;
      d[start + i] += (f(noise(), fc, 0.5).hp * exp(-t * 140) * 0.8 + Math.sin(TAU * (fc * 0.55) * t) * exp(-t * 100) * 0.5) * amp;
    }
  };
  const keyInto = (d, start, vol, pitch) => {
    const f = svf();
    for (let i = 0; i < N(0.09) && start + i < d.length; i++) {
      const t = i / SR;
      d[start + i] += (f(noise(), 2200 * pitch, 0.6).bp * exp(-t * 110) * 0.9 + Math.sin(TAU * 150 * pitch * t) * exp(-t * 65) * 0.8 + (i < N(0.0015) ? noise() * 0.6 : 0)) * vol;
    }
  };
  const snareInto = (d, start, amp) => {
    const f = svf();
    const g = svf();
    for (let i = 0; i < N(0.3) && start + i < d.length; i++) {
      const t = i / SR;
      d[start + i] += (f(noise(), 1900, 0.5).bp * exp(-t * 20) * 1.0 + Math.sin(TAU * 185 * t) * exp(-t * 30) * 0.6 + g(noise(), 6000, 0.5).hp * exp(-t * 60) * 0.4) * amp;
    }
  };
  const sawish = (ph) => {
    let v = 0;
    for (let k = 1; k <= 6; k++) v += Math.sin(k * ph) / k;
    return v * 0.6;
  };

  // ============ WHOOSHES (stereo movement) ============
  const whoosh = (dur, f0, f1, skew, down) => {
    const d = mk(dur);
    const f = svf();
    for (let i = 0; i < d.length; i++) {
      const t = i / d.length;
      const env = Math.pow(Math.sin(Math.PI * Math.pow(t, skew)), 2);
      const k = Math.pow(t, 1.4);
      const fc = down ? f1 * Math.pow(f0 / f1, k) : f0 * Math.pow(f1 / f0, k);
      d[i] = f(noise(), fc, 0.35).bp * env * 1.6;
    }
    return d;
  };
  finish('whoosh', whoosh(0.7, 250, 6000, 0.8), {pan: (t) => -0.85 + 1.7 * t, wet: 0.12, t60: 0.5, tail: 0.2});
  finish('whoosh-short', whoosh(0.28, 500, 7000, 0.9), {pan: (t) => 0.8 - 1.6 * t, wet: 0.08, t60: 0.4, tail: 0.1});
  finish('whoosh-down', whoosh(0.6, 400, 5000, 0.8, true), {pan: (t) => 0.7 - 1.4 * t, wet: 0.12, t60: 0.5, tail: 0.2});
  finish('whoosh-fast', whoosh(0.17, 900, 9000, 0.95), {pan: (t) => -0.7 + 1.4 * t, peak: 0.8});
  {
    const d = mk(0.24);
    const f = svf();
    for (let i = 0; i < d.length; i++) {
      const t = i / d.length;
      d[i] = f(noise(), 1500 * Math.pow(7, t), 0.7).bp * Math.pow(Math.sin(Math.PI * t), 1.5) * 1.5;
    }
    finish('swipe', d, {pan: (t) => -0.6 + 1.2 * t, peak: 0.75});
  }
  {
    const d = mk(1.1);
    const f = svf();
    for (let i = 0; i < d.length; i++) {
      const t = i / d.length;
      d[i] = f(noise(), 2500 + 3000 * Math.sin(Math.PI * t), 0.9).hp * Math.pow(Math.sin(Math.PI * t), 2) * 0.9;
    }
    finish('swoosh-air', d, {pan: (t) => Math.sin(t * Math.PI) * 0.5, wet: 0.2, t60: 0.9, tail: 0.3, peak: 0.7});
  }

  // ============ IMPACTS ============
  {
    const d = mk(0.9);
    let ph = 0;
    const lp = onePole(2500);
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      ph += (TAU * (46 + 130 * exp(-t * 22))) / SR;
      d[i] = Math.sin(ph) * exp(-t * 7) + lp(noise()) * exp(-t * 38) * 0.9 + lp(noise()) * exp(-t * 6) * 0.06;
    }
    finish('hit', d, {wet: 0.22, t60: 0.7, tail: 0.5});
  }
  {
    const d = mk(1.8);
    let ph = 0;
    const lp = onePole(380);
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      ph += (TAU * (34 + 70 * exp(-t * 4))) / SR;
      d[i] = Math.sin(ph) * exp(-t * 2.1) + lp(noise()) * exp(-t * 5) * 0.5;
    }
    finish('boom', d, {wet: 0.3, t60: 1.4, tail: 1.0});
  }
  {
    const d = mk(1.2);
    let ph = 0;
    const lp = onePole(4000);
    const hp = svf();
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      ph += (TAU * (38 + 100 * exp(-t * 9))) / SR;
      let v = Math.sin(ph) * exp(-t * 2.2) + lp(noise()) * exp(-t * 30);
      for (const fq of [90, 134, 217, 311]) v += Math.sin(TAU * fq * t) * exp(-t * 5) * 0.2;
      v += hp(noise(), 6000, 0.6).hp * exp(-t * 14) * 0.3;
      d[i] = v;
    }
    finish('impact-cinematic', d, {wet: 0.55, t60: 2.6, tail: 1.8, peak: 0.95});
  }
  {
    const d = mk(1.6);
    let ph = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      ph += (TAU * (140 * exp(-t * 2.6) + 28)) / SR;
      d[i] = Math.tanh(1.6 * Math.sin(ph) * exp(-t * 1.6) * (1 - exp(-t * 200)));
    }
    finish('sub-drop', d, {peak: 0.95});
  }
  {
    const d = mk(1.4);
    const lp = onePole(1800);
    const lp2 = onePole(2500);
    const notes = [110, 165, 220, 277];
    const ph = [0, 0, 0, 0];
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      let v = 0;
      notes.forEach((fq, k) => {
        ph[k] += (TAU * fq * (1 + (k - 1.5) * 0.002)) / SR;
        v += sawish(ph[k]);
      });
      d[i] = lp(v) * exp(-t * 2.5) * 0.5 + lp2(noise()) * exp(-t * 35) * 0.6;
    }
    finish('stinger', d, {wet: 0.35, t60: 1.6, tail: 1.0});
  }

  // ============ UI ============
  {
    const d = mk(0.2);
    let ph = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      ph += (TAU * (240 + 700 * exp(-t * 40))) / SR;
      d[i] = Math.sin(ph) * exp(-t * 26) + noise() * exp(-t * 200) * 0.25;
    }
    finish('pop', d);
  }
  {
    const d = mk(0.08);
    clickInto(d, 0, 1, 3500);
    finish('click', d, {peak: 0.75});
    const k = mk(0.06);
    for (let i = 0; i < k.length; i++) {
      const t = i / SR;
      k[i] = Math.sin(TAU * 3000 * t) * exp(-t * 110);
    }
    finish('tick', k, {peak: 0.6});
    const tp = mk(0.09);
    const lpp = onePole(1500);
    for (let i = 0; i < tp.length; i++) {
      const t = i / SR;
      tp[i] = lpp(noise()) * exp(-t * 80) * 0.8 + Math.sin(TAU * 300 * t) * exp(-t * 60);
    }
    finish('tap', tp, {peak: 0.6});
    const tg = mk(0.16);
    clickInto(tg, 0, 0.8, 2600);
    clickInto(tg, N(0.07), 1, 4200);
    finish('toggle', tg, {peak: 0.7});
  }
  {
    const d = mk(0.7);
    const P = [[1, 1, 6], [2, 0.3, 9], [3.01, 0.1, 12]];
    bellInto(d, 0, 1568, 0.8, P);
    bellInto(d, N(0.13), 2093, 1, P);
    finish('notification', d, {wet: 0.2, t60: 0.8, tail: 0.5, peak: 0.75});
  }
  {
    const d = mk(0.28);
    let ph = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      ph += (TAU * (450 + 1100 * Math.pow(t / 0.28, 1.5))) / SR;
      d[i] = Math.sin(ph) * exp(-t * 11) * (1 - exp(-t * 400));
    }
    finish('message-send', d, {pan: (t) => -0.3 + 0.6 * t, peak: 0.7});
  }
  {
    const d = mk(0.34);
    const lp = onePole(900);
    for (const st of [0, 0.17]) {
      for (let i = 0; i < N(0.11); i++) {
        const t = i / SR;
        d[N(st) + i] += lp(Math.sign(Math.sin(TAU * 165 * t))) * exp(-t * 10) * 0.8;
      }
    }
    finish('error', d, {peak: 0.7});
  }
  {
    const d = mk(0.6);
    [523, 659, 784, 1047].forEach((fq, k) => {
      const s = N(k * 0.07);
      for (let i = s; i < d.length; i++) {
        const t = (i - s) / SR;
        d[i] += (Math.sin(TAU * fq * t) + 0.3 * Math.sin(TAU * fq * 2 * t)) * exp(-t * 7) * 0.7;
      }
    });
    finish('success', d, {wet: 0.25, t60: 0.9, tail: 0.5, peak: 0.75});
  }
  {
    const up = (name, f0, f1, dur) => {
      const d = mk(dur);
      const lp = onePole(3500);
      let ph = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / d.length;
        ph += (TAU * f0 * Math.pow(f1 / f0, t)) / SR;
        d[i] = lp(sawish(ph)) * (name === 'power-up' ? Math.pow(t, 0.5) : Math.pow(1 - t, 0.7)) * (1 - exp(-i / SR * 300));
      }
      finish(name, d, {wet: 0.2, t60: 0.8, tail: 0.4, peak: 0.8});
    };
    up('power-up', 150, 1800, 0.7);
    up('power-down', 1800, 100, 0.9);
  }

  // ============ KEYS / MECHANICAL ============
  {
    const d = mk(0.12);
    keyInto(d, 0, 1, 1);
    finish('key', d, {peak: 0.6});
    const kb = mk(1.0);
    let t0 = 0;
    for (let k = 0; k < 12; k++) {
      keyInto(kb, N(t0), 0.6 + rnd() * 0.4, 0.9 + rnd() * 0.35);
      t0 += 0.04 + rnd() * 0.05;
    }
    finish('keyboard', kb, {peak: 0.6});
    const mc = mk(0.2);
    clickInto(mc, 0, 1, 2400);
    clickInto(mc, N(0.075), 0.55, 3000);
    finish('mouse-click', mc, {peak: 0.7});
  }
  {
    const d = mk(0.3);
    const shutter = (st, amp) => {
      const f = svf();
      for (let i = 0; i < N(0.06); i++) {
        const t = i / SR;
        d[N(st) + i] += (f(noise(), 3000, 0.4).bp * exp(-t * 85) * 0.9 + Math.sin(TAU * 220 * t) * exp(-t * 55) * 0.7) * amp;
      }
    };
    shutter(0, 1);
    shutter(0.085, 0.75);
    finish('camera-shutter', d, {wet: 0.1, t60: 0.4, tail: 0.15, peak: 0.75});
  }
  {
    const d = mk(0.6);
    const f = svf();
    const lpm = onePole(30);
    for (let i = 0; i < d.length; i++) {
      const t = i / d.length;
      const m = Math.abs(lpm(noise() * 6));
      d[i] = f(noise(), 5000, 0.9).bp * Math.min(1, m * 3) * Math.sin(Math.PI * t) * 0.9;
    }
    finish('paper', d, {pan: (t) => -0.3 + 0.6 * t, peak: 0.55});
  }

  // ============ BELLS / MONEY ============
  {
    const d = mk(1.4);
    bellInto(d, 0, 1318, 1, BELL);
    finish('ding', d, {wet: 0.15, t60: 0.9, tail: 0.5});
    const c = mk(1.6);
    [1047, 1319, 1568, 2093].forEach((fq, k) => bellInto(c, N(k * 0.075), fq, 0.7, BELL));
    finish('chime', c, {wet: 0.25, t60: 1.2, tail: 0.6});
    const co = mk(0.7);
    const CP = [[1, 1, 9], [2.4, 0.5, 12], [4.1, 0.25, 16]];
    bellInto(co, 0, 2637, 0.9, CP);
    bellInto(co, N(0.06), 3520, 1, CP);
    finish('coin', co, {wet: 0.15, t60: 0.6, tail: 0.3, peak: 0.75});
    const cr = mk(1.0);
    const lpc = onePole(600);
    for (let i = 0; i < N(0.15); i++) {
      const t = i / SR;
      cr[i] += lpc(noise()) * exp(-t * 30) * 1.2 + Math.sin(TAU * 90 * t) * exp(-t * 22);
    }
    const RP = [[1, 1, 4], [2.76, 0.6, 6], [5.4, 0.3, 9]];
    bellInto(cr, N(0.07), 2400, 0.8, RP);
    bellInto(cr, N(0.17), 2400, 0.55, RP);
    finish('cash-register', cr, {wet: 0.2, t60: 0.8, tail: 0.4, peak: 0.8});
  }

  // ============ BUILDS ============
  {
    const d = mk(2.0);
    const f = svf();
    let ph = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / d.length;
      ph += (TAU * (180 + 1400 * t * t)) / SR;
      d[i] = (f(noise(), 200 * Math.pow(40, t), 0.5).bp * 1.4 + Math.sin(ph) * 0.25) * Math.pow(t, 2.2);
    }
    finish('riser', d, {pan: (t) => Math.sin(t * 9) * 0.25 * t});
    const r = mk(0.8);
    const g = svf();
    for (let i = 0; i < r.length; i++) {
      const t = i / r.length;
      r[i] = g(noise(), 3000 + 5000 * t, 0.4).hp * Math.pow(t, 3) * 1.2;
    }
    finish('reverse', r);
    const dl = mk(1.2);
    const h = svf();
    for (let i = 0; i < dl.length; i++) {
      const t = i / dl.length;
      dl[i] = h(noise(), 8000 * Math.pow(0.04, t), 0.5).bp * exp(-t * 2.2) * (1 - exp(-t * 80)) * 1.4;
    }
    finish('downlifter', dl, {wet: 0.15, t60: 0.7, tail: 0.3});
  }

  // ============ TEXTURES / SCI-FI ============
  {
    const d = mk(0.36);
    let i = 0;
    while (i < d.length) {
      const len = N(0.008 + rnd() * 0.03);
      const kind = Math.floor(rnd() * 3);
      const fq = 200 + rnd() * 3000;
      for (let j = 0; j < len && i + j < d.length; j++) {
        const t = j / SR;
        d[i + j] = kind === 0 ? 0 : kind === 1 ? Math.sign(Math.sin(TAU * fq * t)) * 0.5 : Math.round(noise() * 4) / 4;
      }
      i += len;
    }
    for (let k = 0; k < d.length; k++) d[k] *= 1 - k / d.length;
    finish('glitch', d, {pan: (t) => Math.sin(t * 38) * 0.5, peak: 0.7});
  }
  {
    const d = mk(1.0);
    for (let k = 0; k < 16; k++) {
      const s = N(rnd() * 0.45);
      const fq = 3000 + rnd() * 6000;
      const a = 0.25 + rnd() * 0.5;
      for (let i = s; i < d.length; i++) d[i] += Math.sin(TAU * fq * ((i - s) / SR)) * exp(-((i - s) / SR) * 18) * a;
    }
    finish('sparkle', d, {wet: 0.3, t60: 0.9, tail: 0.5, peak: 0.7});
    const m = mk(1.1);
    [1046, 1175, 1319, 1568, 1760, 2093, 2349, 2637].forEach((fq, k) => {
      const s = N(k * 0.06);
      for (let i = s; i < m.length; i++) {
        const t = (i - s) / SR;
        m[i] += (Math.sin(TAU * fq * t) + Math.sin(TAU * fq * 1.004 * t)) * exp(-t * 5) * 0.35;
      }
    });
    finish('magic', m, {pan: (t) => -0.6 + 1.2 * t, wet: 0.35, t60: 1.4, tail: 0.8, peak: 0.75});
  }
  {
    const d = mk(0.22);
    let ph = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      ph += (TAU * (380 + 800 * (t / 0.22) + 40 * Math.sin(t * 90))) / SR;
      d[i] = Math.sin(ph) * exp(-t * 18) * (1 - exp(-t * 500));
    }
    finish('bubble', d, {peak: 0.7});
    const l = mk(0.3);
    let lp2 = 0;
    for (let i = 0; i < l.length; i++) {
      const t = i / SR;
      lp2 += (TAU * (250 + 3800 * exp(-t * 11))) / SR;
      l[i] = (Math.sin(lp2) + 0.4 * Math.sign(Math.sin(lp2))) * exp(-t * 7);
    }
    finish('laser', l, {pan: (t) => 0.6 - 1.2 * t, wet: 0.15, t60: 0.5, tail: 0.2, peak: 0.75});
    const sc = mk(0.7);
    const f = svf();
    let ph2 = 0;
    for (let i = 0; i < sc.length; i++) {
      const t = i / sc.length;
      ph2 += (TAU * (600 + 1200 * t)) / SR;
      sc[i] = (f(noise(), 300 * Math.pow(10, t), 0.6).bp * 0.9 + Math.sin(ph2) * 0.15) * (0.6 + 0.4 * Math.sin(i / SR * TAU * 38)) * Math.sin(Math.PI * t);
    }
    finish('scan', sc, {pan: (t) => -0.7 + 1.4 * t, wet: 0.12, t60: 0.5, tail: 0.2, peak: 0.7});
  }
  {
    const b = mk(0.14);
    const lp = onePole(4000);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] = lp(Math.sign(Math.sin(TAU * 1000 * t))) * Math.min(1, t * 600) * Math.min(1, (b.length - i) / 200);
    }
    finish('beep', b, {peak: 0.55});
    const c = mk(0.3);
    for (let i = 0; i < c.length; i++) {
      const t = i / SR;
      c[i] = Math.sin(TAU * 880 * t) * exp(-t * 9) * Math.min(1, t * 800);
    }
    finish('countdown-beep', c, {wet: 0.1, t60: 0.4, tail: 0.15, peak: 0.7});
    const h = mk(0.7);
    const lph = onePole(300);
    const thump = (st, fq, amp) => {
      for (let i = 0; i < N(0.2); i++) {
        const t = i / SR;
        h[N(st) + i] += (Math.sin(TAU * fq * t) * exp(-t * 24) + lph(noise()) * exp(-t * 40) * 0.5) * amp;
      }
    };
    thump(0, 62, 1);
    thump(0.24, 52, 0.75);
    finish('heartbeat', h, {wet: 0.15, t60: 0.6, tail: 0.3});
    const ct = mk(0.06);
    for (let i = 0; i < ct.length; i++) {
      const t = i / SR;
      ct[i] = Math.sin(TAU * 1800 * t) * exp(-t * 150) + noise() * exp(-t * 400) * 0.4;
    }
    finish('clock-tick', ct, {peak: 0.6});
  }

  // ============ CROWD / GLASS ============
  {
    const dur = 2.6;
    const d = mk(dur);
    const bed = svf();
    for (let k = 0; k < 1100; k++) {
      const t = rnd() * 2.4;
      const e = Math.min(1, t / 0.5) * (t < 1.7 ? 1 : Math.max(0, (2.4 - t) / 0.7));
      if (rnd() > e) continue;
      const f = svf();
      const fc = 1200 + rnd() * 2600;
      const amp = 0.4 + rnd() * 0.6;
      const s = N(t);
      for (let i = 0; i < N(0.014); i++) d[s + i] += f(noise(), fc, 0.6).bp * exp(-(i / SR) * 300) * amp;
    }
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      const e = Math.min(1, t / 0.5) * (t < 1.7 ? 1 : Math.max(0, (2.4 - t) / 0.7));
      d[i] += bed(noise(), 2500, 0.9).bp * e * 0.12;
    }
    finish('applause', d, {wet: 0.25, t60: 1.2, tail: 0.5, peak: 0.8});
  }
  {
    const d = mk(1.0);
    const f = svf();
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      d[i] += f(noise(), 3000, 0.5).hp * exp(-t * 40) * 0.8;
    }
    for (let k = 0; k < 70; k++) {
      const s = N(Math.pow(rnd(), 1.8) * 0.6);
      const fq = 2500 + rnd() * 7500;
      const dec = 20 + rnd() * 50;
      const a = 0.15 + rnd() * 0.4;
      for (let i = s; i < Math.min(d.length, s + N(0.3)); i++) d[i] += Math.sin(TAU * fq * ((i - s) / SR)) * exp(-((i - s) / SR) * dec) * a;
    }
    finish('glass-break', d, {wet: 0.3, t60: 0.8, tail: 0.5, peak: 0.8});
  }

  // ============ DRUMS ============
  {
    const k = mk(0.5);
    let ph = 0;
    for (let i = 0; i < k.length; i++) {
      const t = i / SR;
      ph += (TAU * (48 + 150 * exp(-t * 30))) / SR;
      k[i] = Math.sin(ph) * exp(-t * 9) + (i < N(0.003) ? noise() * 0.5 : 0);
    }
    finish('drum-kick', k, {peak: 0.9});
    const s = mk(0.32);
    snareInto(s, 0, 1);
    finish('drum-snare', s, {wet: 0.2, t60: 0.5, tail: 0.2, peak: 0.8});
    const c = mk(0.35);
    const f = svf();
    for (let i = 0; i < c.length; i++) {
      const t = i / SR;
      let env = exp(-t * 18) * 0.7;
      for (const st of [0, 0.011, 0.022]) if (t >= st && t < st + 0.01) env += 0.9;
      c[i] = f(noise(), 1300, 0.6).bp * env;
    }
    finish('drum-clap', c, {wet: 0.22, t60: 0.6, tail: 0.25, peak: 0.8});
    const hh = mk(0.12);
    const hf = svf();
    for (let i = 0; i < hh.length; i++) hh[i] = hf(noise(), 7000, 0.5).hp * exp(-(i / SR) * 55);
    finish('hihat', hh, {peak: 0.5});
    const ho = mk(0.45);
    const of2 = svf();
    for (let i = 0; i < ho.length; i++) ho[i] = of2(noise(), 7000, 0.5).hp * exp(-(i / SR) * 9);
    finish('hihat-open', ho, {peak: 0.5});
    const dr = mk(1.3);
    let t0 = 0;
    let gap = 0.14;
    while (t0 < 1.2) {
      snareInto(dr, N(t0), 0.2 + 0.8 * (t0 / 1.2));
      t0 += gap;
      gap = Math.max(0.03, gap * 0.9);
    }
    finish('drum-roll', dr, {wet: 0.2, t60: 0.6, tail: 0.2, peak: 0.8});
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
  console.log('[sfx] generated ' + fs.readdirSync(outDir).length + ' sounds in public/sfx' + (overrides ? ' (' + overrides + ' custom overrides)' : ''));
} catch (e) {
  console.warn('[sfx] skipped:', e && e.stack ? e.stack : e);
}
