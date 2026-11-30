"use client";
import type { KeyboardEvent, PointerEvent } from "react";
import { goldenColours, hsvToHex, type Hsv, type Mood } from "@/lib/color";

const RADIUS = 100;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

type Props = { value: Hsv; mood: Mood; onChange: (value: Hsv) => void };

// Angle is the hue, distance from the centre is the saturation. Brightness has its own slider.
export default function ColorWheel({ value, mood, onChange }: Props) {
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
  const [base, main, accent] = goldenColours(value, mood);
  // The picked colour is drawn last so that it stays on top.
  const dots = [[base, 60], [accent, 10], [main, 30]] as const;

  return (
    <>
      <div
        className="wheelwrap" tabIndex={0} role="group"
        aria-label="Colour wheel. Left and right change the hue, up and down change the saturation."
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); pick(e); }}
        onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) pick(e); }}
        onKeyDown={key}
      >
        <div className="wheel" />
        <div className="shade" style={{ opacity: 1 - value.v }} />
        {dots.map(([colour, share]) => {
          const a = (colour.h * Math.PI) / 180;
          // Rounded so server and browser render identical markup.
          const left = (RADIUS + RADIUS * colour.s * Math.sin(a)).toFixed(2);
          const top = (RADIUS - RADIUS * colour.s * Math.cos(a)).toFixed(2);
          return (
            <div key={share} className={share === 30 ? "dot main" : "dot"} style={{ left: `${left}px`, top: `${top}px`, background: hsvToHex(colour) }}>
              {share}
            </div>
          );
        })}
      </div>
      <label className="brightness">
        Brightness
        <input type="range" min={0} max={100} value={Math.round(value.v * 100)} onChange={(e) => onChange({ ...value, v: Number(e.target.value) / 100 })} />
      </label>
    </>
  );
}
