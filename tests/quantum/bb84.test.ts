import { test, expect } from "vitest";
import { runBB84 } from "@/quantum/protocols/bb84";

test("sin espía no hay errores y se queda la mitad", () => {
  const r = runBB84({ rondas: 2000, eva: false, seed: 3 });
  expect(r.errores).toBe(0);
  expect(r.tasaError).toBe(0);
  expect(Math.abs(r.clave / 2000 - 0.5)).toBeLessThan(0.04);
  expect(r.rondas.every((x) => x.baseEva === null)).toBe(true);
});

test("con Eva la tasa de error ronda el 25 %", () => {
  const r = runBB84({ rondas: 4000, eva: true, seed: 3 });
  expect(Math.abs(r.tasaError! - 0.25)).toBeLessThan(0.03);
});

test("sin rondas la tasa de error es null", () => {
  expect(runBB84({ rondas: 0, eva: true, seed: 1 }).tasaError).toBeNull();
});

test("misma semilla, mismo resultado", () => {
  expect(runBB84({ rondas: 50, eva: true, seed: 9 })).toEqual(runBB84({ rondas: 50, eva: true, seed: 9 }));
});

test("las rondas que se quedan son las de base coincidente", () => {
  const r = runBB84({ rondas: 200, eva: true, seed: 2 });
  for (const x of r.rondas) expect(x.coincide).toBe(x.baseAlicia === x.baseBob);
  expect(r.clave).toBe(r.rondas.filter((x) => x.coincide).length);
  expect(r.errores).toBe(r.rondas.filter((x) => x.coincide && x.bitAlicia !== x.bitBob).length);
});
