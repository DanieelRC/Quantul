"use client";

import { useState } from "react";

const TAU = 2 * Math.PI;

/**
 * Deslizador de −2π a 2π con campo de texto que acepta cualquier número (los NaN los rechaza el store).
 * El padre le pone key={value}: al cambiar el valor guardado, el borrador del texto se reinicia.
 */
export function ParamSlider({ label, value, onCommit, id }: { label: string; value: number; onCommit: (v: number) => void; id: string }) {
  const [draft, setDraft] = useState(String(Number(value.toFixed(4))));

  const commitText = () => onCommit(draft.trim() === "" ? NaN : Number(draft.replace(",", ".")));

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label htmlFor={`${id}-texto`} className="w-4 font-serif text-lg">
        {label}
      </label>
      <input
        type="range"
        aria-label={`${label}, deslizador`}
        min={-TAU}
        max={TAU}
        step={0.01}
        value={Math.max(-TAU, Math.min(TAU, value))}
        onChange={(e) => onCommit(Number(e.target.value))}
        className="w-48 accent-[var(--accent)]"
      />
      <input
        id={`${id}-texto`}
        type="text"
        inputMode="decimal"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commitText}
        onKeyDown={(e) => e.key === "Enter" && commitText()}
        className="w-24 rounded-md border border-line bg-bg px-2 py-1 font-serif"
      />
      <span className="text-sm text-ink-muted">{(value / Math.PI).toFixed(3)}π rad</span>
    </div>
  );
}
