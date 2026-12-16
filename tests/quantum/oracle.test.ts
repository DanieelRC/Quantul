import { test, expect } from "vitest";
import { applyOracle, validateOracle } from "@/quantum/oracle";
import { applyOperation } from "@/quantum/gates";
import { createState, amplitude, norm } from "@/quantum/state";
import { abs2 } from "@/quantum/complex";

/** Deutsch-Jozsa con 2 entradas (q0, q1) y salida en q2. */
function runDJ(truthTable: (0 | 1)[]): "constante" | "balanceada" {
  const s = createState(3);
  applyOperation(s, { gate: "X", targets: [2] });
  for (const q of [0, 1, 2]) applyOperation(s, { gate: "H", targets: [q] });
  applyOperation(s, { gate: "ORACLE", targets: [0, 1], oracle: { kind: "boolean", truthTable, output: 2 } });
  for (const q of [0, 1]) applyOperation(s, { gate: "H", targets: [q] });
  const p00 = abs2(amplitude(s, 0)) + abs2(amplitude(s, 4));
  return p00 > 0.5 ? "constante" : "balanceada";
}

test("Deutsch-Jozsa distingue constante de balanceada", () => {
  expect(runDJ([0, 0, 0, 0])).toBe("constante");
  expect(runDJ([1, 1, 1, 1])).toBe("constante");
  expect(runDJ([0, 1, 1, 0])).toBe("balanceada");
  expect(runDJ([0, 0, 1, 1])).toBe("balanceada");
});

test("la permutación mueve estados base sobre sus qubits", () => {
  const s = createState(3);
  applyOperation(s, { gate: "X", targets: [2] }); // |100⟩, índice 4
  // permuta los qubits [1, 2]: subvalor x = bit1 + 2·bit2 = 2 → table[2] = 3
  applyOracle(s, { kind: "permutation", table: [1, 0, 3, 2] }, [1, 2]);
  expect(amplitude(s, 4).re).toBeCloseTo(0);
  expect(amplitude(s, 6).re).toBeCloseTo(1);
  expect(norm(s)).toBeCloseTo(1);
});

test("una permutación que no es biyectiva se rechaza", () => {
  expect(validateOracle({ kind: "permutation", table: [0, 0, 1, 2] }, 2)).toMatch(/permutación/);
  expect(validateOracle({ kind: "permutation", table: [0, 1, 2, 4] }, 2)).not.toBeNull();
  expect(validateOracle({ kind: "permutation", table: [3, 2, 1, 0] }, 2)).toBeNull();
});

test("una tabla de verdad de largo incorrecto se rechaza", () => {
  expect(validateOracle({ kind: "boolean", truthTable: [0, 1, 1], output: 2 }, 2)).not.toBeNull();
  expect(validateOracle({ kind: "boolean", truthTable: [0, 1, 1, 2 as 0], output: 2 }, 2)).not.toBeNull();
  expect(validateOracle({ kind: "boolean", truthTable: [0, 1, 1, 0], output: 2 }, 2)).toBeNull();
});
