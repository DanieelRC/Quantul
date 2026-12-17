"use client";

import { useId, useState } from "react";
import { Figura3D } from "@/components/lesson/Figura3D";
import { BlochSphere } from "@/components/viz/bloch/BlochSphere";
import { BlochFallback } from "@/components/viz/bloch/BlochFallback";
import { anglesFromBloch, blochFromAngles, type Vec3 } from "@/components/viz/bloch/geometry";
import { gateRotation } from "@/quantum/bloch-ops";
import { gateMatrix } from "@/quantum/gates";
import { usePrefersReducedMotion } from "@/lib/motion";
import type { SingleGate } from "@/quantum/types";
import { useRotationQueue } from "./useRotationQueue";

const FIJAS: SingleGate[] = ["X", "Y", "Z", "H", "S", "T"];
const ROTACIONES = ["RX", "RY", "RZ"] as const;
type Rot = (typeof ROTACIONES)[number];

const fmt = (x: number) => (x / Math.PI).toFixed(2).replace(/\.?0+$/, "") + "π";

/** Nombre legible de un eje: x, −z, (x + z)/√2 o sus componentes. */
export function nombreEje([x, y, z]: Vec3): string {
  const r = (n: number) => Math.round(n * 1e6) / 1e6;
  const [a, b, c] = [r(x), r(y), r(z)];
  const s2 = r(Math.SQRT1_2);
  const unit: Record<string, string> = { "1,0,0": "x", "0,1,0": "y", "0,0,1": "z", "-1,0,0": "−x", "0,-1,0": "−y", "0,0,-1": "−z" };
  const key = `${a},${b},${c}`.replace(/-0(?=,|$)/g, "0");
  if (unit[key]) return unit[key];
  if (a === s2 && b === 0 && c === s2) return "(x + z)/√2";
  const n = (v: number) => v.toFixed(2).replace("-", "−");
  return `(${n(x)}, ${n(y)}, ${n(z)})`;
}

function etiqueta(g: string, params: number[]): string {
  return params.length ? `${g}(${Math.round((params[0] * 180) / Math.PI)}°)` : g;
}

/** Esfera de Bloch en la que cada compuerta se ve como un giro animado alrededor de su eje. */
export function RotacionCompuerta({ theta = 0, phi = 0, compuertas }: { theta?: number; phi?: number; compuertas?: string[] }) {
  const reduce = usePrefersReducedMotion();
  const listaId = useId();
  const inicial = blochFromAngles(theta, phi);
  const q = useRotationQueue(inicial, { durationMs: 900, reduce });
  const [aplicadas, setAplicadas] = useState<string[]>([]);
  const [aviso, setAviso] = useState("");
  const [rot, setRot] = useState<Rot>("RX");
  const [grados, setGrados] = useState("90");

  const fijas = FIJAS.filter((g) => !compuertas || compuertas.includes(g));
  const rotaciones = ROTACIONES.filter((g) => !compuertas || compuertas.includes(g));

  function aplicar(g: SingleGate, params: number[] = []) {
    const { axis, angle } = gateRotation(gateMatrix(g, params));
    q.push(axis, angle);
    const nombre = etiqueta(g, params);
    setAplicadas((a) => [...a, nombre]);
    setAviso(angle === 0 ? `${nombre}: no gira la esfera` : `${nombre}: giro de ${Math.round((angle * 180) / Math.PI)}° alrededor del eje ${nombreEje(axis)}`);
  }

  function aplicarRotacion() {
    const deg = Number(grados.replace(",", "."));
    if (grados.trim() === "" || !Number.isFinite(deg)) {
      setAviso("Escribe un ángulo en grados, por ejemplo 90.");
      return;
    }
    aplicar(rot, [(deg * Math.PI) / 180]);
  }

  function reiniciar() {
    q.reset(inicial);
    setAplicadas([]);
    setAviso("");
  }

  const ang = anglesFromBloch(q.target);
  const descripcion = `Esfera de Bloch con el estado en θ = ${fmt(ang.theta)} y φ = ${fmt(ang.phi)}`;
  const vectors = [{ v: q.shown, label: "|ψ⟩" }];
  const axis = q.current ? { v: q.current.axis, label: "eje" } : undefined;
  const btn = "rounded-md border border-line px-3 py-1.5 text-sm hover:border-accent";

  return (
    <div className="font-sans">
      <Figura3D descripcion={descripcion} fallback={<BlochFallback vectors={[{ v: q.target, label: "|ψ⟩" }]} />}>
        <BlochSphere vectors={vectors} axis={axis} />
      </Figura3D>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Compuertas">
        {fijas.map((g) => (
          <button key={g} type="button" className={btn} onClick={() => aplicar(g)}>
            Aplicar {g}
          </button>
        ))}
      </div>
      {rotaciones.length > 0 && (
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="text-sm">
            <span className="block text-ink-muted">Rotación</span>
            <select value={rot} onChange={(e) => setRot(e.target.value as Rot)} className="rounded-md border border-line bg-surface px-2 py-1.5">
              {rotaciones.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          <label className="text-sm">
            <span className="block text-ink-muted">Ángulo θ en grados</span>
            <input value={grados} onChange={(e) => setGrados(e.target.value)} inputMode="decimal" className="w-20 rounded-md border border-line bg-surface px-2 py-1.5" />
          </label>
          <button type="button" className={btn} onClick={aplicarRotacion}>Aplicar rotación</button>
        </div>
      )}
      <p className="mt-3 min-h-6 text-sm" aria-live="polite">{aviso}</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <span className="text-sm text-ink-muted" id={listaId}>Compuertas aplicadas</span>
        <ol aria-labelledby={listaId} className="flex flex-wrap gap-1.5">
          {aplicadas.map((g, i) => (
            <li key={i} className="rounded bg-surface-2 px-2 py-0.5 text-sm">{g}</li>
          ))}
        </ol>
        <button type="button" className={`${btn} ml-auto`} onClick={reiniciar}>Volver al estado inicial</button>
      </div>
    </div>
  );
}
