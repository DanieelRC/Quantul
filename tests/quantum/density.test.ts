import { test, expect } from "vitest";
import {
  densityFromState, applyOperationDM, applyChannel, trace, purity, reducedQubit, blochVector, type Channel,
} from "@/quantum/density";
import { applyOperation } from "@/quantum/gates";
import { createState } from "@/quantum/state";

function plusState() {
  const s = createState(1);
  applyOperation(s, { gate: "H", targets: [0] });
  return s;
}
function bell() {
  const s = createState(2);
  applyOperation(s, { gate: "H", targets: [0] });
  applyOperation(s, { gate: "CNOT", targets: [1], controls: [0] });
  return s;
}
const ALL_CHANNELS: Channel["kind"][] = ["bitFlip", "phaseFlip", "depolarizing", "amplitudeDamping", "phaseDamping"];

test.each(ALL_CHANNELS)("%s conserva traza 1", (kind) => {
  const dm = densityFromState(plusState());
  applyChannel(dm, { kind, p: 0.3 }, 0);
  expect(trace(dm).re).toBeCloseTo(1, 12);
  expect(purity(dm)).toBeLessThan(1 + 1e-12);
});

test("un qubit de Bell tiene vector de Bloch nulo", () => {
  expect(blochVector(bell(), 0).map(Math.abs).every((v) => v < 1e-12)).toBe(true);
  expect(blochVector(densityFromState(bell()), 1).map(Math.abs).every((v) => v < 1e-12)).toBe(true);
});

test("la pureza de un qubit de Bell reducido es 1/2", () => {
  const r = reducedQubit(densityFromState(bell()), 0);
  const p = r.reduce((acc, z) => acc + z.re * z.re + z.im * z.im, 0);
  expect(p).toBeCloseTo(0.5);
  expect(purity(densityFromState(bell()))).toBeCloseTo(1);
});

test("amortiguamiento total lleva |1⟩ a |0⟩", () => {
  const s = createState(1);
  applyOperation(s, { gate: "X", targets: [0] });
  const dm = densityFromState(s);
  applyChannel(dm, { kind: "amplitudeDamping", p: 1 }, 0);
  const v = blochVector(dm, 0);
  expect(v[0]).toBeCloseTo(0);
  expect(v[1]).toBeCloseTo(0);
  expect(v[2]).toBeCloseTo(1);
});

test("el desfase encoge el vector de Bloch de |+⟩ sin mover z", () => {
  const dm = densityFromState(plusState());
  applyChannel(dm, { kind: "phaseFlip", p: 0.25 }, 0);
  const [x, , z] = blochVector(dm, 0);
  expect(x).toBeCloseTo(0.5);
  expect(z).toBeCloseTo(0);
});

test("la despolarización completa (p = 1) lleva al centro", () => {
  const dm = densityFromState(plusState());
  applyChannel(dm, { kind: "depolarizing", p: 1 }, 0);
  expect(blochVector(dm, 0).every((v) => Math.abs(v) < 1e-12)).toBe(true);
});

test("applyOperationDM coincide con el vector de estado", () => {
  const s = createState(3);
  const dm = densityFromState(s);
  const ops = [
    { gate: "H" as const, targets: [0] },
    { gate: "CNOT" as const, targets: [2], controls: [0] },
    { gate: "SWAP" as const, targets: [1, 2] },
    { gate: "U" as const, targets: [0], params: [0.4, 1.2, -0.3] },
    { gate: "ORACLE" as const, targets: [0, 1], oracle: { kind: "boolean" as const, truthTable: [0, 1, 1, 0] as (0 | 1)[], output: 2 } },
  ];
  for (const op of ops) {
    applyOperation(s, op);
    applyOperationDM(dm, op);
  }
  const ref = densityFromState(s);
  for (let i = 0; i < ref.data.length; i++) expect(dm.data[i]).toBeCloseTo(ref.data[i], 12);
  for (let q = 0; q < 3; q++) {
    const a = blochVector(s, q);
    const b = blochVector(dm, q);
    a.forEach((v, k) => expect(v).toBeCloseTo(b[k], 12));
  }
});

test("blochVector funciona con 10 qubits", () => {
  expect(blochVector(createState(10), 9)).toEqual([0, 0, 1]);
  const s = createState(10);
  applyOperation(s, { gate: "RY", targets: [9], params: [Math.PI / 2] });
  const [x, y, z] = blochVector(s, 9);
  expect(x).toBeCloseTo(1);
  expect(y).toBeCloseTo(0);
  expect(z).toBeCloseTo(0);
});

test("|+i⟩ apunta a y", () => {
  const s = createState(1);
  applyOperation(s, { gate: "H", targets: [0] });
  applyOperation(s, { gate: "S", targets: [0] });
  expect(blochVector(s, 0)[1]).toBeCloseTo(1);
});

test("rechaza 5 qubits y p = 1.5", () => {
  expect(() => densityFromState(createState(5))).toThrow(RangeError);
  const dm = densityFromState(plusState());
  expect(() => applyChannel(dm, { kind: "bitFlip", p: 1.5 }, 0)).toThrow(RangeError);
  expect(() => applyChannel(dm, { kind: "bitFlip", p: NaN }, 0)).toThrow(RangeError);
});
