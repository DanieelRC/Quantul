"use client";

import type { ReactNode } from "react";

function emitir(id: string | null) {
  window.dispatchEvent(new CustomEvent("quantul:resalta", { detail: id }));
}

/** Término en línea que resalta en la figura la parte que le corresponde. */
export function Resalta({ id, children }: { id: string; children: ReactNode }) {
  return (
    <button
      type="button"
      className="resalta"
      onMouseEnter={() => emitir(id)}
      onMouseLeave={() => emitir(null)}
      onFocus={() => emitir(id)}
      onBlur={() => emitir(null)}
      onClick={() => emitir(id)}
    >
      {children}
    </button>
  );
}
