import type { Complex, Matrix2 } from "./types";
import { createRng } from "./measure";

export type Vec3 = [number, number, number];

const mul = (a: Complex, b: Complex): Complex => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });

function csqrt(z: Complex): Complex {
  const r = Math.hypot(z.re, z.im);
  const re = Math.sqrt((r + z.re) / 2);
  const im = Math.sign(z.im || 1) * Math.sqrt(Math.max(0, (r - z.re) / 2));
  return { re, im };
}

function cdiv(a: Complex, b: Complex): Complex {
  const d = b.re * b.re + b.im * b.im;
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d };
}

/**
 * Rotación de la esfera de Bloch que induce una compuerta de un qubit, sin la fase global.
 * Con m/√det(m) = cos(a/2)·I − i·sin(a/2)·(n·σ), devuelve el eje n y el ángulo a ∈ [0, π].
 */
export function gateRotation(m: Matrix2): { axis: Vec3; angle: number } {
  const [a, b, c, d] = m;
  const det = { re: mul(a, d).re - mul(b, c).re, im: mul(a, d).im - mul(b, c).im };
  const k = csqrt(det);
  const [u00, u01, u10, u11] = [a, b, c, d].map((z) => cdiv(z, k));
  let cosHalf = (u00.re + u11.re) / 2;
  let n: Vec3 = [-(u01.im + u10.im) / 2, (u10.re - u01.re) / 2, -(u00.im - u11.im) / 2];
  if (cosHalf < 0) {
    cosHalf = -cosHalf;
    n = [-n[0], -n[1], -n[2]];
  }
  const sinHalf = Math.hypot(...n);
  const angle = 2 * Math.atan2(sinHalf, cosHalf);
  if (angle < 1e-12) return { axis: [0, 0, 1], angle: 0 };
  return { axis: [n[0] / sinHalf + 0, n[1] / sinHalf + 0, n[2] / sinHalf + 0], angle };
}

/** Gira v un ángulo alrededor del eje unitario `axis` (regla de la mano derecha). */
export function rotateBloch(v: Vec3, axis: Vec3, angle: number): Vec3 {
  const [kx, ky, kz] = axis;
  const dot = kx * v[0] + ky * v[1] + kz * v[2];
  const par: Vec3 = [kx * dot, ky * dot, kz * dot];
  const perp: Vec3 = [v[0] - par[0], v[1] - par[1], v[2] - par[2]];
  const cross: Vec3 = [ky * v[2] - kz * v[1], kz * v[0] - kx * v[2], kx * v[1] - ky * v[0]];
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [0, 1, 2].map((i) => par[i] + perp[i] * c + cross[i] * s + 0) as Vec3;
}

/** Probabilidad de obtener «+» al medir en la base cuyo estado «+» apunta a `axis`: (1 + v·n̂)/2, acotada a [0, 1]. */
export function probabilityAlong(v: Vec3, axis: Vec3): number {
  const len = Math.hypot(...axis) || 1;
  const p = (1 + (v[0] * axis[0] + v[1] * axis[1] + v[2] * axis[2]) / len) / 2;
  return Math.min(1, Math.max(0, p));
}

/** Simula `shots` mediciones a lo largo de `axis` con semilla. */
export function sampleAlong(v: Vec3, axis: Vec3, shots: number, seed: number): { mas: number; menos: number } {
  const p = probabilityAlong(v, axis);
  const rng = createRng(seed);
  let mas = 0;
  for (let i = 0; i < shots; i++) if (rng() < p) mas++;
  return { mas, menos: shots - mas };
}
