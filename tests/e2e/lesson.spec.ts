import { test, expect } from "@playwright/test";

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
  // data-engine aparece cuando three.js ya creó su renderer; antes, getContext tomaría el contexto.
  const canvas = page.locator("canvas[data-engine]").first();
  await expect(canvas).toBeVisible();
  await canvas.evaluate((c: HTMLCanvasElement) => {
    const gl = (c.getContext("webgl2") ?? c.getContext("webgl")) as WebGLRenderingContext | null;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  });
  await expect(page.getByText("Vista lateral (x-z)").first()).toBeVisible();
});
