import type { ReactNode } from "react";

/** Línea que conecta una sección con la siguiente. */
export function Puente({ children }: { children: ReactNode }) {
  return <p className="puente">{children}</p>;
}
