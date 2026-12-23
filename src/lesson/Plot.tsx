import React from 'react';
import type { ActivePlotState } from './timeline';
import {
  RLC_DEFAULTS,
  criticalResistance,
  frequencyResponseAtHz,
  polesForResistance,
  stepResponseAt,
} from './math';

export interface PlotProps {
  state: ActivePlotState | null;
}

const REGIME_META = {
  overdamped: { label: 'Overdamped (ζ > 1)', color: '#FACC15' },
  'critically-damped': { label: 'Critically Damped (ζ = 1)', color: '#34D399' },
  underdamped: { label: 'Underdamped (ζ < 1)', color: '#F472B6' },
} as const;

/**
 * Interactive s-plane pole locus animation computed live from L = 1 mH, C = 100 μF.
 * Sweeps R from fromValue to toValue, showing the poles colliding at R_crit = 6.32 Ω
 * and splitting off the real axis as complex conjugates when R < 6.32 Ω.
 */
const PoleLocusPlot: React.FC<{ state: ActivePlotState }> = ({ state }) => {
  const { width, height } = { width: state.rect.w, height: state.rect.h };
  const rCurr = state.fromValue + (state.toValue - state.fromValue) * state.sweepProgress;
  const result = polesForResistance(rCurr, RLC_DEFAULTS.L, RLC_DEFAULTS.C);
  const rCrit = criticalResistance(RLC_DEFAULTS.L, RLC_DEFAULTS.C);
  const regimeInfo = REGIME_META[result.regime];

  const padL = 72;
  const padR = 64;
  const padT = 128;
  const padB = 96;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const sigmaMin = -10500;
  const sigmaMax = 800;
  const omegaMax = 3800;

  const mapX = (re: number) => padL + ((re - sigmaMin) / (sigmaMax - sigmaMin)) * plotW;
  const mapY = (im: number) => padT + plotH / 2 - (im / omegaMax) * (plotH / 2);

  const axisY = mapY(0);
  const axisX = mapX(0);
  const wn = result.wn;

  // Semicircle showing constant natural frequency |s| = wn in left half-plane
  const arcSteps = 48;
  const arcPoints: string[] = [];
  for (let i = 0; i <= arcSteps; i++) {
    const theta = Math.PI / 2 + (i / arcSteps) * Math.PI;
    const x = mapX(wn * Math.cos(theta));
    const y = mapY(wn * Math.sin(theta));
    arcPoints.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }

  // Locus trail traced up to current R — explicitly include R_crit so branch point is crisp
  const trailPtsA: string[] = [];
  const trailPtsB: string[] = [];
  const rSamples: number[] = [];
  const trailSteps = 48;
  for (let i = 0; i <= trailSteps; i++) {
    const frac = i / trailSteps;
    rSamples.push(state.fromValue + (rCurr - state.fromValue) * frac);
  }
  const minR = Math.min(state.fromValue, rCurr);
  const maxR = Math.max(state.fromValue, rCurr);
  if (rCrit > minR && rCrit < maxR) {
    rSamples.push(rCrit);
    rSamples.sort((a, b) => (rCurr >= state.fromValue ? a - b : b - a));
  }
  for (let i = 0; i < rSamples.length; i++) {
    const res = polesForResistance(rSamples[i], RLC_DEFAULTS.L, RLC_DEFAULTS.C);
    trailPtsA.push(`${i === 0 ? 'M' : 'L'} ${mapX(res.poles[0].re).toFixed(1)} ${mapY(res.poles[0].im).toFixed(1)}`);
    trailPtsB.push(`${i === 0 ? 'M' : 'L'} ${mapX(res.poles[1].re).toFixed(1)} ${mapY(res.poles[1].im).toFixed(1)}`);
  }

  const p1 = { x: mapX(result.poles[0].re), y: mapY(result.poles[0].im) };
  const p2 = { x: mapX(result.poles[1].re), y: mapY(result.poles[1].im) };
  const s1Text =
    result.poles[0].im === 0
      ? `${result.poles[0].re.toFixed(0)}`
      : `${result.poles[0].re.toFixed(0)} + j${Math.abs(result.poles[0].im).toFixed(0)}`;
  const s2Text =
    result.poles[1].im === 0
      ? `${result.poles[1].re.toFixed(0)}`
      : `${result.poles[1].re.toFixed(0)} − j${Math.abs(result.poles[1].im).toFixed(0)}`;

  // Slider bar fraction for R (0..14 Ω)
  const sliderMin = 0;
  const sliderMax = 14;
  const rFrac = Math.max(0, Math.min(1, (rCurr - sliderMin) / (sliderMax - sliderMin)));
  const critFrac = (rCrit - sliderMin) / (sliderMax - sliderMin);

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {/* Header Title & Live Readout */}
      <text
        x={44}
        y={50}
        fill="#F8FAFC"
        fontSize={28}
        fontWeight={700}
        fontFamily="Cambria, Caladea, Georgia, serif"
      >
        How resistance R moves the poles
      </text>
      <text
        x={44}
        y={84}
        fill="#94A3B8"
        fontSize={19}
        fontFamily="Calibri, Carlito, system-ui, sans-serif"
      >
        L = 1 mH, C = 100 μF · ωₙ = 3162.28 rad/s · R_crit = {rCrit.toFixed(2)} Ω
      </text>

      {/* Regime badge top-right */}
      <rect
        x={width - 332}
        y={28}
        width={292}
        height={44}
        rx={12}
        fill={`${regimeInfo.color}20`}
        stroke={`${regimeInfo.color}99`}
        strokeWidth={1.5}
      />
      <text
        x={width - 186}
        y={57}
        textAnchor="middle"
        fill={regimeInfo.color}
        fontSize={20}
        fontWeight={700}
        fontFamily="Calibri, Carlito, system-ui, sans-serif"
      >
        {regimeInfo.label}
      </text>

      {/* Subtle left half-plane shading */}
      <rect
        x={padL}
        y={padT}
        width={Math.max(0, axisX - padL)}
        height={plotH}
        fill="rgba(34, 211, 238, 0.04)"
      />
      <text
        x={padL + 16}
        y={padT + 28}
        fill="rgba(148,163,184,0.62)"
        fontSize={17}
        fontWeight={600}
        fontFamily="Calibri, Carlito, system-ui, sans-serif"
      >
        Stable Left Half-Plane (Re &lt; 0)
      </text>

      {/* |s| = wn reference arc */}
      <path
        d={arcPoints.join(' ')}
        fill="none"
        stroke="rgba(34,211,238,0.28)"
        strokeWidth={2}
        strokeDasharray="6 8"
      />
      <text
        x={mapX(-wn) - 10}
        y={mapY(wn * 0.72)}
        textAnchor="end"
        fill="rgba(34,211,238,0.72)"
        fontSize={15}
        fontFamily="Calibri, Carlito, system-ui, sans-serif"
      >
        |s| = ωₙ
      </text>

      {/* Real & imaginary axes */}
      <line x1={padL} y1={axisY} x2={width - padR} y2={axisY} stroke="#CBD5E1" strokeWidth={2} />
      <line x1={axisX} y1={padT} x2={axisX} y2={padT + plotH} stroke="#CBD5E1" strokeWidth={2} />
      <text
        x={width - padR + 8}
        y={axisY + 6}
        fill="#CBD5E1"
        fontSize={20}
        fontFamily="Cambria, Caladea, Georgia, serif"
      >
        σ
      </text>
      <text
        x={axisX}
        y={padT - 12}
        textAnchor="middle"
        fill="#CBD5E1"
        fontSize={20}
        fontFamily="Cambria, Caladea, Georgia, serif"
      >
        jω
      </text>

      {/* Real-axis ticks */}
      {[-9000, -6000, -3162, 0].map((tick) => {
        const tx = mapX(tick);
        return (
          <g key={tick}>
            <line x1={tx} y1={axisY - 6} x2={tx} y2={axisY + 6} stroke="#94A3B8" strokeWidth={1.6} />
            <text
              x={tick === -3162 ? tx - 26 : tx}
              y={tick === -3162 ? axisY + 32 : axisY + 28}
              textAnchor="middle"
              fill={tick === -3162 ? '#34D399' : '#94A3B8'}
              fontSize={15}
              fontWeight={tick === -3162 ? 700 : 400}
              fontFamily="Calibri, Carlito, system-ui, sans-serif"
            >
              {tick === -3162 ? '−ωₙ' : tick === 0 ? '0' : `−${Math.abs(tick)}`}
            </text>
          </g>
        );
      })}

      {/* Pole locus trail */}
      <path d={trailPtsA.join(' ')} fill="none" stroke={`${regimeInfo.color}88`} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      <path d={trailPtsB.join(' ')} fill="none" stroke={`${regimeInfo.color}88`} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />

      {/* Moving pole markers */}
      {[p1, p2].map((pt, idx) => (
        <g key={idx} transform={`translate(${pt.x}, ${pt.y})`}>
          <circle r={20} fill={`${regimeInfo.color}24`} />
          <line x1={-11} y1={-11} x2={11} y2={11} stroke={regimeInfo.color} strokeWidth={5} strokeLinecap="round" />
          <line x1={11} y1={-11} x2={-11} y2={11} stroke={regimeInfo.color} strokeWidth={5} strokeLinecap="round" />
        </g>
      ))}

      {/* Pole value labels offset away from jω axis so they never overlap axes */}
      <text
        x={result.poles[0].im === 0 ? Math.max(padL + 90, p1.x) : Math.min(axisX - 24, p1.x - 28)}
        y={result.poles[0].im === 0 ? p1.y - 30 : p1.y + 6}
        textAnchor={result.poles[0].im === 0 ? 'middle' : 'end'}
        fill="#F8FAFC"
        fontSize={18}
        fontWeight={700}
        fontFamily="Calibri, Carlito, system-ui, sans-serif"
      >
        {result.regime === 'critically-damped' ? 'Double pole −3162' : `s₁ = ${s1Text}`}
      </text>
      {result.regime !== 'critically-damped' && (
        <text
          x={result.poles[1].im === 0 ? Math.max(padL + 90, p2.x) : Math.min(axisX - 24, p2.x - 28)}
          y={result.poles[1].im === 0 ? p2.y + 46 : p2.y + 6}
          textAnchor={result.poles[1].im === 0 ? 'middle' : 'end'}
          fill="#F8FAFC"
          fontSize={18}
          fontWeight={700}
          fontFamily="Calibri, Carlito, system-ui, sans-serif"
        >
          s₂ = {s2Text}
        </text>
      )}

      {/* Resistance slider readout footer */}
      <g transform={`translate(${padL}, ${height - 62})`}>
        <text
          x={0}
          y={-12}
          fill="#E2E8F0"
          fontSize={20}
          fontWeight={700}
          fontFamily="Calibri, Carlito, system-ui, sans-serif"
        >
          R = {rCurr.toFixed(2)} Ω
        </text>
        <text
          x={plotW}
          y={-12}
          textAnchor="end"
          fill={regimeInfo.color}
          fontSize={20}
          fontWeight={700}
          fontFamily="Calibri, Carlito, system-ui, sans-serif"
        >
          ζ = {result.zeta.toFixed(3)}
        </text>
        <rect x={0} y={4} width={plotW} height={10} rx={5} fill="rgba(148,163,184,0.22)" />
        <rect x={0} y={4} width={plotW * rFrac} height={10} rx={5} fill={regimeInfo.color} />
        {/* Critical damping tick */}
        <line
          x1={plotW * critFrac}
          y1={-2}
          x2={plotW * critFrac}
          y2={20}
          stroke="#34D399"
          strokeWidth={2.5}
        />
        <text
          x={plotW * critFrac}
          y={36}
          textAnchor="middle"
          fill="#34D399"
          fontSize={14}
          fontFamily="Calibri, Carlito, system-ui, sans-serif"
        >
          R_crit = 6.32 Ω
        </text>
        <circle cx={plotW * rFrac} cy={9} r={11} fill="#FFFFFF" stroke={regimeInfo.color} strokeWidth={3.5} />
      </g>
    </svg>
  );
};

