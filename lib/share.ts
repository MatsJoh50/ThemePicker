import { PRESETS, isHex, type Palette } from "./color";
import { isBlockId, type BlockId } from "./blocks";

export const VIEWS = { biz: "Business", blog: "Blog", plan: "Planner", custom: "Custom" } as const;
export type View = keyof typeof VIEWS;
export type LayoutItem = { id: BlockId; full: boolean };

export const MAX_BLOCKS = 40;
export const DEFAULT_PALETTE: Palette = PRESETS["Warm paper"];
export const DEFAULT_LAYOUT: LayoutItem[] = [
  { id: "kpi", full: true },
  { id: "bars", full: false },
  { id: "todo", full: false },
];

export type SharedState = { palette: Palette; view: View; layout: LayoutItem[] | null };
export type Query = Record<string, string | string[] | undefined>;

/** Reads ?c=RRGGBB-RRGGBB-RRGGBB&v=view&l=kpi.f,bars.h. Invalid values are ignored. */
export function parseShare(query: Query): SharedState {
  const get = (k: string) => (typeof query[k] === "string" ? (query[k] as string) : undefined);

  const colours = get("c")?.split("-").map((x) => "#" + x.toUpperCase());
  const palette =
    colours?.length === 3 && colours.every(isHex) ? (colours as Palette) : DEFAULT_PALETTE;

  const v = get("v");
  const view: View = v && Object.hasOwn(VIEWS, v) ? (v as View) : "biz";

  const l = get("l");
  const layout =
    l === undefined
      ? null
      : l.split(",").slice(0, MAX_BLOCKS).flatMap((part) => {
          const [id, width] = part.split(".");
          return isBlockId(id) ? [{ id, full: width === "f" }] : [];
        });

  return { palette, view, layout };
}

export function buildShareQuery(palette: Palette, view: View, layout: LayoutItem[]) {
  let query = `c=${palette.map((x) => x.slice(1)).join("-")}&v=${view}`;
  if (view === "custom") query += `&l=${layout.map((i) => `${i.id}.${i.full ? "f" : "h"}`).join(",")}`;
  return query;
}
