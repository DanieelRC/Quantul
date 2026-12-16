import { test, expect } from "vitest";
import { createState, amplitude, norm, applyMatrix2, cloneState } from "@/quantum/state";
import { c } from "@/quantum/complex";
import type { Matrix2 } from "@/quantum/types";

const s2 = Math.SQRT1_2;
const X: Matrix2 = [c(0), c(1), c(1), c(0)];
const H: Matrix2 = [c(s2), c(s2), c(s2), c(-s2)];
const T: Matrix2 = [c(1), c(0), c(0), c(s2, s2)];

test("estado inicial normalizado", () => {
  const s = createState(3);
  expect(amplitude(s, 0)).toEqual({ re: 1, im: 0 });
  expect(norm(s)).toBe(1);
  expect(s.data.length).toBe(16);
});

test("X en el qubit 1 de 2 qubits lleva a índice 2 (orden de Qiskit)", () => {
  const s = createState(2);
  applyMatrix2(s, X, 1);
  expect(amplitude(s, 2).re).toBeCloseTo(1);
});

test("X controlado solo actúa con control en 1", () => {
  const s = createState(2);
  applyMatrix2(s, X, 1, [0]);
  expect(amplitude(s, 0).re).toBeCloseTo(1);
  applyMatrix2(s, X, 0);
  applyMatrix2(s, X, 1, [0]);
  expect(amplitude(s, 3).re).toBeCloseTo(1);
});

test("rechaza 0 y 11 qubits", () => {
  expect(() => createState(0)).toThrow(RangeError);
  expect(() => createState(11)).toThrow(RangeError);
  expect(() => createState(2.5)).toThrow(RangeError);
});

test("la norma se conserva tras 1000 compuertas", () => {
  const s = createState(3);
  for (let i = 0; i < 1000; i++) applyMatrix2(s, i % 2 ? H : T, i % 3);
  expect(Math.abs(norm(s) - 1)).toBeLessThan(1e-9);
});

test("cloneState no comparte memoria", () => {
  const s = createState(1);
  const t = cloneState(s);
  applyMatrix2(t, X, 0);
  expect(amplitude(s, 0).re).toBe(1);
});
