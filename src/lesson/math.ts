/**
 * Pure circuit mathematics for the series RLC low-pass filter in Signals_Assignment_2.pptx.
 * Default circuit values: R = 10 Ω, L = 1 mH, C = 100 μF.
 *
 * Output voltage is measured across the capacitor C:
 *   H(s) = (1/LC) / (s^2 + (R/L)s + 1/LC) = 10^7 / (s^2 + 10^4 s + 10^7)
 */

export const RLC_DEFAULTS = {
  R: 10, // ohms
  L: 1e-3, // 1 mH
  C: 100e-6, // 100 uF
} as const;

export interface TransferCoefficients {
  numerator: number; // 1 / (L*C)
  a1: number; // R / L
  a0: number; // 1 / (L*C)
}

export interface ComplexNumber {
  re: number;
  im: number;
}

export interface PolesResult {
  rOhm: number;
  discriminant: number;
  regime: 'overdamped' | 'critically-damped' | 'underdamped';
  zeta: number;
  wn: number;
  poles: [ComplexNumber, ComplexNumber];
}

export interface FreqResponsePoint {
  freqHz: number;
  omega: number;
  denomRe: number;
  denomIm: number;
  magnitude: number;
  gainDb: number;
  phaseDeg: number;
}

export function transferCoefficients(
  R: number = RLC_DEFAULTS.R,
  L: number = RLC_DEFAULTS.L,
  C: number = RLC_DEFAULTS.C,
): TransferCoefficients {
  const invLC = 1 / (L * C);
  return {
    numerator: invLC,
    a1: R / L,
    a0: invLC,
  };
}

export function naturalAngularFrequency(
  L: number = RLC_DEFAULTS.L,
  C: number = RLC_DEFAULTS.C,
): number {
  return 1 / Math.sqrt(L * C);
}

export function naturalFrequencyHz(
  L: number = RLC_DEFAULTS.L,
  C: number = RLC_DEFAULTS.C,
): number {
  return naturalAngularFrequency(L, C) / (2 * Math.PI);
}

export function dampingRatio(
  R: number = RLC_DEFAULTS.R,
  L: number = RLC_DEFAULTS.L,
  C: number = RLC_DEFAULTS.C,
): number {
  return (R / 2) * Math.sqrt(C / L);
}

export function criticalResistance(
  L: number = RLC_DEFAULTS.L,
  C: number = RLC_DEFAULTS.C,
): number {
  return 2 * Math.sqrt(L / C);
}

export function qualityFactor(
  R: number = RLC_DEFAULTS.R,
  L: number = RLC_DEFAULTS.L,
  C: number = RLC_DEFAULTS.C,
): number {
  return 1 / (2 * dampingRatio(R, L, C));
}

export function polesForResistance(
  R: number = RLC_DEFAULTS.R,
  L: number = RLC_DEFAULTS.L,
  C: number = RLC_DEFAULTS.C,
): PolesResult {
  const { a1, a0 } = transferCoefficients(R, L, C);
  const disc = a1 * a1 - 4 * a0;
  const wn = naturalAngularFrequency(L, C);
  const zeta = dampingRatio(R, L, C);
  const half = -a1 / 2;

  if (Math.abs(disc) < 1e-4) {
    return {
      rOhm: R,
      discriminant: 0,
      regime: 'critically-damped',
      zeta: 1,
      wn,
      poles: [
        { re: half, im: 0 },
        { re: half, im: 0 },
      ],
    };
  }

  if (disc > 0) {
    const root = Math.sqrt(disc) / 2;
    return {
      rOhm: R,
      discriminant: disc,
      regime: 'overdamped',
      zeta,
      wn,
      poles: [
        { re: half + root, im: 0 }, // slower pole (closer to jω axis)
        { re: half - root, im: 0 }, // faster pole
      ],
    };
  }

  const imag = Math.sqrt(-disc) / 2;
  return {
    rOhm: R,
    discriminant: disc,
    regime: 'underdamped',
    zeta,
    wn,
    poles: [
      { re: half, im: imag },
      { re: half, im: -imag },
    ],
  };
}

export function frequencyResponseAtHz(
  freqHz: number,
  R: number = RLC_DEFAULTS.R,
  L: number = RLC_DEFAULTS.L,
  C: number = RLC_DEFAULTS.C,
): FreqResponsePoint {
  const omega = 2 * Math.PI * freqHz;
  const denomRe = 1 - L * C * omega * omega;
  const denomIm = R * C * omega;
  const denomMag = Math.hypot(denomRe, denomIm);
  const magnitude = 1 / denomMag;
  const gainDb = 20 * Math.log10(magnitude);
  // Second-quadrant safe angle of denominator via atan2
  const phaseDeg = (-Math.atan2(denomIm, denomRe) * 180) / Math.PI;
  return { freqHz, omega, denomRe, denomIm, magnitude, gainDb, phaseDeg };
}

/** Half-power (-3 dB) cutoff frequency for the series RLC low-pass filter. */
export function cutoffFrequencyHz(
  R: number = RLC_DEFAULTS.R,
  L: number = RLC_DEFAULTS.L,
  C: number = RLC_DEFAULTS.C,
): number {
  const wn = naturalAngularFrequency(L, C);
  const zeta = dampingRatio(R, L, C);
  // Solve (1 - x)^2 + 4*zeta^2*x = 2  =>  x^2 + (4*zeta^2 - 2)*x - 1 = 0
  const b = 4 * zeta * zeta - 2;
  const x = (-b + Math.sqrt(b * b + 4)) / 2;
  return (wn * Math.sqrt(x)) / (2 * Math.PI);
}

/** Unit step response v_C(t) for underdamped, critically damped, and overdamped cases. */
export function stepResponseAt(
  tSec: number,
  R: number = RLC_DEFAULTS.R,
  L: number = RLC_DEFAULTS.L,
  C: number = RLC_DEFAULTS.C,
): number {
  if (tSec <= 0) return 0;
  const { regime, poles, wn, zeta } = polesForResistance(R, L, C);

  if (regime === 'overdamped') {
    const s1 = poles[0].re;
    const s2 = poles[1].re;
    return 1 - (s2 * Math.exp(s1 * tSec) - s1 * Math.exp(s2 * tSec)) / (s2 - s1);
  }

  if (regime === 'critically-damped') {
    return 1 - (1 + wn * tSec) * Math.exp(-wn * tSec);
  }

  // Underdamped
  const sigma = zeta * wn;
  const wd = wn * Math.sqrt(Math.max(1e-12, 1 - zeta * zeta));
  return 1 - Math.exp(-sigma * tSec) * (Math.cos(wd * tSec) + (sigma / wd) * Math.sin(wd * tSec));
}
