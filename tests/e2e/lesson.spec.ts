import { test, expect, type Page } from "@playwright/test";

async function revisarLeccion(page: Page) {
  const errores: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errores.push(m.text());
  });
  page.on("pageerror", (e) => errores.push(e.message));
  await page.goto("/unidad/3/qubits-y-mediciones/");
  await page.waitForTimeout(300);
  // Ningún componente debe mover la página al cargar (el editor de circuitos lo hacía).
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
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

test("sin WebGL la lección muestra la alternativa 2D", async ({ page }) => {
  await page.addInitScript(() => {
    // Se simula un navegador sin WebGL.
    const original = HTMLCanvasElement.prototype.getContext as (this: HTMLCanvasElement, ...args: unknown[]) => unknown;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        if (String(type).startsWith("webgl")) return null;
        return original.call(this, type, ...rest);
      },
    });
  });
  await page.goto("/unidad/3/qubits-y-mediciones/");
  await expect(page.getByText("Vista lateral (x-z)").first()).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("si se pierde el contexto WebGL aparece la alternativa 2D", async ({ page }) => {
  await page.goto("/unidad/3/qubits-y-mediciones/");
  const canvas = page.locator("canvas").first();
  await expect(canvas).toBeVisible();
  await canvas.evaluate((c: HTMLCanvasElement) => {
    const gl = (c.getContext("webgl2") ?? c.getContext("webgl")) as WebGLRenderingContext | null;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  });
  await expect(page.getByText("Vista lateral (x-z)").first()).toBeVisible();
});
