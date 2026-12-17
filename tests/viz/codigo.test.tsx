import { test, expect, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CircuitoConCodigo } from "@/components/circuit/CircuitoConCodigo";

Element.prototype.scrollIntoView ??= function () {};

const BELL = "N4IgdgrgtgihBGBLALgZxALgEwBoQGMB7AG2jHQwG1LQBzAQ2QFNMQAJEPZegJ1qbSZKABgC6AX1E4aIBs1YBhAHIB5ACqcQ3PgIqUAjFIKEwyHiT1jJEoA";
const codigo = () => screen.getByRole("figure", { name: "Código Qiskit equivalente" }).querySelector("code")!.textContent!;

test("muestra el código Qiskit del circuito", () => {
  render(<CircuitoConCodigo inicial={BELL} />);
  expect(codigo()).toContain("qc.h(0)");
  expect(codigo()).toContain("qc.cx(0, 1)");
});

test("el código se actualiza al editar con el teclado", async () => {
  render(<CircuitoConCodigo inicial={BELL} />);
  const paleta = screen.getByRole("listbox", { name: "Compuertas" });
  act(() => paleta.focus());
  await userEvent.keyboard("{Home}{ArrowDown}{Enter}"); // X
  act(() => screen.getByRole("grid", { name: "Circuito" }).focus());
  await userEvent.keyboard("{ArrowDown}{ArrowRight}{ArrowRight}{Enter}");
  expect(codigo()).toContain("qc.x(1)");
});

test("copiar código usa el portapapeles y avisa", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  render(<CircuitoConCodigo inicial={BELL} />);
  await userEvent.click(screen.getByRole("button", { name: "Copiar código" }));
  expect(writeText).toHaveBeenCalledWith(codigo());
  expect(await screen.findByText("Código copiado")).toBeInTheDocument();
});

test("si el portapapeles falla lo dice", async () => {
  Object.defineProperty(navigator, "clipboard", { value: { writeText: vi.fn().mockRejectedValue(new Error("no")) }, configurable: true });
  render(<CircuitoConCodigo inicial={BELL} />);
  await userEvent.click(screen.getByRole("button", { name: "Copiar código" }));
  expect(await screen.findByText("No se pudo copiar; selecciona el texto a mano")).toBeInTheDocument();
});
