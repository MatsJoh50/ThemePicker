export type Palette = [string, string, string]; // base 60%, support 30%, accent 10%
export type Mood = "light" | "dark";
export type Hsv = { h: number; s: number; v: number }; // h in degrees, s and v from 0 to 1

export const PRESETS: Record<string, Palette> = {
  "Warm paper": ["#F7F3EC", "#2F4B5C", "#E07A5F"],
  Corporate: ["#F5F7FA", "#1E3A5F", "#F2A900"],
  Forest: ["#F3F1E7", "#2E5A44", "#C8702F"],
  Nordic: ["#ECEFF1", "#546E7A", "#B23A48"],
  Pastel: ["#FFF7F8", "#B8C9E8", "#8E4A9E"],
  "Mono + pop": ["#FAFAFA", "#2B2B2B", "#E63946"],
  "Dark ocean": ["#0F1B26", "#1F3B4D", "#3ED6C0"],
  "Dark plum": ["#1B1420", "#3D2A4A", "#FFB454"],
};

export const isHex = (v: string) => /^#[0-9a-f]{6}$/i.test(v);

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (a: number[]) =>
  "#" + a.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();
const mix = (a: string, b: string, t: number) => {
  const y = rgb(b);
  return toHex(rgb(a).map((v, i) => v + (y[i] - v) * t));
};
const luminance = (h: string) => {
  const [r, g, b] = rgb(h).map((v) => {
    v /= 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
export const readableOn = (bg: string) =>
  contrast(bg, "#FFFFFF") >= contrast(bg, "#000000") ? "#FFFFFF" : "#000000";

export function derive([bg, sec, acc]: Palette) {
  const dark = readableOn(bg) === "#FFFFFF";
  let text = mix(sec, readableOn(bg), 0.8);
  if (contrast(text, bg) < 7) text = readableOn(bg);
  const card = mix(bg, "#FFFFFF", dark ? 0.06 : 0.6);
  let muted = mix(text, bg, 0.3);
  if (contrast(muted, bg) < 4.5) muted = text;
  let acctext = acc;
  for (let t = 0.1; t <= 1 && (contrast(acctext, bg) < 4.5 || contrast(acctext, card) < 4.5); t += 0.1)
    acctext = mix(acc, readableOn(bg), t);
  return {
    bg, sec, acc, text, card, muted, acctext,
    onsec: readableOn(sec),
    onacc: readableOn(acc),
    line: mix(bg, text, 0.16),
  };
}
export type Derived = ReturnType<typeof derive>;

/** The readability checks shown in the sidebar: label, contrast ratio and the minimum that passes. */
export function readabilityChecks(d: Derived): [string, number, number][] {
  return [
    ["Body text on base", contrast(d.text, d.bg), 4.5],
    ["Text on support", contrast(d.onsec, d.sec), 4.5],
    ["Text on accent", contrast(d.onacc, d.acc), 4.5],
    ["Support vs base", contrast(d.sec, d.bg), 3],
    ["Accent vs base", contrast(d.acc, d.bg), 3],
  ];
}

export function hsvToHex({ h, s, v }: Hsv) {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return 255 * v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1)));
  };
  return toHex([f(5), f(3), f(1)]);
}

export function hexToHsv(hex: string): Hsv {
  const [r, g, b] = rgb(hex).map((x) => x / 255);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d) h = max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max };
}

const GOLDEN = 137.508;
const turn = (h: number, degrees: number) => (((h + degrees) % 360) + 360) % 360;

// Saturation and brightness that keep a background calm and easy to read on.
// Saturation is high enough that the hues can still be told apart.
const SAFE_BASE: Record<Mood, { s: number; v: number }> = {
  light: { s: 0.1, v: 0.97 },
  dark: { s: 0.55, v: 0.13 },
};
// Starting saturation and brightness for a suggested support colour, chosen to pass "Support vs base".
const SUGGESTED_SUPPORT: Record<Mood, { s: number; v: number }> = {
  light: { s: 0.55, v: 0.45 },
  dark: { s: 0.5, v: 0.75 },
};

export const BASE_HUES = Array.from({ length: 12 }, (_, i) => i * 30);

/** A safe background for this hue and mood. */
export const safeBase = (h: number, mood: Mood): Hsv => ({ h, ...SAFE_BASE[mood] });

/** The golden-angle support colour for a background: base hue minus two golden angles. */
export const suggestSupport = (base: Hsv, mood: Mood): Hsv => ({ h: turn(base.h, -2 * GOLDEN), ...SUGGESTED_SUPPORT[mood] });

/** Automatic background: a safe background two golden angles round from the support colour. */
export const autoBase = (support: Hsv, mood: Mood): Hsv => safeBase(turn(support.h, 2 * GOLDEN), mood);

/** Moves a support colour to the suggested saturation and brightness for a mood, keeping its hue. */
export const supportForMood = (support: Hsv, mood: Mood): Hsv => ({ h: support.h, ...SUGGESTED_SUPPORT[mood] });

/** The accent follows the support colour by one golden angle. */
export const accentFor = (support: Hsv): Hsv => ({ ...support, h: turn(support.h, GOLDEN) });

/** Base 60%, support 30%, accent 10%. The background and support colour are used unchanged. */
export const wheelPalette = (base: Hsv, support: Hsv) => [base, support, accentFor(support)].map(hsvToHex) as Palette;
