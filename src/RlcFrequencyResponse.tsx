import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';

const FPS = 30;
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const C = {
  bg: '#101820',
  panel: '#17242D',
  panel2: '#1D2C35',
  text: '#F1F4F2',
  muted: '#AAB8B6',
  sage: '#A7C4B5',
  bright: '#D7E6DE',
  amber: '#E6B96B',
  line: '#52666B',
};

const fade = (f: number, start: number, end: number) =>
  interpolate(f, [start, start + 18, end - 18, end], [0, 1, 1, 0], clamp);

const Reveal: React.FC<{start: number; children: React.ReactNode}> = ({start, children}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [start, start + 22], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return <div style={{opacity: p, transform: `translateY(${(1-p)*22}px)`}}>{children}</div>;
};

const Label: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{fontSize: 17, letterSpacing: 3.2, color: C.sage, fontWeight: 700, textTransform: 'uppercase'}}>{children}</div>
);

const Heading: React.FC<{children: React.ReactNode; size?: number; color?: string}> = ({children, size = 48, color = C.text}) => (
  <div style={{fontSize: size, lineHeight: 1.12, letterSpacing: -1.6, color, fontWeight: 700}}>{children}</div>
);

const Formula: React.FC<{children: React.ReactNode; size?: number; color?: string}> = ({children, size = 34, color = C.bright}) => (
  <div style={{fontFamily: 'Georgia, serif', fontSize: size, color, lineHeight: 1.55, letterSpacing: 0.2}}>{children}</div>
);

const Circuit = () => (
  <svg viewBox="0 0 720 330" width="100%" height="100%" role="img">
    <g fill="none" stroke={C.sage} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M90 70 H250 M350 70 H620 V270 H90 V70" />
      <path d="M250 70 C250 45 270 45 270 70 C270 95 290 95 290 70 C290 45 310 45 310 70 C310 95 330 95 330 70 C330 45 350 45 350 70" />
      <path d="M620 70 V125 M595 125 H645 M595 143 H645 M620 143 V270" />
      <path d="M90 270 V70" />
    </g>
    <g fill={C.text} fontSize="22" fontWeight="600">
      <text x="275" y="28">L = 1 mH</text>
      <text x="650" y="145">C</text>
      <text x="650" y="174" fontSize="18">100 µF</text>
      <text x="20" y="165">Vin</text>
      <text x="530" y="310">Vout</text>
      <text x="90" y="310" fontSize="18" fill={C.muted}>R = 10 Ω</text>
    </g>
    <g stroke={C.amber} strokeWidth="3" fill="none">
      <path d="M112 54 l18 0 m-8 -8 l8 8 -8 8" />
      <path d="M588 250 l0 -22 m-8 10 l8 -10 8 10" />
    </g>
  </svg>
);

const Section: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
  const f = useCurrentFrame();
  const opacity = fade(f, from, to);
  if (opacity <= 0) return null;
  return <AbsoluteFill style={{opacity, padding: '82px 104px', justifyContent: 'center'}}>{children}</AbsoluteFill>;
};

