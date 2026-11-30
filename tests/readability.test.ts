import { describe, expect, it } from "vitest";
import { BASE_HUES, autoBase, derive, readabilityChecks, safeBase, suggestSupport, supportForMood, wheelPalette, type Palette } from "@/lib/color";

/** The checks a palette fails, as "label ratio < min". Empty when it passes. */
const failures = (p: Palette) =>
  readabilityChecks(derive(p))
    .filter(([, ratio, min]) => ratio < min)
    .map(([label, ratio, min]) => `${label} ${ratio.toFixed(2)} < ${min}`);

describe("readability of the palettes the golden wheel suggests in Choose mode", () => {
  for (const mood of ["light", "dark"] as const) {
    it.each(BASE_HUES)(`${mood} background at hue %i° passes every check`, (h) => {
      const base = safeBase(h, mood);
      const palette = wheelPalette(base, suggestSupport(base, mood));
      expect(failures(palette), palette.join(" ")).toEqual([]);
    });
  }
});

describe("readability of Auto mode at every support hue", () => {
  const HUES = Array.from({ length: 360 }, (_, h) => h);
  for (const mood of ["light", "dark"] as const) {
    it(`${mood}: all 360 hues pass every check`, () => {
      const failing = HUES.flatMap((h) => {
        const support = supportForMood({ h, s: 0, v: 0 }, mood);
        const palette = wheelPalette(autoBase(support, mood), support);
        const f = failures(palette);
        return f.length ? [`hue ${h}° (${palette.join(" ")}): ${f.join(", ")}`] : [];
      });
      expect(failing).toEqual([]);
    });
  }
});
