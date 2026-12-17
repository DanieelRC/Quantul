"use client";

import { useMemo, useState } from "react";
import { runBB84 } from "@/quantum/protocols/bb84";

const pct = (x: number) => `${(100 * x).toFixed(1)} %`;

/** BB84: tabla de 16 rondas y resumen de 1 000, con Eva opcional interceptando el canal. */
export function BB84() {
  const [eva, setEva] = useState(false);
  const [semilla, setSemilla] = useState(1);
  const muestra = useMemo(() => runBB84({ rondas: 16, eva, seed: semilla }), [eva, semilla]);
  const resumen = useMemo(() => runBB84({ rondas: 1000, eva, seed: semilla }), [eva, semilla]);

  const th = "px-2 py-1 text-left font-semibold";
  const td = "px-2 py-1";

  return (
    <div className="font-sans">
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          role="switch"
          aria-checked={eva}
          onClick={() => setEva((e) => !e)}
          className="flex items-center gap-2 rounded-md border border-line px-3 py-1.5 text-sm hover:border-accent"
        >
          <span aria-hidden className={`inline-block h-4 w-7 rounded-full p-0.5 ${eva ? "bg-accent" : "bg-surface-2"}`}>
            <span className={`block h-3 w-3 rounded-full bg-ink transition-transform ${eva ? "translate-x-3" : ""}`} />
          </span>
          Activar a Eva
        </button>
        <button type="button" onClick={() => setSemilla((s) => s + 1)} className="rounded-md border border-line px-3 py-1.5 text-sm hover:border-accent">
          Otra ronda
        </button>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="mb-2 text-left text-ink-muted">
            16 qubits enviados por Alicia. Solo se quedan los bits en los que Alicia y Bob usaron la misma base.
          </caption>
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className={th}>Bit de Alicia</th>
              <th scope="col" className={th}>Base de Alicia</th>
              {eva && <th scope="col" className={th}>Base de Eva</th>}
              <th scope="col" className={th}>Base de Bob</th>
              <th scope="col" className={th}>Bit de Bob</th>
              <th scope="col" className={th}>¿Se queda?</th>
            </tr>
          </thead>
          <tbody>
            {muestra.rondas.map((r, i) => {
              const error = r.coincide && r.bitAlicia !== r.bitBob;
              return (
                <tr key={i} className={`border-b border-line/50 ${r.coincide ? "" : "text-ink-muted opacity-60"}`}>
                  <td className={td}>{r.bitAlicia}</td>
                  <td className={td}>{r.baseAlicia}</td>
                  {eva && <td className={td}>{r.baseEva}</td>}
                  <td className={td}>{r.baseBob}</td>
                  <td className={td}>{r.bitBob}</td>
                  <td className={td}>
                    {r.coincide ? (error ? <strong className="text-q-one">sí, error</strong> : "sí") : "no"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3" aria-live="polite">
        En 1 000 rondas quedan {resumen.clave} bits en la clave. Tasa de error:{" "}
        {resumen.tasaError === null ? "sin bits en común" : pct(resumen.tasaError)}
      </p>
    </div>
  );
}
