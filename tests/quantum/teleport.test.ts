import { test, expect } from "vitest";
import { teleportSteps } from "@/quantum/protocols/teleport";
import { norm } from "@/quantum/state";

const ESTADOS: [number, number][] = [[0, 0], [Math.PI, 0], [Math.PI / 2, 0], [Math.PI / 2, Math.PI / 2], [1.1, 2.3], [2.7, 5.9]];
const MEDIDAS = [{ m0: 0, m1: 0 }, { m0: 0, m1: 1 }, { m0: 1, m1: 0 }, { m0: 1, m1: 1 }] as const;

test("Bob termina con el estado de Alicia para cualquier resultado", () => {
  for (const [theta, phi] of ESTADOS) {
    for (const m of MEDIDAS) {
      const pasos = teleportSteps(theta, phi, m);
      const inicio = pasos[0].blochs[0];
      const fin = pasos[pasos.length - 1].blochs[2];
      fin.forEach((x, i) => expect(x, `${theta},${phi},${m.m0}${m.m1}`).toBeCloseTo(inicio[i], 10));
      expect(Math.abs(norm(pasos[pasos.length - 1].state) - 1)).toBeLessThan(1e-12);
      expect(pasos[4].medidas).toEqual(m);
    }
  }
});

test("los seis pasos tienen sus títulos", () => {
  expect(teleportSteps(1, 1, { m0: 0, m1: 0 }).map((s) => s.titulo)).toEqual([
    "Estado inicial",
    "Par entrelazado entre Alicia y Bob",
    "Alicia enreda su qubit con su mitad",
    "Hadamard en el qubit de Alicia",
    "Alicia mide y llama a Bob",
    "Bob corrige",
  ]);
});

test("el par de Alicia y Bob está entrelazado al máximo", () => {
  const paso = teleportSteps(1, 1, { m0: 0, m1: 0 })[1];
  expect(Math.hypot(...paso.blochs[1])).toBeLessThan(1e-10);
  expect(Math.hypot(...paso.blochs[2])).toBeLessThan(1e-10);
});

test("sin medidas fijas es reproducible con la semilla", () => {
  const a = teleportSteps(0.4, 0.9, undefined, 5).map((s) => s.medidas);
  const b = teleportSteps(0.4, 0.9, undefined, 5).map((s) => s.medidas);
  expect(a).toEqual(b);
});

test("en la teleportación diferida de referencia, q2 termina con el estado inicial", async () => {
  const { default: circuits } = await import("../reference/circuits.json");
  const { runCircuit } = await import("@/quantum/circuit");
  const { blochVector } = await import("@/quantum/density");
  const { blochFromAngles } = await import("@/components/viz/bloch/geometry");
  const casos = (circuits as unknown as { name: string; circuit: import("@/quantum/circuit").Circuit }[]).filter((c) =>
    c.name.startsWith("teleportación diferida"),
  );
  expect(casos.length).toBe(3);
  for (const { circuit } of casos) {
    const [theta, phi] = circuit.columns[0][0].params!;
    const v = blochVector(runCircuit(circuit).state, 2);
    v.forEach((x, i) => expect(x).toBeCloseTo(blochFromAngles(theta, phi)[i], 10));
  }
});
