"use client";

import { useEffect, useMemo, useState } from "react";
import { Figura3D } from "@/components/lesson/Figura3D";
import { BlochSphere } from "@/components/viz/bloch/BlochSphere";
import { BlochFallback } from "@/components/viz/bloch/BlochFallback";
import { anglesFromBloch, type Vec3 } from "@/components/viz/bloch/geometry";
import { formatKet } from "@/components/circuit/format";
import { teleportSteps, type Medidas } from "@/quantum/protocols/teleport";

const NOMBRES = ["Qubit de Alicia (q0)", "Mitad de Alicia (q1)", "Qubit de Bob (q2)"];
const OPCIONES: { valor: string; texto: string; medidas?: Medidas }[] = [
  { valor: "azar", texto: "Al azar" },
  { valor: "00", texto: "m0 = 0, m1 = 0", medidas: { m0: 0, m1: 0 } },
  { valor: "01", texto: "m0 = 0, m1 = 1", medidas: { m0: 0, m1: 1 } },
  { valor: "10", texto: "m0 = 1, m1 = 0", medidas: { m0: 1, m1: 0 } },
  { valor: "11", texto: "m0 = 1, m1 = 1", medidas: { m0: 1, m1: 1 } },
];

const fmt = (x: number) => (x / Math.PI).toFixed(2).replace(/\.?0+$/, "") + "π";

function describir(nombre: string, v: Vec3): string {
  const largo = Math.hypot(...v);
  if (largo < 1e-6) return `${nombre}: vector de longitud 0, entrelazado con otro qubit`;
  const { theta, phi } = anglesFromBloch(v);
  const extra = largo < 0.999 ? `, longitud ${largo.toFixed(2)}` : "";
  return `${nombre}: θ = ${fmt(theta)}, φ = ${fmt(phi)}${extra}`;
}

/** Teleportación paso a paso con una esfera por qubit. */
export function Teleportacion({ theta = 1.1, phi = 2.3 }: { theta?: number; phi?: number }) {
  const [estado, setEstado] = useState({ theta, phi });
  const [opcion, setOpcion] = useState("azar");
  const [semilla, setSemilla] = useState(1);
  const [paso, setPaso] = useState(0);
  const [resalta, setResalta] = useState<string | null>(null);

  useEffect(() => {
    const on = (e: Event) => setResalta((e as CustomEvent<string | null>).detail ?? null);
    window.addEventListener("quantul:resalta", on);
    return () => window.removeEventListener("quantul:resalta", on);
  }, []);

  const medidas = OPCIONES.find((o) => o.valor === opcion)?.medidas;
  const pasos = useMemo(() => teleportSteps(estado.theta, estado.phi, medidas, semilla), [estado, medidas, semilla]);
  const actual = pasos[paso];
  const btn = "rounded-md border border-line px-3 py-1.5 text-sm hover:border-accent disabled:opacity-40";

  function nuevoEstado() {
    setEstado({ theta: Math.acos(1 - 2 * Math.random()), phi: 2 * Math.PI * Math.random() });
    setSemilla((s) => s + 1);
    setPaso(0);
  }

  return (
    <div className="font-sans">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {actual.blochs.map((v, q) => {
          const descripcion = describir(NOMBRES[q], v);
          return (
            <div key={q} data-resaltado={resalta === `q${q}` || undefined} className="rounded-lg p-1 data-[resaltado]:ring-2 data-[resaltado]:ring-accent">
              <p className="mb-1 text-sm text-ink-muted">{NOMBRES[q]}</p>
              <Figura3D compacta descripcion={descripcion} fallback={<BlochFallback vectors={[{ v }]} />}>
                <BlochSphere vectors={[{ v }]} />
              </Figura3D>
            </div>
          );
        })}
      </div>
      <div aria-live="polite" className="mt-4">
        <p className="font-semibold">{actual.titulo}</p>
        <p className="prosa text-ink-muted">{actual.descripcion}</p>
        {paso === 4 && actual.medidas && (
          <p className="mt-1">Alicia envía: m0 = {actual.medidas.m0}, m1 = {actual.medidas.m1}</p>
        )}
      </div>
      <p className="mt-2 overflow-x-auto text-sm" aria-label="Estado de los tres qubits">{formatKet(actual.state)}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" className={btn} disabled={paso === 0} onClick={() => setPaso((p) => p - 1)}>Paso anterior</button>
        <button type="button" className={btn} disabled={paso === pasos.length - 1} onClick={() => setPaso((p) => p + 1)}>Siguiente paso</button>
        <span className="text-sm text-ink-muted">Paso {paso + 1} de {pasos.length}</span>
      </div>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="block text-ink-muted">Resultado de la medición</span>
          <select value={opcion} onChange={(e) => setOpcion(e.target.value)} className="rounded-md border border-line bg-surface px-2 py-1.5">
            {OPCIONES.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
          </select>
        </label>
        <button type="button" className={btn} onClick={nuevoEstado}>Nuevo estado al azar</button>
      </div>
    </div>
  );
}