/**
 * Energy swapping animation between inductor L and capacitor C (Slide 4).
 */
const EnergyLcPlot: React.FC<{ state: ActivePlotState }> = ({ state }) => {
  const { w: width, h: height } = state.rect;
  const phase = state.sweepProgress * Math.PI * 4;
  const eC = Math.cos(phase) ** 2;
  const eL = Math.sin(phase) ** 2;
  const barTop = 148;
  const maxBar = Math.max(120, height - 350);
  const barW = 148;

  // Sinusoidal trace preview showing complementary energy transfer
  const traceW = width - 160;
  const traceBaseY = height - 54;
  const traceAmp = 62;
  const ptsC: string[] = [];
  const ptsL: string[] = [];
  for (let i = 0; i <= 80; i++) {
    const u = i / 80;
    const x = 80 + u * traceW;
    const th = u * Math.PI * 4;
    ptsC.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${(traceBaseY - Math.cos(th) ** 2 * traceAmp).toFixed(1)}`);
    ptsL.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${(traceBaseY - Math.sin(th) ** 2 * traceAmp).toFixed(1)}`);
  }
  const dotX = 80 + state.sweepProgress * traceW;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <text x={44} y={50} fill="#F8FAFC" fontSize={28} fontWeight={700} fontFamily="Cambria, Caladea, Georgia, serif">
        Energy swapping between C and L
      </text>
      <text x={44} y={84} fill="#94A3B8" fontSize={19} fontFamily="Calibri, Carlito, system-ui, sans-serif">
        With R = 0, total energy ½CV² + ½LI² stays constant at ωₙ = 3162.28 rad/s
      </text>

      {/* Capacitor bar */}
      <rect x={166} y={barTop} width={barW} height={maxBar} rx={14} fill="rgba(148,163,184,0.12)" stroke="rgba(250,204,21,0.35)" strokeWidth={1.5} />
      <rect x={166} y={barTop + maxBar * (1 - eC)} width={barW} height={Math.max(4, maxBar * eC)} rx={14} fill="#FACC15" />
      <text x={166 + barW / 2} y={barTop - 16} textAnchor="middle" fill="#FACC15" fontSize={24} fontWeight={700} fontFamily="Calibri, Carlito, system-ui, sans-serif">
        {(eC * 100).toFixed(0)}%
      </text>
      <text x={166 + barW / 2} y={barTop + maxBar + 36} textAnchor="middle" fill="#E2E8F0" fontSize={20} fontWeight={700} fontFamily="Calibri, Carlito, system-ui, sans-serif">
        Capacitor (E field)
      </text>

      {/* Bidirectional transfer arrow */}
      <text x={width / 2} y={barTop + maxBar / 2 - 6} textAnchor="middle" fill="#22D3EE" fontSize={44} fontWeight={700}>
        ⇄
      </text>
      <text x={width / 2} y={barTop + maxBar / 2 + 28} textAnchor="middle" fill="#94A3B8" fontSize={17} fontFamily="Calibri, Carlito, system-ui, sans-serif">
        fₙ = 503.29 Hz
      </text>

      {/* Inductor bar */}
      <rect x={width - 166 - barW} y={barTop} width={barW} height={maxBar} rx={14} fill="rgba(148,163,184,0.12)" stroke="rgba(244,114,182,0.35)" strokeWidth={1.5} />
      <rect x={width - 166 - barW} y={barTop + maxBar * (1 - eL)} width={barW} height={Math.max(4, maxBar * eL)} rx={14} fill="#F472B6" />
      <text x={width - 166 - barW / 2} y={barTop - 16} textAnchor="middle" fill="#F472B6" fontSize={24} fontWeight={700} fontFamily="Calibri, Carlito, system-ui, sans-serif">
        {(eL * 100).toFixed(0)}%
      </text>
      <text x={width - 166 - barW / 2} y={barTop + maxBar + 36} textAnchor="middle" fill="#E2E8F0" fontSize={20} fontWeight={700} fontFamily="Calibri, Carlito, system-ui, sans-serif">
        Inductor (B field)
      </text>

      {/* Time trace footer */}
      <line x1={80} y1={traceBaseY} x2={80 + traceW} y2={traceBaseY} stroke="rgba(148,163,184,0.22)" strokeWidth={1.5} />
      <path d={ptsC.join(' ')} fill="none" stroke="#FACC15" strokeWidth={3} opacity={0.85} />
      <path d={ptsL.join(' ')} fill="none" stroke="#F472B6" strokeWidth={3} opacity={0.85} />
      <line x1={dotX} y1={traceBaseY - traceAmp - 12} x2={dotX} y2={traceBaseY + 12} stroke="#22D3EE" strokeWidth={2} strokeDasharray="4 4" />
      <circle cx={dotX} cy={traceBaseY - eC * traceAmp} r={7} fill="#FACC15" />
      <circle cx={dotX} cy={traceBaseY - eL * traceAmp} r={7} fill="#F472B6" />
    </svg>
  );
};

