import { test, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { AmplitudeBars } from "@/components/circuit/AmplitudeBars";
import { KetView } from "@/components/circuit/KetView";
import { Histogram } from "@/components/circuit/Histogram";
import { runCircuit } from "@/quantum/circuit";

const bell = () => runCircuit({ numQubits: 2, columns: [[{ gate: "H", targets: [0] }], [{ gate: "CNOT", targets: [1], controls: [0] }]] }).state;

test("AmplitudeBars tiene una barra por estado base con etiqueta accesible", () => {
  render(<AmplitudeBars state={bell()} />);
  expect(screen.getAllByRole("img", { name: /probabilidad/ })).toHaveLength(4);
  expect(screen.getByRole("img", { name: "|01⟩, probabilidad 0" })).toBeInTheDocument();
  expect(screen.getByRole("img", { name: /\|11⟩, probabilidad 0\.5/ })).toBeInTheDocument();
});

test("KetView muestra el ket", () => {
  render(<KetView state={bell()} />);
  expect(screen.getByText("1/√2 |00⟩ + 1/√2 |11⟩")).toBeInTheDocument();
});

test("Histogram muestra solo los resultados obtenidos", () => {
  render(<Histogram state={bell()} shots={1024} seed={1} />);
  expect(screen.getByRole("img", { name: /00 salió \d+ veces/ })).toBeInTheDocument();
  expect(screen.queryByRole("img", { name: /01 salió/ })).toBeNull();
});
