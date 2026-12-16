"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const KEY = "quantul:progreso:v1";
const EVENT = "quantul:progreso";

function readRaw(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

function parse(raw: string): string[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    const list = (data as { visitadas?: unknown })?.visitadas;
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** Lecciones visitadas (por número del temario). Vacío si no hay almacenamiento. */
export function getVisited(): string[] {
  return parse(readRaw());
}

/** Marca una lección como visitada. Sin almacenamiento disponible no hace nada. */
export function markVisited(order: string): void {
  const current = getVisited();
  if (current.includes(order)) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ visitadas: [...current, order] }));
  } catch {
    return;
  }
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void): () => void {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useProgress(): { visited: Set<string>; markVisited: (order: string) => void } {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "");
  const visited = useMemo(() => new Set(parse(raw)), [raw]);
  const mark = useCallback((order: string) => markVisited(order), []);
  return { visited, markVisited: mark };
}