/**
 * Complex denominator phasor vector animation for 1/(a+jb) (Slides 9–11).
 */
const PhasorPlot: React.FC<{ state: ActivePlotState }> = ({ state }) => {
  const { w: width, h: height } = state.rect;
  const freqHz = state.fromValue + (state.toValue - state.fromValue) * state.sweepProgress;
  const pt = frequencyResponseAtHz(Math.max(10, freqHz));
  const cx = width * 0.56;
  const cy = height * 0.72;
  const scale = 52;
  const vx = cx + pt.denomRe * scale;
  const vy = cy - pt.denomIm * scale;
  const thetaRad = Math.atan2(pt.denomIm, pt.denomRe);
  const arcR = 48;
  const arcEndX = cx + arcR * Math.cos(thetaRad);
  const arcEndY = cy - arcR * Math.sin(thetaRad);
  const quadrantLabel =
    Math.abs(pt.denomRe) < 0.05
      ? 'Purely Imaginary (+j axis)'
      : pt.denomRe > 0
      ? 'Quadrant I (ω < ωₙ)'
      : 'Quadrant II (ω > ωₙ)';

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <text x={44} y={50} fill="#F8FAFC" fontSize={28} fontWeight={700} fontFamily="Cambria, Caladea, Georgia, serif">
        Denominator vector a + jb
      </text>
      <text x={44} y={84} fill="#94A3B8" fontSize={19} fontFamily="Calibri, Carlito, system-ui, sans-serif">
        f = {pt.freqHz.toFixed(2)} Hz · a = {pt.denomRe.toFixed(3)}, b = {pt.denomIm.toFixed(3)} · {quadrantLabel}
      </text>

      {/* Axes */}
      <line x1={64} y1={cy} x2={width - 64} y2={cy} stroke="#CBD5E1" strokeWidth={2} />
      <line x1={cx} y1={142} x2={cx} y2={height - 110} stroke="#CBD5E1" strokeWidth={2} />
      <text x={width - 54} y={cy + 6} fill="#CBD5E1" fontSize={18} fontFamily="Cambria, Caladea, Georgia, serif">Re</text>
      <text x={cx} y={130} textAnchor="middle" fill="#CBD5E1" fontSize={18} fontFamily="Cambria, Caladea, Georgia, serif">j·Im</text>

      {/* Dashed component projections */}
      <line x1={vx} y1={cy} x2={vx} y2={vy} stroke="rgba(244,114,182,0.55)" strokeWidth={2} strokeDasharray="6 6" />
      <line x1={cx} y1={cy} x2={vx} y2={cy} stroke="rgba(250,204,21,0.55)" strokeWidth={2.5} strokeDasharray="6 6" />

      {/* Angle arc */}
      {Math.abs(thetaRad) > 0.04 && (
        <path
          d={`M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 0 0 ${arcEndX.toFixed(1)} ${arcEndY.toFixed(1)}`}
          fill="none"
          stroke="#FACC15"
          strokeWidth={2.8}
        />
      )}

      {/* Vector arrow */}
      <line x1={cx} y1={cy} x2={vx} y2={vy} stroke="#22D3EE" strokeWidth={5.5} strokeLinecap="round" />
      <circle cx={vx} cy={vy} r={10} fill="#FACC15" stroke="#0B1226" strokeWidth={2.5} />

      {/* Vector tip label positioned cleanly */}
      <text
        x={pt.denomRe >= 0 ? vx + 16 : vx - 16}
        y={vy - 14}
        textAnchor={pt.denomRe >= 0 ? 'start' : 'end'}
        fill="#E2E8F0"
        fontSize={18}
        fontWeight={700}
        fontFamily="Calibri, Carlito, system-ui, sans-serif"
      >
        |a+jb| = {(1 / pt.magnitude).toFixed(3)}
      </text>

      {/* Result readout bar */}
      <rect x={44} y={height - 84} width={width - 88} height={54} rx={14} fill="rgba(34,211,238,0.1)" stroke="rgba(34,211,238,0.35)" strokeWidth={1.5} />
      <text x={width / 2} y={height - 50} textAnchor="middle" fill="#F8FAFC" fontSize={22} fontWeight={700} fontFamily="Calibri, Carlito, system-ui, sans-serif">
        |H| = {pt.magnitude.toFixed(4)}   ·   ∠H = {pt.phaseDeg.toFixed(2)}°   ·   Gain = {pt.gainDb.toFixed(2)} dB
      </text>
    </svg>
  );
};

