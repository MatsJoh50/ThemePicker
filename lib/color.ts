export type Palette = [string, string, string]; // base 60%, support 30%, accent 10%
export type Mood = "soft" | "bold" | "dark";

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

export function hsl(h: number, s: number, l: number) {
  s /= 100;
  l /= 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return toHex([f(0), f(8), f(4)]);
}

export const goldenHues = (hue: number) => [0, 1, 2].map((i) => (hue + i * 137.508) % 360);

export function goldenPalette(hue: number, mood: Mood): Palette {
  const [a, b, c] = goldenHues(hue);
  const moods: Record<Mood, Palette> = {
    soft: [hsl(a, 35, 95), hsl(b, 35, 32), hsl(c, 68, 48)],
    bold: [hsl(a, 60, 96), hsl(b, 70, 28), hsl(c, 90, 50)],
    dark: [hsl(a, 25, 10), hsl(b, 30, 23), hsl(c, 80, 62)],
  };
  return moods[mood];
}
