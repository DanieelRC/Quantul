import { test, expect } from "vitest";
import { phaseToColor, BASIS_COLORS, CLASSICAL_COLOR } from "@/lib/theme";

test("la fase da la vuelta cada 2π", () => {
  expect(phaseToColor(0)).toBe(phaseToColor(2 * Math.PI));
  expect(phaseToColor(-Math.PI / 2)).toBe(phaseToColor((3 * Math.PI) / 2));
  expect(phaseToColor(Math.PI)).not.toBe(phaseToColor(0));
});

test("|0⟩ y |1⟩ tienen colores distintos", () => {
  expect(BASIS_COLORS.zero).not.toBe(BASIS_COLORS.one);
  expect(CLASSICAL_COLOR).not.toBe(BASIS_COLORS.zero);
});
