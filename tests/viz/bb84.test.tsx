import { test, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BB84 } from "@/components/viz/bb84/BB84";

const tasa = () => {
  const t = screen.getByText(/Tasa de error:/).textContent!;
  return Number(/Tasa de error: ([\d.]+)/.exec(t)![1]);
};

test("sin Eva no hay errores", () => {
  render(<BB84 />);
  expect(screen.getByText(/Tasa de error: 0.0 %/)).toBeInTheDocument();
  expect(screen.queryByRole("columnheader", { name: "Base de Eva" })).toBeNull();
});

test("con Eva aparece su columna y la tasa ronda el 25 %", async () => {
  render(<BB84 />);
  await userEvent.click(screen.getByRole("switch", { name: "Activar a Eva" }));
  expect(screen.getByRole("columnheader", { name: "Base de Eva" })).toBeInTheDocument();
  expect(tasa()).toBeGreaterThan(20);
  expect(tasa()).toBeLessThan(30);
});

test("otra ronda cambia las filas", async () => {
  render(<BB84 />);
  const tabla = screen.getByRole("table");
  const antes = within(tabla).getAllByRole("row").map((r) => r.textContent).join("|");
  await userEvent.click(screen.getByRole("button", { name: "Otra ronda" }));
  const despues = within(screen.getByRole("table")).getAllByRole("row").map((r) => r.textContent).join("|");
  expect(despues).not.toBe(antes);
});

test("la tabla es accesible", () => {
  render(<BB84 />);
  const tabla = screen.getByRole("table");
  expect(tabla.querySelector("caption")).not.toBeNull();
  expect(within(tabla).getAllByRole("columnheader").every((th) => th.getAttribute("scope") === "col")).toBe(true);
  expect(within(tabla).getAllByRole("row")).toHaveLength(17);
});
