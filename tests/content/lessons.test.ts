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

/** Secciones de cada lección de la Unidad 3, según el Plan 2. */
const SECCIONES_U3: Record<string, { slug: string; secciones: string[] }> = {
  "3.1": { slug: "qubits-y-mediciones", secciones: ["El bit y el qubit", "La esfera de Bloch", "Medir: la regla de Born", "Medir en otras bases", "Varios qubits"] },
  "3.2": { slug: "compuertas", secciones: ["Compuertas como rotaciones", "Pauli X, Y y Z", "Hadamard", "Fases S, T y P", "Rotaciones RX, RY, RZ y U", "Compuertas de dos qubits", "Universalidad"] },
  "3.3": { slug: "circuitos", secciones: ["Cómo se lee un circuito", "Superposición y producto tensorial", "Entrelazamiento y estados de Bell", "El estado GHZ", "Medición parcial", "No clonación"] },
  "3.4": { slug: "protocolos", secciones: ["Teleportación", "Codificación superdensa", "Distribución de claves BB84"] },
  "3.5": { slug: "programacion", secciones: ["Del circuito al código", "QuantumCircuit, Statevector y Sampler", "Simulador y hardware real", "Practica"] },
};

test("la Unidad 3 tiene sus lecciones con todas sus secciones", async () => {
  const fs = await import("node:fs");
  const u3 = getAllLessons().filter((l) => l.unit === 3);
  expect(u3.map((l) => l.order)).toEqual(Object.keys(SECCIONES_U3));
  for (const [order, { slug, secciones }] of Object.entries(SECCIONES_U3)) {
    const raw = fs.readFileSync(`content/unidad-3/${slug}.mdx`, "utf8");
    const titulos = [...raw.matchAll(/<Seccion titulo="([^"]+)"/g)].map((m) => m[1]);
    expect(titulos, order).toEqual(secciones);
    // Cada sección lleva idea, ecuación guiada y reto; todas menos la última, un puente.
    const bloques = raw.split(/<Seccion titulo=/).slice(1);
    bloques.forEach((b, i) => {
      expect(b, `${order} · ${secciones[i]}`).toContain("<Idea>");
      expect(b, `${order} · ${secciones[i]}`).toContain("<EcuacionGuiada");
      expect(b, `${order} · ${secciones[i]}`).toContain("<PruebaloTu");
      if (i < bloques.length - 1) expect(b, `${order} · ${secciones[i]}`).toContain("<Puente>");
    });
  }
});