/**
 * Bode magnitude & phase sweeping dot plot (Slides 9–13).
 */
const BodePlot: React.FC<{ state: ActivePlotState }> = ({ state }) => {
  const { w: width, h: height } = state.rect;
  const fMin = 10;
  const fMax = 10000;
  const logMin = Math.log10(fMin);
  const logMax = Math.log10(fMax);
  const fStart = Math.max(10, state.fromValue);
  const fEnd = Math.max(10, state.toValue);
  const currFreq = 10 ** (Math.log10(fStart) + (Math.log10(fEnd) - Math.log10(fStart)) * state.sweepProgress);
  const curr = frequencyResponseAtHz(currFreq);

  const padL = 78;
  const padR = 44;
  const plotW = width - padL - padR;
  const mapX = (f: number) => padL + ((Math.log10(f) - logMin) / (logMax - logMin)) * plotW;

  const magTop = 122;
  const magH = (height - 230) * 0.48;
  const phTop = magTop + magH + 58;
  const phH = (height - 230) * 0.48;

  const mapMagY = (db: number) => magTop + ((0 - Math.max(-50, Math.min(2, db))) / 50) * magH;
  const mapPhY = (deg: number) => phTop + ((0 - Math.max(-180, Math.min(0, deg))) / 180) * phH;

  const magPts: string[] = [];
  const phPts: string[] = [];
  for (let i = 0; i <= 140; i++) {
    const f = 10 ** (logMin + (i / 140) * (logMax - logMin));
    const r = frequencyResponseAtHz(f);
    magPts.push(`${i === 0 ? 'M' : 'L'} ${mapX(f).toFixed(1)} ${mapMagY(r.gainDb).toFixed(1)}`);
    phPts.push(`${i === 0 ? 'M' : 'L'} ${mapX(f).toFixed(1)} ${mapPhY(r.phaseDeg).toFixed(1)}`);
  }

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <text x={44} y={50} fill="#F8FAFC" fontSize={28} fontWeight={700} fontFamily="Cambria, Caladea, Georgia, serif">
        Bode sweep: {currFreq.toFixed(2)} Hz
      </text>
      <text x={44} y={84} fill="#94A3B8" fontSize={19} fontFamily="Calibri, Carlito, system-ui, sans-serif">
        |H| = {curr.magnitude.toFixed(4)} · {curr.gainDb.toFixed(2)} dB · ∠H = {curr.phaseDeg.toFixed(2)}°
      </text>

      {/* Magnitude subplot */}
      <text x={padL} y={magTop - 10} fill="#22D3EE" fontSize={16} fontWeight={700} fontFamily="Calibri, Carlito, system-ui, sans-serif">Magnitude (dB)</text>
      {[0, -20, -40].map((db) => (
        <g key={db}>
          <line x1={padL} y1={mapMagY(db)} x2={width - padR} y2={mapMagY(db)} stroke="rgba(148,163,184,0.2)" strokeWidth={1.2} />
          <text x={padL - 12} y={mapMagY(db) + 5} textAnchor="end" fill="#94A3B8" fontSize={14}>{db}</text>
        </g>
      ))}
      <line x1={padL} y1={magTop} x2={padL} y2={magTop + magH} stroke="#CBD5E1" strokeWidth={1.8} />
      <line x1={padL} y1={magTop + magH} x2={width - padR} y2={magTop + magH} stroke="#CBD5E1" strokeWidth={1.8} />
      <path d={magPts.join(' ')} fill="none" stroke="#22D3EE" strokeWidth={4} />
      <line x1={mapX(currFreq)} y1={magTop} x2={mapX(currFreq)} y2={magTop + magH} stroke="rgba(250,204,21,0.45)" strokeWidth={2} strokeDasharray="5 5" />
      <circle cx={mapX(currFreq)} cy={mapMagY(curr.gainDb)} r={10} fill="#FACC15" stroke="#0B1226" strokeWidth={2.5} />

      {/* Phase subplot */}
      <text x={padL} y={phTop - 10} fill="#F472B6" fontSize={16} fontWeight={700} fontFamily="Calibri, Carlito, system-ui, sans-serif">Phase (deg)</text>
      {[0, -90, -180].map((deg) => (
        <g key={deg}>
          <line x1={padL} y1={mapPhY(deg)} x2={width - padR} y2={mapPhY(deg)} stroke="rgba(148,163,184,0.2)" strokeWidth={1.2} />
          <text x={padL - 12} y={mapPhY(deg) + 5} textAnchor="end" fill="#94A3B8" fontSize={14}>{deg}°</text>
        </g>
      ))}
      <line x1={padL} y1={phTop} x2={padL} y2={phTop + phH} stroke="#CBD5E1" strokeWidth={1.8} />
      <line x1={padL} y1={phTop + phH} x2={width - padR} y2={phTop + phH} stroke="#CBD5E1" strokeWidth={1.8} />
      <path d={phPts.join(' ')} fill="none" stroke="#F472B6" strokeWidth={4} />
      <line x1={mapX(currFreq)} y1={phTop} x2={mapX(currFreq)} y2={phTop + phH} stroke="rgba(250,204,21,0.45)" strokeWidth={2} strokeDasharray="5 5" />
      <circle cx={mapX(currFreq)} cy={mapPhY(curr.phaseDeg)} r={10} fill="#FACC15" stroke="#0B1226" strokeWidth={2.5} />

      {/* Frequency ticks */}
      {[10, 100, 1000, 10000].map((f) => (
        <text key={f} x={mapX(f)} y={phTop + phH + 26} textAnchor="middle" fill="#94A3B8" fontSize={15} fontFamily="Calibri, Carlito, system-ui, sans-serif">
          {f >= 1000 ? `${f / 1000}k` : f}
        </text>
      ))}
      <text x={padL + plotW / 2} y={phTop + phH + 46} textAnchor="middle" fill="#CBD5E1" fontSize={16} fontFamily="Calibri, Carlito, system-ui, sans-serif">
        Frequency (Hz)
      </text>
    </svg>
  );
};

