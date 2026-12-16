"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Tex } from "./Tex";

export type PasoEcuacion = { tex: string; texto: string; resalta?: string };

/** Emite el término a resaltar en la figura de la lección. */
function emitirResaltado(resalta: string | undefined) {
  window.dispatchEvent(new CustomEvent("quantul:resalta", { detail: resalta ?? null }));
}

export function EcuacionGuiada({ pasos }: { pasos: PasoEcuacion[] }) {
  const [actual, setActual] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    const paso = pasos[actual];
    if (paso?.resalta) emitirResaltado(paso.resalta);
  }, [actual, pasos]);

  if (pasos.length === 0) return null;
  const visibles = pasos.slice(0, actual + 1);

  return (
    <section className="ecuacion-guiada my-8 rounded-lg border border-line bg-surface p-5" aria-label="Ecuación paso a paso">
      <ol className="space-y-5" aria-live="polite">
        {visibles.map((p, i) => (
          <motion.li
            key={i}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: i === actual ? 1 : 0.6, y: 0 }}
            transition={{ duration: 0.25 }}
            onMouseEnter={() => p.resalta && emitirResaltado(p.resalta)}
            onFocus={() => p.resalta && emitirResaltado(p.resalta)}
            tabIndex={p.resalta ? 0 : undefined}
          >
            <div className="overflow-x-auto">
              <Tex tex={p.tex} display />
            </div>
            <p className="mt-1 text-ink-muted">{p.texto}</p>
          </motion.li>
        ))}
      </ol>
      <div className="mt-5 flex items-center gap-3 font-sans">
        <button
          type="button"
          onClick={() => setActual((a) => Math.max(0, a - 1))}
          disabled={actual === 0}
          className="rounded-md border border-line px-3 py-1.5 disabled:opacity-40"
        >
          Paso anterior
        </button>
        <button
          type="button"
          onClick={() => setActual((a) => Math.min(pasos.length - 1, a + 1))}
          disabled={actual === pasos.length - 1}
          className="rounded-md bg-accent px-3 py-1.5 font-semibold text-bg disabled:opacity-40"
        >
          Siguiente paso
        </button>
        <span className="ml-auto text-sm text-ink-muted">
          Paso {actual + 1} de {pasos.length}
        </span>
      </div>
    </section>
  );
}
