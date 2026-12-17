"use client";

import { useId, useState } from "react";
import { Figura3D } from "@/components/lesson/Figura3D";
import { BlochSphere } from "@/components/viz/bloch/BlochSphere";
import { BlochFallback } from "@/components/viz/bloch/BlochFallback";
import { anglesFromBloch, blochFromAngles, type Vec3 } from "@/components/viz/bloch/geometry";
import { probabilityAlong, sampleAlong } from "@/quantum/bloch-ops";
import { BASIS_COLORS, CLASSICAL_COLOR } from "@/lib/theme";

type Base = "Z" | "X" | "Y";

const BASES: Record<Base, { nombre: string; eje: Vec3; mas: string; menos: string }> = {
  Z: { nombre: "Z (|0⟩, |1⟩)", eje: [0, 0, 1], mas: "|0⟩", menos: "|1⟩" },
  X: { nombre: "X (|+⟩, |−⟩)", eje: [1, 0, 0], mas: "|+⟩", menos: "|−⟩" },
  Y: { nombre: "Y (|+i⟩, |−i⟩)", eje: [0, 1, 0], mas: "|+i⟩", menos: "|−i⟩" },
};

const fmt = (x: number) => (x / Math.PI).toFixed(2).replace(/\.?0+$/, "") + "π";
const pct = (p: number) => `${Math.round(100 * p)} %`;

/** Esfera con el estado arrastrable, la base de medición elegida y un histograma de 100 mediciones. */
export function MedicionEnBase({ theta = Math.PI / 3, phi = Math.PI / 4 }: { theta?: number; phi?: number }) {
  const [v, setV] = useState<Vec3>(() => blochFromAngles(theta, phi));
  const grupo = useId();
  const [base, setBase] = useState<Base>("Z");
  const [tiradas, setTiradas] = useState(0);
  const [conteo, setConteo] = useState<{ mas: number; menos: number } | null>(null);

  const b = BASES[base];
  const p = probabilityAlong(v, b.eje);
  const ang = anglesFromBloch(v);
  const descripcion = `Esfera de Bloch con el estado en θ = ${fmt(ang.theta)} y φ = ${fmt(ang.phi)}, y el eje de medición ${base}`;
  const vectors = [{ v, label: "|ψ⟩" }];
  const axis = { v: b.eje, label: b.mas };

  function medir() {
    const n = tiradas + 1;
    setTiradas(n);
    setConteo(sampleAlong(v, b.eje, 100, n));
  }

  function cambiarBase(nueva: Base) {
    setBase(nueva);
    setConteo(null);
  }

  function arrastrar(nuevo: Vec3) {
    setV(nuevo);
    setConteo(null);
  }

  return (
    <div className="font-sans">
      <Figura3D descripcion={descripcion} fallback={<BlochFallback vectors={vectors} axis={axis} />}>
        <BlochSphere vectors={vectors} onDrag={arrastrar} axis={axis} />
      </Figura3D>
      <fieldset className="mt-3" role="radiogroup" aria-label="Base de medición">
        <legend className="text-sm text-ink-muted">Base de medición</legend>
        <div className="mt-1 flex flex-wrap gap-3">
          {(Object.keys(BASES) as Base[]).map((k) => (
            <label key={k} className="flex items-center gap-1.5 text-sm">
              <input type="radio" name={grupo} checked={base === k} onChange={() => cambiarBase(k)} />
              {BASES[k].nombre}
            </label>
          ))}
        </div>
      </fieldset>
      <p className="mt-3" aria-live="polite">Probabilidad de {b.mas}: {pct(p)}</p>
      <button type="button" onClick={medir} className="mt-2 rounded-md bg-accent px-3 py-1.5 font-semibold text-bg">
        Medir 100 veces
      </button>
      {conteo && (
        <div className="mt-3 space-y-1.5" aria-label="Resultados de 100 mediciones">
          {[
            { k: b.mas, n: conteo.mas, color: base === "Z" ? BASIS_COLORS.zero : CLASSICAL_COLOR },
            { k: b.menos, n: conteo.menos, color: base === "Z" ? BASIS_COLORS.one : CLASSICAL_COLOR },
          ].map(({ k, n, color }) => (
            <div key={k} className="flex items-center gap-2 text-sm">
              <span className="w-10">{k}</span>
              <div role="img" aria-label={`${k} salió ${n} veces`} className="h-4 rounded-sm" style={{ width: `${n * 2}px`, background: color }} />
              <span className="text-ink-muted">{n}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
