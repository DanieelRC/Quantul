import { test, expect } from "vitest";
import { blochFromAngles, anglesFromBloch, toThree } from "@/components/viz/bloch/geometry";

test("|+⟩ apunta a x", () => {
  const [x, y, z] = blochFromAngles(Math.PI / 2, 0);
  expect(x).toBeCloseTo(1);
  expect(y).toBeCloseTo(0);
  expect(z).toBeCloseTo(0);
});

test("ida y vuelta de ángulos", () => {
  const v = blochFromAngles(1.1, 2.3);
  const { theta, phi } = anglesFromBloch(v);
  expect(theta).toBeCloseTo(1.1);
  expect(phi).toBeCloseTo(2.3);
});

test("φ negativa se normaliza a [0, 2π)", () => {
  const { phi } = anglesFromBloch(blochFromAngles(1, -0.5));
  expect(phi).toBeCloseTo(2 * Math.PI - 0.5);
});

test("vector nulo da ángulos 0", () => {
  expect(anglesFromBloch([0, 0, 0])).toEqual({ theta: 0, phi: 0 });
});

test("|0⟩ queda arriba en la escena 3D", () => {
  const [x, y, z] = toThree([0, 0, 1]);
  expect(x).toBeCloseTo(0);
  expect(y).toBeCloseTo(1);
  expect(z).toBeCloseTo(0);
  // y física (|+i⟩) va hacia el fondo de la escena (−Z de Three.js)
  expect(toThree([0, 1, 0])[2]).toBeCloseTo(-1);
});
