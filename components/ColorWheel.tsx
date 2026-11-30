"use client";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { BASE_HUES, accentFor, hsvToHex, safeBase, type Hsv, type Mood } from "@/lib/color";

const RADIUS = 100;
// The background swatches sit in a ring just outside the wheel.
const CHIP = 28;
const RING = RADIUS + 6 + CHIP / 2;
const AREA = 2 * (RING + CHIP / 2);
const clamp = (x: number) => Math.min(1, Math.max(0, x));
// Rounded so server and browser render identical markup.
const at = (h: number, r: number, centre: number) => {
  const a = (h * Math.PI) / 180;
  return { left: `${(centre + r * Math.sin(a)).toFixed(2)}px`, top: `${(centre - r * Math.cos(a)).toFixed(2)}px` };
};

type Props = {
  base: Hsv;
  value: Hsv;
  mood: Mood;
  showRing: boolean;
  onBase: (base: Hsv) => void;
  onChange: (value: Hsv) => void;
};

// Angle is the hue, distance from the centre is the saturation. Brightness has its own slider.
// When shown, the ring of swatches around the wheel offers safe backgrounds for the current mood.
// The area keeps its size when the ring is hidden, so the layout does not jump.
export default function ColorWheel({ base, value, mood, showRing, onBase, onChange }: Props) {
  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2;
    const y = e.clientY - r.top - r.height / 2;
    const h = ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360;
    onChange({ ...value, h, s: clamp(Math.hypot(x, y) / (r.width / 2)) });
  };
  const key = (e: KeyboardEvent) => {
    const next: Record<string, Hsv> = {
      ArrowRight: { ...value, h: (value.h + 5) % 360 },
      ArrowLeft: { ...value, h: (value.h + 355) % 360 },
      ArrowUp: { ...value, s: clamp(value.s + 0.05) },
      ArrowDown: { ...value, s: clamp(value.s - 0.05) },
    };
    if (!next[e.key]) return;
    e.preventDefault();
    onChange(next[e.key]);
  };
  const baseHex = hsvToHex(base);
  // The picked colour is drawn last so that it stays on top.
  const dots = [[base, 60], [accentFor(value), 10], [value, 30]] as const;

  return (
    <>
      <div className="wheelarea" style={{ width: AREA, height: AREA }}>
        {showRing && BASE_HUES.map((h) => {
          const chip = hsvToHex(safeBase(h, mood));
          return (
            <button
              key={h} type="button" className="basechip" style={{ ...at(h, RING, AREA / 2), "--chip": chip } as CSSProperties}
              aria-pressed={chip === baseHex} aria-label={`${mood === "light" ? "Light" : "Dark"} background ${chip}`} title={chip}
              onClick={() => onBase(safeBase(h, mood))}
            />
          );
        })}
        <div
          className="wheelwrap" tabIndex={0} role="group" style={{ left: AREA / 2 - RADIUS, top: AREA / 2 - RADIUS }}
          aria-label="Colour wheel for the 30% support colour. Left and right change the hue, up and down change the saturation."
          // preventDefault stops a mouse press from starting a text selection. Without it, the next
          // press lands on that selection, the browser starts a drag-and-drop and cancels the drag.
          // It also stops the press from focusing the wheel, so focus it here for the arrow keys.
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.focus();
            e.currentTarget.setPointerCapture(e.pointerId);
            pick(e);
          }}
          onDragStart={(e) => e.preventDefault()}
          onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) pick(e); }}
          onKeyDown={key}
        >
          <div className="wheel" />
          <div className="shade" style={{ opacity: 1 - value.v }} />
          {dots.map(([colour, share]) => (
            <div key={share} className={share === 30 ? "dot main" : "dot"} style={{ ...at(colour.h, RADIUS * colour.s, RADIUS), background: hsvToHex(colour) }}>
              {share}
            </div>
          ))}
        </div>
      </div>
      <label className="brightness">
        Brightness
        <input type="range" min={0} max={100} value={Math.round(value.v * 100)} onChange={(e) => onChange({ ...value, v: Number(e.target.value) / 100 })} />
      </label>
    </>
  );
}
