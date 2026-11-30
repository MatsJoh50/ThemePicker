import { describe, expect, it } from "vitest";
import { accentFor, autoBase, safeBase, suggestSupport } from "@/lib/color";

// The golden-angle spacing between the three roles (see CLAUDE.md).
const GOLDEN = 137.508;
const hueGap = (from: number, to: number) => (((to - from) % 360) + 360) % 360;

describe("golden-angle spacing", () => {
  it.each([0, 45, 200, 359])("support at %i°: accent is one golden angle on", (h) => {
    expect(hueGap(h, accentFor({ h, s: 0.5, v: 0.5 }).h)).toBeCloseTo(GOLDEN, 3);
  });

  it.each([0, 45, 200, 359])("Auto with support at %i°: background is two golden angles on", (h) => {
    expect(hueGap(h, autoBase({ h, s: 0.5, v: 0.5 }, "light").h)).toBeCloseTo((2 * GOLDEN) % 360, 3);
  });

  it.each([0, 90, 210])("Choose with background at %i°: suggested support is two golden angles back", (h) => {
    expect(hueGap(suggestSupport(safeBase(h, "dark"), "dark").h, h)).toBeCloseTo((2 * GOLDEN) % 360, 3);
  });
});
