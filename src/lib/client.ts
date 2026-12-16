"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** false durante el render del servidor y la hidratación; true después, en el navegador. */
export function useIsClient(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}
