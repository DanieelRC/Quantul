import { test, expect } from "@playwright/test";

test("la portada muestra el nombre", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Quantul");
});
