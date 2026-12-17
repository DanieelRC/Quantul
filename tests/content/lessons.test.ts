import { test, expect } from "vitest";
import { getAllLessons, getLesson, sortByOrder } from "@/content/lessons";
import { UNITS } from "@/content/units";

test("lee la lección de muestra", () => {
  const all = getAllLessons();
  expect(all.find((l) => l.slug === "qubits-y-mediciones")).toMatchObject({ unit: 3, order: "3.1" });
});

test("ordena 3.2 antes que 3.10", () => {
  expect(sortByOrder(["3.10", "3.2"])).toEqual(["3.2", "3.10"]);
  expect(sortByOrder(["4.1", "3.10", "1.3"])).toEqual(["1.3", "3.10", "4.1"]);
});

test("una lección inexistente devuelve null", async () => {
  expect(await getLesson(3, "no-existe")).toBeNull();
});

test("hay cuatro unidades con los títulos del temario", () => {
  expect(UNITS.map((u) => u.n)).toEqual([1, 2, 3, 4]);
  expect(UNITS[2].title).toBe("Fundamentos de cómputo cuántico");
});

test("las lecciones vecinas siguen el orden del temario", async () => {
  const { getAdjacentLessons } = await import("@/content/lessons");
  const all = getAllLessons();
  const i = all.findIndex((l) => l.slug === "qubits-y-mediciones");
  const { prev, next } = getAdjacentLessons(3, "qubits-y-mediciones");
  expect(prev?.slug ?? null).toBe(all[i - 1]?.slug ?? null);
  expect(next?.slug ?? null).toBe(all[i + 1]?.slug ?? null);
  expect(getAdjacentLessons(3, "no-existe")).toEqual({ prev: null, next: null });
});
