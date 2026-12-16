import { test, expect } from "vitest";
import { formatKet, formatMagnitude, formatProbability } from "@/components/circuit/format";
import { runCircuit, type Circuit } from "@/quantum/circuit";
import { createState } from "@/quantum/state";

const run = (c: Circuit) => runCircuit(c).state;
const bell = () => run({ numQubits: 2, columns: [[{ gate: "H", targets: [0] }], [{ gate: "CNOT", targets: [1], controls: [0] }]] });
const minusState = () => run({ numQubits: 1, columns: [[{ gate: "X", targets: [0] }], [{ gate: "H", targets: [0] }]] });
const uniform = (n: number) => run({ numQubits: n, columns: [Array.from({ length: n }, (_, q) => ({ gate: "H" as const, targets: [q] }))] });

test("formatKet de Bell", () => {
  expect(formatKet(bell())).toBe("1/√2 |00⟩ + 1/√2 |11⟩");
});

test("formatKet con fase", () => {
  expect(formatKet(minusState())).toBe("1/√2 |0⟩ − 1/√2 |1⟩");
});

test("formatKet corta en maxTerms", () => {
  expect(formatKet(uniform(4), { maxTerms: 3 })).toMatch(/\+ …$/);
  expect(formatKet(uniform(2))).toBe("1/2 |00⟩ + 1/2 |01⟩ + 1/2 |10⟩ + 1/2 |11⟩");
});

test("formatKet de un estado base omite el 1", () => {
  expect(formatKet(createState(3))).toBe("|000⟩");
  expect(formatKet(run({ numQubits: 1, columns: [[{ gate: "X", targets: [0] }], [{ gate: "Z", targets: [0] }]] }))).toBe("−|1⟩");
});

test("formatKet con fases imaginarias y generales", () => {
  expect(formatKet(run({ numQubits: 1, columns: [[{ gate: "H", targets: [0] }], [{ gate: "S", targets: [0] }]] }))).toBe("1/√2 |0⟩ + i/√2 |1⟩");
  expect(formatKet(run({ numQubits: 1, columns: [[{ gate: "H", targets: [0] }], [{ gate: "T", targets: [0] }]] }))).toBe("1/√2 |0⟩ + 1/√2·e^(iπ/4) |1⟩");
});

test("magnitudes y probabilidades legibles", () => {
  expect(formatMagnitude(Math.sqrt(3) / 2)).toBe("√3/2");
  expect(formatMagnitude(0.3)).toBe("0.3");
  expect(formatProbability(0.25)).toBe("0.25");
  expect(formatProbability(1 / 3)).toBe("0.333");
  expect(formatProbability(1e-12)).toBe("0");
});
