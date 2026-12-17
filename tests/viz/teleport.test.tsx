import { test, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as webgl from "@/lib/webgl";
import { Teleportacion } from "@/components/viz/teleport/Teleportacion";

beforeEach(() => {
  vi.spyOn(webgl, "hasWebGL").mockReturnValue(false);
});

const angulos = (nombre: RegExp) => {
  const label = screen.getByRole("figure", { name: nombre }).getAttribute("aria-label")!;
  return label.slice(label.indexOf("θ"));
};

async function avanzarHastaElFinal() {
  for (let i = 0; i < 5; i++) await userEvent.click(screen.getByRole("button", { name: "Siguiente paso" }));
}

test("con m0 = 1 y m1 = 1 Bob aplica X y luego Z, y recupera el estado", async () => {
  render(<Teleportacion theta={1.1} phi={2.3} />);
  expect(screen.getByRole("button", { name: "Paso anterior" })).toBeDisabled();
  expect(screen.getByText("Paso 1 de 6")).toBeInTheDocument();
  const inicial = angulos(/Qubit de Alicia \(q0\)/);
  await userEvent.selectOptions(screen.getByLabelText("Resultado de la medición"), "m0 = 1, m1 = 1");
  await avanzarHastaElFinal();
  expect(screen.getByText(/Bob aplica X y luego Z/)).toBeInTheDocument();
  expect(angulos(/Qubit de Bob \(q2\)/)).toBe(inicial);
});

test("con m0 = 0 y m1 = 0 Bob no corrige", async () => {
  render(<Teleportacion theta={1.1} phi={2.3} />);
  await userEvent.selectOptions(screen.getByLabelText("Resultado de la medición"), "m0 = 0, m1 = 0");
  await avanzarHastaElFinal();
  expect(screen.getByText(/Bob no necesita corregir nada/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Siguiente paso" })).toBeDisabled();
});

test("en el paso de la medición se muestra lo que envía Alicia", async () => {
  render(<Teleportacion theta={1.1} phi={2.3} />);
  await userEvent.selectOptions(screen.getByLabelText("Resultado de la medición"), "m0 = 1, m1 = 0");
  for (let i = 0; i < 4; i++) await userEvent.click(screen.getByRole("button", { name: "Siguiente paso" }));
  expect(screen.getByText("Alicia envía: m0 = 1, m1 = 0")).toBeInTheDocument();
});

test("resalta la esfera del qubit que pide la ecuación", async () => {
  const { act } = await import("@testing-library/react");
  render(<Teleportacion />);
  act(() => {
    window.dispatchEvent(new CustomEvent("quantul:resalta", { detail: "q2" }));
  });
  const bob = screen.getByText("Qubit de Bob (q2)").parentElement!;
  expect(bob).toHaveAttribute("data-resaltado", "true");
});
