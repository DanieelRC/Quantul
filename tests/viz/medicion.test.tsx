import { test, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as webgl from "@/lib/webgl";
import { MedicionEnBase } from "@/components/viz/medicion/MedicionEnBase";
import { probabilityAlong } from "@/quantum/bloch-ops";
import { blochFromAngles } from "@/components/viz/bloch/geometry";

beforeEach(() => {
  vi.spyOn(webgl, "hasWebGL").mockReturnValue(false);
});

test("en la base Z da cos²(θ/2)", () => {
  render(<MedicionEnBase theta={Math.PI / 3} phi={Math.PI / 4} />);
  expect(screen.getByText("Probabilidad de |0⟩: 75 %")).toBeInTheDocument();
});

test("al cambiar a la base X usa el eje x", async () => {
  render(<MedicionEnBase theta={Math.PI / 3} phi={Math.PI / 4} />);
  const grupo = screen.getByRole("radiogroup", { name: "Base de medición" });
  await userEvent.click(within(grupo).getByRole("radio", { name: /X/ }));
  const p = Math.round(100 * probabilityAlong(blochFromAngles(Math.PI / 3, Math.PI / 4), [1, 0, 0]));
  expect(screen.getByText(`Probabilidad de |+⟩: ${p} %`)).toBeInTheDocument();
});

test("medir 100 veces reparte 100 resultados", async () => {
  render(<MedicionEnBase theta={Math.PI / 3} phi={0} />);
  await userEvent.click(screen.getByRole("button", { name: "Medir 100 veces" }));
  const barras = screen.getAllByRole("img", { name: /salió \d+ veces/ });
  expect(barras).toHaveLength(2);
  const total = barras.map((b) => Number(/salió (\d+)/.exec(b.getAttribute("aria-label")!)![1])).reduce((a, b) => a + b, 0);
  expect(total).toBe(100);
});

test("los controles se alcanzan con el teclado", async () => {
  render(<MedicionEnBase />);
  await userEvent.tab();
  expect(screen.getAllByRole("radio")).toContain(document.activeElement);
});

test("dos figuras en la misma página no comparten la base elegida", async () => {
  render(
    <>
      <MedicionEnBase />
      <MedicionEnBase />
    </>,
  );
  const [a, b] = screen.getAllByRole("radiogroup", { name: "Base de medición" });
  await userEvent.click(within(b).getByRole("radio", { name: /X/ }));
  expect(within(a).getByRole("radio", { name: /Z/ })).toBeChecked();
  expect(within(b).getByRole("radio", { name: /X/ })).toBeChecked();
});
