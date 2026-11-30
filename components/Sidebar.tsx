"use client";
import { useState } from "react";
import ColorWheel from "./ColorWheel";
import { PRESETS, autoBase, contrast, readableOn, hexToHsv, isHex, safeBase, suggestSupport, supportForMood, wheelPalette, type Derived, type Hsv, type Mood, type Palette } from "@/lib/color";
import { FORMATS, exportCode, type Format } from "@/lib/export";

const ROLES = [["60% Base", "Backgrounds"], ["30% Support", "Header, panels"], ["10% Accent", "Buttons, highlights"]];

function Swatch({ name, colours, onPick }: { name: string; colours: Palette; onPick: (p: Palette) => void }) {
  return (
    <button onClick={() => onPick(colours)}>
      <span className="chip">{colours.map((c, i) => <i key={i} style={{ background: c }} />)}</span>
      {name}
    </button>
  );
}

function HexInput({ value, label, onChange }: { value: string; label: string; onChange: (v: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      type="text" maxLength={7} aria-label={label} value={draft ?? value}
      onChange={(e) => {
        setDraft(e.target.value);
        let v = e.target.value.trim();
        if (!v.startsWith("#")) v = "#" + v;
        if (isHex(v)) onChange(v.toUpperCase());
      }}
      onBlur={() => setDraft(null)}
    />
  );
}

type Props = {
  palette: Palette;
  derived: Derived;
  onPalette: (p: Palette) => void;
  saved: Palette[];
  onSave: () => string;
  onShare: () => Promise<{ url: string; copied: boolean }>;
};

export default function Sidebar({ palette, derived, onPalette, saved, onSave, onShare }: Props) {
  const [tab, setTab] = useState<"presets" | "wheel">("presets");
  const [base, setBase] = useState<Hsv>(() => hexToHsv(palette[0]));
  const [main, setMain] = useState<Hsv>(() => hexToHsv(palette[1]));
  const [mood, setMood] = useState<Mood>("light");
  // "auto": the background follows the support colour by the golden angle.
  // "choose": the background is picked from the ring and stays put while you drag.
  const [bgMode, setBgMode] = useState<"auto" | "choose">("auto");
  const [format, setFormat] = useState<Format>("css");
  const [message, setMessage] = useState("");
  const [share, setShare] = useState<{ url: string; copied: boolean; query: string } | null>(null);

  const apply = (b: Hsv, s: Hsv) => { setBase(b); setMain(s); onPalette(wheelPalette(b, s)); };
  const drag = (next: Hsv) => apply(bgMode === "auto" ? autoBase(next, mood) : base, next);
  // Choosing a background also suggests its golden-angle support colour.
  const chooseBase = (b: Hsv) => apply(b, suggestSupport(b, mood));
  // Switching mood keeps both hues and moves them to safe values for the new mood.
  const switchMood = (m: Mood) => {
    const s = supportForMood(main, m);
    setMood(m);
    apply(bgMode === "auto" ? autoBase(s, m) : safeBase(base.h, m), s);
  };
  // Switching to automatic recalculates the background at once; switching to choose waits for a pick.
  const switchBgMode = (next: "auto" | "choose") => {
    setBgMode(next);
    if (next === "auto") apply(autoBase(main, mood), main);
  };
  // Opening the wheel starts from the current colours and changes nothing until you pick.
  const openWheel = () => {
    if (tab === "wheel") return;
    setBase(hexToHsv(palette[0]));
    setMain(hexToHsv(palette[1]));
    setMood(readableOn(palette[0]) === "#FFFFFF" ? "dark" : "light");
    setTab("wheel");
  };
  const code = exportCode(format, derived);

  const checks: [string, number, number][] = [
    ["Body text on base", contrast(derived.text, derived.bg), 4.5],
    ["Text on support", contrast(derived.onsec, derived.sec), 4.5],
    ["Text on accent", contrast(derived.onacc, derived.acc), 4.5],
    ["Support vs base", contrast(derived.sec, derived.bg), 3],
    ["Accent vs base", contrast(derived.acc, derived.bg), 3],
  ];

  const copyCode = async () => {
    try { await navigator.clipboard.writeText(code); setMessage("Code copied."); }
    catch { setMessage("Select the code below and copy it."); }
  };

  return (
    <aside>
      <h1>Palette Tester</h1>
      <div className="ratio">
        {palette.map((c, i) => (
          <div key={i} style={{ flex: [6, 3, 1][i], minWidth: 30, background: c, color: [derived.text, derived.onsec, derived.onacc][i] }}>{[60, 30, 10][i]}</div>
        ))}
      </div>

      <h2>Share</h2>
      <button className="btn" onClick={async () => setShare({ ...(await onShare()), query: palette.join() })}>Copy share link</button>
      {share && share.query === palette.join() && (
        <>
          <p role="status" style={{ fontSize: 12, margin: "6px 0" }}>{share.copied ? "Link copied." : "Copy the link below."}</p>
          <input className="link" readOnly value={share.url} aria-label="Share link" onFocus={(e) => e.target.select()} />
        </>
      )}

      <h2>Your colours</h2>
      {ROLES.map(([title, help], i) => {
        const set = (v: string) => onPalette(palette.with(i, v) as Palette);
        return (
          <div className="pick" key={title}>
            <input type="color" aria-label={`${title} picker`} value={palette[i].toLowerCase()} onChange={(e) => set(e.target.value.toUpperCase())} />
            <span><b>{title}</b><br /><small>{help}</small></span>
            <HexInput label={`${title} hex code`} value={palette[i]} onChange={set} />
          </div>
        );
      })}

      <h2>Start from</h2>
      <div className="tabs">
        <button aria-pressed={tab === "presets"} onClick={() => setTab("presets")}>Preset themes</button>
        <button aria-pressed={tab === "wheel"} onClick={openWheel}>Golden wheel</button>
      </div>
      {tab === "presets" ? (
        <div className="presets" style={{ marginTop: 8 }}>
          {Object.entries(PRESETS).map(([name, colours]) => <Swatch key={name} name={name} colours={colours} onPick={onPalette} />)}
        </div>
      ) : (
        <div style={{ marginTop: 10 }}>
          <div className="tabs" role="group" aria-labelledby="bg-mode" style={{ alignItems: "center" }}>
            <span id="bg-mode" style={{ fontSize: 13 }}>60% background:</span>
            <button aria-pressed={bgMode === "auto"} onClick={() => switchBgMode("auto")}>Auto</button>
            <button aria-pressed={bgMode === "choose"} onClick={() => switchBgMode("choose")}>Choose</button>
          </div>
          <ColorWheel base={base} value={main} mood={mood} showRing={bgMode === "choose"} onBase={chooseBase} onChange={drag} />
          <p style={{ fontSize: 12, margin: "6px 0", textAlign: "center" }}>
            {bgMode === "auto" ? (
              <>Drag on the wheel to pick your 30% colour. The 60% background and 10% accent follow, spaced by the golden angle (137.5°).</>
            ) : (
              <>1. Pick a 60% background from the ring. Its golden-angle 30% colour is suggested for you.<br />2. Drag on the wheel to adjust the 30% colour. The background stays put, and the 10% accent follows by the golden angle (137.5°).</>
            )}
          </p>
          <div className="tabs">
            {(["light", "dark"] as const).map((m) => (
              <button key={m} aria-pressed={mood === m} onClick={() => switchMood(m)}>{m === "light" ? "Light base" : "Dark base"}</button>
            ))}
          </div>
        </div>
      )}

      <h2>Readability</h2>
      <div className="checks">
        {checks.map(([label, ratio, min]) => (
          <div key={label}><span>{label}</span><span>{ratio >= min ? "✅" : "⚠️"} {ratio.toFixed(1)}:1</span></div>
        ))}
      </div>

      <h2>Keep it</h2>
      <button className="btn" onClick={() => setMessage(onSave())}>Save palette</button>
      <div className="presets" style={{ marginTop: 8 }}>
        {saved.map((p, i) => <Swatch key={i} name={`Saved ${i + 1}`} colours={p} onPick={onPalette} />)}
      </div>

      <h2>Export code</h2>
      <select id="fmt" aria-label="Export format" value={format} onChange={(e) => { setFormat(e.target.value as Format); setMessage(""); }}>
        {Object.entries(FORMATS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      <button className="btn" onClick={copyCode}>Copy code</button>
      <textarea className="out" readOnly value={code} aria-label="Exported code" />
      <p role="status" style={{ fontSize: 12 }}>{message}</p>
    </aside>
  );
}
