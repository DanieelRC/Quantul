import { test, expect } from "vitest";
import { toQiskit } from "@/quantum/qiskit";
import type { Circuit } from "@/quantum/circuit";

const BELL: Circuit = { numQubits: 2, columns: [[{ gate: "H", targets: [0] }], [{ gate: "CNOT", targets: [1], controls: [0] }]] };

test("exporta Bell", () => {
  const py = toQiskit(BELL);
  expect(py).toContain("qc.h(0)");
  expect(py).toContain("qc.cx(0, 1)");
  expect(py).toContain("QuantumCircuit(2)");
  expect(py).toContain("Statevector");
});

test("la salida funciona en consolas de Windows (UTF-8)", () => {
  expect(toQiskit(BELL)).toContain('sys.stdout.reconfigure(encoding="utf-8")');
});

test("exporta parámetros, controles múltiples y oráculos", () => {
  const c: Circuit = {
    numQubits: 4,
    columns: [
      [{ gate: "U", targets: [0], params: [0.5, 1, -2] }, { gate: "RY", targets: [1], controls: [2, 3], params: [0.3] }],
      [{ gate: "X", targets: [3], controls: [0, 1, 2] }],
      [{ gate: "ORACLE", targets: [0, 1], oracle: { kind: "boolean", truthTable: [0, 1, 1, 0], output: 2 } }],
    ],
  };
  const py = toQiskit(c);
  expect(py).toContain("qc.u(0.5, 1, -2, 0)");
  expect(py).toContain("RYGate(0.3).control(2)");
  expect(py).toContain("qc.mcx([0, 1, 2], 3)");
  expect(py).toContain("oraculo_booleano([0, 1, 1, 0])");
});

test("con mediciones usa registro clásico y muestreo", () => {
  const py = toQiskit({ numQubits: 1, columns: [[{ gate: "H", targets: [0] }], [{ gate: "MEASURE", targets: [0] }]] });
  expect(py).toContain("qc.measure(0, 0)");
  expect(py).toContain("StatevectorSampler");
});
