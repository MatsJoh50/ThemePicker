"use client";
import type { KeyboardEvent, PointerEvent } from "react";
import { goldenHues, hsl } from "@/lib/color";

export default function ColorWheel({ hue, onChange }: { hue: number; onChange: (hue: number) => void }) {
  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const angle = Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2));
    onChange(((angle * 180) / Math.PI + 360) % 360);
  };
  const key = (e: KeyboardEvent) => {
    const step = ({ ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 } as Record<string, number>)[e.key];
    if (!step) return;
    e.preventDefault();
    onChange((hue + step + 360) % 360);
  };
  return (
    <div
      className="wheelwrap" tabIndex={0} role="slider" aria-label="Base hue, use arrow keys"
      aria-valuemin={0} aria-valuemax={359} aria-valuenow={Math.round(hue)}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); pick(e); }}
      onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) pick(e); }}
      onKeyDown={key}
    >
      <div className="wheel" />
      {goldenHues(hue).map((h, i) => {
        const a = (h * Math.PI) / 180;
        // Rounded so server and browser render identical markup.
        const left = (100 + 76 * Math.sin(a)).toFixed(2);
        const top = (100 - 76 * Math.cos(a)).toFixed(2);
        return (
          <div key={i} className="dot" style={{ left: `${left}px`, top: `${top}px`, background: hsl(h, 75, 50) }}>
            {[60, 30, 10][i]}
          </div>
        );
      })}
    </div>
  );
}
