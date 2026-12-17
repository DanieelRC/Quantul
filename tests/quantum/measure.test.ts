import { test, expect } from "vitest";
import { probabilities, createRng, sampleCounts, measureQubit, bitstring } from "@/quantum/measure";
import { applyOperation } from "@/quantum/gates";
import { createState, norm } from "@/quantum/state";

function bell() {
  const s = createState(2);
  applyOperation(s, { gate: "H", targets: [0] });
  applyOperation(s, { gate: "CNOT", targets: [1], controls: [0] });
  return s;
}

test("Bell solo produce 00 y 11", () => {
  const counts = sampleCounts(bell(), 1000, 7);
  expect(Object.keys(counts).sort()).toEqual(["00", "11"]);
  expect(counts["00"] + counts["11"]).toBe(1000);
  expect(Math.abs(counts["00"] - 500)).toBeLessThan(80);
});

test("misma semilla, mismos conteos", () => {
  expect(sampleCounts(bell(), 500, 42)).toEqual(sampleCounts(bell(), 500, 42));
  expect(sampleCounts(bell(), 500, 42)).not.toEqual(sampleCounts(bell(), 500, 43));
});

test("X en el qubit 0 de 2 da \"01\"", () => {
  expect(bitstring(1, 2)).toBe("01");
  expect(bitstring(4, 3)).toBe("100");
  const s = createState(2);
  applyOperation(s, { gate: "X", targets: [0] });
  expect(sampleCounts(s, 10, 1)).toEqual({ "01": 10 });
});

test("medir un qubit de Bell colapsa el otro", () => {
  const s = bell();
  const r = measureQubit(s, 0, createRng(3));
  expect(probabilities(s)[r === 0 ? 0 : 3]).toBeCloseTo(1);
  expect(norm(s)).toBeCloseTo(1);
});

test("el generador da valores en [0, 1) y es reproducible", () => {
  const a = createRng(9);
  const b = createRng(9);
  for (let i = 0; i < 100; i++) {
    const x = a();
    expect(x).toBe(b());
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x).toBeLessThan(1);
  }
});

test("las probabilidades suman 1", () => {
  const p = probabilities(bell());
  expect(p.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
});

test("collapseQubit fuerza el resultado y devuelve su probabilidad", async () => {
  const { collapseQubit } = await import("@/quantum/measure");
  const { createState, amplitude } = await import("@/quantum/state");
  const { applyOperation } = await import("@/quantum/gates");
  const s = createState(1);
  applyOperation(s, { gate: "RY", targets: [0], params: [Math.PI / 3] });
  const p = collapseQubit(s, 0, 1);
  expect(p).toBeCloseTo(0.25, 12);
  expect(amplitude(s, 1).re).toBeCloseTo(1, 12);
  expect(amplitude(s, 0).re).toBe(0);
});
