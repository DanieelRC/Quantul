import { test, expect, type Page } from "@playwright/test";
import { encodeCircuit } from "../../src/quantum/serialize";
import type { Circuit } from "../../src/quantum/circuit";
import circuits from "../reference/circuits.json";

const ket = (page: Page) => page.getByLabel("Estado escrito como ket");

async function elegir(page: Page, nombre: string) {
  await page.getByRole("option", { name: new RegExp(`^${nombre}\\b`) }).click();
}
async function celda(page: Page, qubit: number, columna: number) {
  await page.getByRole("gridcell", { name: new RegExp(`^q${qubit}, columna ${columna + 1}\\b`) }).click();
}

test("Bell solo con teclado", async ({ page }) => {
  await page.goto("/laboratorio/");
  const paleta = page.getByRole("listbox", { name: "Compuertas" });
  await paleta.focus();
  await page.keyboard.press("Home");
  await page.keyboard.press("Enter"); // H
  const grid = page.getByRole("grid", { name: "Circuito" });
  await grid.focus();
  await page.keyboard.press("Enter"); // H en q0, columna 1
  await paleta.focus();
  for (let i = 0; i < 20; i++) {
    const activo = await paleta.getAttribute("aria-activedescendant");
    if (activo?.endsWith("CNOT")) break;
    await page.keyboard.press("ArrowDown");
  }
  await page.keyboard.press("Enter"); // CNOT
  await grid.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter"); // CNOT con control en q0 y objetivo en q1, columna 2
  await expect(ket(page)).toHaveText("1/√2 |00⟩ + 1/√2 |11⟩");
  await grid.focus();
  await page.keyboard.press("Delete");
  await expect(ket(page)).toHaveText("1/√2 |00⟩ + 1/√2 |01⟩");
});

test("GHZ de 3 qubits", async ({ page }) => {
  await page.goto("/laboratorio/");
  await page.getByRole("button", { name: "Agregar qubit" }).click();
  await elegir(page, "H");
  await celda(page, 0, 0);
  await elegir(page, "CNOT");
  await celda(page, 0, 1);
  await celda(page, 1, 2);
  await expect(ket(page)).toHaveText("1/√2 |000⟩ + 1/√2 |111⟩");
});

test("Grover de 2 qubits encuentra |11⟩ con probabilidad 1", async ({ page }) => {
  const grover = (circuits as unknown as { name: string; circuit: Circuit }[]).find((c) => c.name === "Grover de 2 qubits")!.circuit;
  await page.goto(`/laboratorio/?c=${encodeCircuit(grover)}`);
  await expect(page.getByRole("img", { name: "|11⟩, probabilidad 1" })).toBeVisible();
  // −|11⟩: probabilidad 1 con fase global −1, igual que en Qiskit
  await expect(ket(page)).toHaveText("−|11⟩");
});

test("enlace corrupto abre vacío con aviso", async ({ page }) => {
  await page.goto("/laboratorio/?c=basura");
  await expect(page.getByRole("status", { name: "Avisos del editor" })).toContainText("enlace");
  await expect(ket(page)).toHaveText("|00⟩");
});

test("los cambios quedan en la URL y el enlace reabre el mismo circuito", async ({ page }) => {
  await page.goto("/laboratorio/");
  await elegir(page, "X");
  await celda(page, 1, 0);
  await expect(page).toHaveURL(/\?c=/);
  const url = page.url();
  await page.goto("about:blank");
  await page.goto(url);
  await expect(ket(page)).toHaveText("|10⟩");
});

test("el paso a paso muestra el estado intermedio", async ({ page }) => {
  const bell: Circuit = { numQubits: 2, columns: [[{ gate: "H", targets: [0] }], [{ gate: "CNOT", targets: [1], controls: [0] }]] };
  await page.goto(`/laboratorio/?c=${encodeCircuit(bell)}`);
  await page.getByRole("slider", { name: "Paso" }).fill("1");
  await expect(ket(page)).toHaveText("1/√2 |00⟩ + 1/√2 |01⟩");
});

test("un parámetro NaN se rechaza con aviso", async ({ page }) => {
  const rx: Circuit = { numQubits: 1, columns: [[{ gate: "RX", targets: [0], params: [Math.PI] }]] };
  await page.goto(`/laboratorio/?c=${encodeCircuit(rx)}`);
  await celda(page, 0, 0);
  const campo = page.getByRole("textbox", { name: "θ" });
  await campo.fill("abc");
  await campo.press("Enter");
  await expect(page.getByRole("status", { name: "Avisos del editor" })).toContainText("número");
  await expect(ket(page)).toHaveText("−i |1⟩");
  await campo.fill("-12.5");
  await campo.press("Enter");
  await expect(page.getByRole("status", { name: "Avisos del editor" })).not.toContainText("número");
});

test("exportar a Qiskit descarga circuito.py", async ({ page }) => {
  await page.goto("/laboratorio/");
  const descarga = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exportar a Qiskit" }).click();
  expect((await descarga).suggestedFilename()).toBe("circuito.py");
});

test("en celular la cuadrícula de 10 qubits se desplaza sin mover la página", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const big: Circuit = {
    numQubits: 10,
    columns: Array.from({ length: 32 }, (_, i) => [{ gate: "H" as const, targets: [i % 10] }]),
  };
  await page.goto(`/laboratorio/?c=${encodeCircuit(big)}`);
  await expect(page.getByRole("gridcell", { name: /^q9, columna 32\b/ })).toBeAttached();
  const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(scroll).toBe(client);
});
