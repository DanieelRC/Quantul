import { test, expect } from "vitest";
import { runCircuit, type Circuit } from "@/quantum/circuit";
import { amplitude } from "@/quantum/state";
import circuits from "../reference/circuits.json";
import expected from "../reference/expected.json";

const REFERENCE_CASES = (circuits as unknown as { name: string; circuit: Circuit }[]).map(
  ({ name, circuit }) => [name, circuit, (expected as unknown as Record<string, [number, number][]>)[name]] as const,
);

test("hay un valor esperado por circuito", () => {
  expect(REFERENCE_CASES.length).toBeGreaterThanOrEqual(30);
  for (const [name, , exp] of REFERENCE_CASES) expect(exp, name).toBeDefined();
});

test.each(REFERENCE_CASES)("coincide con Qiskit: %s", (_name, circuit, exp) => {
  const s = runCircuit(circuit).state;
  expect(exp.length).toBe(1 << circuit.numQubits);
  exp.forEach(([re, im], i) => {
    expect(Math.abs(amplitude(s, i).re - re)).toBeLessThan(1e-10);
    expect(Math.abs(amplitude(s, i).im - im)).toBeLessThan(1e-10);
  });
});
