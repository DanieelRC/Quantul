"use client";

import { useId, useState, type ReactNode } from "react";

export function PruebaloTu({ pregunta, respuesta, children }: { pregunta: string; respuesta: string; children?: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const id = useId();
  return (
    <section className="pruebalo my-8 rounded-lg border border-dashed border-line p-5" aria-label="Pruébalo tú">
      <p className="font-sans font-semibold">Pruébalo tú</p>
      <p className="mt-2">{pregunta}</p>
      {children && <div className="mt-3">{children}</div>}
      {visible ? (
        <p id={id} className="mt-3 rounded-md bg-surface px-3 py-2">
          {respuesta}
        </p>
      ) : (
        <button
          type="button"
          onClick={() => setVisible(true)}
          aria-controls={id}
          className="mt-3 rounded-md border border-line px-3 py-1.5 font-sans hover:border-accent"
        >
          Ver respuesta
        </button>
      )}
    </section>
  );
}
