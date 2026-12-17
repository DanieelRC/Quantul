import { test, expect } from "vitest";
import { gateMatrix, applyOperation } from "@/quantum/gates";
import { createState } from "@/quantum/state";
import { blochVector } from "@/quantum/density";
import { gateRotation, rotateBloch, probabilityAlong, sampleAlong, type Vec3 } from "@/quantum/bloch-ops";
import type { Operation, SingleGate, StateVector } from "@/quantum/types";

const close = (a: Vec3, b: Vec3, d = 10) => a.forEach((x, i) => expect(x).toBeCloseTo(b[i], d));

const prep: Operation[][] = [
  [],
  [{ gate: "X", targets: [0] }],
  [{ gate: "H", targets: [0] }],
  [{ gate: "H", targets: [0] }, { gate: "S", targets: [0] }],
  [{ gate: "RY", targets: [0], params: [0.9] }, { gate: "RZ", targets: [0], params: [2.1] }],
  [{ gate: "RX", targets: [0], params: [2.5] }],
];
const gates: [SingleGate, number[]][] = [
  ["I", []], ["X", []], ["Y", []], ["Z", []], ["H", []], ["S", []], ["Sdg", []], ["T", []], ["Tdg", []],
  ["RX", [0.7]], ["RY", [0.7]], ["RZ", [0.7]], ["RX", [2 * Math.PI]], ["P", [1.1]], ["U", [0.3, 1.2, -0.4]],
];

function prepared(ops: Operation[]): StateVector {
  const s = createState(1);
  ops.forEach((o) => applyOperation(s, o));
  return s;
}

test("la rotación de cada compuerta lleva el vector de Bloch al del estado transformado", () => {
  for (const [g, params] of gates) {
    const { axis, angle } = gateRotation(gateMatrix(g, params));
    for (const ops of prep) {
      const s = prepared(ops);
      const before = blochVector(s, 0);
      applyOperation(s, { gate: g, targets: [0], params });
      close(rotateBloch(before, axis, angle), blochVector(s, 0));
    }
  }
});

test("ejes y ángulos conocidos", () => {
  const h = gateRotation(gateMatrix("H"));
  close(h.axis, [Math.SQRT1_2, 0, Math.SQRT1_2]);
  expect(h.angle).toBeCloseTo(Math.PI, 10);
  const s = gateRotation(gateMatrix("S"));
  close(s.axis, [0, 0, 1]);
  expect(s.angle).toBeCloseTo(Math.PI / 2, 10);
});

test("la identidad y RX(2π) no giran y no dan NaN", () => {
  for (const m of [gateMatrix("I"), gateMatrix("RX", [2 * Math.PI])]) {
    const r = gateRotation(m);
    expect(r).toEqual({ axis: [0, 0, 1], angle: 0 });
  }
});

test("un vector sobre el eje no se mueve", () => {
  expect(rotateBloch([0, 0, 1], [0, 0, 1], 1.3)).toEqual([0, 0, 1]);
});

test("probabilidad a lo largo de un eje", () => {
  expect(probabilityAlong([0, 0, 1], [0, 0, 1])).toBe(1);
  expect(probabilityAlong([0, 0, 1], [0, 0, -1])).toBe(0);
  expect(probabilityAlong([1, 0, 0], [0, 0, 1])).toBe(0.5);
  const p = probabilityAlong([0, 0, 1 + 1e-15], [0, 0, 1]);
  expect(p).toBeGreaterThanOrEqual(0);
  expect(p).toBeLessThanOrEqual(1);
  expect(probabilityAlong([0, 0, -1 - 1e-15], [0, 0, 1])).toBeGreaterThanOrEqual(0);
});

test("muestreo a lo largo de un eje", () => {
  const r = sampleAlong([1, 0, 0], [0, 0, 1], 4000, 7);
  expect(r.mas + r.menos).toBe(4000);
  expect(Math.abs(r.mas / 4000 - 0.5)).toBeLessThan(0.03);
  expect(sampleAlong([1, 0, 0], [0, 0, 1], 4000, 7)).toEqual(r);
});
