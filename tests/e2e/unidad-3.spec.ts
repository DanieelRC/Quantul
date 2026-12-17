import { test, expect, type Page } from "@playwright/test";

/** Rutas de las lecciones publicadas de la Unidad 3. */
export const LECCIONES_U3 = ["/unidad/3/qubits-y-mediciones/", "/unidad/3/compuertas/", "/unidad/3/circuitos/", "/unidad/3/protocolos/", "/unidad/3/programacion/"];

/** Abre una lección y comprueba que carga sin errores, sin mover la página, con figura y ecuaciones. */
export async function revisarLeccion(page: Page, ruta: string) {
  const errores: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errores.push(m.text());
  });
  page.on("pageerror", (e) => errores.push(e.message));
  await page.goto(ruta);
  await page.waitForTimeout(300);
  // Ningún componente debe mover la página al cargar (el editor de circuitos lo hacía).
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.locator("canvas").or(page.getByText("Vista lateral (x-z)")).or(page.locator(".seccion-figura")).first()).toBeVisible();
  await expect(page.locator(".katex").first()).toBeVisible();
  await page.waitForTimeout(500);
  expect(errores).toEqual([]);
}

for (const ruta of LECCIONES_U3) {
  test(`${ruta} carga sin errores`, async ({ page }) => {
    await revisarLeccion(page, ruta);
  });

  test(`${ruta} carga en celular con la figura arriba del texto`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await revisarLeccion(page, ruta);
    const seccion = page.locator(".seccion:not(.seccion--sin-figura)").first();
    const figura = await seccion.locator(".seccion-figura").boundingBox();
    const texto = await seccion.locator(".seccion-texto").boundingBox();
    expect(figura!.y + figura!.height).toBeLessThanOrEqual(texto!.y + 1);
  });

  test(`${ruta} en escritorio deja la figura fija a la derecha`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(ruta);
    const seccion = page.locator(".seccion:not(.seccion--sin-figura)").first();
    const fig = seccion.locator(".seccion-figura");
    expect(await fig.evaluate((e) => getComputedStyle(e).position)).toBe("sticky");
    const figura = await fig.boundingBox();
    const texto = await seccion.locator(".seccion-texto").boundingBox();
    expect(figura!.x).toBeGreaterThanOrEqual(texto!.x + texto!.width);
    expect(figura!.height).toBeLessThanOrEqual(800);
  });
}

test("la navegación encadena las lecciones de la Unidad 3 en orden", async ({ page }) => {
  for (let i = 0; i < LECCIONES_U3.length - 1; i++) {
    await page.goto(LECCIONES_U3[i]);
    // Con el teclado: un clic por coordenadas puede caer en otro elemento si la página aún se acomoda al cargar las figuras.
    await page.getByRole("navigation", { name: "Navegación entre lecciones" }).getByRole("link", { name: /Lección siguiente/ }).focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(LECCIONES_U3[i + 1].replaceAll("/", "\\/") + "$"));
  }
});