const ResponseCurve = ({frame}: {frame: number}) => {
  const progress = interpolate(frame, [1510, 1900], [0, 1], clamp);
  const pts = Array.from({length: 90}, (_, i) => {
    const x = 40 + i * 5.8;
    const w = 2 * Math.PI * Math.pow(10, 1 + (i / 89) * 3);
    const R = 10, L = 0.001, cap = 0.0001;
    const re = 1 - L * cap * w * w;
    const im = R * cap * w;
    const mag = 1 / Math.sqrt(re * re + im * im);
    const db = 20 * Math.log10(mag);
    const y = 55 + Math.max(0, Math.min(1, -db / 38)) * 205;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const visible = Math.max(2, Math.floor(pts.length * progress));
  return (
    <svg viewBox="0 0 620 300" width="100%" style={{overflow: 'visible'}}>
      {[55, 120, 185, 250].map(y => <line key={y} x1="40" x2="560" y1={y} y2={y} stroke={C.line} strokeDasharray="5 8" />)}
      <line x1="40" y1="40" x2="40" y2="255" stroke={C.muted} strokeWidth="2" />
      <line x1="40" y1="255" x2="565" y2="255" stroke={C.muted} strokeWidth="2" />
      <polyline points={pts.slice(0, visible).join(' ')} fill="none" stroke={C.amber} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <g fill={C.muted} fontSize="15"><text x="4" y="60">0 dB</text><text x="4" y="125">−10</text><text x="4" y="190">−20</text><text x="4" y="255">−30</text><text x="40" y="283">10 Hz</text><text x="475" y="283">10 kHz</text></g>
    </svg>
  );
};

export const RlcFrequencyResponse: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.018 * Math.sin(f / 11);
  return (
    <AbsoluteFill style={{background: C.bg, color: C.text, fontFamily: 'Arial, sans-serif', overflow: 'hidden'}}>
      <Audio src={staticFile('lessons/rlc-narration.wav')} volume={1} />
      <AbsoluteFill style={{opacity: 0.18, backgroundImage: 'radial-gradient(#82958f 0.7px, transparent 0.7px)', backgroundSize: '24px 24px'}} />
      <div style={{position: 'absolute', top: 34, left: 104, right: 104, display: 'flex', justifyContent: 'space-between', color: C.muted, fontSize: 15, letterSpacing: 2}}>
        <span>WISDOM TOWER ACADEMY</span><span>SIGNALS & SYSTEMS</span>
      </div>

      <Section from={0} to={300}>
        <Reveal start={12}><Label>Visual lesson · Series RLC low-pass filter</Label></Reveal>
        <div style={{height: 24}} />
        <Reveal start={30}><Heading size={66}>What does a filter<br/>actually do?</Heading></Reveal>
        <div style={{height: 26}} />
        <Reveal start={75}><div style={{fontSize: 25, color: C.muted, maxWidth: 850}}>Follow the signal, derive the transfer function, then see how frequency changes the output.</div></Reveal>
        <div style={{position: 'absolute', right: 100, bottom: 70, color: C.sage, fontSize: 18}}>01 / 07</div>
      </Section>

      <Section from={270} to={630}>
        <Label>01 · Start with the circuit</Label>
        <div style={{height: 24}} />
        <Heading>One input. One output.</Heading>
        <div style={{height: 22}} />
        <div style={{height: 300, maxWidth: 900, transform: `scale(${pulse})`, transformOrigin: 'center'}}><Circuit /></div>
        <div style={{fontSize: 22, color: C.muted}}>R = 10 Ω  ·  L = 1 mH  ·  C = 100 µF</div>
        <div style={{position: 'absolute', right: 100, bottom: 70, color: C.sage, fontSize: 18}}>02 / 07</div>
      </Section>

      <Section from={600} to={990}>
        <Label>02 · Derive the transfer function</Label>
        <div style={{height: 24}} />
        <Heading>Move into the s-domain</Heading>
        <div style={{height: 28}} />
        <Reveal start={650}><Formula>V<sub>in</sub>(s) = I(s) [R + sL + 1/(sC)]</Formula></Reveal>
        <Reveal start={735}><Formula color={C.amber}>V<sub>C</sub>(s) = I(s) / (sC)</Formula></Reveal>
        <div style={{height: 20}} />
        <Reveal start={815}>
          <div style={{background: C.panel, border: `1px solid ${C.line}`, borderRadius: 18, padding: '22px 30px', display: 'inline-block'}}>
            <Formula size={39}>H(s) = V<sub>C</sub>(s) / V<sub>in</sub>(s)</Formula>
            <Formula size={36} color={C.amber}>= 1 / (LCs² + RCs + 1)</Formula>
          </div>
        </Reveal>
        <div style={{position: 'absolute', right: 100, bottom: 70, color: C.sage, fontSize: 18}}>03 / 07</div>
      </Section>

      <Section from={960} to={1290}>
        <Label>03 · Put it in standard form</Label>
        <div style={{height: 24}} />
        <Heading>Compare with the standard second-order system</Heading>
        <div style={{height: 28}} />
        <Reveal start={1000}><Formula size={36}>H(s) = (1/LC) / [s² + (R/L)s + 1/LC]</Formula></Reveal>
        <div style={{height: 26}} />
        <Reveal start={1090}>
          <div style={{display: 'flex', gap: 22}}>
            <div style={{background: C.panel, padding: 24, borderRadius: 16, flex: 1}}>
              <Label>Natural frequency</Label><Formula size={30}>ωₙ = 1/√LC</Formula><Heading size={34}>3162.28</Heading><div style={{color: C.muted}}>rad/s</div>
            </div>
            <div style={{background: C.panel, padding: 24, borderRadius: 16, flex: 1}}>
              <Label>Damping ratio</Label><Formula size={30}>ζ = R/2 · √(C/L)</Formula><Heading size={34}>1.5811</Heading>
            </div>
          </div>
        </Reveal>
        <div style={{position: 'absolute', right: 100, bottom: 70, color: C.sage, fontSize: 18}}>04 / 07</div>
      </Section>

      <Section from={1260} to={1590}>
        <Label>04 · Read the poles</Label>
        <div style={{height: 24}} />
        <Heading>What does damping tell us?</Heading>
        <div style={{height: 28}} />
        <Reveal start={1300}><Formula>s² + 10000s + 10,000,000 = 0</Formula></Reveal>
        <div style={{height: 20}} />
        <Reveal start={1370}>
          <div style={{display: 'flex', gap: 18}}>
            {['−1127', '−8873'].map((v, i) => <div key={v} style={{flex: 1, background: C.panel, borderRadius: 16, padding: 25, border: `1px solid ${C.line}`}}><Label>Pole {i+1}</Label><Heading size={48}>{v}</Heading></div>)}
          </div>
        </Reveal>
        <div style={{height: 26}} />
        <Reveal start={1460}><Heading size={34} color={C.amber}>ζ greater than 1 → overdamped</Heading></Reveal>
        <div style={{fontSize: 22, color: C.muted, marginTop: 14}}>Two distinct real negative poles. No oscillation in the step response.</div>
        <div style={{position: 'absolute', right: 100, bottom: 70, color: C.sage, fontSize: 18}}>05 / 07</div>
      </Section>

      <Section from={1560} to={2040}>
        <Label>05 · Frequency response</Label>
        <div style={{height: 24}} />
        <Heading>Raise the frequency. Watch the gain fall.</Heading>
        <div style={{display: 'flex', alignItems: 'center', gap: 45, marginTop: 30}}>
          <div style={{flex: 1}}>
            <Formula size={31}>H(jω) = 1 /</Formula>
            <Formula size={27}>(1 − LCω²) + jRCω</Formula>
            <div style={{height: 22}} />
            <div style={{fontSize: 22, color: C.muted, lineHeight: 1.5}}>Low frequencies pass with little attenuation. Higher frequencies are increasingly reduced.</div>
          </div>
          <div style={{width: 590, background: C.panel, borderRadius: 18, padding: 22}}>
            <Label>Magnitude response · illustrative</Label>
            <ResponseCurve frame={f} />
          </div>
        </div>
        <div style={{position: 'absolute', right: 100, bottom: 70, color: C.sage, fontSize: 18}}>06 / 07</div>
      </Section>

      <Section from={2010} to={2400}>
        <Label>06 · The big picture</Label>
        <div style={{height: 24}} />
        <Heading>Keep these three ideas.</Heading>
        <div style={{height: 28}} />
        {[
          ['01', 'The transfer function', 'Connects the output to the input in the s-domain.'],
          ['02', 'The poles', 'Tell us about stability and the type of response.'],
          ['03', 'The frequency response', 'Shows which frequencies pass and which are attenuated.'],
        ].map(([n, title, desc], i) => (
          <Reveal key={n} start={2040 + i * 55}>
            <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '15px 0', borderBottom: `1px solid ${C.line}`}}>
              <div style={{fontSize: 24, color: C.amber, width: 48}}>{n}</div>
              <div style={{width: 280, fontSize: 25, fontWeight: 700}}>{title}</div>
              <div style={{fontSize: 20, color: C.muted}}>{desc}</div>
            </div>
          </Reveal>
        ))}
        <div style={{marginTop: 35, color: C.sage, fontSize: 20}}>Wisdom Tower Academy · Learn by seeing the idea unfold.</div>
        <div style={{position: 'absolute', right: 100, bottom: 70, color: C.sage, fontSize: 18}}>07 / 07</div>
      </Section>
    </AbsoluteFill>
  );
};
