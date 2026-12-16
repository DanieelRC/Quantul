import { test, expect } from "vitest";
import { compressToEncodedURIComponent } from "lz-string";
import { encodeCircuit, decodeCircuit } from "@/quantum/serialize";
import type { Circuit } from "@/quantum/circuit";

const GHZ3: Circuit = {
  numQubits: 3,
  columns: [[{ gate: "H", targets: [0] }], [{ gate: "CNOT", targets: [1], controls: [0] }], [{ gate: "CNOT", targets: [2], controls: [1] }]],
};

test("ida y vuelta por la URL", () => {
  const text = encodeCircuit(GHZ3);
  expect(text).toMatch(/^[A-Za-z0-9+\-$]+$/);
  expect(decodeCircuit(text)).toEqual(GHZ3);
});

test.each(["", "basura", encodeURIComponent('{"numQubits":11,"columns":[]}')])("texto inválido %# da null", (t) => {
  expect(decodeCircuit(t)).toBeNull();
});

test("JSON válido pero circuito inválido da null", () => {
  expect(decodeCircuit(compressToEncodedURIComponent('{"numQubits":11,"columns":[]}'))).toBeNull();
  expect(decodeCircuit(compressToEncodedURIComponent("[1,2,3]"))).toBeNull();
  expect(decodeCircuit(compressToEncodedURIComponent("no es json"))).toBeNull();
});
