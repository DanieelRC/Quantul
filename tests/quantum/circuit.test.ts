import { test, expect } from "vitest";
import { runCircuit, validateCircuit, type Circuit } from "@/quantum/circuit";
import { probabilities } from "@/quantum/measure";

const BELL: Circuit = {
  numQubits: 2,
  columns: [[{ gate: "H", targets: [0] }], [{ gate: "CNOT", targets: [1], controls: [0] }]],
};

test("upToColumn recorre el circuito", () => {
  expect(probabilities(runCircuit(BELL, { upToColumn: 0 }).state)[0]).toBeCloseTo(1);
  expect(probabilities(runCircuit(BELL, { upToColumn: 1 }).state)[1]).toBeCloseTo(0.5);
  expect(probabilities(runCircuit(BELL).state)[3]).toBeCloseTo(0.5);
});

test("acepta Bell, oráculos y medición", () => {
  expect(validateCircuit(BELL)).toEqual({ ok: true });
  const c: Circuit = {
    numQubits: 3,
    columns: [
      [{ gate: "ORACLE", targets: [0, 1], oracle: { kind: "boolean", truthTable: [0, 1, 1, 0], output: 2 } }],
      [{ gate: "MEASURE", targets: [0] }, { gate: "RX", targets: [1], params: [-7] }],
    ],
  };
  expect(validateCircuit(c)).toEqual({ ok: true });
});

test("la medición colapsa y queda registrada, con semilla reproducible", () => {
  const c: Circuit = { ...BELL, columns: [...BELL.columns, [{ gate: "MEASURE", targets: [0] }]] };
  const a = runCircuit(c, { seed: 5 });
  const b = runCircuit(c, { seed: 5 });
  expect(a.measured).toEqual(b.measured);
  const r = a.measured[0];
  expect(probabilities(a.state)[r === 0 ? 0 : 3]).toBeCloseTo(1);
});

test.each([
  ["qubit fuera de rango", { numQubits: 2, columns: [[{ gate: "X", targets: [2] }]] }],
  ["dos operaciones sobre el mismo qubit en una columna", { numQubits: 2, columns: [[{ gate: "X", targets: [0] }, { gate: "H", targets: [0] }]] }],
  ["control igual al objetivo", { numQubits: 2, columns: [[{ gate: "CNOT", targets: [0], controls: [0] }]] }],
  ["más de 10 qubits", { numQubits: 11, columns: [] }],
  ["más de 32 columnas", { numQubits: 1, columns: Array(33).fill([]) }],
  ["parámetro NaN", { numQubits: 1, columns: [[{ gate: "RX", targets: [0], params: [NaN] }]] }],
  ["compuerta desconocida", { numQubits: 1, columns: [[{ gate: "FOO", targets: [0] }]] }],
  ["CNOT sin control", { numQubits: 2, columns: [[{ gate: "CNOT", targets: [1] }]] }],
  ["CCX con un control", { numQubits: 3, columns: [[{ gate: "CCX", targets: [2], controls: [0] }]] }],
  ["SWAP con un solo qubit", { numQubits: 2, columns: [[{ gate: "SWAP", targets: [0] }]] }],
  ["oráculo inválido", { numQubits: 3, columns: [[{ gate: "ORACLE", targets: [0, 1], oracle: { kind: "permutation", table: [0, 0, 1, 2] } }]] }],
  ["salida del oráculo entre sus entradas", { numQubits: 3, columns: [[{ gate: "ORACLE", targets: [0, 1], oracle: { kind: "boolean", truthTable: [0, 1, 1, 0], output: 1 } }]] }],
  ["objeto que no es circuito", { numQubits: "2", columns: "x" }],
  ["columna que no es lista", { numQubits: 1, columns: [{ gate: "X" }] }],
])("rechaza %s", (_, c) => {
  const v = validateCircuit(c as unknown as Circuit);
  expect(v.ok).toBe(false);
  if (!v.ok) expect(v.error.length).toBeGreaterThan(5);
});

test("runCircuit lanza con un circuito inválido", () => {
  const c = { numQubits: 2, columns: [[{ gate: "X", targets: [5] }]] } as Circuit;
  const v = validateCircuit(c);
  expect(() => runCircuit(c)).toThrow(RangeError);
  expect(() => runCircuit(c)).toThrow(v.ok ? "" : v.error);
});
