export type { Vec3 } from "@/quantum/bloch-ops";
import type { Vec3 } from "@/quantum/bloch-ops";

const TAU = 2 * Math.PI;

/** Vector de Bloch (sin θ cos φ, sin θ sin φ, cos θ). */
export function blochFromAngles(theta: number, phi: number): Vec3 {
  return [Math.sin(theta) * Math.cos(phi), Math.sin(theta) * Math.sin(phi), Math.cos(theta)];
}

/** Ángulos de un vector de Bloch; φ en [0, 2π). Un vector nulo da θ = φ = 0. */
export function anglesFromBloch(v: Vec3): { theta: number; phi: number } {
  const [x, y, z] = v;
  const r = Math.hypot(x, y, z);
  if (r < 1e-12) return { theta: 0, phi: 0 };
  const theta = Math.acos(Math.max(-1, Math.min(1, z / r)));
  if (Math.hypot(x, y) < 1e-12) return { theta, phi: 0 };
  const phi = ((Math.atan2(y, x) % TAU) + TAU) % TAU;
  return { theta, phi };
}

/** Coordenadas físicas (z hacia |0⟩) a coordenadas de Three.js (Y arriba). */
export function toThree([x, y, z]: Vec3): Vec3 {
  return [x, z, -y];
}

/** Inverso de toThree. */
export function fromThree([x, y, z]: Vec3): Vec3 {
  return [x, -z, y];
}

/** Puntos de un arco sobre la esfera de radio r, para dibujar θ y φ. */
export function arcPoints(from: number, to: number, steps: number, point: (t: number) => Vec3): Vec3[] {
  const pts: Vec3[] = [];
  for (let i = 0; i <= steps; i++) pts.push(point(from + ((to - from) * i) / steps));
  return pts;
}
