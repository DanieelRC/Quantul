"use client";

import { useState, type KeyboardEvent } from "react";
import { useDraggable } from "@dnd-kit/core";
import { PALETTE, type PaletteGate } from "./gates-ui";

function PaletteItem({ gate, label, name, active, highlighted, onPick, idPrefix }: {
  gate: PaletteGate; label: string; name: string; active: boolean; highlighted: boolean; onPick: () => void; idPrefix: string;
}) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: `${idPrefix}-new-${gate}`, data: { kind: "new", gate } });
  return (
    <li
      ref={setNodeRef}
      id={`${idPrefix}-opt-${gate}`}
      role="option"
      aria-selected={active}
      aria-label={`${label}, ${name}`}
      title={name}
      onClick={onPick}
      {...listeners}
      className={`flex h-11 min-w-11 cursor-grab touch-none select-none items-center justify-center rounded-md border px-2 font-serif text-base ${
        active ? "border-accent bg-accent text-bg" : "border-line bg-surface hover:border-accent"
      } ${highlighted ? "ring-2 ring-accent ring-offset-2 ring-offset-bg" : ""} ${isDragging ? "opacity-50" : ""}`}
    >
      {label}
    </li>
  );
}

export function GatePalette({ active, onChange, idPrefix }: { active: PaletteGate | null; onChange: (g: PaletteGate | null) => void; idPrefix: string }) {
  const [index, setIndex] = useState(0);
  const [focused, setFocused] = useState(false);
  const pick = (g: PaletteGate) => onChange(active === g ? null : g);

  function onKeyDown(e: KeyboardEvent) {
    const last = PALETTE.length - 1;
    const keys: Record<string, () => void> = {
      ArrowRight: () => setIndex((i) => Math.min(last, i + 1)),
      ArrowDown: () => setIndex((i) => Math.min(last, i + 1)),
      ArrowLeft: () => setIndex((i) => Math.max(0, i - 1)),
      ArrowUp: () => setIndex((i) => Math.max(0, i - 1)),
      Home: () => setIndex(0),
      End: () => setIndex(last),
      Enter: () => pick(PALETTE[index].gate),
      " ": () => pick(PALETTE[index].gate),
      Escape: () => onChange(null),
    };
    const fn = keys[e.key];
    if (fn) {
      e.preventDefault();
      fn();
    }
  }

  return (
    <ul
      role="listbox"
      aria-label="Compuertas"
      tabIndex={0}
      aria-activedescendant={`${idPrefix}-opt-${PALETTE[index].gate}`}
      onKeyDown={onKeyDown}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      className="flex flex-wrap gap-2 rounded-lg p-1"
    >
      {PALETTE.map((p, i) => (
        <PaletteItem key={p.gate} {...p} idPrefix={idPrefix} active={active === p.gate} highlighted={focused && i === index} onPick={() => { setIndex(i); pick(p.gate); }} />
      ))}
    </ul>
  );
}
