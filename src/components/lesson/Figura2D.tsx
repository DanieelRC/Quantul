import type { ReactNode } from "react";

export function Figura2D({ descripcion, children }: { descripcion: string; children: ReactNode }) {
  return (
    <figure className="figura my-8" role="figure" aria-label={descripcion}>
      {children}
    </figure>
  );
}