/**
 * Step response comparison: underdamped, critically damped, overdamped (Slide 14).
 */
const StepResponsePlot: React.FC<{ state: ActivePlotState }> = ({ state }) => {
  const { w: width, h: height } = state.rect;
  const padL = 78;
  const padR = 42;
  const padT = 132;
  const padB = 96;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const tMax = 0.005; // 5 ms
  const mapX = (t: number) => padL + (t / tMax) * plotW;
  const mapY = (v: number) => padT + plotH - (v / 1.55) * plotH;

  const buildCurve = (rOhm: number) => {
    const arr: string[] = [];
    const maxI = Math.max(1, Math.round(140 * state.sweepProgress));
    for (let i = 0; i <= maxI; i++) {
      const t = (i / 140) * tMax;
      arr.push(`${i === 0 ? 'M' : 'L'} ${mapX(t).toFixed(1)} ${mapY(stepResponseAt(t, rOhm)).toFixed(1)}`);
    }
    return arr.join(' ');
  };

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <text x={44} y={50} fill="#F8FAFC" fontSize={28} fontWeight={700} fontFamily="Cambria, Caladea, Georgia, serif">
        Step response comparison
      </text>
      <text x={44} y={84} fill="#94A3B8" fontSize={19} fontFamily="Calibri, Carlito, system-ui, sans-serif">
        Comparing R = 2.2 Ω (under), R = 6.32 Ω (critical), and R = 10 Ω (overdamped)
      </text>

      {/* Axes and target line */}
      <line x1={padL} y1={mapY(1)} x2={width - padR} y2={mapY(1)} stroke="rgba(148,163,184,0.45)" strokeWidth={1.6} strokeDasharray="6 6" />
      <text x={padL - 12} y={mapY(1) + 5} textAnchor="end" fill="#CBD5E1" fontSize={15}>1.0 V</text>
      <text x={padL - 12} y={mapY(0) + 5} textAnchor="end" fill="#94A3B8" fontSize={15}>0</text>
      <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#CBD5E1" strokeWidth={2} />
      <line x1={padL} y1={padT + plotH} x2={width - padR} y2={padT + plotH} stroke="#CBD5E1" strokeWidth={2} />

      {[1, 2, 3, 4, 5].map((ms) => (
        <text key={ms} x={mapX(ms / 1000)} y={padT + plotH + 26} textAnchor="middle" fill="#94A3B8" fontSize={15}>
          {ms} ms
        </text>
      ))}

      {/* Curves */}
      <path d={buildCurve(2.2)} fill="none" stroke="#F472B6" strokeWidth={3.8} strokeLinecap="round" />
      <path d={buildCurve(criticalResistance())} fill="none" stroke="#34D399" strokeWidth={3.8} strokeLinecap="round" />
      <path d={buildCurve(10)} fill="none" stroke="#22D3EE" strokeWidth={4.8} strokeLinecap="round" />

      {/* Legend pills at bottom */}
      <g transform={`translate(${padL}, ${height - 40})`} fontFamily="Calibri, Carlito, system-ui, sans-serif" fontSize={17} fontWeight={700}>
        <rect x={0} y={-14} width={18} height={5} rx={3} fill="#F472B6" />
        <text x={26} y={-6} fill="#F472B6">Underdamped (ζ = 0.35)</text>
        <rect x={260} y={-14} width={18} height={5} rx={3} fill="#34D399" />
        <text x={286} y={-6} fill="#34D399">Critical (ζ = 1.00)</text>
        <rect x={485} y={-14} width={18} height={5} rx={3} fill="#22D3EE" />
        <text x={511} y={-6} fill="#22D3EE">Overdamped R=10 Ω (ζ = 1.58)</text>
      </g>
    </svg>
  );
};

export const Plot: React.FC<PlotProps> = ({ state }) => {
  if (!state || !state.open) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: state.rect.x,
        top: state.rect.y,
        width: state.rect.w,
        height: state.rect.h,
        borderRadius: 24,
        background: 'linear-gradient(160deg, #0D162E 0%, #080E1E 100%)',
        border: '1.5px solid rgba(148, 163, 184, 0.34)',
        boxShadow: '0 24px 64px rgba(0, 0, 0, 0.62)',
        opacity: state.opacity,
        transform: `translateY(${((1 - state.opacity) * 18).toFixed(1)}px)`,
        overflow: 'hidden',
        zIndex: 42,
        pointerEvents: 'none',
      }}
    >
      {state.kind === 'pole-locus' && <PoleLocusPlot state={state} />}
      {state.kind === 'energy-lc' && <EnergyLcPlot state={state} />}
      {state.kind === 'phasor' && <PhasorPlot state={state} />}
      {state.kind === 'bode' && <BodePlot state={state} />}
      {state.kind === 'step-response' && <StepResponsePlot state={state} />}
    </div>
  );
};
