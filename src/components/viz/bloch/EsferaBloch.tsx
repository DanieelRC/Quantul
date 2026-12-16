"use client";

import { useState } from "react";
import { Figura3D } from "@/components/lesson/Figura3D";
import { BlochSphere } from "./BlochSphere";
import { BlochFallback } from "./BlochFallback";
import { anglesFromBloch, blochFromAngles, type Vec3 } from "./geometry";

const fmt = (x: number) => (x / Math.PI).toFixed(2).replace(/\.?0+$/, "") + "π";

/** Esfera de Bloch para MDX: un estado dado por θ y φ, opcionalmente arrastrable. */
export function EsferaBloch({ theta = Math.PI / 3, phi = Math.PI / 4, arrastrable = false }: { theta?: number; phi?: number; arrastrable?: boolean }) {
  const [v, setV] = useState<Vec3>(() => blochFromAngles(theta, phi));
  const ang = anglesFromBloch(v);
  const descripcion = `Esfera de Bloch con el estado en θ = ${fmt(ang.theta)} y φ = ${fmt(ang.phi)}`;
  const vectors = [{ v, label: "|ψ⟩" }];
  return (
    <Figura3D descripcion={descripcion} fallback={<BlochFallback vectors={vectors} />}>
      <BlochSphere vectors={vectors} onDrag={arrastrable ? setV : undefined} />
    </Figura3D>
  );
}
