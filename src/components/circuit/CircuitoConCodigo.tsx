"use client";

import { useState } from "react";
import { useStore } from "zustand";
import { CircuitEditor } from "./CircuitEditor";
import { createCircuitStore } from "./store";
import { decodeCircuit } from "@/quantum/serialize";
import { toQiskit } from "@/quantum/qiskit";

/** Editor de circuitos con su código Qiskit equivalente, que se actualiza al editar. */
export function CircuitoConCodigo({ inicial }: { inicial: string }) {
  const [store] = useState(() => {
    const c = decodeCircuit(inicial);
    const s = createCircuitStore(c ?? undefined);
    if (!c) s.setState({ error: "El circuito de esta lección no se pudo cargar." });
    return s;
  });
  const circuit = useStore(store, (s) => s.circuit);
  const codigo = toQiskit(circuit);
  const [aviso, setAviso] = useState("");

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo);
      setAviso("Código copiado");
    } catch {
      setAviso("No se pudo copiar; selecciona el texto a mano");
    }
  }

  return (
    <section className="not-prose rounded-xl border border-line p-4 sm:p-5 font-sans" aria-label="Circuito con su código">
      <CircuitEditor store={store} vistas={false} />
      <figure className="mt-4" aria-label="Código Qiskit equivalente">
        <figcaption className="mb-2 flex items-center gap-3 text-sm text-ink-muted">
          Código Qiskit equivalente
          <button type="button" onClick={copiar} className="ml-auto rounded-md border border-line px-3 py-1 text-ink hover:border-accent">
            Copiar código
          </button>
        </figcaption>
        <pre className="max-h-96 overflow-auto rounded-lg bg-surface p-4 text-sm leading-relaxed"><code>{codigo}</code></pre>
        <p className="mt-1 min-h-5 text-sm text-ink-muted" aria-live="polite">{aviso}</p>
      </figure>
    </section>
  );
}
