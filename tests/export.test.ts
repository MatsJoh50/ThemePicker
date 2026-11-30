import { describe, expect, it } from "vitest";
import { derive } from "@/lib/color";
import { exportCode, FORMATS, type Format } from "@/lib/export";
import { DEFAULT_PALETTE } from "@/lib/share";

// Snapshots of the exported code for the default palette. If a change to an export is intended,
// review the new output and update the snapshot with `npx vitest run -u`.
describe("exported code", () => {
  it.each(Object.keys(FORMATS) as Format[])("%s", (format) => {
    expect(exportCode(format, derive(DEFAULT_PALETTE))).toMatchSnapshot();
  });
});
