import { test, expect } from "vitest";
import { gateMatrix, applyOperation, PARAM_COUNT, type SingleGate } from "@/quantum/gates";
import { createState, amplitude } from "@/quantum/state";
import { mul, add, conj } from "@/quantum/complex";
import type { Complex, Matrix2 } from "@/quantum/types";

function matmul(a: Matrix2, b: Matrix2): Matrix2 {
  return [
    add(mul(a[0], b[0]), mul(a[1], b[2])),
    add(mul(a[0], b[1]), mul(a[1], b[3])),
    add(mul(a[2], b[0]), mul(a[3], b[2])),
    add(mul(a[2], b[1]), mul(a[3], b[3])),
  ];
}
const dagger = (m: Matrix2): Matrix2 => [conj(m[0]), conj(m[2]), conj(m[1]), conj(m[3])];

function expectMatrix(m: Matrix2, e: Matrix2, tol = 1e-12) {
  m.forEach((z: Complex, i) => {
    expect(Math.abs(z.re - e[i].re)).toBeLessThan(tol);
    expect(Math.abs(z.im - e[i].im)).toBeLessThan(tol);
  });
}
const I: Matrix2 = [{ re: 1, im: 0 }, { re: 0, im: 0 }, { re: 0, im: 0 }, { re: 1, im: 0 }];
const expectUnitary = (m: Matrix2) => expectMatrix(matmul(m, dagger(m)), I);

const SAMPLE: Record<SingleGate, number[]> = {
  I: [], X: [], Y: [], Z: [], H: [], S: [], Sdg: [], T: [], Tdg: [],
  RX: [0.7], RY: [-1.3], RZ: [2.9], P: [0.4], U: [0.3, 1.1, -0.8],
};
const ALL_SINGLE_WITH_SAMPLE_PARAMS = Object.entries(SAMPLE) as [SingleGate, number[]][];

test.each(ALL_SINGLE_WITH_SAMPLE_PARAMS)("%s es unitaria", (name, params) => {
  expectUnitary(gateMatrix(name, params));
  expect(PARAM_COUNT[name]).toBe(params.length);
});

test("H² = I y HXH = Z", () => {
  const H = gateMatrix("H");
  expectMatrix(matmul(H, H), I);
  expectMatrix(matmul(matmul(H, gateMatrix("X")), H), gateMatrix("Z"));
});

test("convenciones de Qiskit", () => {
  expectMatrix(matmul(gateMatrix("S"), gateMatrix("S")), gateMatrix("Z"));
  expectMatrix(matmul(gateMatrix("T"), gateMatrix("T")), gateMatrix("S"));
  expectMatrix(matmul(gateMatrix("S"), gateMatrix("Sdg")), I);
  // U(θ, -π/2, π/2) = RX(θ) y U(θ, 0, 0) = RY(θ)
  expectMatrix(gateMatrix("U", [0.9, -Math.PI / 2, Math.PI / 2]), gateMatrix("RX", [0.9]));
  expectMatrix(gateMatrix("U", [0.9, 0, 0]), gateMatrix("RY", [0.9]));
  expectMatrix(gateMatrix("P", [Math.PI]), gateMatrix("Z"));
});

test("Bell", () => {
  const s = createState(2);
  applyOperation(s, { gate: "H", targets: [0] });
  applyOperation(s, { gate: "CNOT", targets: [1], controls: [0] });
  expect(amplitude(s, 0).re).toBeCloseTo(Math.SQRT1_2);
  expect(amplitude(s, 3).re).toBeCloseTo(Math.SQRT1_2);
  expect(amplitude(s, 1).re).toBeCloseTo(0);
  expect(amplitude(s, 2).re).toBeCloseTo(0);
});

test("GHZ de 3 qubits", () => {
  const s = createState(3);
  applyOperation(s, { gate: "H", targets: [0] });
  applyOperation(s, { gate: "CNOT", targets: [1], controls: [0] });
  applyOperation(s, { gate: "CNOT", targets: [2], controls: [1] });
  for (let i = 0; i < 8; i++) {
    expect(amplitude(s, i).re).toBeCloseTo(i === 0 || i === 7 ? Math.SQRT1_2 : 0);
  }
});

test("tabla de verdad de Toffoli", () => {
  for (let x = 0; x < 8; x++) {
    const s = createState(3);
    for (let q = 0; q < 3; q++) if (x & (1 << q)) applyOperation(s, { gate: "X", targets: [q] });
    applyOperation(s, { gate: "CCX", targets: [2], controls: [0, 1] });
    const expected = (x & 3) === 3 ? x ^ 4 : x;
    expect(amplitude(s, expected).re).toBeCloseTo(1);
  }
});

test("SWAP intercambia |01⟩ por |10⟩", () => {
  const s = createState(2);
  applyOperation(s, { gate: "X", targets: [0] });
  applyOperation(s, { gate: "SWAP", targets: [0, 1] });
  expect(amplitude(s, 2).re).toBeCloseTo(1);
});

test("CZ cambia el signo de |11⟩", () => {
  const s = createState(2);
  applyOperation(s, { gate: "X", targets: [0] });
  applyOperation(s, { gate: "X", targets: [1] });
  applyOperation(s, { gate: "CZ", targets: [1], controls: [0] });
  expect(amplitude(s, 3).re).toBeCloseTo(-1);
});

test("RX acepta 4π y valores negativos", () => {
  expect(() => gateMatrix("RX", [4 * Math.PI])).not.toThrow();
  expect(() => gateMatrix("RX", [-1])).not.toThrow();
});

test("RX con NaN o sin parámetro lanza", () => {
  expect(() => gateMatrix("RX", [NaN])).toThrow(TypeError);
  expect(() => gateMatrix("RX", [])).toThrow(TypeError);
  expect(() => gateMatrix("U", [1, 2])).toThrow(TypeError);
});
