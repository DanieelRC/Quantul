import { test, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, renderHook, screen, within } from "@testing-library/react";
import * as webgl from "@/lib/webgl";
import * as motion from "@/lib/motion";
import { useRotationQueue } from "@/components/viz/rotacion/useRotationQueue";
import { RotacionCompuerta } from "@/components/viz/rotacion/RotacionCompuerta";
import { gateRotation, rotateBloch, type Vec3 } from "@/quantum/bloch-ops";
import { gateMatrix } from "@/quantum/gates";

const H = gateRotation(gateMatrix("H"));
const X = gateRotation(gateMatrix("X"));
const S = gateRotation(gateMatrix("S"));
const close = (a: Vec3, b: Vec3) => a.forEach((x, i) => expect(x).toBeCloseTo(b[i], 10));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance", "setTimeout"] });
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

test("con movimiento reducido salta directo al destino", () => {
  const { result } = renderHook(() => useRotationQueue([0, 0, 1], { durationMs: 320, reduce: true }));
  act(() => result.current.push(H.axis, H.angle));
  close(result.current.shown, [1, 0, 0]);
  expect(result.current.current).toBeNull();
});

test("a mitad del tiempo va a mitad del giro y al final llega al destino", () => {
  const { result } = renderHook(() => useRotationQueue([0, 0, 1], { durationMs: 320, reduce: false }));
  act(() => result.current.push(H.axis, H.angle));
  act(() => vi.advanceTimersByTime(160));
  close(result.current.shown, rotateBloch([0, 0, 1], H.axis, H.angle / 2));
  act(() => vi.advanceTimersByTime(200));
  close(result.current.shown, result.current.target);
  close(result.current.target, [1, 0, 0]);
  expect(result.current.current).toBeNull();
});

test("pulsaciones rápidas componen todas las compuertas en orden", () => {
  const { result } = renderHook(() => useRotationQueue([0, 0, 1], { durationMs: 400, reduce: false }));
  act(() => {
    result.current.push(X.axis, X.angle);
    result.current.push(H.axis, H.angle);
    result.current.push(S.axis, S.angle);
  });
  let esperado: Vec3 = [0, 0, 1];
  for (const g of [X, H, S]) esperado = rotateBloch(esperado, g.axis, g.angle);
  close(result.current.target, esperado);
  act(() => vi.advanceTimersByTime(1200));
  close(result.current.shown, esperado);
});

test("un giro nulo no produce NaN", () => {
  const { result } = renderHook(() => useRotationQueue([0, 0, 1], { durationMs: 320, reduce: false }));
  const I = gateRotation(gateMatrix("I"));
  act(() => result.current.push(I.axis, I.angle));
  act(() => vi.advanceTimersByTime(100));
  expect(result.current.shown.some(Number.isNaN)).toBe(false);
  expect(result.current.shown).toEqual([0, 0, 1]);
});

test("el componente aplica X y registra la compuerta", () => {
  vi.spyOn(webgl, "hasWebGL").mockReturnValue(false);
  vi.spyOn(motion, "usePrefersReducedMotion").mockReturnValue(true);
  render(<RotacionCompuerta theta={0} phi={0} />);
  act(() => screen.getByRole("button", { name: "Aplicar X" }).click());
  expect(screen.getByRole("figure", { name: /θ = 1π/ })).toBeInTheDocument();
  const lista = screen.getByRole("list", { name: "Compuertas aplicadas" });
  expect(within(lista).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["X"]);
  expect(screen.getByText(/X: giro de 180° alrededor del eje x/)).toBeInTheDocument();
});

test("con compuertas limitadas solo muestra esas", () => {
  vi.spyOn(webgl, "hasWebGL").mockReturnValue(false);
  render(<RotacionCompuerta compuertas={["X", "Y", "Z"]} />);
  expect(screen.queryByRole("button", { name: "Aplicar H" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Aplicar rotación" })).toBeNull();
  expect(screen.getByRole("button", { name: "Aplicar Z" })).toBeInTheDocument();
});

test("varias figuras en la misma página no repiten ids", () => {
  vi.spyOn(webgl, "hasWebGL").mockReturnValue(false);
  const { container } = render(
    <>
      <RotacionCompuerta />
      <RotacionCompuerta />
    </>,
  );
  const ids = [...container.querySelectorAll("[id]")].map((e) => e.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(screen.getAllByRole("list", { name: "Compuertas aplicadas" })).toHaveLength(2);
});
