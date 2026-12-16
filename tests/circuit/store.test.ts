import { test, expect } from "vitest";
import { createCircuitStore } from "@/components/circuit/store";
import { encodeCircuit } from "@/quantum/serialize";
import { probabilities } from "@/quantum/measure";
import type { Circuit } from "@/quantum/circuit";

const BELL: Circuit = { numQubits: 2, columns: [[{ gate: "H", targets: [0] }], [{ gate: "CNOT", targets: [1], controls: [0] }]] };
const RX_CIRCUIT: Circuit = { numQubits: 1, columns: [[{ gate: "RX", targets: [0], params: [0.5] }]] };

test("colocar H y CNOT arma Bell", () => {
  const store = createCircuitStore({ numQubits: 2, columns: [] });
  store.getState().placeGate({ gate: "H", targets: [0] }, 0);
  store.getState().placeGate({ gate: "CNOT", targets: [1], controls: [0] }, 1);
  const p = probabilities(store.getState().state());
  expect(p[0]).toBeCloseTo(0.5);
  expect(p[3]).toBeCloseTo(0.5);
  expect(store.getState().error).toBeNull();
});

test("colocar en una columna lejana rellena las intermedias", () => {
  const store = createCircuitStore({ numQubits: 1, columns: [] });
  store.getState().placeGate({ gate: "X", targets: [0] }, 3);
  expect(store.getState().circuit.columns.length).toBe(4);
});

test("colocar sobre un qubit ocupado reemplaza la compuerta", () => {
  const store = createCircuitStore(BELL);
  store.getState().placeGate({ gate: "X", targets: [0] }, 0);
  expect(store.getState().circuit.columns[0]).toEqual([{ gate: "X", targets: [0] }]);
});

test("una compuerta inválida no se coloca y deja error", () => {
  const store = createCircuitStore(BELL);
  store.getState().placeGate({ gate: "X", targets: [5] }, 0);
  expect(store.getState().circuit).toEqual(BELL);
  expect(store.getState().error).toMatch(/qubit/);
});

test("un parámetro NaN no se aplica y deja error", () => {
  const store = createCircuitStore(RX_CIRCUIT);
  store.getState().setParam(0, 0, 0, NaN);
  expect(store.getState().circuit.columns[0][0].params).toEqual([0.5]);
  expect(store.getState().error).not.toBeNull();
});

test("parámetros negativos o mayores que 2π se aceptan tal cual", () => {
  const store = createCircuitStore(RX_CIRCUIT);
  store.getState().setParam(0, 0, 0, -9.5);
  expect(store.getState().circuit.columns[0][0].params).toEqual([-9.5]);
  store.getState().setParam(0, 0, 0, 20);
  expect(store.getState().circuit.columns[0][0].params).toEqual([20]);
  expect(store.getState().error).toBeNull();
});

test("quitar qubits elimina las compuertas que quedan fuera", () => {
  const store = createCircuitStore(BELL);
  store.getState().setQubits(1);
  expect(store.getState().circuit).toEqual({ numQubits: 1, columns: [[{ gate: "H", targets: [0] }]] });
  store.getState().setQubits(11);
  expect(store.getState().circuit.numQubits).toBe(1);
  expect(store.getState().error).not.toBeNull();
});

test("removeGate y moveGate", () => {
  const store = createCircuitStore(BELL);
  store.getState().moveGate({ column: 0, qubit: 0 }, { column: 2, qubit: 1 });
  expect(store.getState().circuit.columns[2]).toEqual([{ gate: "H", targets: [1] }]);
  store.getState().removeGate(1, 1);
  store.getState().removeGate(2, 1);
  expect(store.getState().circuit.columns).toEqual([]);
});

test("mover una CNOT desplaza control y objetivo juntos", () => {
  const store = createCircuitStore({ numQubits: 3, columns: [[{ gate: "CNOT", targets: [1], controls: [0] }]] });
  store.getState().moveGate({ column: 0, qubit: 0 }, { column: 0, qubit: 1 });
  expect(store.getState().circuit.columns[0]).toEqual([{ gate: "CNOT", targets: [2], controls: [1] }]);
  store.getState().moveGate({ column: 0, qubit: 1 }, { column: 0, qubit: 2 });
  expect(store.getState().error).not.toBeNull();
  expect(store.getState().circuit.columns[0]).toEqual([{ gate: "CNOT", targets: [2], controls: [1] }]);
});

test("loadFromUrl con texto corrupto deja el circuito vacío y un aviso", () => {
  const store = createCircuitStore(BELL);
  store.getState().loadFromUrl("basura");
  expect(store.getState().circuit.columns).toEqual([]);
  expect(store.getState().error).toMatch(/enlace/);
  store.getState().loadFromUrl(encodeCircuit(BELL));
  expect(store.getState().circuit).toEqual(BELL);
  expect(store.getState().error).toBeNull();
});

test("step se ajusta si se borran columnas", () => {
  const store = createCircuitStore(BELL);
  expect(store.getState().step).toBe(2);
  store.getState().setStep(1);
  expect(probabilities(store.getState().state())[1]).toBeCloseTo(0.5);
  store.getState().setStep(99);
  expect(store.getState().step).toBe(2);
  store.getState().removeGate(1, 1);
  expect(store.getState().step).toBe(1);
  store.getState().removeGate(0, 0);
  expect(store.getState().step).toBe(0);
});

test("state() se memoriza mientras no cambie el circuito", () => {
  const store = createCircuitStore(BELL);
  const a = store.getState().state();
  expect(store.getState().state()).toBe(a);
  store.getState().setStep(1);
  expect(store.getState().state()).not.toBe(a);
});

test("updateGate cambia control y objetivo en un solo paso", () => {
  const store = createCircuitStore({ numQubits: 3, columns: [[{ gate: "CNOT", targets: [1], controls: [0] }]] });
  store.getState().updateGate(0, 1, { gate: "CNOT", targets: [0], controls: [2] });
  expect(store.getState().circuit.columns[0]).toEqual([{ gate: "CNOT", targets: [0], controls: [2] }]);
  store.getState().updateGate(0, 0, { gate: "CNOT", targets: [0], controls: [0] });
  expect(store.getState().error).not.toBeNull();
  expect(store.getState().circuit.columns[0]).toEqual([{ gate: "CNOT", targets: [0], controls: [2] }]);
});
