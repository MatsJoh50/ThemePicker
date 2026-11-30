"use client";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import Sidebar from "./Sidebar";
import CustomBuilder, { newItem, type Item } from "./CustomBuilder";
import { Blog, Business, Planner } from "./mocks";
import { derive, isHex, type Palette } from "@/lib/color";
import { isBlockId } from "@/lib/blocks";
import { DEFAULT_LAYOUT, MAX_BLOCKS, VIEWS, buildShareQuery, type LayoutItem, type SharedState, type View } from "@/lib/share";

// Stable keys for the first render, so server and browser markup match.
const toItems = (layout: LayoutItem[]) => layout.map((x, i) => newItem(x.id, x.full, `initial-${i}`));

function readStorage(key: string): unknown[] | null {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "null");
    return Array.isArray(value) ? value : null;
  } catch { return null; }
}
function writeStorage(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}

export default function ThemePicker({ initial }: { initial: SharedState }) {
  const [palette, setPalette] = useState<Palette>(initial.palette);
  const [view, setView] = useState<View>(initial.view);
  const [items, setItems] = useState<Item[]>(() => toItems(initial.layout ?? DEFAULT_LAYOUT));
  const [saved, setSaved] = useState<Palette[]>([]);

  useEffect(() => {
    const palettes = readStorage("palettes");
    if (palettes) setSaved(palettes.filter((p): p is Palette => Array.isArray(p) && p.length === 3 && p.every((c) => typeof c === "string" && isHex(c))));
    // A layout from a shared link wins over the one stored in this browser.
    if (initial.layout) return;
    const stored = readStorage("themepicker-layout");
    if (stored)
      setItems(toItems((stored as LayoutItem[]).filter((x) => x && isBlockId(x.id)).slice(0, MAX_BLOCKS)));
  }, [initial.layout]);

  // Only stored when the user edits, so just opening a link never overwrites their layout.
  const changeItems = (next: Item[]) => {
    setItems(next);
    writeStorage("themepicker-layout", next.map(({ id, full }) => ({ id, full })));
  };

  const save = () => {
    const next = [...saved, palette];
    setSaved(next);
    return writeStorage("palettes", next) ? "Saved in this browser." : "Saved until you close the page.";
  };

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}?${buildShareQuery(palette, view, items)}`;
    try { await navigator.clipboard.writeText(url); return { url, copied: true }; }
    catch { return { url, copied: false }; }
  };

  const derived = derive(palette);
  const vars = Object.fromEntries(Object.entries(derived).map(([k, v]) => [`--${k}`, v])) as CSSProperties;

  const frame = (children: ReactNode) => (
    <div className="mock">
      <div className="nav"><strong>Your Project</strong><span>Home · About · Contact</span><button className="cta">Get started</button></div>
      <div className="content">{children}</div>
    </div>
  );

  return (
    <div className="app" style={vars}>
      <Sidebar key="sidebar" palette={palette} derived={derived} onPalette={setPalette} saved={saved} onSave={save} onShare={share} />
      <main>
        <div className="top">
          <div className="tabs">
            {(Object.keys(VIEWS) as View[]).map((v) => (
              <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>{VIEWS[v]}</button>
            ))}
          </div>
        </div>
        {/* All views stay mounted so typed notes and ticked boxes survive switching tabs. */}
        <div hidden={view === "custom"}>
          {frame(
            <>
              <section hidden={view !== "biz"}><Business /></section>
              <section id="blog" hidden={view !== "blog"}><Blog /></section>
              <section hidden={view !== "plan"}><Planner /></section>
            </>,
          )}
        </div>
        <div hidden={view !== "custom"}>
          <CustomBuilder items={items} onChange={changeItems} frame={frame} />
        </div>
      </main>
    </div>
  );
}
