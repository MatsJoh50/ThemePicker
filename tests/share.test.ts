import { describe, expect, it } from "vitest";
import { BLOCK_IDS } from "@/lib/blocks";
import { buildShareQuery, DEFAULT_PALETTE, parseShare } from "@/lib/share";

// Share links may already be saved or sent to other people.
// These tests pin the link format so a change that would break old links fails here.

describe("share link format", () => {
  it("reads a fixed custom-layout link", () => {
    expect(parseShare({ c: "f7f3ec-2F4B5C-E07A5F", v: "custom", l: "kpi.f,bars.h,todo.h" })).toEqual({
      palette: ["#F7F3EC", "#2F4B5C", "#E07A5F"],
      view: "custom",
      layout: [
        { id: "kpi", full: true },
        { id: "bars", full: false },
        { id: "todo", full: false },
      ],
    });
  });

  it("writes the same fixed link", () => {
    const layout = [
      { id: "kpi", full: true },
      { id: "bars", full: false },
      { id: "todo", full: false },
    ] as const;
    expect(buildShareQuery(["#F7F3EC", "#2F4B5C", "#E07A5F"], "custom", [...layout])).toBe(
      "c=F7F3EC-2F4B5C-E07A5F&v=custom&l=kpi.f,bars.h,todo.h",
    );
  });

  it("leaves out the layout for views that are not custom", () => {
    expect(buildShareQuery(DEFAULT_PALETTE, "blog", [{ id: "kpi", full: true }])).toBe("c=F7F3EC-2F4B5C-E07A5F&v=blog");
    expect(parseShare({ c: "F7F3EC-2F4B5C-E07A5F", v: "blog" }).layout).toBeNull();
  });

  it("ignores invalid values instead of failing", () => {
    expect(parseShare({ c: "nothex-00-11", v: "nope", l: "kpi.f,unknown.h,,bars" })).toEqual({
      palette: DEFAULT_PALETTE,
      view: "biz",
      layout: [
        { id: "kpi", full: true },
        { id: "bars", full: false },
      ],
    });
  });
});

describe("block ids", () => {
  // These ids appear in shared links. Adding a block is fine; removing or renaming one breaks old links.
  const LINKED_IDS = ["kpi", "bars", "donut", "table", "list", "text", "image", "quote", "divider", "calendar", "todo", "notes", "button"];

  it.each(LINKED_IDS)("still has the block id %s", (id) => {
    expect(BLOCK_IDS).toContain(id);
  });
});
