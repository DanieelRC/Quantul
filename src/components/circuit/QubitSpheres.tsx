"use client";

import { Figura3D } from "@/components/lesson/Figura3D";
import { BlochSphere } from "@/components/viz/bloch/BlochSphere";
import { BlochFallback } from "@/components/viz/bloch/BlochFallback";
import { blochVector } from "@/quantum/density";
import type { StateVector } from "@/quantum/types";

/** Hasta este número de qubits se usan esferas 3D; con más, las proyecciones 2D (menos contextos WebGL). */
const MAX_3D = 4;

const fmt = (x: number) => String(Number(x.toFixed(2)) + 0);

export function QubitSpheres({ state }: { state: StateVector }) {
  const n = state.numQubits;
  return (
    <ul className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(13rem, 1fr))" }} aria-label="Esfera de Bloch de cada qubit">
      {Array.from({ length: n }, (_, q) => {
        const v = blochVector(state, q);
        const len = Math.hypot(...v);
        const vectors = [{ v }];
        const descripcion = `Qubit ${q}: vector de Bloch (${fmt(v[0])}, ${fmt(v[1])}, ${fmt(v[2])})${len < 0.99 ? ", más corto que 1 porque está entrelazado" : ""}`;
        return (
          <li key={q}>
            <p className="font-serif text-sm text-ink-muted">q{q}</p>
            {n <= MAX_3D ? (
              <Figura3D descripcion={descripcion} fallback={<BlochFallback vectors={vectors} />} compacta>
                <BlochSphere vectors={vectors} />
              </Figura3D>
            ) : (
              <figure role="figure" aria-label={descripcion}>
                <BlochFallback vectors={vectors} />
              </figure>
            )}
          </li>
        );
      })}
    </ul>
  );
}
