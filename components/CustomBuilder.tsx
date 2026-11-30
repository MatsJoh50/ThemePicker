"use client";
import { Fragment, useRef, useState, type ReactNode, type PointerEvent as ReactPointerEvent } from "react";
import { BLOCK_IDS, getBlock, type BlockId } from "@/lib/blocks";
import { MAX_BLOCKS, type LayoutItem } from "@/lib/share";

export type Item = LayoutItem & { key: string };
export const newItem = (id: BlockId, full = Boolean(getBlock(id).wide), key: string = crypto.randomUUID()): Item => ({ id, full, key });

type Props = { items: Item[]; onChange: (items: Item[]) => void; frame: (canvas: ReactNode) => ReactNode };

export default function CustomBuilder({ items, onChange, frame }: Props) {
  const canvas = useRef<HTMLDivElement>(null);
  const [ghost, setGhost] = useState<{ name: string; x: number; y: number } | null>(null);
  const [dropAt, setDropAt] = useState<number | null>(null);
  const [dragKey, setDragKey] = useState<string | null>(null);

  const insert = (id: BlockId, at = items.length) => {
    if (items.length >= MAX_BLOCKS) return;
    onChange(items.toSpliced(at, 0, newItem(id)));
  };
  const move = (from: number, to: number) => {
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  // Pointer events (not HTML5 drag and drop) so that it also works with touch.
  const startDrag = (e: ReactPointerEvent, id: BlockId, item?: Item) => {
    if (e.button > 0) return;
    e.preventDefault();
    const x0 = e.clientX, y0 = e.clientY;
    let moved = false;
    let at: number | null = null;

    const onMove = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      moved = true;
      setDragKey(item?.key ?? null);
      setGhost({ name: getBlock(id).name, x: ev.clientX, y: ev.clientY });
      if (ev.clientY > window.innerHeight - 50) window.scrollBy(0, 12);
      const hit = document.elementFromPoint(ev.clientX, ev.clientY);
      if (hit?.closest("[data-drop]")) return;
      at = null;
      if (hit && canvas.current?.contains(hit)) {
        const over = hit.closest<HTMLElement>("[data-index]");
        if (over) {
          const r = over.getBoundingClientRect();
          at = Number(over.dataset.index) + (ev.clientY > r.top + r.height / 2 ? 1 : 0);
        } else at = items.length;
      }
      setDropAt(at);
    };
    const onEnd = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
      setGhost(null);
      setDropAt(null);
      setDragKey(null);
      if (ev.type === "pointercancel") return;
      if (!moved) { if (!item) insert(id); return; }
      if (at === null) return;
      if (!item) return insert(id, at);
      const from = items.indexOf(item);
      move(from, from < at ? at - 1 : at);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
  };

  const marker = <div className="drop" data-drop />;

  return (
    <>
      <div style={{ marginBottom: 12 }}>
        <p className="hint">Drag a block onto the page, or tap it to add it. Move blocks with ⠿ or the arrows.</p>
        <div id="tray">
          {BLOCK_IDS.map((id) => (
            <button key={id} className="chipbtn" onPointerDown={(e) => startDrag(e, id)} onClick={(e) => { if (e.detail === 0) insert(id); }}>
              + {getBlock(id).name}
            </button>
          ))}
        </div>
        <button className="btn" onClick={() => onChange([])}>Clear page</button>
      </div>
      {frame(
        <div id="canvas" ref={canvas}>
          {items.map((item, i) => {
            const block = getBlock(item.id);
            return (
              <Fragment key={item.key}>
                {dropAt === i && marker}
                <div data-index={i} className={`blk${item.full ? " full" : ""}${dragKey === item.key ? " drag" : ""}`}>
                  <div className="bar">
                    <button className="grip" aria-label={`Drag ${block.name}`} onPointerDown={(e) => startDrag(e, item.id, item)}>⠿ {block.name}</button>
                    <button aria-label="Move earlier" onClick={() => { if (i > 0) move(i, i - 1); }}>↑</button>
                    <button aria-label="Move later" onClick={() => { if (i < items.length - 1) move(i, i + 1); }}>↓</button>
                    <button aria-label="Change width" onClick={() => onChange(items.map((x) => (x === item ? { ...x, full: !x.full } : x)))}>↔</button>
                    <button aria-label="Remove" onClick={() => onChange(items.filter((x) => x !== item))}>✕</button>
                  </div>
                  {block.render()}
                </div>
              </Fragment>
            );
          })}
          {dropAt === items.length && marker}
          {!items.length && <div className="empty">Drop blocks here</div>}
        </div>,
      )}
      {ghost && <div id="ghost" style={{ left: ghost.x + 10, top: ghost.y + 10 }}>{ghost.name}</div>}
    </>
  );
}
