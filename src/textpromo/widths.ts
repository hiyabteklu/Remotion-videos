// Deterministic character width approximation for both Latin and Ethiopic (Amharic) scripts
// so headlines never overflow safe horizontal margins on 1080px vertical frames.
const ASCII_W = [
  0.28, 0.28, 0.44, 0.58, 0.55, 0.88, 0.66, 0.24, 0.34, 0.34, 0.48, 0.56, 0.28, 0.38, 0.28, 0.42,
  0.58, 0.44, 0.56, 0.56, 0.58, 0.56, 0.56, 0.54, 0.56, 0.56, 0.28, 0.28, 0.54, 0.56, 0.54, 0.52,
  0.88, 0.68, 0.66, 0.68, 0.7, 0.6, 0.56, 0.72, 0.7, 0.3, 0.54, 0.66, 0.56, 0.86, 0.72, 0.74,
  0.64, 0.74, 0.66, 0.62, 0.6, 0.7, 0.66, 0.92, 0.66, 0.64, 0.6, 0.34, 0.42, 0.34, 0.52, 0.48,
  0.34, 0.56, 0.58, 0.54, 0.58, 0.56, 0.36, 0.58, 0.58, 0.26, 0.28, 0.54, 0.26, 0.86, 0.58, 0.58,
  0.58, 0.58, 0.38, 0.52, 0.38, 0.58, 0.54, 0.78, 0.54, 0.54, 0.5, 0.36, 0.26, 0.36, 0.56,
];

export const isEthiopicChar = (code: number): boolean =>
  (code >= 0x1200 && code <= 0x137f) ||
  (code >= 0x1380 && code <= 0x139f) ||
  (code >= 0x2d80 && code <= 0x2ddf);

export const charW = (c: string): number => {
  const code = c.charCodeAt(0);
  if (isEthiopicChar(code)) return 0.76;
  if (code >= 32 && code <= 126) return ASCII_W[code - 32] ?? 0.56;
  return 0.62;
};

export const fitTextSize = (text: string, maxW = 900, cap = 150, min = 28): number => {
  const em = Array.from(text).reduce((sum, ch) => sum + charW(ch), 0);
  const computed = Math.floor(maxW / Math.max(em, 0.5));
  return Math.max(min, Math.min(cap, computed));
};
