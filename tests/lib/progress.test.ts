import { test, expect, vi, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { markVisited, getVisited, useProgress } from "@/lib/progress";

afterEach(() => vi.restoreAllMocks());

test("guarda y lee lecciones visitadas", () => {
  markVisited("3.1");
  markVisited("3.1");
  expect(getVisited()).toEqual(["3.1"]);
});

test("sin localStorage no lanza y devuelve vacío", () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("bloqueado");
  });
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("bloqueado");
  });
  expect(() => markVisited("3.1")).not.toThrow();
  expect(getVisited()).toEqual([]);
});

test("un valor corrupto se ignora", () => {
  localStorage.setItem("quantul:progreso:v1", "{no es json");
  expect(getVisited()).toEqual([]);
  localStorage.setItem("quantul:progreso:v1", '{"visitadas": 3}');
  expect(getVisited()).toEqual([]);
});

test("useProgress refleja una visita nueva", () => {
  const { result } = renderHook(() => useProgress());
  expect(result.current.visited.has("3.1")).toBe(false);
  act(() => result.current.markVisited("3.1"));
  expect(result.current.visited.has("3.1")).toBe(true);
});
