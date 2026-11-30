import type { Derived } from "./color";

export const FORMATS = {
  css: "CSS variables",
  scss: "SCSS",
  bootstrap: "Bootstrap 5 (Sass)",
  tailwind: "Tailwind v4",
  material: "Material 3 (starter tokens)",
} as const;
export type Format = keyof typeof FORMATS;

const lines = (o: Record<string, string>, prefix: string, indent = "  ") =>
  Object.entries(o).map(([k, v]) => `${indent}${prefix}${k}: ${v};`).join("\n");

export function exportCode(format: Format, d: Derived): string {
  const tokens = { base: d.bg, support: d.sec, accent: d.acc, text: d.text };
  switch (format) {
    case "scss":
      return lines(tokens, "$", "");
    case "bootstrap":
      return (
        "// Set these before importing Bootstrap\n" +
        lines({ primary: d.acc, secondary: d.sec, "body-bg": d.bg, "body-color": d.text }, "$", "") +
        '\n\n@import "bootstrap/scss/bootstrap";'
      );
    case "tailwind":
      return `@import "tailwindcss";\n\n@theme {\n${lines(tokens, "--color-")}\n}`;
    case "material":
      return `/* Starter set, not a full Material scheme */\n:root {\n${lines(
        { primary: d.acc, "on-primary": d.onacc, secondary: d.sec, "on-secondary": d.onsec, surface: d.bg, "on-surface": d.text },
        "--md-sys-color-",
      )}\n}`;
    default:
      return `:root {\n${lines(tokens, "--")}\n}`;
  }
}
