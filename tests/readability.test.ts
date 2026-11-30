import { describe, expect, it } from "vitest";
import { BASE_HUES, derive, readabilityChecks, safeBase, suggestSupport, wheelPalette, type Palette } from "@/lib/color";

/** The checks a palette fails, as "label ratio < min". Empty when it passes. */
const failures = (p: Palette) =>
  readabilityChecks(derive(p))
    .filter(([, ratio, min]) => ratio < min)
    .map(([label, ratio, min]) => `${label} ${ratio.toFixed(2)} < ${min}`);

describe("readability of the palettes the golden wheel suggests", () => {
  for (const mood of ["light", "dark"] as const) {
    it.each(BASE_HUES)(`${mood} background at hue %i° passes every check`, (h) => {
      const base = safeBase(h, mood);
      const palette = wheelPalette(base, suggestSupport(base, mood));
      expect(failures(palette), palette.join(" ")).toEqual([]);
    });
  }
});
