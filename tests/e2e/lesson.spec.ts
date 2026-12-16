import { test, expect, type Page } from "@playwright/test";

async function revisarLeccion(page: Page) {
  const errores: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errores.push(m.text());
  });
  page.on("pageerror", (e) => errores.push(e.message));
  await page.goto("/unidad/3/qubits-y-mediciones/");
  await expect(page.locator("canvas").or(page.getByText("Vista lateral (x-z)")).first()).toBeVisible();
  await expect(page.locator(".katex").first()).toBeVisible();
  await page.waitForTimeout(500);
  expect(errores).toEqual([]);
}

test("la lección de muestra carga sin errores", async ({ page }) => {
  await revisarLeccion(page);
});

test("la lección de muestra carga en celular", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await revisarLeccion(page);
});
