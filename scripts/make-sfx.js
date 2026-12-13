// Generates the motion-design sound-effect pack into public/sfx/*.wav.
// Pure Node, no dependencies, deterministic. Runs on `npm install` (postinstall)
// and can be run by hand:  node scripts/make-sfx.js
// Never fails the install: any error is logged and swallowed.
const fs = require('fs');
const path = require('path');

try {
  const SR = 44100;
  const outDir = path.join(__dirname, '..', 'public', 'sfx');
  fs.mkdirSync(outDir, {recursive: true});

  let seed = 1337;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const noise = () => rnd() * 2 - 1;
  const N = (s) => Math.floor(s * SR);
  const TAU = Math.PI * 2;

  // state-variable filter, returns {lp, bp, hp}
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
    const a = 1 - Math.exp((-TAU * fc) / SR);
    return (x) => (y += a * (x - y));
  };

  const write = (name, data, peak = 0.85) => {
    let m = 0;
    for (let i = 0; i < data.length; i++) m = Math.max(m, Math.abs(data[i]));
    const g = m > 0 ? peak / m : 1;
    const buf = Buffer.alloc(44 + data.length * 2);
    buf.write('RIFF', 0);
    buf.writeUInt32LE(36 + data.length * 2, 4);
    buf.write('WAVE', 8);
    buf.write('fmt ', 12);
    buf.writeUInt32LE(16, 16);
    buf.writeUInt16LE(1, 20);
    buf.writeUInt16LE(1, 22);
    buf.writeUInt32LE(SR, 24);
    buf.writeUInt32LE(SR * 2, 28);
    buf.writeUInt16LE(2, 32);
    buf.writeUInt16LE(16, 34);
    buf.write('data', 36);
    buf.writeUInt32LE(data.length * 2, 40);
    for (let i = 0; i < data.length; i++) {
      const v = Math.max(-1, Math.min(1, data[i] * g));
      buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
    }
    fs.writeFileSync(path.join(outDir, name + '.wav'), buf);
  };

  const fadeEdges = (d, ms = 4) => {
    const n = Math.min(N(ms / 1000), d.length >> 1);
    for (let i = 0; i < n; i++) {
      d[i] *= i / n;
      d[d.length - 1 - i] *= i / n;
    }
    return d;
  };

  // ---- whoosh: filtered noise swell with a sweeping band ----
  const whoosh = (dur, f0, f1, skew) => {
    const d = new Float32Array(N(dur));
    const f = svf();
    for (let i = 0; i < d.length; i++) {
      const t = i / d.length;
      const env = Math.pow(Math.sin(Math.PI * Math.pow(t, skew)), 2);
      const fc = f0 * Math.pow(f1 / f0, Math.pow(t, 1.4));
      d[i] = f(noise(), fc, 0.35).bp * env * 1.6;
    }
    return fadeEdges(d);
  };
  write('whoosh', whoosh(0.7, 250, 6000, 0.8));
  write('whoosh-short', whoosh(0.28, 500, 7000, 0.9));

  // ---- hit: punchy low thump + noise snap + short tail ----
  {
    const d = new Float32Array(N(0.9));
    let ph = 0;
    const lp = onePole(2500);
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      ph += (TAU * (46 + 130 * Math.exp(-t * 22))) / SR;
      const body = Math.sin(ph) * Math.exp(-t * 7);
      const snap = lp(noise()) * Math.exp(-t * 38) * 0.9;
      const tail = lp(noise()) * Math.exp(-t * 6) * 0.06;
      d[i] = body + snap + tail;
    }
    write('hit', fadeEdges(d, 1));
  }

  // ---- boom: deep, long impact ----
  {
    const d = new Float32Array(N(1.8));
    let ph = 0;
    const lp = onePole(380);
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      ph += (TAU * (34 + 70 * Math.exp(-t * 4))) / SR;
      d[i] = Math.sin(ph) * Math.exp(-t * 2.1) + lp(noise()) * Math.exp(-t * 5) * 0.5;
    }
    write('boom', fadeEdges(d, 2));
  }

  // ---- pop: bubble pop for icons and chips ----
  {
    const d = new Float32Array(N(0.2));
    let ph = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      ph += (TAU * (240 + 700 * Math.exp(-t * 40))) / SR;
      d[i] = Math.sin(ph) * Math.exp(-t * 26) + noise() * Math.exp(-t * 200) * 0.25;
    }
    write('pop', fadeEdges(d, 1));
  }

  // ---- click and tick: UI clicks and counter ticks ----
  {
    const d = new Float32Array(N(0.08));
    const f = svf();
    for (let i = 0; i < d.length; i++) {
      const t = i / SR;
      d[i] = f(noise(), 3500, 0.5).hp * Math.exp(-t * 120) * 0.8 + Math.sin(TAU * 1900 * t) * Math.exp(-t * 90) * 0.5;
    }
    write('click', fadeEdges(d, 1));
    const k = new Float32Array(N(0.06));
    for (let i = 0; i < k.length; i++) {
      const t = i / SR;
      k[i] = Math.sin(TAU * 3000 * t) * Math.exp(-t * 110);
    }
    write('tick', fadeEdges(k, 1), 0.6);
  }

  // ---- ding and chime: bell tones for price and success ----
  {
    const bell = (d, start, base, amp) => {
      const parts = [
        [1, 1, 3.2],
        [2.76, 0.5, 4.5],
        [5.4, 0.25, 7],
        [8.93, 0.12, 10],
      ];
      for (let i = start; i < d.length; i++) {
        const t = (i - start) / SR;
        let v = 0;
        for (const [m, a, dec] of parts) v += Math.sin(TAU * base * m * t) * a * Math.exp(-t * dec);
        d[i] += v * amp;
      }
    };
    const d = new Float32Array(N(1.4));
    bell(d, 0, 1318, 1);
    write('ding', fadeEdges(d, 1));
    const c = new Float32Array(N(1.6));
    [1047, 1319, 1568, 2093].forEach((fq, k) => bell(c, N(k * 0.075), fq, 0.7));
    write('chime', fadeEdges(c, 1));
  }

  // ---- riser: tension build ending right on the beat ----
  {
    const dur = 2.0;
    const d = new Float32Array(N(dur));
    const f = svf();
    let ph = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / d.length;
      const fc = 200 * Math.pow(40, t);
      ph += (TAU * (180 + 1400 * t * t)) / SR;
      d[i] = (f(noise(), fc, 0.5).bp * 1.4 + Math.sin(ph) * 0.25) * Math.pow(t, 2.2);
    }
    write('riser', fadeEdges(d, 3));
  }

  // ---- reverse: short reverse-cymbal swell ----
  {
    const d = new Float32Array(N(0.8));
    const f = svf();
    for (let i = 0; i < d.length; i++) {
      const t = i / d.length;
      d[i] = f(noise(), 3000 + 5000 * t, 0.4).hp * Math.pow(t, 3) * 1.2;
    }
    write('reverse', fadeEdges(d, 2));
  }

  // ---- glitch: stuttering digital burst ----
  {
    const d = new Float32Array(N(0.36));
    let i = 0;
    while (i < d.length) {
      const len = N(0.008 + rnd() * 0.03);
      const kind = Math.floor(rnd() * 3);
      const fq = 200 + rnd() * 3000;
      for (let j = 0; j < len && i + j < d.length; j++) {
        const t = j / SR;
        if (kind === 0) d[i + j] = 0;
        else if (kind === 1) d[i + j] = Math.sign(Math.sin(TAU * fq * t)) * 0.5;
        else d[i + j] = Math.round(noise() * 4) / 4;
      }
      i += len;
    }
    for (let k = 0; k < d.length; k++) d[k] *= 1 - k / d.length;
    write('glitch', fadeEdges(d, 2), 0.7);
  }

  // ---- sparkle: tiny high bells for shine moments ----
  {
    const d = new Float32Array(N(1.0));
    for (let k = 0; k < 16; k++) {
      const start = N(rnd() * 0.45);
      const fq = 3000 + rnd() * 6000;
      const amp = 0.25 + rnd() * 0.5;
      for (let i = start; i < d.length; i++) {
        const t = (i - start) / SR;
        d[i] += Math.sin(TAU * fq * t) * Math.exp(-t * 18) * amp;
      }
    }
    write('sparkle', fadeEdges(d, 2), 0.7);
  }

  console.log('[sfx] generated 13 sounds in public/sfx');
} catch (e) {
  console.warn('[sfx] skipped:', e && e.message);
}
